import { describe,it,expect } from 'vitest';
import { recommendations,guestTotals } from './planning';
import type { Business,CustomerEvent } from '../types';

describe('event planning',()=>{
  it('respects occupied dates, category budgets, location and capacity',()=>{
    const event={date:'2027-05-01',city:'София',guestCount:100,budget:2000,budgets:[{category:'Кетъринг',allocated:600,spent:100}]} as CustomerEvent;
    const business={city:'Sofia',categoryName:'Catering',rating:5,packages:[{price:500,maxGuests:100}]} as Business;
    const vendors=[{...business,id:'busy'},{...business,id:'blocked',blockedDates:[event.date]},
      {...business,id:'small',packages:[{price:100,maxGuests:90}]},{...business,id:'expensive',packages:[{price:501}]},
      {...business,id:'far',city:'Varna'},{...business,id:'local'}] as Business[];
    expect(recommendations(event,vendors,new Set(['busy'])).map(m=>m.b.id)).toEqual(['local','far']);
  });
  it('counts accepted seats only and rounds menu estimates to cents',()=>{
    expect(guestTotals([{status:'yes',count:3},{status:'no',count:1},{status:'waiting',count:2}],17.99))
      .toEqual({confirmed:3,catering:53.97});
  });
});
