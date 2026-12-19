import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { randomUUID } from 'node:crypto';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { publishListing, submitProposal } from './marketplace.js';
import { holdDate, estimate, dayInSofia, dueReminders } from './planning.js';
import { check, identifier, keyFor, Refusal, refundState, resolvePurchase, verifiedCapture, verifyOrder } from './payment.js';

initializeApp();
const db = getFirestore();
const secret = defineSecret('PAYPAL_CLIENT_SECRET');
const production = process.env.PAYPAL_ENVIRONMENT === 'production';
const merchant = process.env.PAYPAL_MERCHANT_ID;
const base = production ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
const prefix = production ? 'paypal' : 'sandboxPaypal';
const intentRef = key => db.collection(`${prefix}Intents`).doc(identifier(key));
const orderRef = id => db.collection(`${prefix}Orders`).doc(identifier(id));
const transactionRef = capture => db.collection('transactions').doc(`pp-${identifier(capture)}`);
const bookingRef = capture => db.collection('bookings').doc(`pp-${identifier(capture)}`);
const slotRef = (p, live = production) => db.collection(live ? 'availability' : 'sandboxAvailability')
  .doc(keyFor(p.businessId, p.eventDate));

async function reserve(tx, p, token, live = production) {
  const ref = slotRef(p, live);
  const slot = (await tx.get(ref)).data();
  const existing = await tx.get(db.collection('bookings').where('businessId','==',p.businessId).where('eventDate','==',p.eventDate));
  check(!existing.docs.some(d => ['CONFIRMED','IN_PROGRESS'].includes(d.data().status)));
  const lock = holdDate(slot, token, Date.now());
  tx.set(ref, { ...lock, businessId:p.businessId, date:p.eventDate });
  return lock.until;
}

async function paypalClient() {
  const credentials = Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${secret.value()}`).toString('base64');
  const response = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST', headers: { Authorization: `Basic ${credentials}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials', signal: AbortSignal.timeout(8000),
  });
  check(response.ok, 502);
  const { access_token } = await response.json();
  check(access_token, 502);
  return async (path, body, requestId) => {
    const r = await fetch(base + path, {
      method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(10000), redirect: 'error',
      headers: {
        Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json',
        ...(requestId ? { 'PayPal-Request-Id': requestId, Prefer: 'return=representation' } : {}),
      },
      body: body && JSON.stringify(body),
    });
    check(r.ok, r.status === 422 ? 409 : 502);
    return r.json();
  };
}

function purchaseIn(tx, uid, input) {
  return resolvePurchase(async (collection, id) => {
    const snapshot = await tx.get(db.collection(collection).doc(identifier(id)));
    check(snapshot.exists, 404);
    return snapshot.data();
  }, uid, input);
}

async function create(user, input) {
  const state = await db.runTransaction(async tx => {
    const p = await purchaseIn(tx, user.uid, input);
    const ref = intentRef(p.key);
    const existing = (await tx.get(ref)).data();
    if (existing) {
      check(existing.status === 'OPEN');
      if (Date.now() < existing.expires && existing.fingerprint === keyFor(p)) return existing;
    }
    const next = {
      purchase: p, fingerprint: keyFor(p), created: Date.now(), status: 'OPEN',
      createKey: randomUUID(), captureKey: randomUUID(),
      slotToken: randomUUID(),
      customerName: user.name || '', customerEmail: user.email || '',
    };
    next.expires = p.tier ? Date.now() + 3 * 3600000 : await reserve(tx, p, next.slotToken);
    tx.set(ref, next);
    return next;
  });
  if (state.orderId) return { id: state.orderId, expires: state.expires };
  const p = state.purchase;
  const api = await paypalClient();
  const order = await api('/v2/checkout/orders', {
    intent: 'CAPTURE',
    purchase_units: [{
      custom_id: p.key, description: p.description, payee: { merchant_id: merchant },
      amount: { currency_code: p.currency, value: p.amount.totalCharged.toFixed(2) },
    }],
  }, state.createKey);
  const id = identifier(order.id);
  check(order.status === 'CREATED');
  await db.runTransaction(async tx => {
    const ref = intentRef(p.key);
    const current = (await tx.get(ref)).data();
    check(current.createKey === state.createKey && (!current.orderId || current.orderId === id));
    tx.update(ref, { orderId: id });
    tx.set(orderRef(id), { key: p.key, uid: user.uid });
  });
  return { id, expires: state.expires };
}

