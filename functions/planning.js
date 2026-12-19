import { check } from './payment.js';

export const holdDuration = 600000;
export const dayInSofia = time => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Sofia', year:'numeric', month:'2-digit', day:'2-digit',
}).format(time);

export function holdDate(slot, token, now) {
  if (!slot || (slot.state === 'HELD' && slot.until <= now)) {
    return { token, state: 'HELD', until: now + holdDuration };
  }
  check(slot.state === 'HELD' && slot.token === token);
  return slot;
}

export function estimate(booking, today) {
  const days = (Date.parse(booking.eventDate) - Date.parse(today)) / 86400000;
  check(Number.isInteger(days) && days >= 0);
  const percent = days > 30 ? 100 : days >= 14 ? 50 : 0;
  const amount = booking.depositStatus === 'PAID' ? Math.round(booking.depositAmount * percent) / 100 : 0;
  return { days, percent, amount };
}

export function dueReminders(prefs, dates, events, offers, bookings) {
  const result = [];
  const add = (kind, id, date, label, link) => {
    if (prefs[kind] && dates.includes(date)) result.push({kind,id,date,label:String(label).slice(0,120),link});
  };
  for (const event of events) {
    if (!Array.isArray(event.tasks)) continue;
    for (const task of event.tasks) {
      if (task && !task.completed) add('tasks',`${event.id}:${task.id}`,task.dueDate,task.title,`/events/${encodeURIComponent(event.id)}?tab=checklist`);
    }
  }
  for (const o of offers) {
    if (o.status === 'Pending') add('offers',o.id,String(o.validUntil).slice(0,10),o.businessName,'/customer/offers');
  }
  for (const b of bookings) {
    if (b.status !== 'CONFIRMED' || !['PAID','PENDING'].includes(b.depositStatus)) continue;
    if (b.depositStatus === 'PENDING' || b.remainingBalance > 0) {
      add('payments',b.id,b.paymentDueDate || b.eventDate,b.businessName,'/customer/bookings');
    }
  }
  return result;
}
