import { createHash } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CustomerEvent, CustomerRequest } from '../types';

const mocks = vi.hoisted(() => ({
  auth: { currentUser: { uid: 'customer-1' } },
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
  updateDoc: vi.fn(),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
}));

vi.mock('./firebase', () => ({ auth: mocks.auth, googleProvider: {}, db: {} }));
vi.mock('firebase/auth', () => ({
  signInWithPopup: vi.fn(),
  signOut: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  onAuthStateChanged: vi.fn(),
}));
vi.mock('firebase/firestore', () => ({
  onSnapshot: vi.fn(() => () => {}),
  collection: vi.fn((_db: unknown, name: string) => name),
  query: vi.fn(),
  where: vi.fn(),
  limit: vi.fn(),
  getDocs: mocks.getDocs,
  getDoc: mocks.getDoc,
  doc: vi.fn((_db: unknown, name: string, id: string) => `${name}/${id}`),
  setDoc: mocks.setDoc,
  updateDoc: mocks.updateDoc,
  writeBatch: vi.fn(),
  deleteDoc: mocks.deleteDoc,
}));

const hash = (source: string, id: string) =>
  createHash('sha256').update(JSON.stringify([source, id])).digest('hex');

const event: CustomerEvent = {
  id: 'event-lead-1',
  customerId: 'customer-1',
  title: 'Private event',
  eventType: 'Wedding',
  date: '2099-06-18',
  city: 'Sofia',
  guestCount: 100,
  budget: 8000,
  notes: 'Private notes',
  progressPercent: 25,
  tasks: [],
  budgets: [],
  timeline: [],
  acceptOffers: true,
  serviceIds: ['cat-photography'],
};

const request: CustomerRequest = {
  id: 'req-lead-1',
  customerId: 'customer-1',
  customerName: 'Customer',
  customerEmail: 'customer@example.com',
  eventTitle: 'Birthday',
  eventType: 'Birthday',
  categoryName: 'Фотография',
  city: 'Varna',
  date: '2099-07-01',
  guestCount: 30,
  budgetMin: 100,
  budgetMax: 500,
  requirements: 'Portraits',
  status: 'Published',
  createdAt: '2026-12-20',
  offersCount: 0,
  targetBusinessId: 'biz-photo',
};

describe('storage opportunity synchronization', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.assign(globalThis, {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
      },
    });
    mocks.auth.currentUser = { uid: 'customer-1' };
    mocks.setDoc.mockClear();
    mocks.deleteDoc.mockClear();
    mocks.getDocs.mockResolvedValue({ docs: [], empty: true });
  });

  it('publishes and revokes an event opportunity when the customer saves the event', async () => {
    const { storage } = await import('./storageService');
    await storage.persistEvent(event);
    expect(mocks.setDoc).toHaveBeenCalledTimes(2);
    expect(mocks.setDoc.mock.calls[0][0]).toBe('events/event-lead-1');
    expect(mocks.setDoc.mock.calls[1][0]).toBe(`opportunities/${hash('events', event.id)}`);
    expect(mocks.setDoc.mock.calls[1][1]).toMatchObject({
      source: 'events',
      sourceId: event.id,
      services: ['cat-photography'],
      targetBusinessId: '',
    });
    expect(JSON.stringify(mocks.setDoc.mock.calls[1][1])).not.toContain('Private notes');

    await storage.persistEvent({ ...event, acceptOffers: false });
    expect(mocks.deleteDoc).toHaveBeenCalledWith(`opportunities/${hash('events', event.id)}`);
    expect(mocks.setDoc).toHaveBeenCalledTimes(3);
  }, 20000);

  it('publishes a direct request opportunity for the selected business', async () => {
    const { storage } = await import('./storageService');
    await storage.addRequest({
      customerId: request.customerId,
      customerName: request.customerName,
      customerEmail: request.customerEmail,
      eventTitle: request.eventTitle,
      eventType: request.eventType,
      categoryName: request.categoryName,
      city: request.city,
      date: request.date,
      guestCount: request.guestCount,
      budgetMin: request.budgetMin,
      budgetMax: request.budgetMax,
      requirements: request.requirements,
      targetBusinessId: request.targetBusinessId,
    });
    const requestPath = mocks.setDoc.mock.calls.find(([path]) => String(path).startsWith('requests/'))?.[0];
    expect(typeof requestPath).toBe('string');
    const requestId = String(requestPath).slice('requests/'.length);
    const opportunity = mocks.setDoc.mock.calls.find(([path]) => String(path).startsWith('opportunities/'));
    expect(opportunity?.[0]).toBe(`opportunities/${hash('requests', requestId)}`);
    expect(opportunity?.[1]).toMatchObject({
      source: 'requests',
      targetBusinessId: 'biz-photo',
      services: ['Фотография'],
    });
  }, 20000);
});
