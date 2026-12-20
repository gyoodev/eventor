import {
  Business,
  CustomerEvent,
  CustomerRequest,
  BusinessOffer,
  Booking,
  Conversation,
  NotificationItem,
  VerificationApplication,
  PromotionItem,
  User,
  Role,
  Review,
  Category,
  SubscriptionPlan,
  AuditLogItem,
  PlatformSettings,
  EmailTemplate,
  NavMenuItem,
  RequestStatus,
  PayoutRequest,
  BankDetails,
  ProposalTemplate,
  Transaction,
  SiteContent,
} from '../types';
import {
  CATEGORIES,
  SUBSCRIPTION_PLANS,
  DEFAULT_NAV_MENU,
} from './mockData';
import { DEFAULT_SITE_CONTENT, mergeSiteContent } from './siteContentDefaults';
import { calculateDepositQuote, roundMoney } from './payments/pricing';
import {
  ensureInitialDeploymentSeededAndFetch,
  syncDocToFirestore,
  initializeFirestoreCollections,
  FirestoreInitResult,
  fetchFirestoreDashboardData,
  FirestoreDashboardData,
} from './firestoreInit';
import {
  eventListing,
  requestListing,
  opportunityKey,
  type OpportunityListing,
  type OpportunitySource,
} from './opportunityListing';
import {
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, db } from './firebase';
import {
  onSnapshot,
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  writeBatch,
  deleteDoc,
  Unsubscribe,
} from 'firebase/firestore';

/**
 * Removes the legacy plaintext session cookie used by older builds.
 * Session state now lives in Firebase Auth (IndexedDB) + cached profile only,
 * so no auth data is exposed to non-HttpOnly cookie readers.
 */
function removeLegacySessionCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = 'eventor_session_user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax';
}

/**
 * Safely read and parse a JSON value from localStorage.
 * Corrupt or manually edited entries must never crash a page render.
 */
function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || parsed === undefined) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

/** Safely write a JSON value to localStorage, ignoring quota / privacy errors. */
function writeJson(key: string, value: unknown): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn(`Could not persist ${key}:`, err);
    return false;
  }
}

type Listener = () => void;

interface DebounceOptions {
  leading?: boolean;
  trailing?: boolean;
  maxWait?: number;
}

class StorageService {
  private listeners: Set<Listener> = new Set();
  private firestoreSyncStatus: 'idle' | 'syncing' | 'synced' | 'fallback' = 'idle';
  private realtimeListenersAttached = false;
  private userListenersUnsubscribe: Unsubscribe[] = [];
  private notifyTimeout: NodeJS.Timeout | null = null;
  // Avoid rewriting unchanged public listings when unrelated plan fields change.
  private syncedOpportunities: Map<string, string> = new Map();
  private opportunityQueue: Promise<void> = Promise.resolve();

  constructor() {
    removeLegacySessionCookie();
    this.checkAndPurgeDemoData();
    this.initAuthObserver();
    this.setupRealtimeFirestoreListeners();
  }

  /**
   * One-time check to completely purge all legacy demo data from the user's localStorage
   */
  private checkAndPurgeDemoData() {
    if (typeof window === 'undefined') return;
    const PURGE_KEY = 'ep_purged_demo_v5';
    if (!localStorage.getItem(PURGE_KEY)) {
      console.log('🧹 Purging all legacy demo data from local storage...');
      const keysToClear = [
        'ep_users',
        'ep_current_user',
        'ep_businesses',
        'ep_events',
        'ep_requests',
        'ep_offers',
        'ep_bookings',
        'ep_conversations',
        'ep_notifications',
        'ep_verifications',
        'ep_promotions',
        'ep_reviews',
        'ep_audit_logs',
        'ep_favorites',
        'ep_initialized',
      ];
      keysToClear.forEach((k) => localStorage.removeItem(k));
      localStorage.setItem(PURGE_KEY, 'true');
    }
  }