async function capture(uid, id, body) {
  const mapping = (await orderRef(id).get()).data();
  check(mapping && mapping.uid === uid, 403);
  const ref = intentRef(mapping.key);
  const api = await paypalClient();
  const path = `/v2/checkout/orders/${id}`;
  let order = await api(path);
  const state = await db.runTransaction(async tx => {
    const current = (await tx.get(ref)).data();
    const p = current.purchase;
    check(current.orderId === id && p.uid === uid && p.referenceId === body.referenceId && p.itemType === body.itemType);
    if (!p.offerId) check(p.businessId === body.businessId);
    if (p.tier) check(p.billingCycle === body.billingCycle);
    if (p.itemType === 'PACKAGE_DEPOSIT') check(p.eventId === body.eventId);
    check(body.expectedAmount === p.amount.totalCharged && body.currency === p.currency);
    const unit = verifyOrder(order, p, id, merchant);
    if (current.status === 'OPEN') {
      check(order.status === 'APPROVED' && !unit.payments?.captures?.length);
      const fresh = await purchaseIn(tx, uid, p);
      check(keyFor(fresh) === current.fingerprint);
      check(current.expires > Date.now());
      if (!p.tier) {
        const slot = (await tx.get(slotRef(p))).data();
        check(slot?.token === current.slotToken && slot.state === 'HELD' && slot.until > Date.now());
        tx.update(slotRef(p), { state:'CAPTURING' });
      }
      tx.update(ref, { status: 'CAPTURING' });
    } else check(['CAPTURING','COMPLETED'].includes(current.status));
    return current;
  });
  // An ambiguous timeout never opens a new order. Retry the same capture only.
  if (order.status === 'APPROVED' && state.status !== 'COMPLETED') {
    await api(`${path}/capture`, {}, state.captureKey);
    order = await api(path);
  }
  return settle(id, order, ref);
}

async function settle(id, order, ref) {
  return db.runTransaction(async tx => {
    const state = (await tx.get(ref)).data();
    check(state.orderId === id && ['CAPTURING','COMPLETED'].includes(state.status));
    const p = state.purchase;
    const c = verifiedCapture(order, p, id, merchant);
    if (state.status === 'COMPLETED') {
      check(state.result.id === c.id);
      return state.result;
    }
    const result = {
      orderId: id, id: c.id, status: production ? 'COMPLETED' : 'DEMO', mode: production ? 'live' : 'demo',
      amount: { currencyCode: p.currency, value: p.amount.totalCharged }, finalCapture: true,
      createTime: c.create_time, purchaseDescription: p.description,
      payer: { name: state.customerName, emailAddress: state.customerEmail, payerId: order.payer?.payer_id || '' },
      fundingSource: order.payment_source?.card ? 'CARD' : 'PAYPAL_BALANCE',
      escrowStatus: production ? 'NOT_APPLICABLE' : 'SIMULATED',
    };
    tx.update(ref, { status: 'COMPLETED', result });
    if (!p.tier) {
      if (production) tx.update(slotRef(p), { state:'BOOKED' });
      else tx.delete(slotRef(p));
    }
    if (!production) return result;
    const shared = {
      customerId: p.uid, customerName: state.customerName, customerEmail: state.customerEmail,
      businessId: p.businessId, businessName: p.businessName, eventId: p.eventId, offerId: p.offerId,
      paymentMethod: result.fundingSource === 'CARD' ? 'CARD' : 'PAYPAL',
      platformFee: p.amount.platformFee, createdAt: c.create_time,
    };
    const booking = bookingRef(c.id);
    const payment = transactionRef(c.id);
    tx.create(payment, {
      ...shared, id: payment.id, type: p.tier ? 'SUBSCRIPTION' : 'DEPOSIT',
      ...(p.tier ? {} : { bookingId: booking.id }), currency: p.currency, transactionRef: c.id,
      amount: p.amount.totalCharged, grossAmount: p.amount.totalCharged, netAmount: p.amount.depositAmount,
      status: 'COMPLETED', description: p.description, completedAt: c.create_time,
    });
    if (p.tier) {
      const until = new Date(c.create_time);
      until.setUTCMonth(until.getUTCMonth() + (p.billingCycle === 'yearly' ? 12 : 1));
      tx.update(db.doc(`businesses/${p.businessId}`), {
        subscriptionTier: p.tier, subscriptionPaidUntil: until.toISOString(), subscriptionCaptureId: c.id,
      });
    } else {
      tx.create(booking, {
        ...shared, id: booking.id, eventTitle: p.eventTitle, eventDate: p.eventDate,
        businessLogo: p.businessLogo, businessCategory: p.businessCategory, serviceSummary: p.description,
        totalAmount: p.amount.totalPrice, depositAmount: p.amount.depositAmount,
        remainingBalance: Number((p.amount.totalPrice - p.amount.depositAmount).toFixed(2)),
        status: 'CONFIRMED', depositStatus: 'PAID', depositPaidAt: c.create_time, paidAt: c.create_time,
        paypalOrderId: id, paypalTransactionId: c.id, paypalCaptureId: c.id,
        slotToken: state.slotToken,
      });
      if (p.offerId) {
        tx.set(db.doc(`offers/${p.offerId}`), { status: 'Accepted' }, { merge: true });
        tx.set(db.doc(`requests/${p.requestId}`), { status: 'Accepted' }, { merge: true });
      }
    }
    return result;
  });
}

