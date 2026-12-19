import { createHash } from 'node:crypto';

export class Refusal extends Error {
  constructor(status = 409) {
    super('Payment verification failed');
    this.status = status;
  }
}
export function check(condition, status) {
  if (!condition) throw new Refusal(status);
}
export function identifier(value) {
  check(typeof value === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(value), 400);
  return value;
}
export const keyFor = (...parts) => createHash('sha256').update(JSON.stringify(parts)).digest('hex');

export function price(total, subscription = false) {
  check(Number.isFinite(total) && total > 0 && total <= 100000);
  const cents = Math.round(total * 100);
  check(total === cents / 100);
  const deposit = subscription ? cents : Math.round(cents / 5);
  const fee = subscription ? 0 : Math.round(cents / 50);
  check(deposit + fee >= 50);
  return { totalPrice: total, depositAmount: deposit / 100, platformFee: fee / 100, totalCharged: (deposit + fee) / 100 };
}

// Reads must run in the same Firestore transaction as the checkout lock.
export async function resolvePurchase(read, uid, input) {
  const { itemType, billingCycle, referenceId } = input;
  identifier(referenceId);
  let businessId = input.businessId;
  let eventId = '', eventDate = '', eventTitle = '', description, amount, scope;
  let offerId = '', requestId = '', tier = '';
  if (itemType === 'OFFER_DEPOSIT') {
    offerId = referenceId;
    const offer = await read('offers', offerId);
    requestId = identifier(offer.requestId);
    const request = await read('requests', requestId);
    check(request.customerId === uid, 403);
    if (request.generated) {
      const event = await read('events',identifier(request.eventId));
      check(event.customerId===uid && event.date===offer.requestDate && request.date===offer.requestDate && event.city===offer.requestCity);
    }
    check(['Published', 'Offers Received'].includes(request.status) && offer.status === 'Pending');
    check(offer.validUntil && Date.parse(offer.validUntil.length === 10 ? `${offer.validUntil}T23:59:59Z` : offer.validUntil) >= Date.now());
    businessId = offer.businessId;
    eventId = request.eventId || requestId;
    eventDate = request.date;
    eventTitle = request.eventTitle;
    description = `Offer ${offerId}`;
    amount = price(offer.price);
    scope = ['request', requestId];
  }
  identifier(businessId);
  const business = await read('businesses', businessId);
  if (itemType === 'SUBSCRIPTION') {
    check(business.organizationId === uid, 403);
    check(['sub-Pro','sub-Premium'].includes(referenceId) && ['monthly','yearly'].includes(billingCycle), 400);
    tier = referenceId.slice(4);
    const plan = await read('subscriptionPlans', tier.toLowerCase());
    check(plan.tier === tier && Number.isFinite(plan.priceMonthly));
    amount = price(billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8 * 12) : plan.priceMonthly, true);
    description = `Eventor ${tier} ${billingCycle}`;
    scope = ['subscription', businessId, business.subscriptionPaidUntil || 'initial'];
    check(business.subscriptionTier !== tier || (business.subscriptionPaidUntil && Date.parse(business.subscriptionPaidUntil) <= Date.now()));
  } else {
    check(business.organizationId !== uid && business.verified === true, 403);
    if (itemType === 'PACKAGE_DEPOSIT') {
      check(referenceId.startsWith('pkg-'), 400);
      const packages = business.packages?.filter(p => p.id === referenceId.slice(4));
      check(packages?.length === 1);
      eventId = identifier(input.eventId);
      const event = await read('events', eventId);
      check(event.customerId === uid, 403);
      check(!packages[0].maxGuests || packages[0].maxGuests >= event.guestCount);
      eventDate = event.date;
      eventTitle = event.title;
      description = `Package ${packages[0].name}`;
      amount = price(packages[0].price);
      scope = ['package', businessId, eventId, referenceId];
    }
    check(scope && /^\d{4}-\d\d-\d\d$/.test(eventDate) && Date.parse(`${eventDate}T23:59:59Z`) >= Date.now());
    check(!business.blockedDates?.includes(eventDate));
  }
  check(input.currency === 'EUR' && Object.entries(amount).every(([k,v]) => input.amount?.[k] === v));
  return {
    key: keyFor(uid, ...scope), uid, itemType, referenceId, businessId,
    businessName: business.name, businessLogo: business.logoImage || '', businessCategory: business.categoryName || '',
    eventId, eventTitle, eventDate, offerId, requestId, tier, billingCycle: billingCycle || '',
    description: description.slice(0, 120), amount, currency: 'EUR',
  };
}

function matchesMoney(money, purchase) {
  return money?.currency_code === purchase.currency && money.value === purchase.amount.totalCharged.toFixed(2);
}

export function verifyOrder(order, purchase, orderId, merchant) {
  check(order?.id === orderId && order.intent === 'CAPTURE' && order.purchase_units?.length === 1);
  const unit = order.purchase_units[0];
  check(unit.payee?.merchant_id === merchant && unit.custom_id === purchase.key && matchesMoney(unit.amount, purchase));
  return unit;
}

export function verifiedCapture(order, purchase, orderId, merchant) {
  const unit = verifyOrder(order, purchase, orderId, merchant);
  const captures = unit.payments?.captures;
  check(order.status === 'COMPLETED' && captures?.length === 1);
  const capture = captures[0];
  identifier(capture.id);
  check(capture.status === 'COMPLETED' && capture.final_capture === true && matchesMoney(capture.amount, purchase));
  check(Number.isFinite(Date.parse(capture.create_time)));
  return capture;
}

export function refundState(previous, status) {
  if (previous === 'REFUNDED' || status === 'REFUNDED' || status === 'REVERSED') return 'REFUNDED';
  if (previous === 'PARTIALLY_REFUNDED' || status === 'PARTIALLY_REFUNDED') return 'PARTIALLY_REFUNDED';
  return previous;
}
