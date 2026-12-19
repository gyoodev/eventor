export type Role = 'ADMIN' | 'CUSTOMER' | 'BUSINESS_OWNER' | 'BUSINESS_MANAGER' | 'BUSINESS_STAFF' | 'BUSINESS';

export type EventType =
  | 'Wedding'
  | 'Birthday'
  | 'Corporate Event'
  | 'Corporate'
  | 'Party'
  | 'Baptism'
  | 'Anniversary'
  | 'Conference'
  | 'Other';

export type RequestStatus = 'Draft' | 'Published' | 'Offers Received' | 'Accepted' | 'Completed' | 'Cancelled';

export type OfferStatus = 'Pending' | 'Accepted' | 'Declined' | 'Expired';

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type SubscriptionTier = 'Free' | 'Pro' | 'Premium';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatar: string;
  phone?: string;
  city?: string;
}

export interface Category {
  id: string;
  name: string;
  nameBg?: string;
  nameEn?: string;
  slug: string;
  icon: string;
  image: string;
  description: string;
  descriptionBg?: string;
  descriptionEn?: string;
  itemCount: number;
}

export interface NavMenuItem {
  id: string;
  group: 'explore' | 'planning' | 'business';
  labelBg: string;
  labelEn: string;
  subtextBg: string;
  subtextEn: string;
  path: string;
  icon: string;
  badge?: string;
  badgeColor?: string;
  iconBgColor?: string;
  iconColor?: string;
  order: number;
  isActive: boolean;
}



export interface PackageItem {
  maxGuests?: number;
  id: string;
  name: string;
  price: number;
  durationHours: number;
  description: string;
  features: string[];
  isPopular?: boolean;
}

export interface PortfolioMedia {
  id: string;
  url: string;
  caption: string;
  category: 'Wedding' | 'Birthday' | 'Corporate' | 'Party' | 'Other';
}

export interface ReviewCriteria {
  overall: number;
  communication: number;
  quality: number;
  value: number;
  professionalism: number;
}

export interface Review {
  id: string;
  bookingId: string;
  businessId: string;
  customerId?: string;
  customerName: string;
  customerAvatar: string;
  rating: ReviewCriteria;
  comment: string;
  date: string;
  eventTitle: string;
  verified: boolean;
  photos?: string[];
  businessReply?: {
    comment: string;
    date: string;
  };
}

export interface Business {
  id: string;
  organizationId: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  categoryId: string;
  categoryName: string;
  city: string;
  serviceRadiusKm: number;
  coverImage: string;
  logoImage: string;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  yearsExperience?: number;
  verified: boolean;
  featured?: boolean;
  instantBooking?: boolean;
  responseTimeMin: number;
  languages: string[];
  packages: PackageItem[];
  portfolio: PortfolioMedia[];
  services: string[];
  about: string;
  faqs: { question: string; answer: string }[];
  blockedDates: string[]; // YYYY-MM-DD
  subscriptionTier: SubscriptionTier;
}

export interface EventTask {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  dueDate?: string;
}

export interface EventBudgetItem {
  id: string;
  category: string;
  allocated: number;
  spent: number;
}

export interface EventTimelineItem {
  id: string;
  time: string;
  title: string;
  description?: string;
}

export interface CustomerEvent {
  acceptOffers?: boolean;
  serviceIds?: string[];
  menuPrice?: number;
  id: string;
  customerId: string;
  title: string;
  eventType: EventType;
  type?: EventType;
  date: string; // YYYY-MM-DD
  time?: string;
  city: string;
  location?: string;
  currency?: string;
  venueName?: string;
  guestCount: number;
  budget: number;
  notes?: string;
  progressPercent: number;
  tasks: EventTask[];
  budgets: EventBudgetItem[];
  timeline: EventTimelineItem[];
}

export interface CustomerRequest {
  targetBusinessId?: string;
  generated?: boolean;
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  eventId?: string;
  eventTitle: string;
  eventType: EventType;
  categoryName: string;
  city: string;
  date: string;
  guestCount: number;
  budgetMin: number;
  budgetMax: number;
  requirements: string;
  status: RequestStatus;
  createdAt: string;
  offersCount: number;
}

export interface BusinessOffer {
  opportunityId?: string;
  id: string;
  requestId: string;
  requestEventTitle: string;
  requestCity: string;
  requestDate: string;
  requestCategory: string;
  businessId: string;
  businessName: string;
  businessSlug: string;
  businessLogo: string;
  businessRating: number;
  businessReviewCount: number;
  businessVerified: boolean;
  responseTimeMin: number;
  price: number;
  durationHours: number;
  description: string;
  includedServices: string[];
  extras?: string;
  validUntil: string;
  paymentTerms: string;
  status: OfferStatus;
  createdAt: string;
}