async function webhook(req) {
  const event = req.body;
  const api = await paypalClient();
  const verified = await api('/v1/notifications/verify-webhook-signature', {
    webhook_id: process.env.PAYPAL_WEBHOOK_ID, webhook_event: event,
    transmission_id: req.get('paypal-transmission-id'), transmission_time: req.get('paypal-transmission-time'),
    cert_url: req.get('paypal-cert-url'), auth_algo: req.get('paypal-auth-algo'), transmission_sig: req.get('paypal-transmission-sig'),
  });
  check(verified.verification_status === 'SUCCESS', 403);
  const resource = event.resource;
  const related = resource.supplementary_data?.related_ids;
  if (event.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
    const id = identifier(related?.order_id);
    const mapping = (await orderRef(id).get()).data();
    if (!mapping) return;
    const ref = intentRef(mapping.key);
    if ((await ref.get()).data()?.status !== 'CAPTURING') return;
    const order = await api(`/v2/checkout/orders/${id}`);
    check(order.purchase_units?.[0]?.payments?.captures?.[0]?.id === resource.id);
    await settle(id, order, ref);
    return;
  }
  if (!['PAYMENT.CAPTURE.REFUNDED', 'PAYMENT.CAPTURE.REVERSED'].includes(event.event_type)) return;
  // Only extract the identifier. Never fetch a webhook-provided URL.
  const parent = resource.links?.find(link => link.rel === 'up')?.href?.match(/\/captures\/([A-Z0-9]+)$/)?.[1];
  const captureId = identifier(event.event_type.endsWith('REVERSED') ? resource.id : related?.capture_id || parent);
  const remote = await api(`/v2/payments/captures/${captureId}`);
  check(remote.id === captureId);
  const id = identifier(remote.supplementary_data?.related_ids?.order_id);
  const mapping = (await orderRef(id).get()).data();
  if (!mapping) return;
  const ref = intentRef(mapping.key);
  await db.runTransaction(async tx => {
    const state = (await tx.get(ref)).data();
    check(state.orderId === id && state.result?.id === captureId, 503);
    const status = refundState(state.status, event.event_type.endsWith('REVERSED') ? 'REVERSED' : remote.status);
    check(status !== 'COMPLETED', 503);
    if (state.status === status) return;
    const p = state.purchase;
    const biz = db.doc(`businesses/${p.businessId}`);
    const owner = production && p.tier ? (await tx.get(biz)).data() : null;
    tx.update(ref, { status, refundEvent: event.id, updatedAt: new Date().toISOString() });
    if (!production) return;
    tx.update(transactionRef(captureId), { status });
    if (!p.tier) tx.update(bookingRef(captureId), { depositStatus: status });
    if (status === 'REFUNDED' && owner?.subscriptionCaptureId === captureId) {
      tx.update(biz, { subscriptionTier: 'Free' });
    }
  });
}

