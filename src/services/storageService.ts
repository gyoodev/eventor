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
} from '../types';
import {
  INITIAL_USERS,
  CATEGORIES,
  BUSINESSES,
  INITIAL_EVENTS,
  INITIAL_REQUESTS,
  INITIAL_OFFERS,
  INITIAL_BOOKINGS,
  INITIAL_CONVERSATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_VERIFICATIONS,
  INITIAL_PROMOTIONS,
  INITIAL_REVIEWS,
} from './mockData';
import { ensureInitialDeploymentSeededAndFetch, syncDocToFirestore } from './firestoreInit';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from './firebase';

type Listener = () => void;

class StorageService {
  private listeners: Set<Listener> = new Set();

  constructor() {
    this.init();
  }

  private init() {
    if (!localStorage.getItem('ep_initialized')) {
      this.resetToDefaults();
    }
  }

  private firestoreSyncStatus: 'idle' | 'syncing' | 'synced' | 'fallback' = 'idle';

  public getFirestoreSyncStatus() {
    return this.firestoreSyncStatus;
  }

  public resetToDefaults() {
    localStorage.setItem('ep_categories', JSON.stringify(CATEGORIES));
    localStorage.setItem('ep_users', JSON.stringify(INITIAL_USERS));
    localStorage.setItem('ep_current_user', JSON.stringify(INITIAL_USERS[1])); // Default to Customer Maria Petrova
    localStorage.setItem('ep_businesses', JSON.stringify(BUSINESSES));
    localStorage.setItem('ep_events', JSON.stringify(INITIAL_EVENTS));
    localStorage.setItem('ep_requests', JSON.stringify(INITIAL_REQUESTS));
    localStorage.setItem('ep_offers', JSON.stringify(INITIAL_OFFERS));
    localStorage.setItem('ep_bookings', JSON.stringify(INITIAL_BOOKINGS));
    localStorage.setItem('ep_conversations', JSON.stringify(INITIAL_CONVERSATIONS));
    localStorage.setItem('ep_notifications', JSON.stringify(INITIAL_NOTIFICATIONS));
    localStorage.setItem('ep_verifications', JSON.stringify(INITIAL_VERIFICATIONS));
    localStorage.setItem('ep_promotions', JSON.stringify(INITIAL_PROMOTIONS));
    localStorage.setItem('ep_reviews', JSON.stringify(INITIAL_REVIEWS));
    localStorage.setItem('ep_favorites', JSON.stringify(['biz-1', 'biz-3']));
    localStorage.setItem('ep_initialized', 'true');
    this.notify();
  }

  public async syncWithFirestore() {
    if (this.firestoreSyncStatus === 'syncing') return;
    this.firestoreSyncStatus = 'syncing';
    this.notify();

    try {
      const data = await ensureInitialDeploymentSeededAndFetch();
      if (data.categories && data.categories.length > 0) {
        localStorage.setItem('ep_categories', JSON.stringify(data.categories));
      }
      if (data.businesses && data.businesses.length > 0) {
        localStorage.setItem('ep_businesses', JSON.stringify(data.businesses));
      }
      if (data.events && data.events.length > 0) {
        localStorage.setItem('ep_events', JSON.stringify(data.events));
      }
      if (data.requests && data.requests.length > 0) {
        localStorage.setItem('ep_requests', JSON.stringify(data.requests));
      }
      if (data.offers && data.offers.length > 0) {
        localStorage.setItem('ep_offers', JSON.stringify(data.offers));
      }
      if (data.bookings && data.bookings.length > 0) {
        localStorage.setItem('ep_bookings', JSON.stringify(data.bookings));
      }
      if (data.reviews && data.reviews.length > 0) {
        localStorage.setItem('ep_reviews', JSON.stringify(data.reviews));
      }
      if (data.conversations && data.conversations.length > 0) {
        localStorage.setItem('ep_conversations', JSON.stringify(data.conversations));
      }
      if (data.verificationApplications && data.verificationApplications.length > 0) {
        localStorage.setItem('ep_verifications', JSON.stringify(data.verificationApplications));
      }
      if (data.promotions && data.promotions.length > 0) {
        localStorage.setItem('ep_promotions', JSON.stringify(data.promotions));
      }
      if (data.users && data.users.length > 0) {
        localStorage.setItem('ep_users', JSON.stringify(data.users));
      }

      this.firestoreSyncStatus = 'synced';
      this.notify();
      console.log('✅ Firestore sync complete: application state hydrated from Firestore collections!');
    } catch (err) {
      console.warn('⚠️ Firestore sync notice, retaining local cache fallback:', err);
      this.firestoreSyncStatus = 'fallback';
      this.notify();
    }
  }

