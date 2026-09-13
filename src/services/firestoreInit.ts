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
  CATEGORIES,
  SUBSCRIPTION_PLANS,
} from './mockData';

export interface FirestoreInitResult {
  success: boolean;
  message: string;
  counts: Record<string, number>;
  error?: string;
  errorDetails?: string;
}

/**
 * Check if the Firestore database already has taxonomy initialized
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
 * Initialize platform catalog collections in Firestore (Categories taxonomy and Subscription tiers)
 * All user-generated collections (users, events, requests, offers, bookings, etc.) start clean without demo data.
 */
export async function initializeFirestoreCollections(force: boolean = false): Promise<FirestoreInitResult> {
  const counts: Record<string, number> = {
    categories: 0,
    subscriptionPlans: 0,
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
          message: 'Firestore platform taxonomy is already initialized.',
          counts,
        };
      }
    }

    const batch = writeBatch(db);

    // 1. Categories Taxonomy
    CATEGORIES.forEach((cat) => {
      const ref = doc(db, 'categories', cat.id);
      batch.set(ref, cat, { merge: true });
      counts.categories++;
    });

    // 2. Subscription Plans
    SUBSCRIPTION_PLANS.forEach((plan) => {
      const ref = doc(db, 'subscriptionPlans', plan.tier.toLowerCase());
      batch.set(ref, plan, { merge: true });
      counts.subscriptionPlans++;
    });

    // Commit catalog initialization atomically
    await batch.commit();

    return {
      success: true,
      message: `Successfully initialized ${counts.categories} categories and ${counts.subscriptionPlans} subscription plans in Cloud Firestore. User and event collections are ready for real live data.`,
      counts,
    };
  } catch (err: any) {
    console.warn('Failed to initialize Firestore collections:', err);
    const isPermissionError = err?.code === 'permission-denied' || String(err).includes('permission');
    const msg = isPermissionError
      ? 'Firebase Security Rules notice: Cloud Firestore currently requires write permission. To enable seeding, update your Firestore Security Rules in Firebase Console (or deploy firestore.rules).'
      : err?.message || 'Failed to initialize Firestore collections';

    return {
      success: false,
      message: msg,
      error: String(err),
      errorDetails: err?.message || String(err),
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
    console.warn(`Notice fetching ${colName} from Firestore:`, err);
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
 * Ensure platform categories are present and fetch all live collections from Firestore
 */
export async function ensureInitialDeploymentSeededAndFetch() {
  const isInit = await checkFirestoreInitialized();
  if (!isInit) {
    await initializeFirestoreCollections(true);
  }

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
    subscriptionPlans,
    transactions,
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
    fetchCollectionFromFirestore('subscriptionPlans'),
    fetchCollectionFromFirestore('transactions'),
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
    subscriptionPlans,
    transactions,
  };
}