export const paypalPayments = onRequest({
  region: 'europe-west1', secrets: [secret], maxInstances: 10, timeoutSeconds: 55,
}, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    check(req.method === 'POST' && req.is('application/json') && req.body && req.rawBody.length < 131072, 400);
    check(['production','sandbox'].includes(process.env.PAYPAL_ENVIRONMENT) && merchant &&
      process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_WEBHOOK_ID && secret.value(), 503);
    const route = req.path.replace(/^\/api\/payments\/paypal\//, '');
    if (route === 'webhook') {
      await webhook(req);
      res.sendStatus(204);
      return;
    }
    const token = req.get('authorization')?.match(/^Bearer (.+)$/)?.[1];
    check(token, 401);
    const user = await getAuth().verifyIdToken(token, true).catch(() => null);
    check(user?.uid && user.firebase.sign_in_provider !== 'anonymous', 401);
    check(req.body.environment === process.env.PAYPAL_ENVIRONMENT, 400);
    if (route === 'orders') {
      const order = await create(user, req.body);
      res.json({ order: { ...order, status: 'CREATED' } });
      return;
    }
    const match = route.match(/^orders\/([A-Z0-9]+)\/capture$/);
    check(match, 404);
    res.json({ capture: await capture(user.uid, match[1], req.body) });
  } catch (error) {
    const code = error instanceof Refusal ? error.status : 500;
    console.warn('PayPal verification', code, error.name);
    res.status(code).json({ error: 'Payment could not be verified.' });
  }
});

const callable = handler => onCall({ region:'europe-west1', maxInstances:10 }, async request => {
  if (!request.auth || request.auth.token.firebase.sign_in_provider === 'anonymous') throw new HttpsError('unauthenticated','Sign in');
  try {
    return await db.runTransaction(tx => handler(tx, request.auth, request.data));
  } catch (e) {
    if (e instanceof Refusal) throw new HttpsError('failed-precondition','Unavailable or unauthorized');
    throw e;
  }
});

const listingTrigger = source => onDocumentWritten({
  document:`${source}/{id}`,region:'europe-west1',retry:true,
},event=>publishListing(db,source,event.params.id));
export const publishEvent = listingTrigger('events');
export const publishRequest = listingTrigger('requests');
export const sendProposal = callable((tx,user,input)=>submitProposal(db,tx,user,input));

export const reserveCash = callable(async (tx, user, input) => {
  check(production && ['PACKAGE_DEPOSIT','OFFER_DEPOSIT'].includes(input.itemType));
  const p = await purchaseIn(tx,user.uid,input);
  const ref = intentRef(p.key);
  const previous = (await tx.get(ref)).data();
  check(!previous || (previous.status === 'OPEN' && previous.expires <= Date.now()));
  const slotToken = randomUUID();
  await reserve(tx,p,slotToken);
  const booking = db.collection('bookings').doc(`cash-${randomUUID()}`);
  const createdAt = new Date().toISOString();
  tx.update(slotRef(p),{ state:'BOOKED' });
  tx.set(ref,{ status:'CASH', purchase:p, bookingId:booking.id });
  tx.create(booking,{
    id:booking.id, customerId:user.uid, customerName:user.token.name || '', customerEmail:user.token.email || '',
    businessId:p.businessId,businessName:p.businessName,businessCategory:p.businessCategory,businessLogo:p.businessLogo,
    eventDate:p.eventDate,eventTitle:p.eventTitle,eventId:p.eventId,offerId:p.offerId,serviceSummary:p.description,
    totalAmount:p.amount.totalPrice,depositAmount:p.amount.depositAmount,platformFee:0,createdAt,slotToken,
    remainingBalance:Number((p.amount.totalPrice-p.amount.depositAmount).toFixed(2)),
    status:'CONFIRMED',depositStatus:'PENDING',paymentMethod:'CASH',
  });
  if (p.offerId) {
    tx.update(db.doc(`offers/${p.offerId}`),{status:'Accepted'});
    tx.update(db.doc(`requests/${p.requestId}`),{status:'Accepted'});
  }
  return booking.id;
});

