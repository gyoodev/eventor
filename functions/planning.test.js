import test from 'node:test';
import assert from 'node:assert/strict';
import { holdDate,estimate,dueReminders,dayInSofia } from './planning.js';

test('one slot, ten minutes, retries do not extend, no takeover while capturing',()=>{
  const slot=holdDate(null,'buyer',100);
  assert.equal(slot.until,600100);
  assert.equal(holdDate(slot,'buyer',9999),slot);
  assert.throws(()=>holdDate(slot,'other',600099));
  assert.equal(holdDate(slot,'other',600100).token,'other');
  for (const state of ['CAPTURING','BOOKED']) assert.throws(()=>holdDate({...slot,state},'other',700000));
});
test('cancellation tiers use Sofia calendar days and only paid deposits',()=>{
  assert.equal(dayInSofia(Date.parse('2027-01-01T22:30:00Z')),'2027-01-02');
  for(const [days,value] of [[31,201.15],[30,100.58],[14,100.58],[13,0],[0,0]]) {
    const eventDate=new Date(Date.UTC(2027,0,1+days)).toISOString().slice(0,10);
    assert.equal(estimate({eventDate,depositAmount:201.15,depositStatus:'PAID'},'2027-01-01').amount,value);
    assert.equal(estimate({eventDate,depositAmount:201.15,depositStatus:'PENDING'},'2027-01-01').amount,0);
  }
  assert.throws(()=>estimate({eventDate:'2026-12-01'},'2027-01-01'));
});
test('reminders honor opt-outs, deadlines, task completion and cancelled bookings',()=>{
  const date='2027-01-02';
  const data=[[date],[{id:'e',tasks:[{id:'t',dueDate:date},{id:'u',completed:true,dueDate:date}]}],
    [{status:'Pending',validUntil:date},{status:'Accepted',validUntil:date}],
    [{status:'CONFIRMED',eventDate:date,depositStatus:'PENDING'},{status:'CANCELLED',eventDate:date,depositStatus:'PAID'}]];
  assert.deepEqual(dueReminders({tasks:true,offers:true,payments:true},...data).map(i=>i.kind),['tasks','offers','payments']);
  assert.deepEqual(dueReminders({tasks:false,offers:false,payments:false},...data),[]);
});
