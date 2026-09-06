import {
  Business,
  Category,
  CustomerEvent,
  CustomerRequest,
  BusinessOffer,
  Booking,
  Conversation,
  NotificationItem,
  VerificationApplication,
  PromotionItem,
  SubscriptionPlan,
  AuditLogItem,
  User,
  Review,
} from '../types';

// ==========================================
// Live Platform Data Definitions
// All mock / demo data has been purged.
// Data is dynamically loaded from Cloud Firestore.
// ==========================================

export const INITIAL_USERS: User[] = [];
export const BUSINESSES: Business[] = [];
export const INITIAL_EVENTS: CustomerEvent[] = [];
export const INITIAL_REQUESTS: CustomerRequest[] = [];
export const INITIAL_OFFERS: BusinessOffer[] = [];
export const INITIAL_BOOKINGS: Booking[] = [];
export const INITIAL_CONVERSATIONS: Conversation[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
export const INITIAL_VERIFICATIONS: VerificationApplication[] = [];
export const INITIAL_PROMOTIONS: PromotionItem[] = [];
export const INITIAL_REVIEWS: Review[] = [];
export const INITIAL_AUDIT_LOGS: AuditLogItem[] = [];

// Platform Service Categories Taxonomy
export const CATEGORIES: Category[] = [
  {
    id: 'cat-venues',
    name: 'Venues',
    slug: 'venues',
    icon: 'bi-building',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&auto=format&fit=crop&q=80',
    description: 'Breathtaking estates, luxury ballrooms, winery gardens, and scenic rooftops.',
    itemCount: 0,
  },
  {
    id: 'cat-photography',
    name: 'Photography',
    slug: 'photography',
    icon: 'bi-camera',
    image: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800&auto=format&fit=crop&q=80',
    description: 'Award-winning wedding, portrait, and event photographers with artistic style.',
    itemCount: 0,
  },
  {
    id: 'cat-videography',
    name: 'Videography',
    slug: 'videography',
    icon: 'bi-camera-video',
    image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&auto=format&fit=crop&q=80',
    description: 'Cinematic 4K films, drone captures, highlight reels, and emotional documentaries.',
    itemCount: 0,
  },
  {
    id: 'cat-djs',
    name: 'DJs & Music',
    slug: 'djs',
    icon: 'bi-disc',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&auto=format&fit=crop&q=80',
    description: 'High-energy club DJs, party curators, state-of-the-art sound systems and lighting.',
    itemCount: 0,
  },
  {
    id: 'cat-bands',
    name: 'Live Bands',
    slug: 'bands',
    icon: 'bi-music-note-beamed',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&auto=format&fit=crop&q=80',
    description: 'Jazz trios, acoustic duos, balkan pop-folk orchestras, and cover rock bands.',
    itemCount: 0,
  },
  {
    id: 'cat-catering',
    name: 'Catering',
    slug: 'catering',
    icon: 'bi-cup-straw',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=800&auto=format&fit=crop&q=80',
    description: 'Fine dining banquets, cocktail canapés, live cooking stations, and gourmet buffets.',
    itemCount: 0,
  },
  {
    id: 'cat-decoration',
    name: 'Decoration',
    slug: 'decoration',
    icon: 'bi-stars',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80',
    description: 'Themed styling, fairy lights, fabric draping, neon signs, and photo zones.',
    itemCount: 0,
  },
  {
    id: 'cat-florists',
    name: 'Florists',
    slug: 'florists',
    icon: 'bi-flower1',
    image: 'https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=800&auto=format&fit=crop&q=80',
    description: 'Bridal bouquets, arch arrangements, fresh centerpieces, and floral installations.',
    itemCount: 0,
  },
  {
    id: 'cat-cakes',
    name: 'Cakes & Desserts',
    slug: 'cakes',
    icon: 'bi-cake2',
    image: 'https://images.unsplash.com/photo-1535141192574-5d4897c13136?w=800&auto=format&fit=crop&q=80',
    description: 'Multi-tiered designer wedding cakes, French macaron towers, and sweet bars.',
    itemCount: 0,
  },
  {
    id: 'cat-planners',
    name: 'Wedding Planners',
    slug: 'wedding-planners',
    icon: 'bi-journal-check',
    image: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&auto=format&fit=crop&q=80',
    description: 'Full-service event coordination, timeline management, and budget optimization.',
    itemCount: 0,
  },
  {
    id: 'cat-makeup',
    name: 'Makeup Artists',
    slug: 'makeup-artists',
    icon: 'bi-brush',
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=800&auto=format&fit=crop&q=80',
    description: 'High-definition bridal and evening makeup, airbrushing, and on-location beauty.',
    itemCount: 0,
  },
  {
    id: 'cat-hair',
    name: 'Hair Stylists',
    slug: 'hair-stylists',
    icon: 'bi-scissors',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&auto=format&fit=crop&q=80',
    description: 'Bridal up-dos, elegant Hollywood waves, braiding, and hair accessories styling.',
    itemCount: 0,
  },
  {
    id: 'cat-entertainment',
    name: 'Entertainment',
    slug: 'entertainment',
    icon: 'bi-magic',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
    description: 'Magicians, fire dancers, saxophonists, caricaturists, and animators.',
    itemCount: 0,
  },
  {
    id: 'cat-equipment',
    name: 'Event Equipment',
    slug: 'event-equipment',
    icon: 'bi-speaker',
    image: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=800&auto=format&fit=crop&q=80',
    description: 'Marquees, luxury furniture, LED video walls, truss structures, and heaters.',
    itemCount: 0,
  },
  {
    id: 'cat-invitations',
    name: 'Invitations & Print',
    slug: 'invitations',
    icon: 'bi-envelope-paper',
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?w=800&auto=format&fit=crop&q=80',
    description: 'Custom calligraphy, letterpress invitations, wax seals, and welcome signage.',
    itemCount: 0,
  },
  {
    id: 'cat-transport',
    name: 'Transportation',
    slug: 'transportation',
    icon: 'bi-car-front',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
    description: 'Vintage Rolls-Royce, luxury Mercedes S-Class limos, and guest coach transfers.',
    itemCount: 0,
  },
  {
    id: 'cat-security',
    name: 'Security Services',
    slug: 'security',
    icon: 'bi-shield-check',
    image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&auto=format&fit=crop&q=80',
    description: 'Licensed event security personnel, VIP protection, and crowd management.',
    itemCount: 0,
  },
  {
    id: 'cat-cleaning',
    name: 'Cleaning Services',
    slug: 'cleaning',
    icon: 'bi-droplet',
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&auto=format&fit=crop&q=80',
    description: 'Pre-event sanitization, ongoing venue tidying, and post-event turnaround.',
    itemCount: 0,
  },
];

// Subscription Plans (Vendor Membership Tiers)
export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    tier: 'Free',
    name: 'Starter Pro',
    priceMonthly: 0,
    features: [
      'Basic business profile in 1 category',
      'Up to 5 lead responses per month',
      'Standard search directory placement',
      'Direct client messaging',
      'Basic reviews and ratings collection',
    ],
    maxRequests: 5,
    hasAnalytics: false,
  },
  {
    tier: 'Pro',
    name: 'Growth Pro',
    priceMonthly: 29,
    features: [
      'Unlimited customer requests & offers',
      'Priority lead notifications in under 60 seconds',
      'Display up to 30 portfolio photos & videos',
      'Verified business badge eligibility',
      'Detailed monthly conversion analytics',
      'Custom packages and add-on builder',
    ],
    maxRequests: 'Unlimited',
    hasAnalytics: true,
    isPopular: true,
  },
  {
    tier: 'Premium',
    name: 'Market Leader',
    priceMonthly: 69,
    features: [
      'Top placement in category & city search',
      'Featured badge on homepage carousel',
      'Instant booking enabled',
      'Unlimited 4K portfolio uploads',
      'VIP concierge customer matching',
      'Dedicated account manager & phone support',
    ],
    maxRequests: 'Unlimited',
    hasAnalytics: true,
  },
];
