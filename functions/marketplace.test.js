import test from 'node:test';
import assert from 'node:assert/strict';
import {listing,submitProposal,proposalFields} from './marketplace.js';

const event={customerId:'owner',date:'2099-01-01',city:'Sofia',eventType:'Wedding',guestCount:50,
  acceptOffers:true,serviceIds:['cat-photo'],title:'Private title',notes:'private',customerEmail:'private',tasks:['private']};
const input={opportunityId:'a',businessId:'vendor',date:event.date,price:200,durationHours:2,
  description:'Photos',includedServices:['Retouch'],paymentTerms:'20%',validUntil:'2098-12-01'};

test('only selected listing fields are shared and event visibility is revocable',()=>{
  const row=listing('events','e',event,'today');
  assert.deepEqual(row.services,['cat-photo']);
  assert.doesNotMatch(JSON.stringify(row),/private|owner/i);
  for(const acceptOffers of [false,undefined])assert.equal(listing('events','e',{...event,acceptOffers}),null);
  assert.equal(listing('requests','r',{...event,status:'Cancelled'}),null);
  assert.equal(listing('requests','r',{...event,status:'Published',generated:true}),null);
  assert.equal(listing('requests','r',{...event,status:'Published',targetBusinessId:'  '}),null);
});

test('proposal validates dates, price and inclusions',()=>{
  for(const change of [{price:-1},{validUntil:'2100-01-01'},{validUntil:'2020-01-01'},{includedServices:[]},{description:' '}]){
    assert.throws(()=>proposalFields({...input,...change},event.date,'2026-01-01'));
  }
});

function fixture(){
  const docs=new Map([['events/e',event],['opportunities/a',listing('events','e',event,'today')],
    ['businesses/vendor',{organizationId:'v',categoryId:'cat-photo',categoryName:'Photography',name:'Studio'}]]);
  const db={doc:path=>({path}),collection:name=>({doc:id=>({path:`${name}/${id||'new'}`,id:id||'new'})})};
  const write=(ref,row)=>docs.set(ref.path,row);
  const tx={get:async ref=>({data:()=>docs.get(ref.path),exists:docs.has(ref.path)}),create:write,set:write,update:write};
  return {docs,send:(uid='v',changes={})=>submitProposal(db,tx,{uid},{...input,...changes})};
}

test('proposal uses the authenticated vendor, creates one request per category and notifies the customer',async()=>{
  const {docs,send}=fixture();
  await assert.rejects(send('other'));
  const {id}=await send();
  const offer=docs.get(`offers/${id}`);
  assert.equal(offer.businessName,'Studio');
  assert.equal(offer.requestEventTitle,'Wedding');
  assert.equal(docs.get('notifications/new').userId,'owner');
  await assert.rejects(send());
  docs.set('businesses/another',{...docs.get('businesses/vendor'),organizationId:'another'});
  const second=await send('another',{businessId:'another'});
  assert.equal(docs.get(`offers/${second.id}`).requestId,offer.requestId);
  assert.equal(docs.get(`requests/${offer.requestId}`).offersCount,2);
  docs.get('businesses/vendor').categoryId='cat-film';
  await assert.rejects(send());
});

test('stale listings, occupied dates and someone else’s direct inquiry cannot be used',async()=>{
  const {docs,send}=fixture();
  docs.set('events/e',{...event,acceptOffers:false});
  await assert.rejects(send());
  const request={...event,categoryName:'Photography',targetBusinessId:'other',status:'Published'};
  docs.set('requests/r',request);
  docs.set('opportunities/a',listing('requests','r',request,'today'));
  await assert.rejects(send());
  request.targetBusinessId='vendor';
  docs.set('opportunities/a',listing('requests','r',request,'today'));
  docs.get('businesses/vendor').blockedDates=[event.date];
  await assert.rejects(send());
  docs.get('businesses/vendor').blockedDates=[];
  const {id}=await send();
  assert.equal(docs.get(`offers/${id}`).requestId,'r');
});