export interface Booking {
  id: string;
  eventId: string;
  eventTitle: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  businessId: string;
  businessName: string;
  businessLogo: string;
  businessCategory: string;
  offerId?: string;
  totalAmount: number;
  depositAmount: number;
  platformFee: number;
  status: BookingStatus;
  eventDate: string;
  serviceSummary: string;
  createdAt: string;
  paidAt?: string;
  hasReview?: boolean;
  paymentMethod?: 'PAYPAL' | 'CARD' | 'CASH';
  paypalTransactionId?: string;
  paypalOrderId?: string;
  paypalCaptureId?: string;
  purchaseDescription?: string;
  remainingBalance?: number;
  depositStatus?: 'PENDING' | 'PAID' | 'PARTIALLY_REFUNDED' | 'REFUNDED';
  depositPaidAt?: string;
  depositReceiptUrl?: string;
  depositProofNote?: string;
  depositConfirmedByCustomer?: boolean;
  depositConfirmedByBusiness?: boolean;
}

export type TransactionType = 'DEPOSIT' | 'FINAL_PAYMENT' | 'SUBSCRIPTION' | 'PAYOUT' | 'REFUND';
export type TransactionStatus = 'COMPLETED' | 'PENDING' | 'REFUNDED' | 'PARTIALLY_REFUNDED' | 'FAILED';

export interface Transaction {
  id: string;
  bookingId?: string;
  eventId?: string;
  offerId?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  businessId?: string;
  businessName?: string;
  amount: number;
  grossAmount?: number;
  platformFee?: number;
  netAmount?: number;
  currency: string;
  type: TransactionType;
  paymentMethod: 'PAYPAL' | 'CARD' | 'CASH';
  fundingSource?: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD' | 'CASH_ON_DELIVERY';
  status: TransactionStatus;
  transactionRef: string;
  receiptUrl?: string;
  depositReceiptUrl?: string;
  notes?: string;
  description: string;
  createdAt: string;
  completedAt?: string;
}

export interface PayPalCheckoutItem {
  businessId?: string;
  eventId?: string;
  id: string;
  type: 'OFFER_DEPOSIT' | 'PACKAGE_DEPOSIT' | 'SUBSCRIPTION';
  name: string;
  purchaseDescription: string;
  totalPrice: number;
  depositAmount: number;
  platformFee: number;
  businessName?: string;
  businessLogo?: string;
  eventTitle?: string;
  eventDate?: string;
  category?: string;
  billingCycle?: 'monthly' | 'yearly';
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: Role;
  content: string;
  timestamp: string;
  read: boolean;
  attachmentName?: string;
}

export interface Conversation {
  id: string;
  customerId: string;
  customerName: string;
  businessId: string;
  businessName: string;
  businessLogo: string;
  eventTitle: string;
  eventDate: string;
  categoryName: string;
  lastMessage: string;
  lastTimestamp: string;
  unreadCount: number;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'request' | 'offer' | 'booking' | 'message' | 'verification' | 'system';
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface VerificationApplication {
  id: string;
  userId?: string;
  businessId?: string;
  businessName: string;
  companyName?: string;
  registrationNumber?: string;
  bulstat?: string;
  category?: string;
  contactPerson?: string;
  phone: string;
  email: string;
  city?: string;
  website?: string;
  websiteOrSocial?: string;
  experienceYears?: number;
  eventsCompleted?: number;
  documents?: string[];
  status: VerificationStatus;
  createdAt?: string;
  submittedAt?: string;
  notes?: string;
}

export interface PromotionItem {
  id: string;
  businessId: string;
  businessName: string;
  placement: 'HOMEPAGE' | 'CATEGORY_TOP' | 'SPONSORED';
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  priceMonthly: number;
  features: string[];
  maxRequests: number | 'Unlimited';
  hasAnalytics: boolean;
  isPopular?: boolean;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  target: string;
  status: 'SUCCESS' | 'WARNING' | 'ERROR';
  details?: string;
}

export interface PlatformSettings {
  platformCommissionPercent: number;
  escrowDepositPercent: number;
  escrowHoldDays: number;
  currency: string;
  minBookingDeposit: number;
  maintenanceMode: boolean;
  supportEmail: string;
  supportPhone: string;
  commercialRegistrySync: boolean;
  paypalMode: 'sandbox' | 'live';
  updatedAt?: string;
  platformFeePercentage?: number;
  escrowReleaseDays?: number;
  defaultCurrency?: string;
  enableRealtimeSync?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  paypalClientId?: string;
  paypalCurrency?: string;
  paypalAutoCapture?: boolean;
  paypalWebhookUrl?: string;
  cashDepositAllowed?: boolean;
  boostCategoryTopPrice14?: number;
  boostCategoryTopPrice30?: number;
  boostHomepagePrice14?: number;
  boostHomepagePrice30?: number;
  boostSponsoredPrice14?: number;
  boostSponsoredPrice30?: number;
  boostDiscountEnabled?: boolean;
  boostDiscountPercentage?: number;
  boostDiscountBadgeText?: string;
}

/* ──────────────────────────────────────────────────────────────────────────
 * Site content (editable global blocks, navigation and footer)
 * ────────────────────────────────────────────────────────────────────────── */

export type SiteIconName =
  | 'mail'
  | 'phone'
  | 'map-pin'
  | 'globe'
  | 'shield-check'
  | 'lock'
  | 'badge-check'
  | 'sparkles'
  | 'zap'
  | 'arrow-right'
  | 'calendar'
  | 'calculator'
  | 'building'
  | 'camera'
  | 'music'
  | 'utensils'
  | 'flower'
  | 'users'
  | 'heart'
  | 'star'
  | 'link'
  | 'credit-card'
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'youtube'
  | 'twitter'
  | 'tiktok';

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'linkedin'
  | 'youtube'
  | 'twitter'
  | 'tiktok';

export interface SiteLink {
  id: string;
  labelBg: string;
  labelEn: string;
  url: string;
  icon?: SiteIconName;
  isActive: boolean;
}

export interface FooterColumn {
  id: string;
  kind: 'links' | 'categories';
  titleBg: string;
  titleEn: string;
  order: number;
  links: SiteLink[];
}

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  url: string;
  isActive: boolean;
}