// A receipt is a claim until the business confirms the handover.
export const cashHandover = callable(async (tx,user,input) => {
  const ref = db.doc(`bookings/${identifier(input.bookingId)}`);
  const b = (await tx.get(ref)).data();
  check(b?.paymentMethod === 'CASH' && b.status === 'CONFIRMED' && b.depositStatus === 'PENDING');
  check((await tx.get(db.doc(`cancellations/${ref.id}`))).data()?.status !== 'REQUESTED');
  if (input.action === 'SUBMIT') {
    check(b.customerId === user.uid && !b.depositConfirmedByCustomer);
    check(typeof input.receiptUrl === 'string' && input.receiptUrl.length<2048 && /^https:\/\/\S+$/i.test(input.receiptUrl));
    check(typeof input.note==='string' && input.note.length<=600);
    check(/^\d{4}-\d{2}-\d{2}$/.test(input.paidAt) && input.paidAt<=dayInSofia(Date.now()));
    tx.update(ref,{depositReceiptUrl:input.receiptUrl,depositProofNote:input.note,reportedPaidAt:input.paidAt,depositConfirmedByCustomer:true});
    return {status:'PENDING'};
  }
  check(input.action==='CONFIRM' && b.depositConfirmedByCustomer);
  check((await tx.get(db.doc(`businesses/${identifier(b.businessId)}`))).data()?.organizationId===user.uid);
  const now=new Date().toISOString();
  tx.update(ref,{depositStatus:'PAID',depositPaidAt:now,depositConfirmedByBusiness:true});
  tx.create(db.doc(`transactions/${ref.id}`),{
    id:ref.id,bookingId:ref.id,customerId:b.customerId,customerName:b.customerName,customerEmail:b.customerEmail,
    businessId:b.businessId,businessName:b.businessName,amount:b.depositAmount,grossAmount:b.depositAmount,
    netAmount:b.depositAmount,platformFee:0,currency:'EUR',type:'DEPOSIT',status:'COMPLETED',paymentMethod:'CASH',
    description:b.serviceSummary,createdAt:now,completedAt:now,transactionRef:ref.id,
  });
  return {status:'PAID'};
});

