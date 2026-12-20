import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { CustomerEvent, CustomerRequest } from '../types';
import { eventListing, opportunityKey, requestListing } from './opportunityListing';

const event: CustomerEvent = {
  id: 'event-1',
  customerId: 'customer-1',
  title: 'Private title',
  eventType: 'Wedding',
  date: '2099-06-18',
  city: 'Sofia',
  guestCount: 120,
  budget: 9000,
  notes: 'Private notes',
  progressPercent: 25,
  tasks: [],
  budgets: [],
  timeline: [],
  acceptOffers: true,
  serviceIds: ['cat-photography', ' cat-venues ', ''],
};

describe('client opportunity listings', () => {
  it('publishes only the public-safe event fields with the backend document key', async () => {
    const row = eventListing(event, '2026-12-20T10:00:00.000Z');
    expect(row).toEqual({
      source: 'events',
      sourceId: 'event-1',
      createdAt: '2026-12-20T10:00:00.000Z',
      date: '2099-06-18',
      city: 'Sofia',
      eventType: 'Wedding',
      guestCount: 120,
      services: ['cat-photography', 'cat-venues'],
      targetBusinessId: '',
      description: '',
      budgetMax: 0,
    });
    expect(JSON.stringify(row)).not.toMatch(/Private|customer-1|notes|title/i);
    expect(await opportunityKey('events', 'event-1')).toBe(
      createHash('sha256').update(JSON.stringify(['events', 'event-1'])).digest('hex'),
    );
  });

  it('stays private when offers are disabled or the date is invalid', () => {
    expect(eventListing({ ...event, acceptOffers: false }, 'now')).toBeNull();
    expect(eventListing({ ...event, acceptOffers: undefined }, 'now')).toBeNull();
    expect(eventListing({ ...event, date: '2099-02-30' }, 'now')).toBeNull();
    expect(eventListing({ ...event, serviceIds: undefined }, 'now')?.services).toEqual([]);
  });

  it('publishes published requests with their direct recipient', () => {
    const request: CustomerRequest = {
      id: 'req-1',
      customerId: 'customer-1',
      customerName: 'Private customer',
      customerEmail: 'private@example.com',
      eventTitle: 'Private request title',
      eventType: 'Birthday',
      categoryName: 'Photography',
      city: 'Varna',
      date: '2099-07-01',
      guestCount: 40,
      budgetMin: 200,
      budgetMax: 900,
      requirements: 'Outdoor coverage',
      status: 'Published',
      createdAt: '2026-12-20',
      offersCount: 0,
      targetBusinessId: 'biz-photo',
    };
    const row = requestListing(request, '2026-12-20T10:00:00.000Z');
    expect(row).toMatchObject({
      source: 'requests',
      sourceId: 'req-1',
      services: ['Photography'],
      targetBusinessId: 'biz-photo',
      description: 'Outdoor coverage',
      budgetMax: 900,
    });
    expect(JSON.stringify(row)).not.toMatch(/Private|private@example/);
    expect(requestListing({ ...request, generated: true }, 'now')).toBeNull();
    expect(requestListing({ ...request, status: 'Cancelled' }, 'now')).toBeNull();
    expect(requestListing({ ...request, targetBusinessId: 'bad id' }, 'now')).toBeNull();
  });

  it('falls back to the event location and tolerates malformed service lists', () => {
    expect(eventListing({ ...event, city: '', location: 'Plovdiv' }, 'now')?.city).toBe('Plovdiv');
    expect(eventListing({ ...event, serviceIds: ['cat-photography', 42 as unknown as string] }, 'now')?.services)
      .toEqual(['cat-photography']);
  });
});
