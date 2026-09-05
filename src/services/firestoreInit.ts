import {
  writeBatch,
  doc,
  collection,
  getDocs,
  limit,
  query,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import {
  INITIAL_USERS,
  CATEGORIES,
  BUSINESSES,
  INITIAL_REQUESTS,
  INITIAL_OFFERS,
  INITIAL_BOOKINGS,
  INITIAL_REVIEWS,
  INITIAL_CONVERSATIONS,
  INITIAL_VERIFICATIONS,
  INITIAL_PROMOTIONS,
  INITIAL_AUDIT_LOGS,
} from './mockData';
import { CustomerEvent } from '../types';

export const INITIAL_EVENTS: CustomerEvent[] = [
  {
    id: 'event-1',
    customerId: 'user-customer',
    title: "Maria & Georgi's Wedding",
    eventType: 'Wedding',
    date: '2027-06-18',
    time: '15:00',
    city: 'Sofia',
    venueName: 'Grand Hotel Millennium Sofia',
    guestCount: 120,
    budget: 15000,
    notes: 'Elegant summer wedding in Sofia. Looking for documentary photography, dynamic DJ setup, floral arch and floral centerpieces.',
    progressPercent: 45,
    tasks: [
      { id: 't-1', title: 'Book Photographer & Videographer', category: 'Photography', completed: true, dueDate: '2026-09-01' },
      { id: 't-2', title: 'Secure Reception Venue', category: 'Venues', completed: true, dueDate: '2026-08-15' },
      { id: 't-3', title: 'Hire Wedding DJ & Sound Engineer', category: 'DJs & Music', completed: true, dueDate: '2026-09-10' },
      { id: 't-4', title: 'Taste Catering Menu & Wine Pairings', category: 'Catering', completed: false, dueDate: '2026-10-15' },
      { id: 't-5', title: 'Choose Floral Concept & Bouquet', category: 'Decor & Floral', completed: false, dueDate: '2026-11-01' },
      { id: 't-6', title: 'Finalize Guest List & Send Invitations', category: 'Planning', completed: false, dueDate: '2027-01-15' },
    ],
    budgets: [
      { id: 'b-1', category: 'Venues', allocated: 5500, spent: 5500 },
      { id: 'b-2', category: 'Catering', allocated: 4000, spent: 0 },
      { id: 'b-3', category: 'Photography', allocated: 1200, spent: 850 },
      { id: 'b-4', category: 'DJs & Music', allocated: 800, spent: 650 },
      { id: 'b-5', category: 'Decor & Floral', allocated: 1500, spent: 0 },
      { id: 'b-6', category: 'Outfits & Rings', allocated: 2000, spent: 500 },
    ],
    timeline: [
      { id: 'tm-1', time: '14:00', title: 'Bridal Preparation & Photography', description: 'Bridal suite getting ready photos with family' },
      { id: 'tm-2', time: '16:00', title: 'Civil Ceremony in Garden Terrace', description: 'Vows exchange and floral arch backdrop' },
      { id: 'tm-3', time: '17:00', title: 'Cocktail Hour & Champagne Welcome', description: 'Acoustic background music and signature cocktails' },
      { id: 'tm-4', time: '18:30', title: 'Grand Dinner Reception', description: '4-course banquet and speeches' },
      { id: 'tm-5', time: '20:30', title: 'First Dance & Party Kickoff', description: 'DJ Pulse set begins' },
      { id: 'tm-6', time: '23:30', title: 'Wedding Cake Cutting & Sparklers', description: 'Terrace sparklers sendoff' },
    ],
  },
];

export interface FirestoreInitResult {
  success: boolean;
  message: string;
  counts: Record<string, number>;
  error?: string;
}

/**
 * Check if the Firestore database already has collections initialized
 */
export async function checkFirestoreInitialized(): Promise<boolean> {
  try {
    const catQuery = query(collection(db, 'categories'), limit(1));
    const catSnapshot = await getDocs(catQuery);
    return !catSnapshot.empty;
  } catch (err) {
    console.warn('Could not inspect Firestore collection status:', err);
    return false;
  }
}

/**
 * Initialize all core collections and seed data in Firestore:
 * - categories
 * - businesses
 * - users
 * - events
 * - requests
 * - offers
 * - bookings
 * - reviews
 * - conversations
 * - verificationApplications
 * - promotions
 * - auditLogs
 */
export async function initializeFirestoreCollections(force: boolean = false): Promise<FirestoreInitResult> {
  const counts: Record<string, number> = {
    categories: 0,
    businesses: 0,
    users: 0,
    events: 0,
    requests: 0,
    offers: 0,
    bookings: 0,
    reviews: 0,
    conversations: 0,
    verificationApplications: 0,
    promotions: 0,
    auditLogs: 0,
  };

  try {
    if (!force) {
      const alreadyInit = await checkFirestoreInitialized();
      if (alreadyInit) {
        return {
          success: true,
          message: 'Firestore is already initialized with collections. Pass force=true to overwrite.',
          counts,
        };
      }
    }

    const batch = writeBatch(db);

    // 1. Categories
    CATEGORIES.forEach((cat) => {
      const ref = doc(db, 'categories', cat.id);
      batch.set(ref, cat, { merge: true });
      counts.categories++;
    });

    // 2. Businesses
    BUSINESSES.forEach((biz) => {
      const ref = doc(db, 'businesses', biz.id);
      batch.set(ref, biz, { merge: true });
      counts.businesses++;
    });

    // 3. Users
    INITIAL_USERS.forEach((usr) => {
      const ref = doc(db, 'users', usr.id);
      batch.set(ref, usr, { merge: true });
      counts.users++;
    });

    // 4. Events
    INITIAL_EVENTS.forEach((ev) => {
      const ref = doc(db, 'events', ev.id);
      batch.set(ref, ev, { merge: true });
      counts.events++;
    });

    // 5. Requests
    INITIAL_REQUESTS.forEach((req) => {
      const ref = doc(db, 'requests', req.id);
      batch.set(ref, req, { merge: true });
      counts.requests++;
    });

    // 6. Offers
    INITIAL_OFFERS.forEach((off) => {
      const ref = doc(db, 'offers', off.id);
      batch.set(ref, off, { merge: true });
      counts.offers++;
    });

    // 7. Bookings
    INITIAL_BOOKINGS.forEach((bk) => {
      const ref = doc(db, 'bookings', bk.id);
      batch.set(ref, bk, { merge: true });
      counts.bookings++;
    });

    // 8. Reviews
    INITIAL_REVIEWS.forEach((rev) => {
      const ref = doc(db, 'reviews', rev.id);
      batch.set(ref, rev, { merge: true });
      counts.reviews++;
    });

    // 9. Conversations & Messages
    INITIAL_CONVERSATIONS.forEach((conv) => {
      const ref = doc(db, 'conversations', conv.id);
      batch.set(ref, conv, { merge: true });
      counts.conversations++;
    });

    // 10. Verification Applications
    INITIAL_VERIFICATIONS.forEach((ver) => {
      const ref = doc(db, 'verificationApplications', ver.id);
      batch.set(ref, ver, { merge: true });
      counts.verificationApplications++;
    });

    // 11. Promotions
    INITIAL_PROMOTIONS.forEach((promo) => {
      const ref = doc(db, 'promotions', promo.id);
      batch.set(ref, promo, { merge: true });
      counts.promotions++;
    });

    // 12. Audit Logs
    INITIAL_AUDIT_LOGS.forEach((log) => {
      const ref = doc(db, 'auditLogs', log.id);
      batch.set(ref, log, { merge: true });
      counts.auditLogs++;
    });

    // Commit all operations atomically
    await batch.commit();

    const totalDocs = Object.values(counts).reduce((a, b) => a + b, 0);

    return {
      success: true,
      message: `Successfully initialized ${totalDocs} documents across 12 collections in Cloud Firestore.`,
      counts,
    };
  } catch (err: any) {
    console.error('Failed to initialize Firestore collections:', err);
    return {
      success: false,
      message: err.message || 'Failed to initialize Firestore collections',
      error: String(err),
      counts,
    };
  }
}

/**
 * Fetch all documents from a specific Firestore collection
 */
export async function fetchCollectionFromFirestore<T = any>(colName: string): Promise<T[]> {
  try {
    const snap = await getDocs(collection(db, colName));
    return snap.docs.map((d) => d.data() as T);
  } catch (err) {
    console.warn(`Error fetching ${colName} from Firestore:`, err);
    return [];
  }
}

/**
 * Sync a single document to Firestore
 */
export async function syncDocToFirestore(colName: string, id: string, data: any): Promise<void> {
  try {
    await setDoc(doc(db, colName, id), data, { merge: true });
  } catch (err) {
    console.warn(`Error syncing doc ${id} to ${colName} in Firestore:`, err);
  }
}

/**
 * Auto-seed on first deployment if collections are empty, then fetch all live collections from Firestore
 */
export async function ensureInitialDeploymentSeededAndFetch() {
  const isInit = await checkFirestoreInitialized();
  if (!isInit) {
    console.log('⚡ First deployment detected: auto-seeding Cloud Firestore collections with demo data...');
    await initializeFirestoreCollections(true);
  }

  console.log('📡 Fetching demo data from Firestore collections...');
  const [
    categories,
    businesses,
    users,
    events,
    requests,
    offers,
    bookings,
    reviews,
    conversations,
    verificationApplications,
    promotions,
    auditLogs,
  ] = await Promise.all([
    fetchCollectionFromFirestore('categories'),
    fetchCollectionFromFirestore('businesses'),
    fetchCollectionFromFirestore('users'),
    fetchCollectionFromFirestore('events'),
    fetchCollectionFromFirestore('requests'),
    fetchCollectionFromFirestore('offers'),
    fetchCollectionFromFirestore('bookings'),
    fetchCollectionFromFirestore('reviews'),
    fetchCollectionFromFirestore('conversations'),
    fetchCollectionFromFirestore('verificationApplications'),
    fetchCollectionFromFirestore('promotions'),
    fetchCollectionFromFirestore('auditLogs'),
  ]);

  return {
    categories,
    businesses,
    users,
    events,
    requests,
    offers,
    bookings,
    reviews,
    conversations,
    verificationApplications,
    promotions,
    auditLogs,
  };
}