export interface TrustPillar {
  id: string;
  icon: SiteIconName;
  titleBg: string;
  titleEn: string;
  subtitleBg: string;
  subtitleEn: string;
  isActive: boolean;
}

export interface NavigationGroupConfig {
  id: 'explore' | 'planning' | 'business';
  labelBg: string;
  labelEn: string;
  isActive: boolean;
}

export interface PopularCity {
  id: string;
  nameBg: string;
  nameEn: string;
  param: string;
  isActive: boolean;
}

export interface NavigationContent {
  groups: NavigationGroupConfig[];
  popularCities: PopularCity[];
  exploreCta: {
    badgeBg: string;
    badgeEn: string;
    titleBg: string;
    titleEn: string;
    textBg: string;
    textEn: string;
    buttonBg: string;
    buttonEn: string;
    buttonUrl: string;
    isActive: boolean;
  };
}

export interface BrandContent {
  primary: string;
  accent: string;
  taglineBg: string;
  taglineEn: string;
}

export interface AnnouncementContent {
  enabled: boolean;
  textBg: string;
  textEn: string;
  linkLabelBg: string;
  linkLabelEn: string;
  linkUrl: string;
  variant: 'gradient' | 'dark' | 'light';
  dismissible: boolean;
}

export interface NewsletterContent {
  enabled: boolean;
  badgeBg: string;
  badgeEn: string;
  titleBg: string;
  titleEn: string;
  descriptionBg: string;
  descriptionEn: string;
  placeholderBg: string;
  placeholderEn: string;
  buttonBg: string;
  buttonEn: string;
  successBg: string;
  successEn: string;
  legalBg: string;
  legalEn: string;
  trustLine1Bg: string;
  trustLine1En: string;
  trustLine2Bg: string;
  trustLine2En: string;
  trustLine3Bg: string;
  trustLine3En: string;
}

export interface FooterContent {
  enabled: boolean;
  brandDescriptionBg: string;
  brandDescriptionEn: string;
  statusBg: string;
  statusEn: string;
  contactEmail: string;
  contactPhone: string;
  contactHoursBg: string;
  contactHoursEn: string;
  columns: FooterColumn[];
  socialLinks: SocialLink[];
  trustPillarsEnabled: boolean;
  trustPillars: TrustPillar[];
  languageSwitcherEnabled: boolean;
  developerLabelBg: string;
  developerLabelEn: string;
  developerName: string;
  developerUrl: string;
  copyrightBg: string;
  copyrightEn: string;
  legalLinks: SiteLink[];
}

export interface SiteContent {
  version: number;
  brand: BrandContent;
  announcement: AnnouncementContent;
  navigation: NavigationContent;
  newsletter: NewsletterContent;
  footer: FooterContent;
  updatedAt?: string;
}

export interface EmailTemplate {
  id: string;
  key: string;
  name: string;
  nameBg: string;
  subject: string;
  subjectBg: string;
  category: 'AUTH' | 'BOOKING' | 'ESCROW' | 'OFFER';
  body: string;
  bodyBg: string;
  variables: string[];
  updatedAt: string;
}

export interface BulgarianProvince {
  id: string;
  nameBg: string;
  nameEn: string;
  centerCityId: string;
}

export interface BulgarianCity {
  id: string;
  nameBg: string;
  nameEn: string;
  provinceId: string;
  provinceNameBg: string;
  provinceNameEn: string;
  isProvinceCenter?: boolean;
  isPopular?: boolean;
  postalCode?: string;
}

export interface PayoutRequest {
  id: string;
  businessId: string;
  businessName: string;
  amount: number;
  status: 'PENDING' | 'PROCESSED' | 'REJECTED';
  requestedAt: string;
  processedAt?: string;
  iban: string;
  bankName: string;
  accountHolder: string;
  notes?: string;
}

export interface BankDetails {
  iban: string;
  bic: string;
  bankName: string;
  accountHolder: string;
  updatedAt?: string;
}

export interface ProposalTemplate {
  id: string;
  businessId: string;
  name: string;
  price: number;
  durationHours: number;
  description: string;
  includedServices: string[];
  extras?: string;
  paymentTerms: string;
}