  public subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  // --- Current User & Authentication ---
  public getCurrentUser(): User | null {
    const raw = localStorage.getItem('ep_current_user');
    if (!raw || raw === 'null') return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  public setCurrentUser(user: User | null) {
    if (user) {
      localStorage.setItem('ep_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('ep_current_user');
    }
    this.notify();
  }

  public isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  public login(email: string, password?: string): { success: boolean; user?: User; error?: string } {
    const normalizedEmail = email.trim().toLowerCase();
    const users = this.getUsers();
    const target = users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!target) {
      return {
        success: false,
        error: 'Потребител с този имейл не е намерен. Моля проверете имейла или създайте нов профил.',
      };
    }

    if ((target as any).password && password && (target as any).password !== password) {
      return {
        success: false,
        error: 'Невалидна парола. Моля опитайте отново.',
      };
    }

    this.setCurrentUser(target);
    return { success: true, user: target };
  }

  public register(userData: {
    name: string;
    email: string;
    password?: string;
    role?: Role;
    city?: string;
    phone?: string;
  }): { success: boolean; user?: User; error?: string } {
    const normalizedEmail = userData.email.trim().toLowerCase();
    const users = this.getUsers();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return {
        success: false,
        error: 'Вече съществува регистриран профил с този имейл адрес. Моля, влезте в профила си.',
      };
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name: userData.name.trim(),
      email: normalizedEmail,
      role: userData.role || 'CUSTOMER',
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name)}&background=0D8DB8&color=fff&bold=true`,
      city: userData.city || 'Sofia',
      phone: userData.phone || '',
    };
    (newUser as any).password = userData.password;

    users.push(newUser);
    localStorage.setItem('ep_users', JSON.stringify(users));
    syncDocToFirestore('users', newUser.id, newUser);

    this.setCurrentUser(newUser);
    return { success: true, user: newUser };
  }

  public async authenticateWithGoogle(preferredRole: Role = 'CUSTOMER'): Promise<{ success: boolean; user?: User; error?: string; isNewUser?: boolean }> {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const googleUser = result.user;
      const email = (googleUser.email || '').trim().toLowerCase();
      const name = googleUser.displayName || email.split('@')[0] || 'Google User';
      const avatar = googleUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D8DB8&color=fff&bold=true`;

      const users = this.getUsers();
      let user = users.find((u) => u.email.toLowerCase() === email);
      let isNewUser = false;

      if (!user) {
        isNewUser = true;
        user = {
          id: googleUser.uid || `user-g-${Date.now()}`,
          name,
          email,
          role: preferredRole,
          avatar,
          city: 'Sofia',
          phone: googleUser.phoneNumber || '',
        };
        users.push(user);
        localStorage.setItem('ep_users', JSON.stringify(users));
        syncDocToFirestore('users', user.id, user);
      } else {
        if (googleUser.photoURL && user.avatar !== googleUser.photoURL) {
          user.avatar = googleUser.photoURL;
          localStorage.setItem('ep_users', JSON.stringify(users));
        }
      }

