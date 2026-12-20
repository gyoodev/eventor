import type { CustomerEvent, CustomerRequest } from '../types';

export type OpportunitySource = 'events' | 'requests';

export interface OpportunityListing {
  source: OpportunitySource;
  sourceId: string;
  createdAt: string;
  date: string;
  city: string;
  eventType: string;
  guestCount: number;
  services: string[];
  targetBusinessId: string;
  description: string;
  budgetMax: number;
}

// Mirrors functions/marketplace.js so the client fallback and the trigger
// produce the same public document shape.
const EVENT_TYPES = ['Wedding', 'Birthday', 'Corporate Event', 'Corporate', 'Party', 'Baptism', 'Anniversary', 'Conference', 'Other'];
const text = (value: unknown, max = 120) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const validDate = (date: unknown): date is string =>
  typeof date === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) &&
  new Date(date).toISOString().slice(0, 10) === date;

export function eventListing(event: CustomerEvent, createdAt: string): OpportunityListing | null {
  if (!event?.customerId || !validDate(event.date) || event.acceptOffers !== true) return null;
  const services = Array.isArray(event.serviceIds) ? event.serviceIds : [];
  return {
    source: 'events',
    sourceId: event.id,
    createdAt,
    date: event.date,
    city: text(event.city || event.location, 80),
    eventType: EVENT_TYPES.includes(event.eventType) ? event.eventType : 'Other',
    guestCount: Number.isSafeInteger(event.guestCount) ? event.guestCount : 0,
    services: services.map((value) => text(value)).filter(Boolean).slice(0, 80),
    targetBusinessId: '',
    description: '',
    budgetMax: 0,
  };
}

export function requestListing(request: CustomerRequest, createdAt: string): OpportunityListing | null {
  if (!request?.customerId || !validDate(request.date)) return null;
  if (request.generated || !['Published', 'Offers Received'].includes(request.status)) return null;
  if (request.targetBusinessId !== undefined &&
    (typeof request.targetBusinessId !== 'string' || !/^[-A-Za-z0-9_]{1,128}$/.test(request.targetBusinessId))) return null;
  const services = [request.categoryName];
  return {
    source: 'requests',
    sourceId: request.id,
    createdAt,
    date: request.date,
    city: text(request.city, 80),
    eventType: EVENT_TYPES.includes(request.eventType) ? request.eventType : 'Other',
    guestCount: Number.isSafeInteger(request.guestCount) ? request.guestCount : 0,
    services: services.map((value) => text(value)).filter(Boolean).slice(0, 80),
    targetBusinessId: request.targetBusinessId || '',
    description: text(request.requirements, 1800),
    budgetMax: Number.isFinite(request.budgetMax) ? request.budgetMax : 0,
  };
}

/** Matches keyFor(source, id) in functions/payment.js. */
export async function opportunityKey(source: OpportunitySource, sourceId: string): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify([source, sourceId]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