  /**
   * Listen to Firebase Auth state to maintain current user profile from Firestore
   */
  private initAuthObserver() {
    if (typeof window === 'undefined') return;

    onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
      if (fbUser) {
        try {
          const currentLocal = this.getCurrentUser();
          const uDoc = await getDoc(doc(db, 'users', fbUser.uid));
          let user: User;
          if (uDoc.exists()) {
            user = uDoc.data() as User;
          } else {
            // Never derive privileged roles from an email string or local cache.
            // Admin access must be granted in the users/{uid} document or via a
            // custom claim set by a trusted backend.
            //
            // Local data is only reused when it belongs to the same email, so a
            // previous account's profile cannot leak into the new session.
            const sameAccount = !!currentLocal && currentLocal.email === fbUser.email;
            const displayName =
              fbUser.displayName || fbUser.email?.split('@')[0] || 'User';
            user = {
              id: fbUser.uid,
              name: displayName,
              email: fbUser.email || '',
              role: 'CUSTOMER',
              avatar:
                fbUser.photoURL ||
                (sameAccount ? currentLocal?.avatar : undefined) ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  displayName
                )}&background=0D8DB8&color=fff&bold=true`,
              city: (sameAccount ? currentLocal?.city : undefined) || 'Sofia',
              phone: fbUser.phoneNumber || (sameAccount ? currentLocal?.phone : undefined) || '',
            };
            await setDoc(doc(db, 'users', fbUser.uid), user, { merge: true });
          }
          this.setCurrentUser(user);
          this.setupUserRealtimeListeners(user);
        } catch (err) {
          console.warn('Notice fetching current user doc from Firestore:', err);
        }
      } else {
        this.clearUserRealtimeListeners();
        // Only clear if no offline session across storage tiers
        const local = this.getCurrentUser();
        if (local) {
          // Keep active local session across browser reopen
        }
      }
    });
  }

  public getFirestoreSyncStatus() {
    return this.firestoreSyncStatus;
  }

  public subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    // Clear any existing timeout
    if (this.notifyTimeout) {
      clearTimeout(this.notifyTimeout);
      this.notifyTimeout = null;
    }
    
    // Debounce notifications - wait a small amount to batch multiple updates
    this.notifyTimeout = setTimeout(() => {
      this.listeners.forEach((fn) => fn());
      this.notifyTimeout = null;
    }, 50); // 50ms debounce window
  }

  /**
   * Setup real-time listeners for platform collections
   */
  public businessesReady=false;
  public businessesFailed=false;
  public setupRealtimeFirestoreListeners() {
    if (this.realtimeListenersAttached || typeof window === 'undefined') return;
    this.realtimeListenersAttached = true;

    try {
      // 1. Categories
      onSnapshot(
        collection(db, 'categories'),
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as Category);
          if (items.length > 0) {
            localStorage.setItem('ep_categories', JSON.stringify(items));
          } else {
            localStorage.setItem('ep_categories', JSON.stringify(CATEGORIES));
          }
          this.notify();
        },
        (err) => console.warn('Real-time categories listener:', err.message)
      );

      // 2. Businesses
      onSnapshot(
        collection(db, 'businesses'),
        {includeMetadataChanges:true},
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as Business);
          if(!snapshot.metadata.fromCache)this.businessesReady=true;
          localStorage.setItem('ep_businesses', JSON.stringify(items));
          this.notify();
        },
        (err) => {this.businessesFailed=true;this.notify();console.warn('Real-time businesses listener:', err.message)}
      );

      // 3. Reviews
      onSnapshot(
        collection(db, 'reviews'),
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as Review);
          localStorage.setItem('ep_reviews', JSON.stringify(items));
          this.notify();
        },
        (err) => console.warn('Real-time reviews listener:', err.message)
      );

      // 4. Subscription Plans
      onSnapshot(
        collection(db, 'subscriptionPlans'),
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as SubscriptionPlan);
          if (items.length > 0) {
            localStorage.setItem('ep_subscription_plans', JSON.stringify(items));
          } else {
            localStorage.setItem('ep_subscription_plans', JSON.stringify(SUBSCRIPTION_PLANS));
          }
          this.notify();
        },
        (err) => console.warn('Real-time subscriptionPlans listener:', err.message)
      );

      // 5. Promotions
      onSnapshot(
        collection(db, 'promotions'),
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as PromotionItem);
          localStorage.setItem('ep_promotions', JSON.stringify(items));
          this.notify();
        },
        (err) => console.warn('Real-time promotions listener:', err.message)
      );

      // 6. Navigation menu (admin editable, public read)
      onSnapshot(
        collection(db, 'navMenu'),
        (snapshot) => {
          if (!snapshot.empty) {
            const items = snapshot.docs.map((d) => d.data() as NavMenuItem);
            items.sort((a, b) => a.order - b.order);
            localStorage.setItem('ep_nav_menu', JSON.stringify(items));
            this.notify();
          }
        },
        (err) => console.warn('Real-time navMenu listener:', err.message)
      );

      // 7. Site content: global blocks, footer and brand copy
      onSnapshot(
        doc(db, 'settings', 'siteContent'),
        (snapshot) => {
          if (snapshot.exists()) {
            const content = mergeSiteContent(snapshot.data() as Partial<SiteContent>);
            localStorage.setItem('ep_site_content', JSON.stringify(content));
            this.notify();
          }
        },
        (err) => console.warn('Real-time siteContent listener:', err.message)
      );
    } catch (err) {
      console.warn('Realtime listeners initialization:', err);
    }
  }

  /**
   * Setup user-scoped listeners once a user is authenticated
   */
  private prevStorageData: Map<string, string> = new Map();

  private enqueueOpportunitySync(source: OpportunitySource, sourceId: string, listing: OpportunityListing | null): Promise<void> {
    const task = async () => {
      const key = `${source}:${sourceId}`;
      const signature = listing ? JSON.stringify({ ...listing, createdAt: '' }) : 'deleted';
      if (this.syncedOpportunities.get(key) === signature) return;
      try {
        const ref = doc(db, 'opportunities', await opportunityKey(source, sourceId));
        if (listing) await setDoc(ref, JSON.parse(JSON.stringify(listing)));
        else await deleteDoc(ref);
        this.syncedOpportunities.set(key, signature);
      } catch (err) {
        // The backend trigger remains authoritative when the client is not
        // allowed to publish directly yet (e.g. rules not redeployed).
        console.warn(`Opportunity sync ${key}:`, err);
      }
    };
    this.opportunityQueue = this.opportunityQueue.then(task, task);
    return this.opportunityQueue;
  }

  private syncEventOpportunity(event: CustomerEvent): Promise<void> {
    return this.enqueueOpportunitySync('events', event.id, eventListing(event, new Date().toISOString()));
  }

  private syncRequestOpportunity(request: CustomerRequest): Promise<void> {
    return this.enqueueOpportunitySync('requests', request.id, requestListing(request, new Date().toISOString()));
  }

  private syncSnapshotOpportunities(source: OpportunitySource, rows: (CustomerEvent | CustomerRequest)[]) {
    const now = new Date().toISOString();
    for (const row of rows) {
      if (!row?.id) continue;
      if (source === 'events') this.enqueueOpportunitySync(source, row.id, eventListing(row as CustomerEvent, now));
      else this.enqueueOpportunitySync(source, row.id, requestListing(row as CustomerRequest, now));
    }
  }

  public setupUserRealtimeListeners(user: User) {
    this.clearUserRealtimeListeners();
    if (typeof window === 'undefined') return;

    try {
      // 1. Events for this user (or all events if admin)
      const eventsRef = collection(db, 'events');
      const eventsQuery = user.role === 'ADMIN' ? eventsRef : query(eventsRef, where('customerId', '==', user.id));
      const unsubEvents = onSnapshot(
        eventsQuery,
        (snapshot) => {
          const items = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }) as CustomerEvent);
          this.syncSnapshotOpportunities('events', items);
          const newData = JSON.stringify(items);
          if (this.prevStorageData.get('ep_events') !== newData) {
            localStorage.setItem('ep_events', newData);
            this.prevStorageData.set('ep_events', newData);
            this.notify();
          }
        },
        (err) => console.warn('User events listener:', err.message)
      );
      this.userListenersUnsubscribe.push(unsubEvents);

      // 2. Requests for this user (or broadcast requests for business/admin)
      const requestsRef = collection(db, 'requests');
      const requestsQuery = user.role === 'ADMIN' ? requestsRef : query(requestsRef, where('customerId', '==', user.id));
      const streams = new Map<string, Unsubscribe>();
      const received = new Map<string,BusinessOffer[]>();
      const storeOffers=()=>{
        const offers=[...received.values()].flat().sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
        localStorage.setItem('ep_offers',JSON.stringify(offers));
        this.notify();
      };
      this.userListenersUnsubscribe.push(()=>streams.forEach(stop=>stop()));
      const unsubRequests = onSnapshot(
        requestsQuery,
        (snapshot) => {
          const items = snapshot.docs.map((d) => ({ ...d.data(), id: d.data().id || d.id }) as CustomerRequest);
          this.syncSnapshotOpportunities('requests', items);
          if(user.role!=='ADMIN'){
            // A request-specific query also covers offers created before the new business panel.
            const ids=new Set(snapshot.docs.map(d=>d.id));
            for(const [id,stop] of streams) if(!ids.has(id)){stop();streams.delete(id);received.delete(id);}
            for(const id of ids) if(!streams.has(id)){
              streams.set(id,onSnapshot(query(collection(db,'offers'),where('requestId','==',id)),snap=>{
                received.set(id,snap.docs.map(d=>d.data() as BusinessOffer));
                storeOffers();
              },err=>console.warn('Request offers:',err.message)));
            }
            storeOffers();
          }
          const newData = JSON.stringify(items);
          if (this.prevStorageData.get('ep_requests') !== newData) {
            localStorage.setItem('ep_requests', newData);
            this.prevStorageData.set('ep_requests', newData);
            this.notify();
          }
        },
        (err) => console.warn('User requests listener:', err.message)
      );
      this.userListenersUnsubscribe.push(unsubRequests);

      const userBiz = user.role.startsWith('BUSINESS') ? this.getBusinessForUser(user.id) : undefined;
      const bizId = userBiz?.id || `biz-${user.id}`;

      // 3. Bookings for this user
      const bookingsRef = collection(db, 'bookings');
      const bookingsQuery =
        user.role === 'CUSTOMER'
          ? query(bookingsRef, where('customerId', '==', user.id))
          : user.role.startsWith('BUSINESS')
            ? query(bookingsRef, where('businessId', '==', bizId))
            : bookingsRef;
      const unSubBookings = onSnapshot(
        bookingsQuery,
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as Booking);
          const newData = JSON.stringify(items);
          if (this.prevStorageData.get('ep_bookings') !== newData) {
            localStorage.setItem('ep_bookings', newData);
            this.prevStorageData.set('ep_bookings', newData);
            this.notify();
          }
        },
        (err) => console.warn('User bookings listener:', err.message)
      );
      this.userListenersUnsubscribe.push(unSubBookings);

      // 4. Users collection if admin
      if (user.role === 'ADMIN') {
        const unSubUsers = onSnapshot(
          collection(db, 'users'),
          (snapshot) => {
            const items = snapshot.docs.map((d) => d.data() as User);
            const newData = JSON.stringify(items);
            if (this.prevStorageData.get('ep_users') !== newData) {
              localStorage.setItem('ep_users', newData);
              this.prevStorageData.set('ep_users', newData);
              this.notify();
            }
          },
          (err) => console.warn('Admin users listener:', err.message)
        );
        this.userListenersUnsubscribe.push(unSubUsers);
      }

      // 5. Transactions collection
      const txRef = collection(db, 'transactions');
      const txQuery =
        user.role === 'ADMIN'
          ? txRef
          : user.role.startsWith('BUSINESS')
            ? query(txRef, where('businessId', '==', bizId))
            : query(txRef, where('customerId', '==', user.id));
      const unSubTx = onSnapshot(
        txQuery,
        (snapshot) => {
          const items = snapshot.docs.map((d) => d.data() as Transaction);
          const newData = items.length > 0 ? JSON.stringify(items) : '';
          if (this.prevStorageData.get('ep_transactions') !== newData) {
            localStorage.setItem('ep_transactions', newData);
            this.prevStorageData.set('ep_transactions', newData);
            this.notify();
          }
        },
        (err) => console.warn('Transactions listener:', err.message)
      );
      this.userListenersUnsubscribe.push(unSubTx);

      // 6. Real-time In-App Notifications
      const notifsRef = collection(db, 'notifications');
      const notifsQuery = user.role === 'ADMIN' ? notifsRef : query(notifsRef, where('userId', '==', user.id));
      const unsubNotifs = onSnapshot(
        notifsQuery,
        (snapshot) => {
          const remoteItems = snapshot.docs.map((d) => d.data() as NotificationItem);
          const localItems = this.getNotifications();
          const mergedMap = new Map<string, NotificationItem>();
          localItems.forEach((item) => mergedMap.set(item.id, item));
          remoteItems.forEach((item) => mergedMap.set(item.id, item));
          const sorted = Array.from(mergedMap.values()).sort((a, b) =>
            (b.createdAt || '').localeCompare(a.createdAt || '')
          );
          const newData = JSON.stringify(sorted);
          if (this.prevStorageData.get('ep_notifications') !== newData) {
            localStorage.setItem('ep_notifications', newData);
            this.prevStorageData.set('ep_notifications', newData);
            this.notify();
          }
        },
        (err) => console.warn('Real-time notifications listener:', err.message)
      );
      this.userListenersUnsubscribe.push(unsubNotifs);
    } catch (err) {
      console.warn('Error configuring user-scoped listeners:', err);
    }
  }

  private clearUserRealtimeListeners() {
    this.prevStorageData.clear();
    this.syncedOpportunities.clear();
    this.userListenersUnsubscribe.forEach((unsub) => {
      try {
        unsub();
      } catch { }
    });
    this.userListenersUnsubscribe = [];
  }

  public async syncWithFirestore() {
    if (this.firestoreSyncStatus === 'syncing') return;
    this.firestoreSyncStatus = 'syncing';

    try {
      const data = await ensureInitialDeploymentSeededAndFetch();

      // Batch all localStorage updates in a single operation
      const updates: [string, string][] = [];

      if (data.categories && data.categories.length > 0) {
        updates.push(['ep_categories', JSON.stringify(data.categories)]);
      }
      if (data.businesses && !this.businessesReady) {
        updates.push(['ep_businesses', JSON.stringify(data.businesses)]);
      }
      const admin=this.getCurrentUser()?.role==='ADMIN';
      if (admin && data.events) {
        updates.push(['ep_events', JSON.stringify(data.events)]);
      }
      if (admin && data.requests) {
        updates.push(['ep_requests', JSON.stringify(data.requests)]);
      }
      if (admin && data.offers) {
        updates.push(['ep_offers', JSON.stringify(data.offers)]);
      }
      if (admin && data.bookings) {
        updates.push(['ep_bookings', JSON.stringify(data.bookings)]);
      }
      if (data.reviews) {
        updates.push(['ep_reviews', JSON.stringify(data.reviews)]);
      }
      if (data.conversations) {
        updates.push(['ep_conversations', JSON.stringify(data.conversations)]);
      }
      if (data.verificationApplications) {
        updates.push(['ep_verifications', JSON.stringify(data.verificationApplications)]);
      }
      if (data.promotions) {
        updates.push(['ep_promotions', JSON.stringify(data.promotions)]);
      }
      if (data.users) {
        updates.push(['ep_users', JSON.stringify(data.users)]);
      }
      if (data.subscriptionPlans && data.subscriptionPlans.length > 0) {
        updates.push(['ep_subscription_plans', JSON.stringify(data.subscriptionPlans)]);
      }
      if (data.auditLogs) {
        updates.push(['ep_audit_logs', JSON.stringify(data.auditLogs)]);
      }
      if ((data as any).transactions) {
        updates.push(['ep_transactions', JSON.stringify((data as any).transactions)]);
      }

      // Apply all updates at once
      updates.forEach(([key, value]) => {
        try {
          localStorage.setItem(key, value);
        } catch { }
      });

      this.firestoreSyncStatus = 'synced';
      // Notify after all updates are applied
      this.notify();
      console.log('✅ Real data sync complete from Cloud Firestore collections!');
    } catch (err) {
      console.warn('⚠️ Firestore sync notice:', err);
      this.firestoreSyncStatus = 'fallback';
      this.notify();
    }
  }

  public async seedFirestoreCollections(force: boolean = true): Promise<FirestoreInitResult> {
    const res = await initializeFirestoreCollections(force);
    await this.syncWithFirestore();
    return res;
  }

  public async fetchFirestoreDashboardData(): Promise<FirestoreDashboardData> {
    const data = await fetchFirestoreDashboardData();
    if (data.categories && data.categories.length > 0) {
      localStorage.setItem('ep_categories', JSON.stringify(data.categories));
    }
    if (data.businesses) {
      localStorage.setItem('ep_businesses', JSON.stringify(data.businesses));
    }
    if (data.events) {
      localStorage.setItem('ep_events', JSON.stringify(data.events));
    }
    if (data.requests) {
      localStorage.setItem('ep_requests', JSON.stringify(data.requests));
    }
    if (data.offers) {
      localStorage.setItem('ep_offers', JSON.stringify(data.offers));
    }
    if (data.bookings) {
      localStorage.setItem('ep_bookings', JSON.stringify(data.bookings));
    }
    if (data.reviews) {
      localStorage.setItem('ep_reviews', JSON.stringify(data.reviews));
    }
    if (data.conversations) {
      localStorage.setItem('ep_conversations', JSON.stringify(data.conversations));
    }
    if (data.verificationApplications) {
      localStorage.setItem('ep_verifications', JSON.stringify(data.verificationApplications));
    }
    if (data.promotions) {
      localStorage.setItem('ep_promotions', JSON.stringify(data.promotions));
    }
    if (data.users) {
      localStorage.setItem('ep_users', JSON.stringify(data.users));
    }
    if (data.subscriptionPlans && data.subscriptionPlans.length > 0) {
      localStorage.setItem('ep_subscription_plans', JSON.stringify(data.subscriptionPlans));
    }
    if (data.auditLogs) {
      localStorage.setItem('ep_audit_logs', JSON.stringify(data.auditLogs));
    }
    if (data.transactions) {
      localStorage.setItem('ep_transactions', JSON.stringify(data.transactions));
    }
    this.firestoreSyncStatus = 'synced';
    this.notify();
    return data;
  }

  // --- Current User & Authentication (Multi-Tier Session Resilience) ---
  private isValidUser(u: unknown): u is User {
    return Boolean(
      u &&
        typeof u === 'object' &&
        typeof (u as User).id === 'string' &&
        typeof (u as User).email === 'string'
    );
  }

  public getCurrentUser(): User | null {
    if (typeof window === 'undefined') return null;

    let user: User | null = null;

    // Tier 1: localStorage (Standard persistent storage)
    const rawLocal = localStorage.getItem('ep_current_user');
    if (rawLocal && rawLocal !== 'null') {
      try {
        const parsed = JSON.parse(rawLocal);
        if (this.isValidUser(parsed)) {
          user = parsed as User;
        }
      } catch { }
    }

    // Tier 2: sessionStorage (Survives in-tab reloads & tab duplicates)
    if (!user) {
      try {
        const rawSession = sessionStorage.getItem('ep_session_user');
        if (rawSession && rawSession !== 'null') {
          const parsed = JSON.parse(rawSession);
          if (this.isValidUser(parsed)) {
            user = parsed as User;
          }
        }
      } catch { }
    }

    // Tier 3 intentionally removed: the legacy plaintext session cookie was
    // readable by any script and offered no real security benefit.

    // If user was restored from sessionStorage, rehydrate the cache tier.
    if (user) {
      try {
        const serialized = JSON.stringify(user);
        if (localStorage.getItem('ep_current_user') !== serialized) {
          localStorage.setItem('ep_current_user', serialized);
        }
      } catch { }
    }

    return user;
  }

  public setCurrentUser(user: User | null) {
    if (typeof window === 'undefined') return;

    if (user) {
      if (this.isValidUser(user)) {
        const serialized = JSON.stringify(user);
        try {
          localStorage.setItem('ep_current_user', serialized);
          sessionStorage.setItem('ep_session_user', serialized);
        } catch { }
      }
    } else {
      try {
        localStorage.removeItem('ep_current_user');
        sessionStorage.removeItem('ep_session_user');
        removeLegacySessionCookie();
      } catch { }
    }
    this.notify();
  }

  public isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  public async login(email: string, password?: string): Promise<{ success: boolean; user?: User; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      if (password) {
        const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
        const uid = cred.user.uid;
        const snap = await getDoc(doc(db, 'users', uid));
        let user: User;
        if (snap.exists()) {
          user = snap.data() as User;
        } else {
          user = {
            id: uid,
            email: normalizedEmail,
            name: cred.user.displayName || normalizedEmail.split('@')[0],
            role: 'CUSTOMER',
            city: 'Sofia',
            avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
              normalizedEmail.split('@')[0]
            )}&background=0D8DB8&color=fff&bold=true`,
          };
          await setDoc(doc(db, 'users', uid), user, { merge: true });
        }
        this.setCurrentUser(user);
        this.setupUserRealtimeListeners(user);
        if (user.role === 'ADMIN') {
          this.logAdminAction('ADMIN_LOGIN', `Security Portal (${user.email})`, 'SUCCESS', 'Admin authenticated via email & password');
        }
        this.notify();
        return { success: true, user };
      }

