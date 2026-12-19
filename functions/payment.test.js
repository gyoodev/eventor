import test from 'node:test';
import assert from 'node:assert/strict';
import { price, resolvePurchase, verifiedCapture, refundState, Refusal } from './payment.js';

const data = {
  offers: { requestId: 'r', businessId: 'b', validUntil: '2099-01-01', price: 1000, status: 'Pending' },
  requests: { customerId: 'buyer', date: '2099-01-02', eventTitle: 'Party', status: 'Published' },
  businesses: { organizationId: 'seller', name: 'Test', verified: true, packages: [{id:'a',price:1000}] },
  events: { customerId: 'buyer', date: '2099-01-02', title: 'Party' },
  subscriptionPlans: { tier: 'Pro', priceMonthly: 20 },
};
const read = async collection => data[collection];
const input = { itemType: 'OFFER_DEPOSIT', referenceId: 'o', amount: price(1000), currency: 'EUR' };
const purchase = await resolvePurchase(read, 'buyer', input);

test('server quote includes the fee and validates all amounts', async () => {
  assert.deepEqual(input.amount, { totalPrice:1000, depositAmount:200, platformFee:20, totalCharged:220 });
  for (const amount of [0, -2, Infinity, 1000000, 0.001]) assert.throws(() => price(amount), Refusal);
  for (const patch of [{amount:price(900)}, {currency:'USD'}, {referenceId:'x/y'}]) {
    await assert.rejects(resolvePurchase(read, 'buyer', {...input,...patch}), Refusal);
  }
});
test('only the customer can buy a valid offer', async () => {
  await assert.rejects(resolvePurchase(read, 'other', input), Refusal);
  for (const patch of [{validUntil:'2000-01-01'}, {status:'Accepted'}]) {
    await assert.rejects(resolvePurchase(c=>c==='offers'?{...data.offers,...patch}:read(c), 'buyer', input), Refusal);
  }
  const second = await resolvePurchase(read, 'buyer', {...input,referenceId:'second'});
  assert.equal(second.key, purchase.key);
  assert.deepEqual(await resolvePurchase(read, 'buyer', purchase), purchase);
});
test('packages require an owned event; subscriptions require the business owner', async () => {
  const pkg = {...input, itemType:'PACKAGE_DEPOSIT', businessId:'b', referenceId:'pkg-a', eventId:'e'};
  assert.equal((await resolvePurchase(read,'buyer',pkg)).eventTitle,'Party');
  await assert.rejects(resolvePurchase(read,'other',pkg),Refusal);
  const plan = {...input, itemType:'SUBSCRIPTION', businessId:'b', referenceId:'sub-Pro', billingCycle:'yearly', amount:price(192,true)};
  assert.equal((await resolvePurchase(read,'seller',plan)).tier,'Pro');
  await assert.rejects(resolvePurchase(read,'buyer',plan),Refusal);
});
test('verify order, merchant, intent, purchase and final capture before settlement', () => {
  const amount = {currency_code:'EUR',value:'220.00'};
  const capture = {amount, id:'C',status:'COMPLETED',final_capture:true,create_time:new Date().toISOString()};
  const unit = {amount,custom_id:purchase.key,payee:{merchant_id:'M'},payments:{captures:[capture]}};
  const order = {id:'O',intent:'CAPTURE',status:'COMPLETED',purchase_units:[unit]};
  const verify = o => verifiedCapture(o,purchase,'O','M');
  assert.equal(verify(order).id,'C');
  for (const patch of [{id:'X'},{intent:'AUTHORIZE'},{status:'APPROVED'},{purchase_units:[unit,unit]}]) {
    assert.throws(()=>verify({...order,...patch}),Refusal);
  }
  for (const patch of [{custom_id:'bad'},{payee:{merchant_id:'wrong'}},{payments:{captures:[capture,capture]}},
    ...[{status:'PENDING'},{final_capture:false},{amount:{...amount,value:'219.99'}},{amount:{...amount,currency_code:'USD'}}]
      .map(change=>({payments:{captures:[{...capture,...change}]}}))]) {
    assert.throws(()=>verify({...order,purchase_units:[{...unit,...patch}]}),Refusal);
  }
});
test('duplicate or late notifications cannot undo refunds', () => {
  assert.equal(refundState('COMPLETED','PARTIALLY_REFUNDED'),'PARTIALLY_REFUNDED');
  assert.equal(refundState('PARTIALLY_REFUNDED','REVERSED'),'REFUNDED');
  assert.equal(refundState('REFUNDED','PARTIALLY_REFUNDED'),'REFUNDED');
});