      this.setCurrentUser(user);
      return { success: true, user, isNewUser };
    } catch (err: any) {
      console.warn('Firebase Google Sign-In notice:', err);
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        return { success: false, error: 'Влизането с Google беше прекратено.' };
      }

      // Fallback for local preview / offline dev if popup is blocked or domain not whitelisted
      const mockGoogleUser: User = {
        id: `google-user-${Date.now().toString().slice(-4)}`,
        name: 'Alex Georgiev (Google)',
        email: 'alex.georgiev@gmail.com',
        role: preferredRole,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
        city: 'Sofia',
        phone: '+359 88 123 4567',
      };

      const users = this.getUsers();
      let existing = users.find((u) => u.email.toLowerCase() === mockGoogleUser.email);
      let isNewUser = false;
      if (!existing) {
        isNewUser = true;
        users.push(mockGoogleUser);
        localStorage.setItem('ep_users', JSON.stringify(users));
        syncDocToFirestore('users', mockGoogleUser.id, mockGoogleUser);
        existing = mockGoogleUser;
      }
      this.setCurrentUser(existing);
      return { success: true, user: existing, isNewUser };
    }
  }

  public logout(): void {
    try {
      signOut(auth).catch(() => {});
    } catch {}
    localStorage.removeItem('ep_current_user');
    this.notify();
  }

  public updateUser(user: User) {
    this.setCurrentUser(user);
    const users = this.getUsers().map((u) => (u.id === user.id ? user : u));
    localStorage.setItem('ep_users', JSON.stringify(users));
    syncDocToFirestore('users', user.id, user);
    this.notify();
  }

  // --- Categories ---
  public getCategories(): Category[] {
    const raw = localStorage.getItem('ep_categories');
    return raw ? JSON.parse(raw) : CATEGORIES;
  }

  public switchRole(role: 'ADMIN' | 'CUSTOMER' | 'BUSINESS_OWNER') {
    const users = this.getUsers();
    let target = users.find((u) => u.role === role);
    if (!target) {
      target = INITIAL_USERS.find((u) => u.role === role) || INITIAL_USERS[0];
    }
    this.setCurrentUser(target);
  }

  public getUsers(): User[] {
    const raw = localStorage.getItem('ep_users');
    return raw ? JSON.parse(raw) : INITIAL_USERS;
  }

  // --- Businesses ---
  public getBusinesses(): Business[] {
    const raw = localStorage.getItem('ep_businesses');
    return raw ? JSON.parse(raw) : BUSINESSES;
  }

  public getBusinessBySlug(slug: string): Business | undefined {
    return this.getBusinesses().find((b) => b.slug === slug || b.id === slug);
  }

  public updateBusiness(business: Business) {
    const list = this.getBusinesses().map((b) => (b.id === business.id ? business : b));
    localStorage.setItem('ep_businesses', JSON.stringify(list));
    syncDocToFirestore('businesses', business.id, business);
    this.notify();
  }

  // --- Events ---
  public getEvents(): CustomerEvent[] {
    const raw = localStorage.getItem('ep_events');
    return raw ? JSON.parse(raw) : INITIAL_EVENTS;
  }

  public getEventById(id: string): CustomerEvent | undefined {
    return this.getEvents().find((e) => e.id === id);
  }

  public saveEvent(event: CustomerEvent) {
    const list = this.getEvents();
    const index = list.findIndex((e) => e.id === event.id);
    if (index >= 0) {
      list[index] = event;
    } else {
      list.unshift(event);
    }
    localStorage.setItem('ep_events', JSON.stringify(list));
    syncDocToFirestore('events', event.id, event);
    this.notify();
  }

  // --- Requests ---
  public getRequests(): CustomerRequest[] {
    const raw = localStorage.getItem('ep_requests');
    return raw ? JSON.parse(raw) : INITIAL_REQUESTS;
  }

  public addRequest(request: Omit<CustomerRequest, 'id' | 'createdAt' | 'offersCount' | 'status'>) {
    const newReq: CustomerRequest = {
      ...request,
      id: `req-${Date.now()}`,
      status: 'Published',
      createdAt: new Date().toISOString().split('T')[0],
      offersCount: 0,
    };
    const list = this.getRequests();
    list.unshift(newReq);
    localStorage.setItem('ep_requests', JSON.stringify(list));
    syncDocToFirestore('requests', newReq.id, newReq);

    // Also trigger notification for businesses in this category
    this.addNotification({
      userId: 'user-business',
      title: `New Request in ${newReq.categoryName}`,
      message: `${newReq.customerName} needs ${newReq.categoryName} for ${newReq.eventTitle} in ${newReq.city}.`,
      type: 'request',
      link: '/business/leads',
    });

    this.notify();
    return newReq;
  }

  // --- Offers ---
  public getOffers(): BusinessOffer[] {
    const raw = localStorage.getItem('ep_offers');
    return raw ? JSON.parse(raw) : INITIAL_OFFERS;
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
    }

    // Notify customer
    this.addNotification({
      userId: 'user-customer',
      title: `Offer Received: ${newOffer.businessName}`,
      message: `${newOffer.businessName} sent an offer of €${newOffer.price} for ${newOffer.requestEventTitle}.`,
      type: 'offer',
      link: '/offers',
    });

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
      paymentMethod?: 'PAYPAL';
    }
  ) {
    const offers = this.getOffers();
    const target = offers.find((o) => o.id === offerId);
    if (!target) return null;

    target.status = 'Accepted';
    localStorage.setItem('ep_offers', JSON.stringify(offers));
    syncDocToFirestore('offers', target.id, target);

    const calculatedDeposit = paymentDetails?.depositAmount ?? Math.round(target.price * 0.2);
    const calculatedFee = paymentDetails?.platformFee ?? Math.round(target.price * 0.02);
    const generatedTxId = paymentDetails?.paypalTransactionId || `PAYID-EVT-${Date.now().toString().slice(-8)}`;
    const defaultDescription =
      paymentDetails?.purchaseDescription ||
      `20% Escrow Reservation Deposit: ${target.businessName} — ${target.description.slice(0, 70)} for "${target.requestEventTitle}" on ${target.requestDate}`;

    // Create Booking
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      eventId: 'event-1', // Link to active event or fallback
      eventTitle: target.requestEventTitle,
      customerId: 'user-customer',
      customerName: 'Maria Petrova',
      customerEmail: 'customer@eventor.demo',
      businessId: target.businessId,
      businessName: target.businessName,
      businessLogo: target.businessLogo,
      businessCategory: target.requestCategory,
      offerId: target.id,
      totalAmount: target.price,
      depositAmount: calculatedDeposit,
      platformFee: calculatedFee,
      status: 'CONFIRMED',
      eventDate: target.requestDate,
      serviceSummary: target.description.slice(0, 80) + '...',
      createdAt: new Date().toISOString().split('T')[0],
      paidAt: new Date().toISOString().split('T')[0],
      paymentMethod: 'PAYPAL',
      paypalTransactionId: generatedTxId,
      paypalOrderId: paymentDetails?.paypalOrderId,
      paypalCaptureId: paymentDetails?.paypalCaptureId,
      purchaseDescription: defaultDescription,
    };

    const bookings = this.getBookings();
    bookings.unshift(newBooking);
    localStorage.setItem('ep_bookings', JSON.stringify(bookings));
    syncDocToFirestore('bookings', newBooking.id, newBooking);

    // Notify business
    this.addNotification({
      userId: 'user-business',
      title: 'Offer Accepted & PayPal Escrow Received! 🎉',
      message: `Maria Petrova accepted your offer for ${target.requestEventTitle}. PayPal Deposit of €${calculatedDeposit} secured in escrow (Tx: ${generatedTxId})!`,
      type: 'booking',
      link: '/business/bookings',
    });

    this.notify();
    return newBooking;
  }

  public createDirectBooking(
    bookingData: Omit<Booking, 'id' | 'createdAt' | 'paidAt' | 'status'> & {
      paymentMethod?: 'PAYPAL';
      paypalTransactionId?: string;
      paypalOrderId?: string;
      paypalCaptureId?: string;
      purchaseDescription?: string;
    }
  ) {
    const newBooking: Booking = {
      ...bookingData,
      id: `bk-${Date.now()}`,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString().split('T')[0],
      paidAt: new Date().toISOString().split('T')[0],
      paymentMethod: 'PAYPAL',
      paypalTransactionId:
        bookingData.paypalTransactionId || `PAYID-EVT-${Date.now().toString().slice(-8)}`,
      purchaseDescription: bookingData.purchaseDescription || 'Event Service Reservation',
    };

    const bookings = this.getBookings();
    bookings.unshift(newBooking);
    localStorage.setItem('ep_bookings', JSON.stringify(bookings));
    syncDocToFirestore('bookings', newBooking.id, newBooking);

    this.addNotification({
      userId: 'user-business',
      title: 'Direct Booking Confirmed with PayPal Deposit! 🎉',
      message: `Direct booking received for ${newBooking.eventTitle}. PayPal deposit secured!`,
      type: 'booking',
      link: '/business/bookings',
    });

    this.notify();
    return newBooking;
  }

  // --- Bookings ---
  public getBookings(): Booking[] {
    const raw = localStorage.getItem('ep_bookings');
    return raw ? JSON.parse(raw) : INITIAL_BOOKINGS;
  }

  public updateBookingStatus(bookingId: string, status: Booking['status']) {
    const list = this.getBookings().map((b) => (b.id === bookingId ? { ...b, status } : b));
    localStorage.setItem('ep_bookings', JSON.stringify(list));
    this.notify();
  }

  // --- Conversations & Messages ---
  public getConversations(): Conversation[] {
    const raw = localStorage.getItem('ep_conversations');
    return raw ? JSON.parse(raw) : INITIAL_CONVERSATIONS;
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
    this.notify();
  }

  // --- Notifications ---
  public getNotifications(): NotificationItem[] {
    const raw = localStorage.getItem('ep_notifications');
    return raw ? JSON.parse(raw) : INITIAL_NOTIFICATIONS;
  }

  public addNotification(item: Omit<NotificationItem, 'id' | 'read' | 'createdAt'>) {
    const newItem: NotificationItem = {
      ...item,
      id: `notif-${Date.now()}`,
      read: false,
      createdAt: 'Just now',
    };
    const list = this.getNotifications();
    list.unshift(newItem);
    localStorage.setItem('ep_notifications', JSON.stringify(list));
    this.notify();
  }

  public markNotificationAsRead(id: string) {
    const list = this.getNotifications().map((n) => (n.id === id ? { ...n, read: true } : n));
    localStorage.setItem('ep_notifications', JSON.stringify(list));
    this.notify();
  }

  public markAllNotificationsAsRead() {
    const list = this.getNotifications().map((n) => ({ ...n, read: true }));
    localStorage.setItem('ep_notifications', JSON.stringify(list));
    this.notify();
  }

  // --- Verifications ---
  public getVerifications(): VerificationApplication[] {
    const raw = localStorage.getItem('ep_verifications');
    return raw ? JSON.parse(raw) : INITIAL_VERIFICATIONS;
  }

  public updateVerificationStatus(id: string, status: 'VERIFIED' | 'REJECTED', notes?: string) {
    const verifications = this.getVerifications();
    const target = verifications.find((v) => v.id === id);
    if (!target) return;

    target.status = status;
    if (notes) target.notes = notes;
    localStorage.setItem('ep_verifications', JSON.stringify(verifications));

    // If verified, update business profile
    if (status === 'VERIFIED') {
      const businesses = this.getBusinesses();
      const b = businesses.find((biz) => biz.id === target.businessId);
      if (b) {
        b.verified = true;
        localStorage.setItem('ep_businesses', JSON.stringify(businesses));
      }
    }

    this.notify();
  }

  // --- Promotions ---
  public getPromotions(): PromotionItem[] {
    const raw = localStorage.getItem('ep_promotions');
    return raw ? JSON.parse(raw) : INITIAL_PROMOTIONS;
  }

  public togglePromotion(id: string) {
    const list = this.getPromotions().map((p) => (p.id === id ? { ...p, active: !p.active } : p));
    localStorage.setItem('ep_promotions', JSON.stringify(list));
    this.notify();
  }

  // --- Reviews ---
  public getReviews(): Review[] {
    const raw = localStorage.getItem('ep_reviews');
    return raw ? JSON.parse(raw) : INITIAL_REVIEWS;
  }

  public addReview(review: Omit<Review, 'id' | 'date' | 'verified'>) {
    const newRev: Review = {
      ...review,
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
      localStorage.setItem('ep_businesses', JSON.stringify(businesses));
    }

    // Mark booking as reviewed
    const bookings = this.getBookings();
    const bk = bookings.find((b) => b.id === review.bookingId);
    if (bk) {
      bk.hasReview = true;
      localStorage.setItem('ep_bookings', JSON.stringify(bookings));
    }

    this.notify();
  }

  // --- Favorites ---
  public getFavorites(): string[] {
    const raw = localStorage.getItem('ep_favorites');
    return raw ? JSON.parse(raw) : ['biz-1', 'biz-3'];
  }

  public toggleFavorite(businessId: string) {
    const current = this.getFavorites();
    const exists = current.includes(businessId);
    const updated = exists ? current.filter((id) => id !== businessId) : [...current, businessId];
    localStorage.setItem('ep_favorites', JSON.stringify(updated));
    this.notify();
    return !exists;
  }
}

export const storage = new StorageService();