      return {
        success: false,
        error: 'Моля въведете парола.',
      };
    } catch (err: any) {
      // SECURITY: never fall back to matching a local user by email alone.
      // Doing so bypassed the password entirely and allowed account takeover.
      let errorMsg = 'Невалиден имейл или парола. Моля проверете данните си.';
      if (err.code === 'auth/user-not-found') {
        errorMsg = 'Невалиден имейл или парола.';
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        errorMsg = 'Невалидна парола или данни за вход.';
      } else if (err.code === 'auth/too-many-requests') {
        errorMsg = 'Твърде много опити. Опитайте отново след няколко минути.';
      } else if (err.code === 'auth/network-request-failed') {
        errorMsg = 'Проблем с мрежата. Проверете връзката си.';
      }
      return { success: false, error: errorMsg };
    }
  }

  /**
   * Sends a Firebase password reset email. The response is intentionally
   * generic so the UI cannot be used to enumerate registered accounts.
   */
  public async requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return { success: false, error: 'Моля въведете валиден имейл адрес.' };
    }
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      return { success: true };
    } catch (err: any) {
      if (err?.code === 'auth/too-many-requests') {
        return { success: false, error: 'Твърде много опити. Опитайте отново по-късно.' };
      }
      // Do not reveal whether the account exists.
      return { success: true };
    }
  }

  /**
   * Server-verified admin check used by the admin route guard.
   * Local storage can be edited by the user, so the role is re-read from
   * Firestore before any admin surface is rendered.
   */
  public async verifyAdminRole(): Promise<boolean> {
    const current = this.getCurrentUser();
    if (!current) return false;
    try {
      // Custom claims are set by a trusted backend and are the strongest signal.
      const token = await auth.currentUser?.getIdTokenResult();
      if (token?.claims?.admin === true || token?.claims?.role === 'ADMIN') {
        return true;
      }
      const snap = await getDoc(doc(db, 'users', current.id));
      return snap.exists() && (snap.data() as User).role === 'ADMIN';
    } catch {
      return false;
    }
  }

  public async register(userData: {
    name: string;
    email: string;
    password?: string;
    role?: Role;
    city?: string;
    phone?: string;
  }): Promise<{ success: boolean; user?: User; error?: string }> {
    const normalizedEmail = userData.email.trim().toLowerCase();

    if (!userData.password || userData.password.length < 8) {
      return {
        success: false,
        error: 'Паролата трябва да съдържа поне 8 символа.',
      };
    }

    // Public sign-up can only create customer or business-owner accounts.
    const safeRole: Role =
      userData.role === 'BUSINESS_OWNER' || userData.role === 'BUSINESS'
        ? 'BUSINESS_OWNER'
        : 'CUSTOMER';

    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        userData.password
      );
      const uid = cred.user.uid;
      const newUser: User = {
        id: uid,
        name: userData.name.trim(),
        email: normalizedEmail,
        role: safeRole,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(
          userData.name
        )}&background=0D8DB8&color=fff&bold=true`,
        city: userData.city || 'Sofia',
        phone: userData.phone || '',
      };

      await setDoc(doc(db, 'users', uid), newUser, { merge: true });
      this.setCurrentUser(newUser);
      this.setupUserRealtimeListeners(newUser);
      this.notify();
      return { success: true, user: newUser };
    } catch (err: any) {
      console.warn('Registration error:', err);
      let errorMsg = 'Възникна грешка при регистрацията.';
      if (err.code === 'auth/email-already-in-use') {
        errorMsg = 'Вече съществува регистриран профил с този имейл адрес. Моля, влезте в профила си.';
      } else if (err.code === 'auth/weak-password') {
        errorMsg = 'Паролата трябва да бъде поне 8 символа.';
      } else if (err.code === 'auth/email-already-in-use') {
        errorMsg = 'Вече съществува регистриран профил с този имейл адрес. Моля, влезте в профила си.';
      } else if (err.code === 'auth/too-many-requests') {
        errorMsg = 'Твърде много опити. Опитайте отново по-късно.';
      } else if (err.message) {
        errorMsg = err.message;
      }
      return { success: false, error: errorMsg };
    }
  }

  public async authenticateWithGoogle(
    preferredRole: Role = 'CUSTOMER'
  ): Promise<{ success: boolean; user?: User; error?: string; isNewUser?: boolean }> {
    const safeRole: Role =
      preferredRole === 'BUSINESS_OWNER' || preferredRole === 'BUSINESS'
        ? 'BUSINESS_OWNER'
        : 'CUSTOMER';
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const email = (googleUser.email || '').trim().toLowerCase();
      const name = googleUser.displayName || email.split('@')[0] || 'Google User';
      const avatar =
        googleUser.photoURL ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D8DB8&color=fff&bold=true`;
      const uid = googleUser.uid;

      const snap = await getDoc(doc(db, 'users', uid));
      let user: User;
      let isNewUser = false;

      if (snap.exists()) {
        user = snap.data() as User;
        if (googleUser.photoURL && user.avatar !== googleUser.photoURL) {
          user.avatar = googleUser.photoURL;
          await setDoc(doc(db, 'users', uid), { avatar: user.avatar }, { merge: true });
        }
      } else {
        isNewUser = true;
        user = {
          id: uid,
          name,
          email,
          role: safeRole,
          avatar,
          city: 'Sofia',
          phone: googleUser.phoneNumber || '',
        };
        await setDoc(doc(db, 'users', uid), user, { merge: true });
      }

      this.setCurrentUser(user);
      this.setupUserRealtimeListeners(user);
      if (user.role === 'ADMIN') {
        this.logAdminAction('ADMIN_LOGIN', `Security Portal (${user.email})`, 'SUCCESS', 'Admin authenticated via Google OAuth SSO');
      }
      this.notify();
      return { success: true, user, isNewUser };
    } catch (err: any) {
      console.warn('Firebase Google Sign-In notice:', err);
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        return { success: false, error: 'Влизането с Google беше прекратено.' };
      }
      return { success: false, error: err?.message || 'Google sign-in error.' };
    }
  }

  public logout(): void {
    try {
      signOut(auth).catch(() => { });
    } catch { }
    this.clearUserRealtimeListeners();
    this.setCurrentUser(null);
    localStorage.removeItem('ep_current_user');
    sessionStorage.removeItem('ep_session_user');
    removeLegacySessionCookie();
    localStorage.removeItem('ep_events');
    localStorage.removeItem('ep_requests');
    localStorage.removeItem('ep_bookings');
    localStorage.removeItem('ep_offers');
    localStorage.removeItem('ep_conversations');
    this.notify();
  }

  public updateUser(user: User) {
    if (this.getCurrentUser()?.id === user.id) {
      this.setCurrentUser(user);
    }
    const users = this.getUsers().map((u) => (u.id === user.id ? user : u));
    localStorage.setItem('ep_users', JSON.stringify(users));
    syncDocToFirestore('users', user.id, user);
    this.notify();
  }

  public deleteUser(userId: string): void {
    const users = this.getUsers().filter((u) => u.id !== userId);
    localStorage.setItem('ep_users', JSON.stringify(users));
    deleteDoc(doc(db, 'users', userId)).catch((e) => console.warn('deleteDoc user:', e));
    this.notify();
  }

  // --- Categories ---
  public getCategories(): Category[] {
    const raw = localStorage.getItem('ep_categories');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((cat: Category) => {
            const def = CATEGORIES.find((c) => c.id === cat.id || c.slug === cat.slug);
            return {
              ...def,
              ...cat,
              nameBg: cat.nameBg || def?.nameBg || cat.name,
              nameEn: cat.nameEn || def?.nameEn || cat.name,
              descriptionBg: cat.descriptionBg || def?.descriptionBg || cat.description,
              descriptionEn: cat.descriptionEn || def?.descriptionEn || cat.description,
            };
          });
        }
      } catch (e) { }
    }
    localStorage.setItem('ep_categories', JSON.stringify(CATEGORIES));
    return CATEGORIES;
  }

  public async fetchCategories(): Promise<Category[]> {
    try {
      const snap = await getDocs(collection(db, 'categories'));
      const items = snap.docs.map((d) => d.data() as Category);
      if (items.length > 0) {
        localStorage.setItem('ep_categories', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getCategories();
    } catch (err) {
      console.warn('fetchCategories notice:', err);
      return this.getCategories();
    }
  }

  public saveCategory(category: Category): void {
    const categories = this.getCategories();
    const index = categories.findIndex((c) => c.id === category.id);
    if (index >= 0) {
      categories[index] = category;
    } else {
      categories.push(category);
    }
    localStorage.setItem('ep_categories', JSON.stringify(categories));
    syncDocToFirestore('categories', category.id, category);
    this.logAdminAction('CATEGORY_UPDATE', `Category: ${category.nameBg || category.name}`, 'SUCCESS', `Saved category details: ${category.slug}`);
    this.notify();
  }

  public deleteCategory(categoryId: string): void {
    const categories = this.getCategories().filter((c) => c.id !== categoryId);
    localStorage.setItem('ep_categories', JSON.stringify(categories));
    deleteDoc(doc(db, 'categories', categoryId)).catch((e) => console.warn('deleteDoc category:', e));
    this.logAdminAction('CATEGORY_DELETE', `Category ID: ${categoryId}`, 'SUCCESS', `Deleted category`);
    this.notify();
  }

  public resetCategories(): void {
    localStorage.setItem('ep_categories', JSON.stringify(CATEGORIES));
    CATEGORIES.forEach((cat) => {
      syncDocToFirestore('categories', cat.id, cat);
    });
    this.logAdminAction('CATEGORIES_RESET', 'Default Categories', 'SUCCESS', 'Reset all categories to default seed');
    this.notify();
  }

  // --- Navigation Menu (CMS) ---
  public getNavigationMenu(): NavMenuItem[] {
    const raw = localStorage.getItem('ep_nav_menu');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.sort((a, b) => a.order - b.order);
        }
      } catch (e) { }
    }
    localStorage.setItem('ep_nav_menu', JSON.stringify(DEFAULT_NAV_MENU));
    return DEFAULT_NAV_MENU;
  }

  public async fetchNavigationMenu(): Promise<NavMenuItem[]> {
    try {
      const snap = await getDocs(collection(db, 'navMenu'));
      const items = snap.docs.map((d) => d.data() as NavMenuItem);
      if (items.length > 0) {
        items.sort((a, b) => a.order - b.order);
        localStorage.setItem('ep_nav_menu', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getNavigationMenu();
    } catch (err) {
      console.warn('fetchNavigationMenu notice:', err);
      return this.getNavigationMenu();
    }
  }

  public saveNavMenuItem(item: NavMenuItem): void {
    const items = this.getNavigationMenu();
    const index = items.findIndex((i) => i.id === item.id);
    if (index >= 0) {
      items[index] = item;
    } else {
      items.push(item);
    }
    items.sort((a, b) => a.order - b.order);
    localStorage.setItem('ep_nav_menu', JSON.stringify(items));
    syncDocToFirestore('navMenu', item.id, item);
    this.logAdminAction('NAV_MENU_UPDATE', `Menu Item: ${item.labelBg}`, 'SUCCESS', `Saved navigation menu item: ${item.path}`);
    this.notify();
  }

  public deleteNavMenuItem(itemId: string): void {
    const items = this.getNavigationMenu().filter((i) => i.id !== itemId);
    localStorage.setItem('ep_nav_menu', JSON.stringify(items));
    deleteDoc(doc(db, 'navMenu', itemId)).catch((e) => console.warn('deleteDoc navMenu:', e));
    this.logAdminAction('NAV_MENU_DELETE', `Menu Item ID: ${itemId}`, 'SUCCESS', `Deleted navigation menu item`);
    this.notify();
  }

  public resetNavigationMenu(): void {
    localStorage.setItem('ep_nav_menu', JSON.stringify(DEFAULT_NAV_MENU));
    DEFAULT_NAV_MENU.forEach((item) => {
      syncDocToFirestore('navMenu', item.id, item);
    });
    this.logAdminAction('NAV_MENU_RESET', 'Default Menu', 'SUCCESS', 'Reset navigation menu items to defaults');
    this.notify();
  }

  /**
   * Move a navigation item inside its own group and persist the new order.
   * Used by the admin CMS for drag-free reordering (up/down controls).
   */
  public moveNavMenuItem(itemId: string, direction: 'up' | 'down'): void {
    const items = this.getNavigationMenu();
    const current = items.find((i) => i.id === itemId);
    if (!current) return;
    const groupItems = items
      .filter((i) => i.group === current.group)
      .sort((a, b) => a.order - b.order || a.labelBg.localeCompare(b.labelBg));
    const index = groupItems.findIndex((i) => i.id === itemId);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= groupItems.length) return;

    const reordered = [...groupItems];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    reordered.forEach((item, idx) => {
      const updated = { ...item, order: idx + 1 };
      const globalIndex = items.findIndex((i) => i.id === item.id);
      if (globalIndex >= 0) items[globalIndex] = updated;
      syncDocToFirestore('navMenu', updated.id, updated);
    });
    localStorage.setItem('ep_nav_menu', JSON.stringify(items));
    this.logAdminAction('NAV_MENU_REORDER', `Menu Group: ${current.group}`, 'SUCCESS', `Moved "${current.labelBg}" ${direction}`);
    this.notify();
  }

  // --- Site Content (global blocks, navigation labels, footer CMS) ---
  public getSiteContent(): SiteContent {
    const raw = localStorage.getItem('ep_site_content');
    if (raw) {
      try {
        return mergeSiteContent(JSON.parse(raw) as Partial<SiteContent>);
      } catch {
        // fall through to defaults
      }
    }
    return DEFAULT_SITE_CONTENT;
  }

  public saveSiteContent(content: SiteContent): void {
    const updated: SiteContent = {
      ...content,
      version: content.version || 1,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    localStorage.setItem('ep_site_content', JSON.stringify(updated));
    syncDocToFirestore('settings', 'siteContent', updated);
    this.logAdminAction(
      'SITE_CONTENT_UPDATE',
      'Global blocks & footer',
      'SUCCESS',
      'Updated editable site content from the admin CMS'
    );
    this.notify();
  }

  public resetSiteContent(): void {
    localStorage.setItem('ep_site_content', JSON.stringify(DEFAULT_SITE_CONTENT));
    syncDocToFirestore('settings', 'siteContent', DEFAULT_SITE_CONTENT);
    this.logAdminAction('SITE_CONTENT_RESET', 'Global blocks & footer', 'SUCCESS', 'Restored default site content');
    this.notify();
  }

  // --- Users ---
  public getUsers(): User[] {
    const parsed = readJson<User[]>('ep_users', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public async fetchUsers(): Promise<User[]> {
    try {
      const snap = await getDocs(collection(db, 'users'));
      const items = snap.docs.map((d) => d.data() as User);
      localStorage.setItem('ep_users', JSON.stringify(items));
      this.notify();
      return items;
    } catch (err) {
      console.warn('fetchUsers notice:', err);
      return this.getUsers();
    }
  }

  // --- Businesses ---
  public getBusinesses(): Business[] {
    const parsed = readJson<Business[]>('ep_businesses', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public async fetchBusinesses(): Promise<Business[]> {
    try {
      const snap = await getDocs(collection(db, 'businesses'));
      const items = snap.docs.map((d) => d.data() as Business);
      localStorage.setItem('ep_businesses', JSON.stringify(items));
      this.notify();
      return items;
    } catch (err) {
      console.warn('fetchBusinesses notice:', err);
      return this.getBusinesses();
    }
  }

  public getBusinessBySlug(slug: string): Business | undefined {
    if (!slug) return this.getActiveBusiness();
    const list = this.getBusinesses();
    const found = list.find((b) => b.slug === slug || b.id === slug);
    if (found) return found;

    const active = this.getActiveBusiness();
    if (active && (active.slug === slug || active.id === slug || slug === 'biz-1' || slug === 'current')) {
      return active;
    }

    return list[0] || active;
  }

  /**
   * Check if a specific user owns a customized business profile (not the fallback biz-1)
   */
  public hasBusiness(userId?: string): boolean {
    if (!userId) {
      const current = this.getCurrentUser();
      userId = current?.id;
    }
    if (!userId) return false;
    const list = this.getBusinesses();
    return list.some(
      (b) =>
        (b.organizationId === userId || b.id === userId) &&
        b.id !== 'biz-1'
    );
  }

  /**
   * Get the custom business owned by a specific user
   */
  public getBusinessForUser(userId?: string): Business | undefined {
    if (!userId) {
      const current = this.getCurrentUser();
      userId = current?.id;
    }
    if (!userId) return undefined;
    const list = this.getBusinesses();
    return list.find(
      (b) =>
        (b.organizationId === userId || b.id === userId) &&
        b.id !== 'biz-1'
    );
  }

  /**
   * Create a new business profile and persist to Firestore + localStorage
   */
  public async createBusiness(business: Business) {
    const user=this.getCurrentUser();
    if(!user||user.id!==business.organizationId)throw Error('Missing owner');
    const batch=writeBatch(db);
    batch.set(doc(db,'businesses',business.id),JSON.parse(JSON.stringify(business)));
    if(user.role==='CUSTOMER'){
      user.role='BUSINESS_OWNER';
      batch.update(doc(db,'users',user.id),{role:user.role});
    }
    await batch.commit();
    this.setCurrentUser(user);
    const list = this.getBusinesses().filter((b) => b.id !== business.id);
    list.unshift(business);
    localStorage.setItem('ep_businesses', JSON.stringify(list));
    this.setupUserRealtimeListeners(user);
    this.logAdminAction('BUSINESS_CREATE', `Business: ${business.name}`, 'SUCCESS', `Created new business profile`);
    this.notify();
  }

  public updateBusiness(business: Business) {
    const list = this.getBusinesses().map((b) => (b.id === business.id ? business : b));
    if (!list.some((b) => b.id === business.id)) {
      list.push(business);
    }
    localStorage.setItem('ep_businesses', JSON.stringify(list));
    syncDocToFirestore('businesses', business.id, business);
    this.notify();
  }

  public getActiveBusiness(): Business {
    const businesses = this.getBusinesses();
    const currentUser = this.getCurrentUser();

    // 1. First priority: Business explicitly owned by current user
    if (currentUser?.id) {
      const userBiz = businesses.find(
        (b) =>
          (b.organizationId === currentUser.id || b.id === currentUser.id) &&
          b.id !== 'biz-1'
      );
      if (userBiz) return userBiz;
    }

    // 2. Second priority: Match by name if any (excluding biz-1)
    if (currentUser?.name) {
      const foundByName = businesses.find(
        (b) => b.name.toLowerCase() === currentUser.name.toLowerCase() && b.id !== 'biz-1'
      );
      if (foundByName) return foundByName;
    }

    // 3. Third priority: Pre-seeded biz-1
    const fallbackBiz = businesses.find((b) => b.id === 'biz-1');
    if (fallbackBiz) return fallbackBiz;

    if (businesses.length > 0) return businesses[0];

    const fallback: Business = {
      id: 'biz-1',
      organizationId: 'org-1',
      name: currentUser?.name || 'Lumina Wedding Photography',
      slug: 'lumina-photo',
      tagline: 'Professional Photography & Videography',
      description: 'Top event and wedding services provider in Bulgaria.',
      categoryId: 'photography',
      categoryName: 'Фотография',
      city: 'София',
      serviceRadiusKm: 50,
      coverImage: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80',
      logoImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      rating: 4.9,
      reviewCount: 24,
      startingPrice: 650,
      verified: true,
      responseTimeMin: 20,
      languages: ['Bulgarian', 'English'],
      packages: [
        {
          id: 'pkg-default-1',
          name: 'Пълен сватбен ден (Full Day)',
          price: 1850,
          durationHours: 10,
          description: 'Цялостно непрекъснато фотозаснемане с 2 фотографа и дрон.',
          features: ['10 часа заснемане', '2 фотографа', 'Дрон кадри', '500+ обработени кадъра'],
        },
        {
          id: 'pkg-default-2',
          name: 'Стандартен пакет (Standard)',
          price: 950,
          durationHours: 6,
          description: 'Професионално заснемане на ритуал и празнична част.',
          features: ['6 часа заснемане', '300+ обработени кадъра', 'Онлайн галерия'],
        },
      ],
      portfolio: [
        {
          id: 'pf-1',
          url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80',
          caption: 'Сватбена фотосесия в планината',
          category: 'Wedding',
        },
        {
          id: 'pf-2',
          url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&auto=format&fit=crop&q=80',
          caption: 'Изнесен градински ритуал',
          category: 'Wedding',
        },
      ],
      services: ['Сватбена фотография', 'Дрон кадри', 'Фотокниги'],
      about: 'Професионално студио с над 8 години опит в сватбената и събитийна индустрия.',
      faqs: [],
      blockedDates: [],
      subscriptionTier: 'Pro',
    };

    const currentList = this.getBusinesses();
    if (!currentList.some((b) => b.id === fallback.id)) {
      currentList.push(fallback);
      localStorage.setItem('ep_businesses', JSON.stringify(currentList));
    }

    return fallback;
  }

  // --- Events ---
  public getEvents(): CustomerEvent[] {
    const raw = localStorage.getItem('ep_events');
    if (raw !== null) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { }
    }
    const defaultEvents = DEFAULT_INITIAL_EVENTS;
    localStorage.setItem('ep_events', JSON.stringify(defaultEvents));
    return defaultEvents;
  }

  public async fetchEvents(customerId?: string): Promise<CustomerEvent[]> {
    try {
      const targetId = customerId || this.getCurrentUser()?.id;
      let snap;
      if (targetId) {
        const q = query(collection(db, 'events'), where('customerId', '==', targetId));
        snap = await getDocs(q);
      } else {
        snap = await getDocs(collection(db, 'events'));
      }
      const items = snap.docs.map((d) => d.data() as CustomerEvent);
      if (items.length > 0) {
        localStorage.setItem('ep_events', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getEvents();
    } catch (err) {
      console.warn('fetchEvents notice:', err);
      return this.getEvents();
    }
  }

  public getEventById(id: string): CustomerEvent | undefined {
    if (!id || id === 'new') return undefined;
    const events = this.getEvents();
    return events.find((e) => e.id === id || e.id.toLowerCase() === id.toLowerCase());
  }

  public async persistEvent(event: CustomerEvent) {
    if (!auth.currentUser || auth.currentUser.uid!==event.customerId) throw Error('Sign in required');
    await setDoc(doc(db,'events',event.id),JSON.parse(JSON.stringify(event)));
    await this.syncEventOpportunity(event);
    const list=this.getEvents().filter(e=>e.id!==event.id);
    localStorage.setItem('ep_events',JSON.stringify([event,...list]));
    this.notify();
  }

  public saveEvent(event: CustomerEvent): boolean {
    const currentUser = this.getCurrentUser();
    if (!currentUser) {
      console.warn('Guests cannot create or save events. Please sign in or register.');
      return false;
    }

    const list = this.getEvents();
    const index = list.findIndex((e) => e.id === event.id);
    const previous = index >= 0 ? list[index] : undefined;
    const updated = index >= 0 ? event : { ...event, customerId: currentUser.id };
    if (index >= 0) {
      list[index] = updated;
    } else {
      list.unshift(updated);
    }
    localStorage.setItem('ep_events', JSON.stringify(list));
    const listingFields = (e: CustomerEvent) => JSON.stringify([e.acceptOffers, e.date, e.city, e.location, e.eventType, e.guestCount, e.serviceIds]);
    void syncDocToFirestore('events', event.id, updated).then(async () => {
      if (!previous || listingFields(previous) !== listingFields(updated)) {
        await this.syncEventOpportunity(updated);
      }
    });
    this.notify();
    return true;
  }

  public deleteEvent(eventId: string): void {
    const list = this.getEvents().filter((e) => e.id !== eventId);
    localStorage.setItem('ep_events', JSON.stringify(list));
    void this.enqueueOpportunitySync('events', eventId, null).then(() =>
      deleteDoc(doc(db, 'events', eventId)).catch((e) => console.warn('deleteDoc event:', e))
    );
    this.notify();
  }

  // --- Requests ---
  public getRequests(): CustomerRequest[] {
    const raw = localStorage.getItem('ep_requests');
    if (raw !== null) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { }
    }
    if (this.getCurrentUser()) return [];
    localStorage.setItem('ep_requests', JSON.stringify(DEFAULT_INITIAL_REQUESTS));
    return DEFAULT_INITIAL_REQUESTS;
  }

  public async fetchRequests(): Promise<CustomerRequest[]> {
    try {
      const user=this.getCurrentUser();
      if(!user)return [];
      const ref=collection(db,'requests');
      const snap = await getDocs(user.role==='ADMIN'?ref:query(ref,where('customerId','==',user.id)));
      const items = snap.docs.map((d) => d.data() as CustomerRequest);
      if (items.length > 0) {
        localStorage.setItem('ep_requests', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getRequests();
    } catch (err) {
      console.warn('fetchRequests notice:', err);
      return this.getRequests();
    }
  }

  public async addRequest(request: Omit<CustomerRequest, 'id' | 'createdAt' | 'offersCount' | 'status'>) {
    const newReq: CustomerRequest = {
      ...request,
      id: `req-${crypto.randomUUID()}`,
      status: 'Published',
      createdAt: new Date().toISOString().split('T')[0],
      offersCount: 0,
    };
    await setDoc(doc(db,'requests',newReq.id),JSON.parse(JSON.stringify(newReq)));
    await this.syncRequestOpportunity(newReq);
    const list = this.getRequests().filter(r=>r.id!==newReq.id);
    list.unshift(newReq);
    localStorage.setItem('ep_requests', JSON.stringify(list));

    this.notify();
    return newReq;
  }

  public getUserRequests(userId?: string, userEmail?: string): CustomerRequest[] {
    const all = this.getRequests();
    // Without an identity, callers (admin/business browsing) get the full list.
    if (!userId && !userEmail) return all;
    // SECURITY: never fall back to "all" requests when a user filter is active —
    // that leaked other customers' requests into a user's dashboard.
    return all.filter(
      (r) =>
        (userId && r.customerId === userId) ||
        (userEmail && r.customerEmail?.toLowerCase() === userEmail.toLowerCase())
    );
  }

  public async deleteRequest(requestId: string) {
    await this.enqueueOpportunitySync('requests', requestId, null);
    await deleteDoc(doc(db,'requests',requestId));
    const list = this.getRequests().filter((r) => r.id !== requestId);
    localStorage.setItem('ep_requests', JSON.stringify(list));
    const offers = this.getOffers().filter((o) => o.requestId !== requestId);
    localStorage.setItem('ep_offers', JSON.stringify(offers));
    this.notify();
  }

  public async updateRequestStatus(requestId: string, status: RequestStatus) {
    await updateDoc(doc(db,'requests',requestId),{status});
    const list = this.getRequests();
    const target = list.find((r) => r.id === requestId);
    if (target) {
      target.status = status;
      localStorage.setItem('ep_requests', JSON.stringify(list));
      await this.syncRequestOpportunity(target);
      this.notify();
    }
  }

  public getRequestOffers(requestId: string): BusinessOffer[] {
    return this.getOffers().filter((o) => o.requestId === requestId);
  }

  // --- Offers ---
  public getOffers(): BusinessOffer[] {
    const raw = localStorage.getItem('ep_offers');
    if (raw !== null) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) { }
    }
    if(this.getCurrentUser())return [];
    localStorage.setItem('ep_offers', JSON.stringify(DEFAULT_INITIAL_OFFERS));
    return DEFAULT_INITIAL_OFFERS;
  }

  public async fetchOffers(): Promise<BusinessOffer[]> {
    if(this.getCurrentUser()?.role!=='ADMIN')return this.getOffers();
    try {
      const snap = await getDocs(collection(db, 'offers'));
      const items = snap.docs.map((d) => d.data() as BusinessOffer);
      localStorage.setItem('ep_offers', JSON.stringify(items));
      this.notify();
      return items;
    } catch (err) {
      console.warn('fetchOffers notice:', err);
      return this.getOffers();
    }
  }

  public addOffer(offer: Omit<BusinessOffer, 'id' | 'createdAt' | 'status'>) {
    const newOffer: BusinessOffer = {
      ...offer,
      id: `off-${Date.now()}`,
      status: 'Pending',
      createdAt: new Date().toISOString().split('T')[0],
    };
    const list = this.getOffers();
    list.unshift(newOffer);
    localStorage.setItem('ep_offers', JSON.stringify(list));
    syncDocToFirestore('offers', newOffer.id, newOffer);

    // Update request count
    const requests = this.getRequests();
    const req = requests.find((r) => r.id === offer.requestId);
    if (req) {
      req.offersCount += 1;
      req.status = 'Offers Received';
      localStorage.setItem('ep_requests', JSON.stringify(requests));
      syncDocToFirestore('requests', req.id, req);

      if (req.customerId) {
        this.addNotification({
          userId: req.customerId,
          title: `Нова оферта от ${offer.businessName}`,
          message: `Получихте оферта за €${offer.price} по запитване "${req.eventTitle}".`,
          type: 'offer',
          link: '/offers',
        });
      }
    }

    this.notify();
    return newOffer;
  }

  public acceptOffer(
    offerId: string,
    paymentDetails?: {
      paypalTransactionId?: string;
      paypalOrderId?: string;
      paypalCaptureId?: string;
      purchaseDescription?: string;
      depositAmount?: number;
      platformFee?: number;
      paymentMethod?: 'PAYPAL' | 'CASH' | 'CARD';
      fundingSource?: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD' | 'CASH_ON_DELIVERY';
      grossAmount?: number;
      netAmount?: number;
      /** True when the payment was produced by demo/simulation mode. */
      isDemo?: boolean;
    }
  ) {
    if (!paymentDetails?.isDemo && paymentDetails?.paymentMethod !== 'CASH') return null;
    const offers = this.getOffers();
    const target = offers.find((o) => o.id === offerId);
    if (!target) return null;

    // Idempotency: an accepted offer must never create a second booking or
    // charge record (e.g. double click / retry after a network hiccup).
    const existingBooking = this.getBookings().find((b) => b.offerId === target.id);
    if (existingBooking) return existingBooking;

    // Amounts are derived from the canonical pricing rules on the offer price.
    // Client-supplied deposit / fee values are display hints only.
    let quote;
    try {
      quote = calculateDepositQuote(target.price, { channel: paymentDetails?.paymentMethod === 'CASH' ? 'cash' : 'online' });
    } catch (err) {
      console.warn('acceptOffer: refusing invalid offer price', err);
      return null;
    }

    target.status = 'Accepted';
    localStorage.setItem('ep_offers', JSON.stringify(offers));

    const isCash = paymentDetails?.paymentMethod === 'CASH';
    const isDemo = Boolean(paymentDetails?.isDemo);
    const isPendingDeposit = isCash || isDemo;
    const isCard = paymentDetails?.paymentMethod === 'CARD' || paymentDetails?.fundingSource === 'CARD';
    const storedPaymentMethod: 'CASH' | 'CARD' | 'PAYPAL' = isCash ? 'CASH' : isCard ? 'CARD' : 'PAYPAL';
    const calculatedDeposit = quote.depositAmount;
    const calculatedFee = quote.platformFee;
    const generatedTxId =
      paymentDetails?.paypalTransactionId ||
      (isCash ? `CASH-EVT-${Date.now().toString().slice(-8)}` : isCard ? `CARD-EVT-${Date.now().toString().slice(-8)}` : `PAYID-EVT-${Date.now().toString().slice(-8)}`);
    const defaultDescription =
      paymentDetails?.purchaseDescription ||
      (isCash
        ? `В брой / На място: Резервация за "${target.requestEventTitle}" на ${target.requestDate}. Изпълнител: ${target.businessName}`
        : `20% Reservation Deposit: ${target.businessName} for "${target.requestEventTitle}" on ${target.requestDate}`);
    const description = isDemo && !defaultDescription.startsWith('[DEMO]') ? `[DEMO] ${defaultDescription}` : defaultDescription;

    const currentUser = this.getCurrentUser();

    // Create Booking
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      eventId: target.requestId || 'event-current',
      eventTitle: target.requestEventTitle,
      customerId: currentUser?.id || 'customer-anonymous',
      customerName: currentUser?.name || 'Customer',
      customerEmail: currentUser?.email || 'customer@eventor.bg',
      businessId: target.businessId,
      businessName: target.businessName,
      businessLogo: target.businessLogo,
      businessCategory: target.requestCategory,
      offerId: target.id,
      totalAmount: target.price,
      depositAmount: calculatedDeposit,
      remainingBalance: quote.balanceDueLater,
      platformFee: calculatedFee,
      status: 'CONFIRMED',
      eventDate: target.requestDate,
      serviceSummary: target.description.slice(0, 80) + '...',
      createdAt: new Date().toISOString().split('T')[0],
      paidAt: isPendingDeposit ? undefined : new Date().toISOString().split('T')[0],
      paymentMethod: storedPaymentMethod,
      paypalTransactionId: generatedTxId,
      paypalOrderId: paymentDetails?.paypalOrderId,
      paypalCaptureId: paymentDetails?.paypalCaptureId,
      purchaseDescription: description,
      depositStatus: isPendingDeposit ? 'PENDING' : 'PAID',
      depositPaidAt: isPendingDeposit ? undefined : new Date().toISOString(),
    };

    const bookings = this.getBookings();
    bookings.unshift(newBooking);
    localStorage.setItem('ep_bookings', JSON.stringify(bookings));

    // Create Transaction Record
    this.createTransaction({
      bookingId: newBooking.id,
      eventId: newBooking.eventId,
      offerId: target.id,
      customerId: newBooking.customerId,
      customerName: newBooking.customerName,
      customerEmail: newBooking.customerEmail,
      businessId: newBooking.businessId,
      businessName: newBooking.businessName,
      amount: calculatedDeposit,
      grossAmount: calculatedDeposit,
      platformFee: calculatedFee,
      netAmount: roundMoney(calculatedDeposit - calculatedFee),
      currency: 'EUR',
      type: 'DEPOSIT',
      paymentMethod: storedPaymentMethod,
      fundingSource: paymentDetails?.fundingSource,
      status: isPendingDeposit ? 'PENDING' : 'COMPLETED',
      transactionRef: generatedTxId,
      description,
      completedAt: isPendingDeposit ? undefined : new Date().toISOString(),
    });

    const bizOwner = this.getBusinesses().find((b) => b.id === newBooking.businessId);
    this.addNotification({
      userId: bizOwner?.organizationId || newBooking.businessId,
      title: `Приета оферта за "${newBooking.eventTitle}"`,
      message: `${newBooking.customerName} потвърди резервация (${storedPaymentMethod}, €${calculatedDeposit}).`,
      type: 'booking',
      link: '/business/bookings',
    });

    this.notify();
    return newBooking;
  }

  public createDirectBooking(
    bookingData: Omit<Booking, 'id' | 'createdAt' | 'paidAt' | 'status'> & {
      paymentMethod?: 'PAYPAL' | 'CASH' | 'CARD';
      fundingSource?: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD' | 'CASH_ON_DELIVERY';
      grossAmount?: number;
      netAmount?: number;
      paypalTransactionId?: string;
      paypalOrderId?: string;
      paypalCaptureId?: string;
      purchaseDescription?: string;
      isDemo?: boolean;
    }
  ) {
    // Idempotency: repeated callbacks for the same capture/order must not
    // create duplicate bookings or transactions.
    const existingBookings = this.getBookings();
    if (!bookingData.isDemo && bookingData.paymentMethod !== 'CASH') throw new Error('Online bookings require server verification.');
    const referenceId = bookingData.paypalCaptureId || bookingData.paypalTransactionId;
    if (referenceId || bookingData.paypalOrderId) {
      const duplicate = existingBookings.find(
        (b) =>
          (referenceId && (b.paypalCaptureId === referenceId || b.paypalTransactionId === referenceId)) ||
          (bookingData.paypalOrderId && b.paypalOrderId === bookingData.paypalOrderId),
      );
      if (duplicate) return duplicate;
    }

    const isCash = bookingData.paymentMethod === 'CASH';
    const isDemo = Boolean(bookingData.isDemo);
    const isPendingDeposit = isCash || isDemo;
    const isCard = bookingData.paymentMethod === 'CARD' || bookingData.fundingSource === 'CARD';
    const storedPaymentMethod: 'CASH' | 'CARD' | 'PAYPAL' = isCash ? 'CASH' : isCard ? 'CARD' : 'PAYPAL';

    // Never trust client-supplied deposit/fee values — recompute canonically.
    let quote;
    try {
      quote = calculateDepositQuote(bookingData.totalAmount, { channel: isCash ? 'cash' : 'online' });
    } catch (err) {
      console.warn('createDirectBooking: invalid booking amount', err);
      throw new Error('Invalid booking amount.');
    }
    const depositAmt = quote.depositAmount;
    const platformFee = quote.platformFee;
    const txId =
      bookingData.paypalTransactionId ||
      (isCash ? `CASH-EVT-${Date.now().toString().slice(-8)}` : isCard ? `CARD-EVT-${Date.now().toString().slice(-8)}` : `PAYID-EVT-${Date.now().toString().slice(-8)}`);
    const baseDescription = bookingData.purchaseDescription || (isCash ? 'Резервация с плащане в брой' : 'Event Service Reservation');
    const description = isDemo && !baseDescription.startsWith('[DEMO]') ? `[DEMO] ${baseDescription}` : baseDescription;

    const newBooking: Booking = {
      ...bookingData,
      id: `bk-${Date.now()}`,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString().split('T')[0],
      paidAt: isPendingDeposit ? undefined : new Date().toISOString().split('T')[0],
      paymentMethod: storedPaymentMethod,
      paypalTransactionId: txId,
      depositAmount: depositAmt,
      platformFee: platformFee,
      remainingBalance: quote.balanceDueLater,
      depositStatus: isPendingDeposit ? 'PENDING' : 'PAID',
      depositPaidAt: isPendingDeposit ? undefined : new Date().toISOString(),
      purchaseDescription: description,
    };

    const bookings = [newBooking, ...existingBookings];
    localStorage.setItem('ep_bookings', JSON.stringify(bookings));

    this.createTransaction({
      bookingId: newBooking.id,
      eventId: newBooking.eventId,
      customerId: newBooking.customerId,
      customerName: newBooking.customerName,
      customerEmail: newBooking.customerEmail,
      businessId: newBooking.businessId,
      businessName: newBooking.businessName,
      amount: depositAmt,
      grossAmount: depositAmt,
      platformFee: platformFee,
      netAmount: roundMoney(depositAmt - platformFee),
      currency: 'EUR',
      type: 'DEPOSIT',
      paymentMethod: storedPaymentMethod,
      fundingSource: bookingData.fundingSource,
      status: isPendingDeposit ? 'PENDING' : 'COMPLETED',
      transactionRef: txId,
      description,
      completedAt: isPendingDeposit ? undefined : new Date().toISOString(),
    });

    const bizOwner = this.getBusinesses().find((b) => b.id === newBooking.businessId);
    this.addNotification({
      userId: bizOwner?.organizationId || newBooking.businessId,
      title: `Нова директна резервация`,
      message: `${newBooking.customerName} резервира "${newBooking.eventTitle}" (${storedPaymentMethod}, €${depositAmt}).`,
      type: 'booking',
      link: '/business/bookings',
    });

    this.notify();
    return newBooking;
  }

  // --- Bookings ---
  public getBookings(): Booking[] {
    const parsed = readJson<Booking[]>('ep_bookings', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public async fetchBookings(): Promise<Booking[]> {
    try {
      const snap = await getDocs(collection(db, 'bookings'));
      const items = snap.docs.map((d) => d.data() as Booking);
      localStorage.setItem('ep_bookings', JSON.stringify(items));
      this.notify();
      return items;
    } catch (err) {
      console.warn('fetchBookings notice:', err);
      return this.getBookings();
    }
  }

  public updateBookingStatus(bookingId: string, status: Booking['status']) {
    const list = this.getBookings().map((b) => (b.id === bookingId ? { ...b, status } : b));
    localStorage.setItem('ep_bookings', JSON.stringify(list));
    syncDocToFirestore('bookings', bookingId, { status });
    this.notify();
  }

  public confirmCashDeposit(
    bookingId: string,
    proof: { receiptUrl: string; note?: string; paidAt?: string }
  ): Booking | null {
    const bookings = this.getBookings();
    const target = bookings.find((b) => b.id === bookingId);
    if (!target || target.paymentMethod !== 'CASH' || target.depositStatus !== 'PENDING') return null;

    target.depositStatus = 'PAID';
    target.depositPaidAt = proof.paidAt || new Date().toISOString();
    target.depositReceiptUrl = proof.receiptUrl;
    target.depositProofNote = proof.note;
    target.depositConfirmedByCustomer = true;
    target.remainingBalance = Math.max(0, (target.totalAmount || 0) - (target.depositAmount || 0));

    localStorage.setItem('ep_bookings', JSON.stringify(bookings));
    syncDocToFirestore('bookings', target.id, target);

    // Update existing transaction or create new completed one
    const txList = this.getTransactions();
    const existingTx = txList.find((t) => t.bookingId === bookingId && t.type === 'DEPOSIT');
    if (existingTx) {
      existingTx.status = 'COMPLETED';
      existingTx.receiptUrl = proof.receiptUrl;
      existingTx.notes = proof.note;
      existingTx.completedAt = proof.paidAt || new Date().toISOString();
      localStorage.setItem('ep_transactions', JSON.stringify(txList));
      syncDocToFirestore('transactions', existingTx.id, existingTx);
    } else {
      this.createTransaction({
        bookingId: target.id,
        eventId: target.eventId,
        customerId: target.customerId,
        customerName: target.customerName,
        customerEmail: target.customerEmail,
        businessId: target.businessId,
        businessName: target.businessName,
        amount: target.depositAmount,
        grossAmount: target.depositAmount,
        platformFee: 0,
        netAmount: target.depositAmount,
        currency: 'EUR',
        type: 'DEPOSIT',
        paymentMethod: 'CASH',
        fundingSource: 'CASH_ON_DELIVERY',
        status: 'COMPLETED',
        transactionRef: target.paypalTransactionId || `CASH-EVT-${Date.now().toString().slice(-8)}`,
        receiptUrl: proof.receiptUrl,
        notes: proof.note,
        description: `Предадено капаро в брой с касова бележка за "${target.eventTitle}" (${target.businessName})`,
        completedAt: proof.paidAt || new Date().toISOString(),
      });
    }

    this.notify();
    return target;
  }

  // --- Transactions ---
  public getTransactions(): Transaction[] {
    const raw = localStorage.getItem('ep_transactions');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch { }
    }
    // Initial realistic transactions seed
    const initialTxs: Transaction[] = [
      {
        id: 'tx-init-1',
        bookingId: 'bk-1',
        eventId: 'req-1',
        customerId: 'usr-customer',
        customerName: 'Alexander Admin',
        customerEmail: 'admin@eventor.bg',
        businessId: 'biz-1',
        businessName: 'Lumina Wedding Photography',
        amount: 370,
        currency: 'EUR',
        type: 'DEPOSIT',
        paymentMethod: 'PAYPAL',
        status: 'COMPLETED',
        transactionRef: 'PAYID-CAP-892401',
        description: '20% капаро за сватбено фотозаснемане',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      },
      {
        id: 'tx-init-2',
        bookingId: 'bk-2',
        eventId: 'req-2',
        customerId: 'usr-customer',
        customerName: 'Alexander Admin',
        customerEmail: 'admin@eventor.bg',
        businessId: 'biz-2',
        businessName: 'DJ Melody & Sound Effects',
        amount: 240,
        currency: 'EUR',
        type: 'DEPOSIT',
        paymentMethod: 'CARD',
        status: 'COMPLETED',
        transactionRef: 'PAYID-CAP-451299',
        description: 'Капаро за DJ и озвучаване на събитие',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        completedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
      {
        id: 'tx-init-3',
        bookingId: 'bk-3',
        eventId: 'req-3',
        customerId: 'usr-customer',
        customerName: 'Alexander Admin',
        customerEmail: 'admin@eventor.bg',
        businessId: 'biz-3',
        businessName: 'Gourmet Catering Sofia',
        amount: 450,
        currency: 'EUR',
        type: 'DEPOSIT',
        paymentMethod: 'CASH',
        status: 'COMPLETED',
        transactionRef: 'CASH-EVT-78901234',
        receiptUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
        notes: 'Капарото е предадено на живо в офиса на кетъринга. Прикачена касова бележка.',
        description: 'Плащане на капаро в брой на място с касова бележка',
        createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
        completedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
      },
    ];
    localStorage.setItem('ep_transactions', JSON.stringify(initialTxs));
    return initialTxs;
  }

  public getCustomerTransactions(customerId?: string): Transaction[] {
    const list = this.getTransactions();
    if (!customerId) return list;
    return list.filter((t) => t.customerId === customerId || t.customerEmail === customerId);
  }

  public getBusinessTransactions(businessId?: string): Transaction[] {
    const list = this.getTransactions();
    if (!businessId) return list;
    return list.filter((t) => t.businessId === businessId);
  }

  public createTransaction(txData: Omit<Transaction, 'id' | 'createdAt'>): Transaction {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    const list = this.getTransactions();
    list.unshift(newTx);
    localStorage.setItem('ep_transactions', JSON.stringify(list));
    syncDocToFirestore('transactions', newTx.id, newTx);
    this.notify();
    return newTx;
  }

  // --- Conversations & Messages ---
  public getConversations(): Conversation[] {
    const parsed = readJson<Conversation[]>('ep_conversations', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public sendMessage(conversationId: string, content: string, sender: User) {
    const conversations = this.getConversations();
    const conv = conversations.find((c) => c.id === conversationId);
    if (!conv) return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      conversationId,
      senderId: sender.id,
      senderName: sender.name,
      senderAvatar: sender.avatar,
      senderRole: sender.role,
      content,
      timestamp: 'Just now',
      read: true,
    };

    conv.messages.push(newMsg);
    conv.lastMessage = content;
    conv.lastTimestamp = 'Just now';

    localStorage.setItem('ep_conversations', JSON.stringify(conversations));
    syncDocToFirestore('conversations', conv.id, conv);

    const recipientId =
      sender.id === conv.customerId
        ? this.getBusinesses().find((b) => b.id === conv.businessId)?.organizationId || conv.businessId
        : conv.customerId;
    if (recipientId && recipientId !== sender.id) {
      this.addNotification({
        userId: recipientId,
        title: `Ново съобщение от ${sender.name}`,
        message: content.slice(0, 80),
        type: 'message',
        link: sender.id === conv.customerId ? '/business/messages' : '/messages',
      });
    }

    this.notify();
  }

  // --- Notifications ---
  public getNotifications(): NotificationItem[] {
    const raw = localStorage.getItem('ep_notifications');
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  public addNotification(item: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) {
    const newItem: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const list = this.getNotifications();
    list.unshift(newItem);
    localStorage.setItem('ep_notifications', JSON.stringify(list));
    syncDocToFirestore('notifications', newItem.id, newItem);
    this.notify();
    return newItem;
  }

  public markNotificationAsRead(id: string) {
    const list = this.getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem('ep_notifications', JSON.stringify(list));
    syncDocToFirestore('notifications', id, { read: true });
    this.notify();
  }

  public markAllNotificationsAsRead(userId?: string) {
    const list = this.getNotifications();
    const updated = list.map((n) => {
      if (!userId || n.userId === userId || n.userId === 'all') {
        if (!n.read) {
          syncDocToFirestore('notifications', n.id, { read: true });
        }
        return { ...n, read: true };
      }
      return n;
    });
    localStorage.setItem('ep_notifications', JSON.stringify(updated));
    this.notify();
  }

  // --- Verifications ---
  public getVerifications(): VerificationApplication[] {
    const parsed = readJson<VerificationApplication[]>('ep_verifications', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public async fetchVerifications(): Promise<VerificationApplication[]> {
    try {
      const snap = await getDocs(collection(db, 'verificationApplications'));
      const items = snap.docs.map((d) => d.data() as VerificationApplication);
      if (items.length > 0) {
        localStorage.setItem('ep_verifications', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getVerifications();
    } catch (err) {
      console.warn('fetchVerifications notice:', err);
      return this.getVerifications();
    }
  }

  public async submitVerificationApplication(
    app: Omit<VerificationApplication, 'id' | 'status' | 'submittedAt' | 'createdAt'>
  ): Promise<VerificationApplication> {
    const today = new Date().toISOString().split('T')[0];
    const newApp: VerificationApplication = {
      ...app,
      userId: app.userId || this.getCurrentUser()?.id,
      id: `verif-${Date.now()}`,
      status: 'PENDING',
      createdAt: today,
      submittedAt: today,
    };
    await setDoc(doc(db,'verificationApplications',newApp.id),JSON.parse(JSON.stringify(newApp)));
    const list = this.getVerifications();
    list.unshift(newApp);
    localStorage.setItem('ep_verifications', JSON.stringify(list));
    this.logAdminAction(
      'VERIFICATION_SUBMIT',
      `Partner: ${newApp.businessName}`,
      'SUCCESS',
      `Application submitted for ${newApp.businessName} (Bulstat: ${newApp.bulstat || 'N/A'})`
    );
    this.notify();
    return newApp;
  }

  public updateVerificationStatus(id: string, status: 'VERIFIED' | 'REJECTED', notes?: string) {
    const verifications = this.getVerifications();
    const target = verifications.find((v) => v.id === id);
    if (!target) return;

    target.status = status;
    if (notes) target.notes = notes;
    localStorage.setItem('ep_verifications', JSON.stringify(verifications));
    syncDocToFirestore('verificationApplications', id, target);

    if (status === 'VERIFIED') {
      const businesses = this.getBusinesses();
      const b = businesses.find((biz) => biz.id === target.businessId);
      if (b) {
        b.verified = true;
        this.updateBusiness(b);
      }
    }

    this.notify();
  }

  // --- Promotions ---
  public getPromotions(): PromotionItem[] {
    const parsed = readJson<PromotionItem[]>('ep_promotions', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public togglePromotion(id: string) {
    const list = this.getPromotions().map((p) => (p.id === id ? { ...p, active: !p.active } : p));
    localStorage.setItem('ep_promotions', JSON.stringify(list));
    const target = list.find((p) => p.id === id);
    if (target) {
      syncDocToFirestore('promotions', id, target);
    }
    this.notify();
  }

  // --- Reviews ---
  public getReviews(): Review[] {
    const parsed = readJson<Review[]>('ep_reviews', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public addReview(review: Omit<Review, 'id' | 'date' | 'verified'>) {
    const currentUser = this.getCurrentUser();
    const newRev: Review = {
      ...review,
      customerId: review.customerId || currentUser?.id,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      verified: true,
    };
    const list = this.getReviews();
    list.unshift(newRev);
    localStorage.setItem('ep_reviews', JSON.stringify(list));
    syncDocToFirestore('reviews', newRev.id, newRev);

    // Update business rating
    const businesses = this.getBusinesses();
    const biz = businesses.find((b) => b.id === review.businessId);
    if (biz) {
      biz.reviewCount += 1;
      this.updateBusiness(biz);
    }

    // Mark booking as reviewed
    const bookings = this.getBookings();
    const bk = bookings.find((b) => b.id === review.bookingId);
    if (bk) {
      bk.hasReview = true;
      this.updateBookingStatus(bk.id, bk.status);
    }

    this.notify();
  }

  public replyToReview(reviewId: string, comment: string): void {
    const reviews = this.getReviews();
    const target = reviews.find((r) => r.id === reviewId);
    if (!target) return;

    target.businessReply = {
      comment: comment.trim(),
      date: new Date().toISOString().split('T')[0],
    };
    localStorage.setItem('ep_reviews', JSON.stringify(reviews));
    syncDocToFirestore('reviews', reviewId, target);
    this.notify();
  }

  // --- Business Bank Details & Payouts ---
  public getBankDetails(businessId?: string): BankDetails {
    const key = businessId ? `ep_bank_${businessId}` : 'ep_bank_default';
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch (e) {
        // fallback
      }
    }
    return {
      iban: 'BG80UNCR70001523984712',
      bic: 'UNCRBGSF',
      bankName: 'UniCredit Bulbank Sofia',
      accountHolder: 'Momentum Arts Ltd / Eventor Partner',
      updatedAt: new Date().toISOString().split('T')[0],
    };
  }

  public saveBankDetails(details: BankDetails, businessId?: string): void {
    const key = businessId ? `ep_bank_${businessId}` : 'ep_bank_default';
    const updated: BankDetails = {
      ...details,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    localStorage.setItem(key, JSON.stringify(updated));
    if (businessId) {
      syncDocToFirestore('bankDetails', businessId, updated);
    }
    this.notify();
  }

  public getPayoutRequests(businessId?: string): PayoutRequest[] {
    const parsed = readJson<PayoutRequest[]>('ep_payout_requests', []);
    let list: PayoutRequest[] = Array.isArray(parsed) ? parsed : [];
    if (list.length === 0) {
      list = [
        {
          id: 'pay-seed-1',
          businessId: businessId || 'biz-1',
          businessName: 'Lumina Wedding Photography',
          amount: 1450,
          status: 'PROCESSED',
          requestedAt: '2026-08-28',
          processedAt: '2026-08-30',
          iban: 'BG80UNCR70001523984712',
          bankName: 'UniCredit Bulbank',
          accountHolder: 'Momentum Arts Ltd',
          notes: 'Regular bi-weekly booking revenue withdrawal',
        },
      ];
      localStorage.setItem('ep_payout_requests', JSON.stringify(list));
    }
    if (businessId) {
      return list.filter((p) => p.businessId === businessId || p.businessId === 'biz-1');
    }
    return list;
  }

  public createPayoutRequest(amount: number, businessId?: string, notes?: string): PayoutRequest {
    const bank = this.getBankDetails(businessId);
    const businesses = this.getBusinesses();
    const currentBiz = businesses.find((b) => b.id === businessId) || businesses[0];

    const newReq: PayoutRequest = {
      id: `payout-${Date.now()}`,
      businessId: businessId || currentBiz?.id || 'biz-1',
      businessName: currentBiz?.name || 'Бизнес Партньор',
      amount,
      status: 'PENDING',
      requestedAt: new Date().toISOString().split('T')[0],
      iban: bank.iban,
      bankName: bank.bankName,
      accountHolder: bank.accountHolder,
      notes,
    };

    const list = this.getPayoutRequests();
    list.unshift(newReq);
    localStorage.setItem('ep_payout_requests', JSON.stringify(list));
    syncDocToFirestore('payoutRequests', newReq.id, newReq);
    this.notify();
    return newReq;
  }

  public requestPromotion(
    businessId: string,
    placement: 'HOMEPAGE' | 'CATEGORY_TOP' | 'SPONSORED',
    durationDays: number = 30
  ): PromotionItem {
    const businesses = this.getBusinesses();
    const biz = businesses.find((b) => b.id === businessId) || businesses[0];
    const now = new Date();
    const end = new Date();
    end.setDate(now.getDate() + durationDays);

    const promo: PromotionItem = {
      id: `promo-${Date.now()}`,
      businessId,
      businessName: biz?.name || 'Бизнес Партньор',
      placement,
      startDate: now.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
      active: true,
    };

    const list = this.getPromotions();
    list.unshift(promo);
    localStorage.setItem('ep_promotions', JSON.stringify(list));
    syncDocToFirestore('promotions', promo.id, promo);

    if (biz) {
      biz.featured = true;
      this.updateBusiness(biz);
    }

    this.notify();
    return promo;
  }

  public getProposalTemplates(businessId?: string): ProposalTemplate[] {
    const parsed = readJson<ProposalTemplate[]>('ep_proposal_templates', []);
    let templates: ProposalTemplate[] = Array.isArray(parsed) ? parsed : [];
    if (templates.length === 0) {
      templates = [
        {
          id: 'tmpl-pkg-1',
          businessId: businessId || 'biz-1',
          name: 'Пълен сватбен пакет (Full Wedding Day)',
          price: 1850,
          durationHours: 10,
          description: 'Цялостно непрекъснато фотозаснемане на сватбения ден с 2 фотографа, дрон кадри и луксозна фотокнига.',
          includedServices: [
            '10 часа фотозаснемане с 2 фотографа',
            'Дрон кадри от ритуала и фотосесията',
            'Фотокнига 30x30 см с твърди корици',
            'Обработени 600+ кадъра в лична онлайн галерия',
          ],
          extras: 'Включена безплатна предсватбена фотосесия (Love Story).',
          paymentTerms: '20% капаро през платформата, остатъкът в седмицата на събитието.',
        },
        {
          id: 'tmpl-pkg-2',
          businessId: businessId || 'biz-1',
          name: 'Стандартно събитие / Юбилей (Standard Event)',
          price: 850,
          durationHours: 6,
          description: 'Професионално фотозаснемане на рождени дни, корпоративни коктейли и юбилеи.',
          includedServices: [
            '6 часа фотозаснемане',
            '350+ обработени кадъра във висока резолюция',
            'Онлайн галерия с неограничено сваляне за гостите',
          ],
          extras: 'Готови снимки до 7 работни дни.',
          paymentTerms: '20% капаро през платформата, остатъкът в деня на събитието.',
        },
      ];
      localStorage.setItem('ep_proposal_templates', JSON.stringify(templates));
    }
    return templates;
  }

  public saveProposalTemplate(template: ProposalTemplate): void {
    const templates = this.getProposalTemplates();
    const idx = templates.findIndex((t) => t.id === template.id);
    if (idx >= 0) {
      templates[idx] = template;
    } else {
      templates.unshift(template);
    }
    localStorage.setItem('ep_proposal_templates', JSON.stringify(templates));
    this.notify();
  }
  public getFavorites(): string[] {
    const parsed = readJson<string[]>('ep_favorites', []);
    return Array.isArray(parsed) ? parsed : [];
  }

  public toggleFavorite(businessId: string) {
    const current = this.getFavorites();
    const exists = current.includes(businessId);
    const updated = exists ? current.filter((id) => id !== businessId) : [...current, businessId];
    localStorage.setItem('ep_favorites', JSON.stringify(updated));
    this.notify();
    return !exists;
  }

  // --- Subscription Plans ---
  public getSubscriptionPlans(): SubscriptionPlan[] {
    const parsed = readJson<SubscriptionPlan[]>('ep_subscription_plans', SUBSCRIPTION_PLANS);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SUBSCRIPTION_PLANS;
  }

  public saveSubscriptionPlans(plans: SubscriptionPlan[]): void {
    localStorage.setItem('ep_subscription_plans', JSON.stringify(plans));
    plans.forEach((plan) => {
      syncDocToFirestore('subscriptionPlans', plan.tier.toLowerCase(), plan);
    });
    this.notify();
  }

  // --- Platform Settings ---
  public getSettings(): PlatformSettings {
    const raw = localStorage.getItem('ep_platform_settings');
    const dynamicDefaultUrl =
      typeof window !== 'undefined' && window.location && window.location.origin
        ? `${window.location.origin}/api/webhooks/paypal`
        : 'https://eventor.bg/api/webhooks/paypal';

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (!parsed.paypalWebhookUrl || parsed.paypalWebhookUrl.includes('api.eventor.bg')) {
          parsed.paypalWebhookUrl = dynamicDefaultUrl;
        }
        return { ...DEFAULT_PLATFORM_SETTINGS, ...parsed };
      } catch (e) { }
    }
    return { ...DEFAULT_PLATFORM_SETTINGS, paypalWebhookUrl: dynamicDefaultUrl };
  }

  public saveSettings(settings: PlatformSettings): void {
    const updated = {
      ...settings,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    localStorage.setItem('ep_platform_settings', JSON.stringify(updated));
    syncDocToFirestore('settings', 'platform', updated);
    this.logAdminAction('SETTINGS_UPDATE', 'Platform Operational Parameters', 'SUCCESS', 'Updated commission & settings');
    this.notify();
  }

  // --- Email Templates ---
  public getEmailTemplates(): EmailTemplate[] {
    const parsed = readJson<EmailTemplate[]>('ep_email_templates', DEFAULT_EMAIL_TEMPLATES);
    return Array.isArray(parsed) ? parsed : DEFAULT_EMAIL_TEMPLATES;
  }

  public saveEmailTemplate(template: EmailTemplate): void {
    const list = this.getEmailTemplates();
    const index = list.findIndex((t) => t.id === template.id || t.key === template.key);
    const updated: EmailTemplate = {
      ...template,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
    };
    if (index >= 0) {
      list[index] = updated;
    } else {
      list.push(updated);
    }
    localStorage.setItem('ep_email_templates', JSON.stringify(list));
    syncDocToFirestore('emailTemplates', updated.key, updated);
    this.logAdminAction('EMAIL_TEMPLATE_UPDATE', `Template: ${updated.name}`, 'SUCCESS', `Updated template ${updated.key}`);
    this.notify();
  }

  // --- Audit Logs ---
  public getAuditLogs(): AuditLogItem[] {
    const raw = localStorage.getItem('ep_audit_logs');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) { }
    }
    const seedLogs: AuditLogItem[] = [
      {
        id: 'log-seed-1',
        timestamp: '2026-09-06 11:20:15',
        actor: 'admin@eventor.bg',
        role: 'ADMIN',
        action: 'ADMIN_LOGIN',
        target: 'Admin Security Portal',
        status: 'SUCCESS',
        details: 'Admin authenticated successfully via credentials',
      },
      {
        id: 'log-seed-2',
        timestamp: '2026-09-06 10:45:30',
        actor: 'admin@eventor.bg',
        role: 'ADMIN',
        action: 'SETTINGS_UPDATE',
        target: 'Platform Fee & Terms',
        status: 'SUCCESS',
        details: 'Updated platform fee to 5% and deposit to 20%',
      },
      {
        id: 'log-seed-3',
        timestamp: '2026-09-06 09:30:00',
        actor: 'system@eventor.bg',
        role: 'SYSTEM',
        action: 'FIREBASE_SYNC',
        target: 'Cloud Firestore eventor-gkdev',
        status: 'SUCCESS',
        details: 'Connected to live Firestore eventor-gkdev instance',
      },
      {
        id: 'log-seed-4',
        timestamp: '2026-09-05 18:22:15',
        actor: 'admin@eventor.bg',
        role: 'ADMIN',
        action: 'CATEGORY_UPDATE',
        target: 'Taxonomy: DJs & Music',
        status: 'SUCCESS',
        details: 'Updated category tags and description',
      },
      {
        id: 'log-seed-5',
        timestamp: '2026-09-05 16:05:44',
        actor: 'admin@eventor.bg',
        role: 'ADMIN',
        action: 'VERIFICATION_APPROVE',
        target: 'Grand Hotel Sofia (UIC 121894451)',
        status: 'SUCCESS',
        details: 'Verified against Bulgarian Commercial Registry',
      },
    ];
    localStorage.setItem('ep_audit_logs', JSON.stringify(seedLogs));
    return seedLogs;
  }

  public async fetchAuditLogs(): Promise<AuditLogItem[]> {
    try {
      const snap = await getDocs(collection(db, 'auditLogs'));
      const items = snap.docs.map((d) => d.data() as AuditLogItem);
      if (items.length > 0) {
        items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        localStorage.setItem('ep_audit_logs', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getAuditLogs();
    } catch (err) {
      console.warn('fetchAuditLogs notice:', err);
      return this.getAuditLogs();
    }
  }

  public async fetchTransactions(): Promise<Transaction[]> {
    try {
      const snap = await getDocs(collection(db, 'transactions'));
      const items = snap.docs.map((d) => d.data() as Transaction);
      if (items.length > 0) {
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        localStorage.setItem('ep_transactions', JSON.stringify(items));
        this.notify();
        return items;
      }
      return this.getTransactions();
    } catch (err) {
      console.warn('fetchTransactions notice:', err);
      return this.getTransactions();
    }
  }

  public saveAuditLog(log: AuditLogItem): void {
    const logs = this.getAuditLogs();
    logs.unshift(log);
    localStorage.setItem('ep_audit_logs', JSON.stringify(logs));
    syncDocToFirestore('auditLogs', log.id, log);
    this.notify();
  }

  public logAdminAction(
    action: string,
    target: string,
    status: 'SUCCESS' | 'WARNING' | 'ERROR' = 'SUCCESS',
    details?: string | any
  ): void {
    const current = this.getCurrentUser();
    const detailsStr =
      details === undefined
        ? undefined
        : typeof details === 'string'
          ? details
          : JSON.stringify(details);

    const log: AuditLogItem = {
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      actor: current?.email || 'anonymous',
      role: current?.role || 'CUSTOMER',
      action,
      target,
      status,
      details: detailsStr,
    };
    this.saveAuditLog(log);
  }
}

export const getDefaultWebhookUrl = (): string => {
  if (typeof window !== 'undefined' && window.location && window.location.origin) {
    return `${window.location.origin}/api/webhooks/paypal`;
  }
  return 'https://eventor.bg/api/webhooks/paypal';
};

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  platformCommissionPercent: 5,
  escrowDepositPercent: 20,
  escrowHoldDays: 7,
  currency: 'EUR',
  minBookingDeposit: 50,
  maintenanceMode: false,
  supportEmail: 'support@eventor.bg',
  supportPhone: '+359 2 800 1234',
  commercialRegistrySync: true,
  paypalMode: 'sandbox',
  paypalClientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || '',
  paypalCurrency: 'EUR',
  paypalAutoCapture: true,
  paypalWebhookUrl: getDefaultWebhookUrl(),
  cashDepositAllowed: true,
  boostCategoryTopPrice14: 29,
  boostCategoryTopPrice30: 49,
  boostHomepagePrice14: 39,
  boostHomepagePrice30: 69,
  boostSponsoredPrice14: 19,
  boostSponsoredPrice30: 34,
  boostDiscountEnabled: false,
  boostDiscountPercentage: 20,
  boostDiscountBadgeText: 'Сезонна отстъпка',
  platformFeePercentage: 2,
  escrowReleaseDays: 7,
  defaultCurrency: 'EUR',
  updatedAt: '2026-09-06 10:00:00',
};

export const DEFAULT_EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: 'tmpl-welcome',
    key: 'WELCOME_EMAIL',
    name: 'Welcome to Eventor',
    nameBg: 'Добре дошли в Eventor',
    category: 'AUTH',
    subject: 'Welcome to Eventor — Your Event Marketplace',
    subjectBg: 'Добре дошли в Eventor — Вашата платформа за събития',
    body: 'Hello {{name}},\n\nThank you for joining Eventor! Start exploring top verified vendors or creating your event workspace.',
    bodyBg: 'Здравейте {{name}},\n\nБлагодарим ви, че се присъединихте към Eventor! Започнете да разглеждате най-добрите проверени изпълнители или създайте своето събитие.',
    variables: ['{{name}}', '{{email}}', '{{role}}'],
    updatedAt: '2026-09-01 12:00',
  },
  {
    id: 'tmpl-booking',
    key: 'BOOKING_CONFIRMED',
    name: 'Booking Confirmed & PayPal',
    nameBg: 'Потвърдена резервация и PayPal',
    category: 'BOOKING',
    subject: 'Booking Confirmed: {{businessName}} for {{eventTitle}}',
    subjectBg: 'Потвърдена резервация: {{businessName}} за {{eventTitle}}',
    body: 'Hi {{customerName}},\n\nYour 20% deposit of €{{depositAmount}} with {{businessName}} is secured via PayPal. Ref: {{transactionId}}.',
    bodyBg: 'Здравейте {{customerName}},\n\nВашето капаро от €{{depositAmount}} към {{businessName}} е успешно защитено през PayPal. Реф. номер: {{transactionId}}.',
    variables: ['{{customerName}}', '{{businessName}}', '{{depositAmount}}', '{{eventTitle}}', '{{transactionId}}'],
    updatedAt: '2026-09-01 12:00',
  },
  {
    id: 'tmpl-offer',
    key: 'NEW_OFFER_RECEIVED',
    name: 'New Vendor Proposal Received',
    nameBg: 'Получена нова оферта от изпълнител',
    category: 'OFFER',
    subject: 'New Offer from {{businessName}}: €{{offerPrice}}',
    subjectBg: 'Нова оферта от {{businessName}}: €{{offerPrice}}',
    body: 'Hi {{customerName}},\n\n{{businessName}} has submitted a proposal for your request "{{requestTitle}}". Check and compare offers.',
    bodyBg: 'Здравейте {{customerName}},\n\n{{businessName}} изпрати персонално предложение за вашето запитване "{{requestTitle}}". Прегледайте и сравнете офертите.',
    variables: ['{{customerName}}', '{{businessName}}', '{{offerPrice}}', '{{requestTitle}}'],
    updatedAt: '2026-09-01 12:00',
  },
  {
    id: 'tmpl-payout',
    key: 'ESCROW_PAYOUT_RELEASED',
    name: 'Payout Released to Vendor',
    nameBg: 'Освободено плащане към изпълнител',
    category: 'ESCROW',
    subject: 'Payment Released for {{eventTitle}}',
    subjectBg: 'Освободено плащане за {{eventTitle}}',
    body: 'Hello {{businessName}},\n\nThe funds of €{{payoutAmount}} for {{eventTitle}} have been released to your registered PayPal account.',
    bodyBg: 'Здравейте {{businessName}},\n\nсумата от €{{payoutAmount}} за събитието {{eventTitle}} беше успешно преведена към вашия регистриран PayPal акаунт.',
    variables: ['{{businessName}}', '{{payoutAmount}}', '{{eventTitle}}', '{{date}}'],
    updatedAt: '2026-09-01 12:00',
  },
  {
    id: 'tmpl-password',
    key: 'PASSWORD_RESET',
    name: 'Password Reset Instructions',
    nameBg: 'Инструкции за възстановяване на парола',
    category: 'AUTH',
    subject: 'Reset your Eventor password',
    subjectBg: 'Възстановяване на паролата за Eventor',
    body: 'Hello {{name}},\n\nClick the link below to set a new password for your Eventor account. This link expires in 60 minutes.',
    bodyBg: 'Здравейте {{name}},\n\nКликнете върху връзката по-долу, за да зададете нова парола за вашия Eventor профил. Връзката е валидна 60 минути.',
    variables: ['{{name}}', '{{resetLink}}', '{{email}}'],
    updatedAt: '2026-09-01 12:00',
  },
];

export const DEFAULT_INITIAL_EVENTS: CustomerEvent[] = [
  {
    id: 'evt-wedding-2026',
    customerId: 'user-default',
    title: 'Сватбено тържество в София',
    eventType: 'Wedding',
    type: 'Wedding',
    date: '2026-09-18',
    time: '16:00',
    city: 'София',
    location: 'София',
    venueName: 'Резиденция Бояна & Градина',
    guestCount: 120,
    budget: 15000,
    currency: 'EUR',
    notes: 'Модерна елегантна сватба с изнесен ритуал на открито, жив бенд и изискан кетъринг.',
    progressPercent: 45,
    tasks: [
      { id: 't-1', title: 'Избор и капариране на сватбена локация', category: 'Локация', completed: true },
      { id: 't-2', title: 'Наемане на сватбен фотограф и видеозаснемане', category: 'Фотография', completed: true },
      { id: 't-3', title: 'Дегустация и финализиране на кетъринг меню', category: 'Кетъринг', completed: false, dueDate: '2026-08-10' },
      { id: 't-4', title: 'Договаряне на DJ и озвучаване за ритуала', category: 'Музика', completed: false, dueDate: '2026-08-20' },
      { id: 't-5', title: 'Поръчка на сватбена торта и сладки изкушения', category: 'Сладкарство', completed: false, dueDate: '2026-08-25' },
      { id: 't-6', title: 'Изпращане на покани до всички 120 гости', category: 'Гости', completed: true },
    ],
    budgets: [
      { id: 'b-1', category: 'Локация & Резиденция', allocated: 5500, spent: 5500 },
      { id: 'b-2', category: 'Кетъринг & Напитки', allocated: 4000, spent: 0 },
      { id: 'b-3', category: 'Фотография & Видео', allocated: 2200, spent: 1000 },
      { id: 'b-4', category: 'DJ & Жива музика', allocated: 1500, spent: 500 },
      { id: 'b-5', category: 'Декорация & Цветя', allocated: 1200, spent: 0 },
      { id: 'b-6', category: 'Сватбена торта', allocated: 600, spent: 0 },
    ],
    timeline: [
      { id: 'tl-1', time: '15:30', title: 'Посрещане на гостите & Welcome Drink', description: 'Шампанско, ягоди и лека саксофонна музика' },
      { id: 'tl-2', time: '16:30', title: 'Официален изнесен ритуал в градината', description: 'Размяна на сватбени обети и халки' },
      { id: 'tl-3', time: '17:30', title: 'Фотосесия с младоженците и гостите', description: 'Снимки в градината на резиденцията' },
      { id: 'tl-4', time: '19:00', title: 'Празнична вечеря & Наздравици', description: '4-степенно гурме меню и реч на кумовете' },
      { id: 'tl-5', time: '21:00', title: 'Първи сватбен танц & Парти', description: 'Откриване на дансинга от младоженците' },
      { id: 'tl-6', time: '23:30', title: 'Разрязване на сватбената торта', description: 'Сватбена торта и фойерверки в градината' },
    ],
  },
];

export const DEFAULT_INITIAL_REQUESTS: CustomerRequest[] = [
  {
    id: 'req-photo-sofia',
    customerId: 'cust-demo-1',
    customerName: 'Елена Димитрова',
    customerEmail: 'elena.dimitrova@example.bg',
    eventId: 'evt-wedding-2026',
    eventTitle: 'Сватбено тържество в София',
    eventType: 'Wedding',
    categoryName: 'Фотография',
    city: 'София',
    date: '2026-09-18',
    guestCount: 120,
    budgetMin: 1500,
    budgetMax: 2400,
    requirements: 'Търсим фотографски екип с 2 камери и възможност за дрон кадри по време на изнесения ритуал. Желаем луксозна фотокнига и минимум 500 обработени кадъра.',
    status: 'Published',
    createdAt: '2026-09-01',
    offersCount: 2,
  },
  {
    id: 'req-dj-plovdiv',
    customerId: 'cust-demo-2',
    customerName: 'Георги Иванов',
    customerEmail: 'georgi.ivanov@example.bg',
    eventTitle: 'Юбилей 50 години в Пловдив',
    eventType: 'Anniversary',
    categoryName: 'DJ и Музика',
    city: 'Пловдив',
    date: '2026-10-10',
    guestCount: 80,
    budgetMin: 800,
    budgetMax: 1400,
    requirements: 'Нужен е опитен DJ с качествена озвучителна апаратура за ресторант, безжични микрофони за тостове и светлинни ефекти (LED прожектори). Музикален стил: 80s/90s ретро, диско, българска естрада и поп.',
    status: 'Published',
    createdAt: '2026-09-03',
    offersCount: 3,
  },
  {
    id: 'req-catering-varna',
    customerId: 'cust-demo-3',
    customerName: 'Мартин Стоянов (Tech Solutions Ltd)',
    customerEmail: 'martin@techsolutions.bg',
    eventTitle: 'Годишен фирмен коктейл край морето',
    eventType: 'Corporate',
    categoryName: 'Кетъринг',
    city: 'Варна',
    date: '2026-11-20',
    guestCount: 150,
    budgetMin: 3200,
    budgetMax: 5000,
    requirements: 'Кетъринг за вечерно корпоративно парти. Включва топли и студени хапки (finger food), барбекю станция на живо, напитки (вино, бира, авторски коктейли) и обслужващ персонал.',
    status: 'Published',
    createdAt: '2026-09-04',
    offersCount: 1,
  },
  {
    id: 'req-decor-burgas',
    customerId: 'cust-demo-4',
    customerName: 'Мария и Николай',
    customerEmail: 'maria.nikolay@example.bg',
    eventTitle: 'Морска градинска сватба',
    eventType: 'Wedding',
    categoryName: 'Декорация',
    city: 'Бургас',
    date: '2026-08-22',
    guestCount: 100,
    budgetMin: 1200,
    budgetMax: 2200,
    requirements: 'Украса за изнесен ритуал на плажа: арка с бели цветя и пампаски треви, украса на 10 кръгли маси, свещници, меню карти и табло за настаняване на гостите.',
    status: 'Published',
    createdAt: '2026-09-05',
    offersCount: 2,
  },
  {
    id: 'req-cake-sofia',
    customerId: 'cust-demo-5',
    customerName: 'Силвия Петрова',
    customerEmail: 'silvia.p@example.bg',
    eventTitle: 'Сватбена торта и Candy Bar',
    eventType: 'Wedding',
    categoryName: 'Торти и сладки',
    city: 'София',
    date: '2026-09-18',
    guestCount: 90,
    budgetMin: 450,
    budgetMax: 750,
    requirements: '3-етажна сватбена торта с маскарпоне и малини, стилна визия "naked cake" с живи цветя, плюс сладък бар с френски макарони и мини тартове за 90 души.',
    status: 'Published',
    createdAt: '2026-09-05',
    offersCount: 1,
  },
];

export const DEFAULT_INITIAL_OFFERS: BusinessOffer[] = [
  {
    id: 'off-photo-1',
    requestId: 'req-photo-sofia',
    requestEventTitle: 'Сватбено тържество в София',
    requestCity: 'София',
    requestDate: '2026-09-18',
    requestCategory: 'Фотография',
    businessId: 'biz-photo-lumina',
    businessName: 'Lumina Wedding Photography',
    businessSlug: 'lumina-photo',
    businessLogo: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=200&auto=format&fit=crop&q=80',
    businessRating: 4.95,
    businessReviewCount: 48,
    businessVerified: true,
    responseTimeMin: 25,
    price: 1850,
    durationHours: 10,
    description: 'Пълен сватбен пакет с 2 професионални фотографа, дрон видео и фото сесия по време на ритуала, луксозна фотокнига 30x30 см и онлайн галерия за гостите в рамките на 14 дни.',
    includedServices: ['2 фотографа', 'Дрон кадри', 'Фотокнига 30x30', 'Обработка на 600+ кадъра'],
    validUntil: '2026-09-25',
    paymentTerms: '20% капаро при резервация, 80% след предаване на готовите материали',
    status: 'Pending',
    createdAt: '2026-09-02',
  },
  {
    id: 'off-photo-2',
    requestId: 'req-photo-sofia',
    requestEventTitle: 'Сватбено тържество в София',
    requestCity: 'София',
    requestDate: '2026-09-18',
    requestCategory: 'Фотография',
    businessId: 'biz-photo-artvision',
    businessName: 'ArtVision Studio Sofia',
    businessSlug: 'artvision-sofia',
    businessLogo: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=200&auto=format&fit=crop&q=80',
    businessRating: 4.88,
    businessReviewCount: 32,
    businessVerified: true,
    responseTimeMin: 40,
    price: 2200,
    durationHours: 12,
    description: 'Премиум авторска фотография от подготвянето до последния танц. Включва 600+ обработени кадъра, кратка фотосесия в планината или парк, дрон кадри и подарък 2 мини книги за родителите.',
    includedServices: ['12 часа присъствие', '2 мини фотокниги', 'Дрон сесия', 'Сватбен тийзър до 48 часа'],
    validUntil: '2026-09-30',
    paymentTerms: '15% капаро, 85% при финално одобрение',
    status: 'Pending',
    createdAt: '2026-09-02',
  },
  {
    id: 'off-dj-1',
    requestId: 'req-dj-plovdiv',
    requestEventTitle: 'Юбилей 50 години в Пловдив',
    requestCity: 'Пловдив',
    requestDate: '2026-10-10',
    requestCategory: 'DJ и Музика',
    businessId: 'biz-dj-pulse',
    businessName: 'DJ Pulse Sound & Light',
    businessSlug: 'dj-pulse-plovdiv',
    businessLogo: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&auto=format&fit=crop&q=80',
    businessRating: 4.92,
    businessReviewCount: 56,
    businessVerified: true,
    responseTimeMin: 15,
    price: 950,
    durationHours: 8,
    description: 'Озвучаване с висок клас RCF колони, 2 безжични микрофона Shure, интелигентни LED прожектори и предварително съгласуван плейлист за незабравим юбилеен купон.',
    includedServices: ['RCF озвучаване', '2 микрофона Shure', 'LED диско светлини', 'Предварителен музикален списък'],
    validUntil: '2026-10-01',
    paymentTerms: '20% капаро, остатъкът в деня на събитието',
    status: 'Pending',
    createdAt: '2026-09-04',
  },
  {
    id: 'off-dj-2',
    requestId: 'req-dj-plovdiv',
    requestEventTitle: 'Юбилей 50 години в Пловдив',
    requestCity: 'Пловдив',
    requestDate: '2026-10-10',
    requestCategory: 'DJ и Музика',
    businessId: 'biz-dj-groove',
    businessName: 'Groove Masters Entertainment',
    businessSlug: 'groove-masters',
    businessLogo: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=200&auto=format&fit=crop&q=80',
    businessRating: 4.85,
    businessReviewCount: 29,
    businessVerified: true,
    responseTimeMin: 30,
    price: 1100,
    durationHours: 9,
    description: 'DJ и водещ на вечерта с богат репертоар от златни хитове, пушек машина и амбиентно осветление за залата. Без оскъпяване при удължаване с 1 час.',
    includedServices: ['DJ + Водещ', 'Пушек машина', 'Амбиентно осветление', '9 часа музикален сет'],
    validUntil: '2026-10-05',
    paymentTerms: '25% капаро, остатъкът след събитието',
    status: 'Pending',
    createdAt: '2026-09-04',
  },
  {
    id: 'off-catering-1',
    requestId: 'req-catering-varna',
    requestEventTitle: 'Корпоративен банкет във Варна',
    requestCity: 'Варна',
    requestDate: '2026-11-20',
    requestCategory: 'Кетъринг',
    businessId: 'biz-cater-royal',
    businessName: 'Royal Black Sea Catering',
    businessSlug: 'royal-catering-varna',
    businessLogo: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=200&auto=format&fit=crop&q=80',
    businessRating: 4.97,
    businessReviewCount: 64,
    businessVerified: true,
    responseTimeMin: 20,
    price: 4300,
    durationHours: 6,
    description: 'Изискан 4-степенен коктейлен блок за 150 гости с авторски морски и месни хапки, шоу кукинг станция, сервитьори в униформи и пълно ресторантско оборудване.',
    includedServices: ['Кетъринг меню за 150 гости', '4 сервитьори', 'Шоу кукинг', 'Ресторантски инвентар'],
    validUntil: '2026-11-01',
    paymentTerms: '30% депозит при резервация, 70% 3 дни преди банкета',
    status: 'Pending',
    createdAt: '2026-09-05',
  },
  {
    id: 'off-decor-1',
    requestId: 'req-decor-burgas',
    requestEventTitle: 'Морска сватбена украса в Созопол',
    requestCity: 'Бургас',
    requestDate: '2026-09-25',
    requestCategory: 'Декорация',
    businessId: 'biz-decor-boho',
    businessName: 'Boho Coast Event Decor',
    businessSlug: 'boho-coast-decor',
    businessLogo: 'https://images.unsplash.com/photo-1478146896981-b80fe463b330?w=200&auto=format&fit=crop&q=80',
    businessRating: 4.91,
    businessReviewCount: 38,
    businessVerified: true,
    responseTimeMin: 35,
    price: 1750,
    durationHours: 8,
    description: 'Естествени пампаски треви и свежи евкалиптови клонки, шестоъгълна дървена арка на плажа, украса на 10 маси със стъклени свещници и луксозни текстилни салфетки.',
    includedServices: ['Шестоъгълна арка', 'Декорация на 10 маси', 'Текстилни салфетки', 'Монтаж и демонтаж'],
    validUntil: '2026-09-20',
    paymentTerms: '20% капаро, остатъкът в деня на събитието',
    status: 'Pending',
    createdAt: '2026-09-06',
  },
];

export const storage = new StorageService();