export const cancellation = callable(async (tx,user,input) => {
  const id = identifier(input.bookingId);
  const ref = db.doc(`cancellations/${id}`);
  const booking = db.doc(`bookings/${id}`);
  const b = (await tx.get(booking)).data();
  const previous = (await tx.get(ref)).data();
  const time = new Date().toISOString();
  check(b && typeof input.note === 'string' && input.note.trim() && input.note.length <= 600);
  if (input.action === 'REQUEST') {
    const vendor = b.customerId !== user.uid;
    if (vendor) check((await tx.get(db.doc(`businesses/${identifier(b.businessId)}`))).data()?.organizationId===user.uid,403);
    check(!previous && ['CONFIRMED','PENDING'].includes(b.status));
    check(['PENDING','PAID'].includes(b.depositStatus));
    const quote = estimate(b,dayInSofia(Date.now()));
    if (vendor) {
      quote.percent=100;
      quote.amount=b.depositStatus==='PAID'?b.depositAmount:0;
    }
    tx.create(ref,{ bookingId:id,customerId:b.customerId,businessId:b.businessId,businessName:b.businessName,vendor,
      eventDate:b.eventDate, eventTitle:b.eventTitle, paymentMethod:b.paymentMethod, captureId:b.paypalCaptureId || '',
      ...quote, status:'REQUESTED', reason:input.note.trim(),createdAt:time });
    return {status:'REQUESTED'};
  }
  const profile = (await tx.get(db.doc(`users/${user.uid}`))).data();
  check(user.token.admin === true || user.token.role === 'ADMIN' || profile?.role === 'ADMIN',403);
  check(previous?.status === 'REQUESTED' && ['APPROVED','DECLINED'].includes(input.action));
  const owner = (await tx.get(db.doc(`businesses/${identifier(b.businessId)}`))).data()?.organizationId;
  if (input.action === 'APPROVED') {
    check(['CONFIRMED','PENDING'].includes(b.status) && b.eventDate === previous.eventDate);
    const slot = slotRef(b,true);
    if (b.slotToken && (await tx.get(slot)).data()?.token === b.slotToken) tx.delete(slot);
    tx.update(booking,{status:'CANCELLED'});
  }
  tx.update(ref,{status:input.action,decision:input.note.trim(),decidedAt:time,reviewer:user.uid});
  const notice = db.collection('notifications').doc();
  tx.create(notice,{id:notice.id,userId:b.customerId,read:false,type:'booking',createdAt:time,
    title:'Анулация / Cancellation',message:input.note.trim(),link:'/customer/bookings'});
  if (owner) {
    const vendorNotice=db.collection('notifications').doc();
    tx.create(vendorNotice,{id:vendorNotice.id,userId:owner,read:false,type:'booking',createdAt:time,
      title:'Анулация / Cancellation',message:`${b.eventDate} · ${input.action}`,link:'/business/bookings'});
  }
  return {status:input.action};
});

async function remindersFor(pref, dates) {
  const uid = pref.id;
  const prefs = pref.data();
  if (!prefs.inApp && !prefs.email) return;
  const owned = async name => (await db.collection(name).where('customerId','==',uid).get()).docs.map(d=>({...d.data(),id:d.id}));
  const [events,requests,bookings] = await Promise.all([
    prefs.tasks ? owned('events') : [], prefs.offers ? owned('requests') : [], prefs.payments ? owned('bookings') : [],
  ]);
  const offers = [];
  for (const r of requests.filter(r=>['Published','Offers Received'].includes(r.status))) {
    const result = await db.collection('offers').where('requestId','==',r.id).get();
    offers.push(...result.docs.map(d=>({...d.data(),id:d.id})));
  }
  const due = dueReminders(prefs,dates,events,offers,bookings);
  if (!due.length) return;
  const user = await getAuth().getUser(uid);
  if (user.disabled) return;
  const titles = prefs.bg
    ? {tasks:'Срок за задача',offers:'Изтичаща оферта',payments:'Проверете срока за плащане'}
    : {tasks:'Task due',offers:'Offer expiring',payments:'Check payment deadline'};
  for (const item of due) {
    const id = keyFor(uid,item.kind,item.id,item.date);
    const title = titles[item.kind];
    const message = `${item.date} · ${item.label}`;
    await db.runTransaction(async tx => {
      const log = db.doc(`reminderLog/${id}`);
      if ((await tx.get(log)).exists) return;
      const current = (await tx.get(pref.ref)).data();
      if (!current?.[item.kind]) return;
      const createdAt = new Date().toISOString();
      tx.create(log,{createdAt});
      if (current.inApp) tx.set(db.doc(`notifications/${id}`),{
        id,userId:uid,title,message,createdAt,type:'system',link:item.link,read:false,
      });
      if (current.email && user.emailVerified && user.email) {
        tx.create(db.doc(`mail/${id}`),{to:[user.email],message:{
          subject:`Eventor · ${title}`,text:`${title}\n${message}\n${process.env.EVENTOR_SITE_URL || ''}${item.link}`,
        }});
      }
    });
  }
}

export const sendReminders = onSchedule({
  region:'europe-west1', schedule:'0 9,17 * * *', timeZone:'Europe/Sofia',timeoutSeconds:540,
},async () => {
  const now = Date.now();
  const dates = [dayInSofia(now),dayInSofia(now+86400000)];
  for await (const pref of db.collection('reminderPreferences').stream()) {
    await remindersFor(pref,dates).catch(error=>console.error('Reminder processing failed',error.code));
  }
});
