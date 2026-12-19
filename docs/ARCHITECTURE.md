# Eventor — Application Architecture & Block Diagrams

> Living map of how the app is wired: **Pages ↔ Components ↔ Services ↔ Data**.
> Mermaid diagrams render in GitHub, VS Code (Markdown Preview Mermaid), Obsidian and Typora.
> Companion docs: [`docs/PAYMENTS.md`](./PAYMENTS.md), [`docs/IMPROVEMENTS.md`](./IMPROVEMENTS.md).

## Legend

| Shape / notation | Meaning |
| --- | --- |
| `[Page]` | Route-level React page (`src/pages/**`) |
| `{{Modal}}` | Shared modal / dialog component |
| `[(Service)]` | Singleton / module in `src/services/**` |
| `[(Store)]` | Browser localStorage / sessionStorage cache |
| `[(Cloud)]` | Firebase Auth / Firestore / Storage or external API |
| Solid arrow | Direct call, navigation, or data write |
| Dashed arrow | Real-time listener / async sync / event notification |

---

## 1. Whole-App Block Diagram (System Context)

```mermaid
flowchart TB
  subgraph SHELL["App Shell — src/main.tsx + src/App.tsx"]
    MAIN["main.tsx<br/>boot + storage.syncWithFirestore()"]
    PROVIDERS["LanguageProvider (bg/en)<br/>ToastProvider"]
    ROUTER["BrowserRouter routes<br/>Suspense + ErrorBoundary"]
    ANN["AnnouncementBar"]
    NAV["Navbar<br/>auth · notifications · i18n"]
    FOOT["Footer"]
  end

  subgraph PAGES["Route Pages"]
    PUBLIC["Public Pages<br/>Home · Browse · Category · BusinessDetail<br/>Static · Legal · Auth · Tools · Profile"]
    CUST["Customer Pages<br/>Dashboard · Events · Requests · Offers<br/>Bookings · Messages · Favorites · Reviews"]
    BIZ["Business Pages<br/>Dashboard · Leads · Offers · Bookings<br/>Calendar · Packages · Portfolio · Promotions<br/>Reviews · Finances · Analytics · Settings"]
    ADMIN["Admin Pages<br/>Dashboard · Transactions · Users · Businesses<br/>Verifications · Events · Categories/Menu · Content<br/>Promotions · Subscriptions · Emails · Settings · Logs"]
    GUARDS["Route Guards<br/>AdminProtectedRoute · BusinessProtectedRoute"]
  end

  subgraph SHARED["Shared UI & Feature Components"]
    MODALS["Modals<br/>PayPalCheckoutModal · RequestQuoteModal<br/>EventWizardModal · SendOfferModal<br/>CompareOffersModal · InvoiceModal · LightboxModal"]
    TRACKERS["Event Tools<br/>ChecklistTracker · BudgetTracker<br/>TimelineTracker · CountdownTimer"]
    UI["UI Primitives<br/>Button · Badge · Alert · RatingStars<br/>VerifiedBadge · EmptyState · Toast"]
    LAYOUTS["Layouts / Nav<br/>BusinessLayout · BusinessSidebar<br/>AdminSidebar · MetricCard"]
  end

  subgraph SERVICES["Service Layer"]
    STORE[("storageService<br/>single source of UI state<br/>localStorage-first + notify()")]
    PAY[("paypalService<br/>LIVE API adapter / DEMO simulation")]
    PAYMOD["payments/*<br/>pricing · validation · errors"]
    FSINIT[("firestoreInit<br/>seed · fetch · syncDocToFirestore")]
    FIREBASE["firebase.ts<br/>app · auth · db · storage<br/>optional App Check"]
    PDF["utils/pdfExport<br/>receipt · voucher · invoice PDF"]
    I18N["i18n/LanguageContext"]
  end

  subgraph STORAGE["Browser Storage"]
    LS[("localStorage ep_* keys<br/>+ sessionStorage ep_session_user")]
  end

  subgraph CLOUD["Firebase / Google Cloud"]
    AUTH[("Firebase Auth")]
    FIRESTORE[("Cloud Firestore")]
    RULES["firestore.rules · storage.rules"]
    STORAGE_BUCKET[("Cloud Storage")]
    APPCHECK[("App Check reCAPTCHA v3<br/>(optional)")]
  end

  subgraph EXTERNAL["External"]
    PAYPALSDK["PayPal JS SDK<br/>hosted buttons"]
    PAYAPI[("Eventor Payments API<br/>VITE_PAYMENTS_API_URL")]
    PAYPALAPI[("PayPal Orders v2<br/>+ Webhooks")]
    REMOTE["Remote images / fonts / analytics"]
  end

  MAIN --> PROVIDERS --> ROUTER
  ROUTER --> ANN & NAV & FOOT
  ROUTER --> PUBLIC & CUST & BIZ & ADMIN
  BIZ --> GUARDS
  ADMIN --> GUARDS
  GUARDS --> STORE

  PUBLIC & CUST & BIZ & ADMIN --> SHARED
  SHARED --> STORE
  SHARED --> PAY
  SHARED --> PDF
  SHARED --> I18N

  STORE --> PAYMOD
  STORE --> FSINIT
  STORE --> FIREBASE
  STORE <--> LS
  STORE <--> AUTH
  STORE <--> FIRESTORE
  FSINIT <--> FIRESTORE
  FIREBASE --> APPCHECK

  PAY --> PAYMOD
  PAY --> FIREBASE
  PAY --> PAYAPI
  PAY --> PAYPALSDK
  PAYAPI --> PAYPALAPI
  PAYAPI --> FIRESTORE

  FIRESTORE --- RULES
  STORAGE_BUCKET --- RULES
  STORE -.-> REMOTE
```

### Reading the layers

| Layer | Responsibility |
| --- | --- |
| **App shell** | Providers, global chrome (Navbar/Footer/AnnouncementBar), route table, lazy page loading, error boundary. |
| **Pages** | Role-specific screens; read/write only through `storageService` (plus `paypalService` via checkout modal). |
| **Shared components** | Cross-page modals and trackers that also call `storageService` directly. |
| **Services** | `storageService` is the read/write façade over localStorage + Firestore; `paypalService` is the only payment entry point; `firestoreInit` handles seeding/sync per document. |
| **Cloud** | Firebase Auth (identity), Firestore (shared data + rules), Storage (optional uploads), Payments API (server-authoritative money flow). |

---

## 2. Boot, Authentication & Data-Hydration Flow

```mermaid
sequenceDiagram
  autonumber
  participant Main as main.tsx
  participant Store as storageService
  participant FB as firebase.ts
  participant Auth as Firebase Auth
  participant FS as Firestore
  participant LS as localStorage
  participant Page as React Pages
  participant Guard as Route Guards

  Main->>FB: import initializes Firebase app (auth, db, storage, optional App Check)
  Main->>Store: new StorageService() (module import)
  Store->>LS: checkAndPurgeDemoData() one-time purge (ep_purged_demo_v5)
  Store->>Auth: onAuthStateChanged observer
  Store->>FS: setupRealtimeFirestoreListeners()
  Note over Store,FS: categories · businesses · reviews · subscriptionPlans · promotions · navMenu · settings/siteContent
  Main->>Store: syncWithFirestore()
  Store->>FS: ensureInitialDeploymentSeededAndFetch()
  FS-->>Store: platform + user collections
  Store->>LS: batch write ep_* keys
  Store-->>Page: notify() → subscribe listeners re-render

  alt Firebase user signs in
    Auth-->>Store: onAuthStateChanged(fbUser)
    Store->>FS: getDoc(users/{uid})
    alt profile missing
      Store->>FS: setDoc(users/{uid}, default CUSTOMER)
    end
    Store->>Store: setCurrentUser(user) → localStorage + sessionStorage
    Store->>FS: setupUserRealtimeListeners(user)
    Note over Store,FS: events · requests · bookings · transactions · notifications (+ users for ADMIN)
    Store-->>Page: notify()
  else logout
    Store->>Auth: signOut()
    Store->>Store: clear session, clearUserRealtimeListeners()
  end

  Page->>Guard: render protected route container
  Guard->>Store: BusinessProtectedRoute: getCurrentUser() + hasBusiness()
  Guard->>Store: AdminProtectedRoute: verifyAdminRole()
  Store->>Auth: getIdTokenResult() custom claims
  Store->>FS: getDoc(users/{uid}) role check
  Guard-->>Page: allow / redirect (/login, /business/onboarding) / Access denied
```

### Auth API surface (`storageService`)

| Method | What it does | Side effects |
| --- | --- | --- |
| `login(email, password)` | Firebase email/password sign-in; loads/creates `users/{uid}` | Sets session, attaches user listeners, admin audit log if `ADMIN` |
| `register({ name, email, password, role, city, phone })` | `createUserWithEmailAndPassword`; restricts public role to `CUSTOMER` / `BUSINESS_OWNER` | Writes `users/{uid}`, sets session, listeners |
| `authenticateWithGoogle(preferredRole)` | Google popup; existing profile kept, new profile created | Writes `users/{uid}`, session, listeners |
| `requestPasswordReset(email)` | Always returns success to avoid account enumeration | Sends Firebase reset email |
| `logout()` | Clears local session | `signOut`, clears listeners |
| `verifyAdminRole()` | Claim (`admin` / `role`) or Firestore `users/{uid}.role === 'ADMIN'` | Used only by `AdminProtectedRoute` |
| `isLoggedIn()` | Checks local current user | — |

---

## 3. Customer Journey — Connected Pages, Modals & Functions

```mermaid
flowchart TD
  HOME["HomePage /<br/>getBusinesses · getCategories · subscribe"]
  BROWSE["BrowseBusinessesPage /businesses<br/>fetchBusinesses · getBusinesses · subscribe<br/>(BusinessCard, FilterPanel, SearchBar)"]
  CAT["CategoryDetailPage /category/:slug<br/>getBusinesses · getCategories · getReviews"]
  DETAIL["BusinessDetailPage /business/:slug<br/>getBusinessBySlug · getActiveBusiness<br/>getReviews · getFavorites · toggleFavorite<br/>getCurrentUser · getEvents"]
  TOOLS["PlanningToolsPage /tools<br/>(local planner, no storage)"]
  AUTH["AuthPages /login /register /forgot-password<br/>login · register · authenticateWithGoogle<br/>requestPasswordReset · hasBusiness"]
  DASH["CustomerDashboardPage /dashboard<br/>getCurrentUser · getBookings · getEvents<br/>getOffers · subscribe"]
  EVENTS["MyEventsPage /my-events<br/>getEvents · getBookings · saveEvent<br/>deleteEvent · subscribe"]
  WORKSPACE["EventWorkspacePage /events/new · /events/:id<br/>getEventById · getEvents · fetchEvents<br/>saveEvent · deleteEvent · getRequests<br/>getOffers · getBookings · acceptOffer"]
  REQS["MyRequestsPage (CustomerRequestsPage) /requests<br/>getCurrentUser · getUserRequests · getOffers<br/>fetchRequests · fetchOffers · updateRequestStatus<br/>deleteRequest · acceptOffer"]
  OFFERS["CustomerOffersPage /offers<br/>getOffers · acceptOffer · subscribe"]
  BOOKINGS["CustomerBookingsPage /bookings<br/>getBookings · getTransactions<br/>confirmCashDeposit · subscribe · PDF"]
  MSGS["MessagesPage /messages<br/>getConversations · getCurrentUser<br/>sendMessage · subscribe"]
  FAVS["FavoritesPage /favorites<br/>getFavorites · getBusinesses · subscribe"]
  REVIEWS["CustomerReviewsPage /reviews<br/>getCurrentUser · getBookings<br/>getReviews · addReview · subscribe"]
  PROFILE["UserProfilePage /profile<br/>getCurrentUser · updateUser · logout<br/>getBookings · getEvents · getRequests<br/>getFavorites · deleteEvent"]

  WIZARD{{"EventWizardModal<br/>getCurrentUser · getCategories · saveEvent<br/>navigate → /events/:id"}}
  QUOTE{{"RequestQuoteModal<br/>getCurrentUser · getEvents · addRequest<br/>increments request.offersCount = 0"}}
  COMPARE{{"CompareOffersModal<br/>display-only · onAcceptOffer callback"}}
  CHECKOUT{{"PayPalCheckoutModal<br/>getCurrentUser · pricing quote<br/>paypalService.createOrder / captureOrder"}}

  BIZLEADS["Business Leads/Offers<br/>SendOfferModal → addOffer<br/>+ notification to customer"]

  HOME --> BROWSE & CAT & DASH
  BROWSE --> DETAIL
  CAT --> DETAIL
  HOME --> WIZARD
  DASH --> WIZARD
  WORKSPACE --> WIZARD
  EVENTS --> WIZARD
  PROFILE --> WIZARD
  WIZARD -->|saveEvent| WORKSPACE
  WIZARD -->|not logged in| AUTH

  BROWSE --> QUOTE
  CAT --> QUOTE
  DETAIL --> QUOTE
  WORKSPACE --> QUOTE
  REQS --> QUOTE
  QUOTE -->|addRequest| BIZLEADS
  BIZLEADS -->|addOffer| REQS
  REQS --> COMPARE
  OFFERS --> COMPARE
  WORKSPACE --> COMPARE

  COMPARE -->|"accept offer with checkout"| CHECKOUT
  CHECKOUT -->|onSuccess| WORKSPACE
  CHECKOUT -->|onSuccess| OFFERS
  OFFERS -->|"acceptOffer(offerId, paymentDetails)"| BOOKINGS
  WORKSPACE -->|"acceptOffer(offerId, paymentDetails)"| BOOKINGS
  DETAIL -->|"package booking: createDirectBooking"| BOOKINGS
  CHECKOUT -->|"DEMO/CASH → depositStatus PENDING"| BOOKINGS
  CHECKOUT -->|"LIVE → capture verified → depositStatus PAID"| BOOKINGS

  BOOKINGS --> REVIEWS
  BOOKINGS --> MSGS
  DETAIL -->|toggleFavorite| FAVS
  DASH --> OFFERS & BOOKINGS & MSGS & REQS & BROWSE
  PROFILE --> EVENTS & REQS & FAVS & BOOKINGS & MSGS
```

### Customer flow in words

1. **Discover** — `HomePage` → `BrowseBusinessesPage` / `CategoryDetailPage` → `BusinessDetailPage` (reviews, packages, favorites, direct quote request).
2. **Plan** — `EventWizardModal` calls `storage.saveEvent()`; creates a `CustomerEvent` and routes to `EventWorkspacePage` (`/events/:id`).
3. **Request quotes** — `RequestQuoteModal` calls `storage.addRequest()`; the request is stored in `requests` (and mirrored to Firestore). Businesses see it in Leads.
4. **Receive offers** — Business `SendOfferModal` → `storage.addOffer()` writes `offers`, increments `request.offersCount`, and calls `addNotification()` for the customer.
5. **Compare & accept** — `CompareOffersModal` (pure UI) triggers the page callback. `EventWorkspacePage`, `CustomerOffersPage` and `BusinessDetailPage` open `PayPalCheckoutModal`. On success:
   - Offer flow: `storage.acceptOffer(offerId, paymentDetails)` → marks offer `Accepted`, creates booking + deposit transaction, sends notification.
   - Package flow: `storage.createDirectBooking(data)` → creates booking + deposit transaction.
   - Legacy `MyRequestsPage` path: direct `storage.acceptOffer(offer.id)` without checkout (no payment details) — see **Coupling warnings** below.
6. **Pay** — inside `PayPalCheckoutModal`, `payments/pricing` recomputes the canonical quote; `paypalService` runs LIVE (backend + PayPal SDK) or DEMO simulation; cash generates a reservation voucher with `status: PENDING`.
7. **Manage booking** — `CustomerBookingsPage` shows bookings/transactions, downloads PDF receipts/vouchers (`utils/pdfExport`), and submits cash proof (`confirmCashDeposit`). `MessagesPage` uses `sendMessage()` (adds notification to the other party).
8. **Review** — `CustomerReviewsPage` adds a review tied to a completed booking (`addReview` updates reviews + recalculates business rating/count); business replies via `BusinessReviewsPage` → `replyToReview`.

---

## 4. Public Pages Map

```mermaid
flowchart LR
  NAVBAR["Navbar / Footer / AnnouncementBar<br/>getSiteContent · getNavigationMenu · getCategories<br/>getBusinesses · getNotifications · subscribe"]

  subgraph PUBLIC["Public Routes"]
    R_HOME["/ HomePage"]
    R_BIZ["/businesses[/:category] BrowseBusinessesPage"]
    R_CAT["/category/:slug CategoryDetailPage"]
    R_DETAIL["/business/:slug BusinessDetailPage"]
    R_STATIC["/how-it-works · /pricing · /faq · /about<br/>StaticPages.tsx"]
    R_LEGAL["/terms · /privacy · /cookies<br/>LegalPages.tsx"]
    R_AUTH["/login · /register · /forgot-password<br/>AuthPages.tsx"]
    R_TOOLS["/tools PlanningToolsPage"]
    R_PARTNER["/verified-partner BecomeVerifiedPartnerPage<br/>submitVerificationApplication"]
    R_PROFILE["/profile UserProfilePage"]
    R_404["* NotFoundPage"]
  end

  core["storageService"]
  NAVBAR --> core
  PUBLIC --> core
  R_HOME --> R_BIZ
  R_HOME --> R_STATIC
  R_STATIC -->|"PricingPage upgrades plan"| PAYUI{{"PayPalCheckoutModal<br/>getSubscriptionPlans · createTransaction<br/>updateBusiness(subscriptionTier) only if !isDemo"}}
  PAYUI --> core
  R_DETAIL -->|"RequestQuoteModal → addRequest"| core
  R_DETAIL -->|"PayPalCheckoutModal → createDirectBooking"| core
  R_AUTH -->|"login/register/Google"| core
  R_PROFILE -->|"logout · updateUser · deleteEvent"| core
```

| Route | Page | Key `storageService` calls | Shared components | Navigates to |
| --- | --- | --- | --- | --- |
| `/` | `HomePage` | `getBusinesses`, `getCategories`, `subscribe` | `BusinessCard`, `CategoryCard`, `SearchBar`, `EventWizardModal` | `/businesses`, `/pricing`, `/register`, `/events/:id` |
| `/businesses`, `/businesses/:category` | `BrowseBusinessesPage` | `fetchBusinesses`, `getBusinesses`, `subscribe` | `BusinessCard`, `FilterPanel`, `EmptyState`, `RequestQuoteModal` | `/business/:slug` |
| `/category/:slug` | `CategoryDetailPage` | `getBusinesses`, `getCategories`, `getReviews`, `subscribe` | `BusinessCard`, `RequestQuoteModal`, `RatingStars` | `/businesses`, `/business/:slug` |
| `/business/:slug` | `BusinessDetailPage` | `getBusinessBySlug`, `getActiveBusiness`, `getReviews`, `getFavorites`, `toggleFavorite`, `getCurrentUser`, `getEvents`, `createDirectBooking` | `LightboxModal`, `RequestQuoteModal`, `PayPalCheckoutModal`, `RatingStars`, `VerifiedBadge` | `/businesses`, `/business/dashboard` |
| `/how-it-works`, `/faq`, `/about` | `StaticPages.tsx` | none | i18n only | `/terms`, `/privacy`, `/cookies`, `/events/new` |
| `/pricing` | `PricingPage` (`StaticPages.tsx`) | `getSubscriptionPlans`, `getCurrentUser`, `getBusinessForUser`, `createTransaction`, `updateBusiness` | `PayPalCheckoutModal` | checkout subscription |
| `/terms`, `/privacy`, `/cookies` | `LegalPages.tsx` | direct `localStorage` cookie prefs only | — | `/` |
| `/login`, `/register`, `/forgot-password` | `AuthPages.tsx` | `login`, `register`, `authenticateWithGoogle`, `requestPasswordReset`, `hasBusiness`, `getCategories` | `CitySelect`, `EventorLogo` | role-based: `/dashboard`, `/business/dashboard`, `/business/onboarding`, `/admin` |
| `/tools` | `PlanningToolsPage` | none (browser planner) | — | `/businesses?category=...` |
| `/verified-partner` | `BecomeVerifiedPartnerPage` | `getCategories`, `getCurrentUser`, `submitVerificationApplication` | `CitySelect` | `/businesses`, `/pricing` |
| `/profile`, `/customer/profile` | `UserProfilePage` | `getCurrentUser`, `isLoggedIn`, `updateUser`, `logout`, `getBookings`, `getEvents`, `getRequests`, `getFavorites`, `deleteEvent`, `subscribe` | `EventWizardModal`, `CitySelect` | role dashboards, `/bookings`, `/requests`, `/my-events`, `/favorites`, `/messages`, `/admin` |

---

## 5. Business Portal Map

Guard: `BusinessProtectedRoute` allows `BUSINESS`, `BUSINESS_OWNER`, `BUSINESS_MANAGER`, `BUSINESS_STAFF`, `ADMIN`. Users without a storefront are redirected to `/business/onboarding` (except `ADMIN`). A `CUSTOMER` can self-upgrade to `BUSINESS_OWNER` via the guard’s “Activate Free Business Role” action (`storage.updateUser`).

```mermaid
flowchart TB
  GUARD["BusinessProtectedRoute<br/>getCurrentUser · hasBusiness · updateUser · subscribe"]
  LAYOUT["BusinessLayout + BusinessSidebar<br/>getActiveBusiness · getCurrentUser<br/>getRequests · getOffers · getBookings<br/>getReviews"]
  ONBOARD["BusinessOnboardingPage /business/onboarding (public)<br/>getCurrentUser · getCategories<br/>createBusiness · updateUser"]

  subgraph CORE["Core & CRM"]
    DASH["BusinessDashboardPage /business/dashboard<br/>fetchRequests · getRequests · getOffers<br/>getBookings · getActiveBusiness · subscribe"]
    LEADS["BusinessLeadsPage /business/leads<br/>fetchRequests · getRequests · subscribe"]
    OFFL["BusinessOffersPage /business/offers<br/>getOffers · subscribe"]
    BBOOK["BusinessBookingsPage /business/bookings<br/>getBookings · updateBookingStatus<br/>getActiveBusiness · getBankDetails · subscribe"]
    CAL["BusinessCalendarPage /business/calendar<br/>getBookings · getActiveBusiness · subscribe"]
  end

  subgraph SHOW["Showcase & Marketing"]
    PKG["BusinessPackagesPage /business/packages<br/>getActiveBusiness · updateBusiness"]
    PORT["BusinessPortfolioPage /business/portfolio<br/>getActiveBusiness · updateBusiness"]
    PROMO["BusinessPromotionsPage /business/promotions<br/>getPromotions · getSettings · requestPromotion<br/>getActiveBusiness · subscribe"]
  end

  subgraph REP["Reputation & Growth"]
    REV["BusinessReviewsPage /business/reviews<br/>getReviews · replyToReview<br/>getActiveBusiness · subscribe"]
    MSG["MessagesPage /messages<br/>getConversations · sendMessage"]
    ANA["BusinessAnalyticsPage /business/analytics<br/>getBookings · getOffers · getRequests"]
  end

  subgraph FIN["Finance & Settings"]
    FINP["BusinessFinancesPage /business/finances<br/>getBusinessTransactions · getPayoutRequests<br/>createPayoutRequest · getBankDetails<br/>saveBankDetails · getBookings · subscribe"]
    SET["BusinessSettingsPage /business/settings<br/>getActiveBusiness · updateBusiness"]
  end

  SENDOFF{{"SendOfferModal<br/>getCurrentUser · getBusinesses<br/>getProposalTemplates · addOffer"}}
  INV{{"InvoiceModal<br/>getActiveBusiness · getBankDetails<br/>downloadInvoicePdf"}}
  CALVIEW["CalendarView<br/>getBusinesses · updateBusiness"]

  ONBOARD -->|createBusiness| DASH
  GUARD --> LAYOUT --> CORE & SHOW & REP & FIN
  DASH --> SENDOFF
  LEADS --> SENDOFF
  SENDOFF -->|"addOffer → notification"| OFFL
  BBOOK --> INV
  FINP --> INV
  CAL --> CALVIEW
  BBOOK -->|"/messages"| MSG
  DASH -->|navigate| FINP & ANA & CAL & PKG & PORT & PROMO & REV
```

| Page | Functions used | Notes |
| --- | --- | --- |
| `BusinessOnboardingPage` | `getCurrentUser`, `getCategories`, `createBusiness`, `updateUser` | Creates storefront (`organizationId = user.id`), routes to dashboard. Not behind guard. |
| `BusinessDashboardPage` | `fetchRequests`, `getRequests`, `getOffers`, `getBookings`, `getActiveBusiness`, `getCurrentUser`, `subscribe` | Opens `SendOfferModal`; quick links to all business modules. |
| `BusinessLeadsPage` | `fetchRequests`, `getRequests`, `subscribe` | Sends offers through `SendOfferModal` → `addOffer`. |
| `BusinessOffersPage` | `getOffers`, `subscribe` | Lists submitted proposals and statuses. |
| `BusinessBookingsPage` | `getBookings`, `updateBookingStatus`, `getActiveBusiness`, `getBankDetails`, `subscribe` | Manage status, invoice modal + PDF, contact client (`/messages`). |
| `BusinessCalendarPage` | `getBookings`, `getActiveBusiness`, `subscribe` | `CalendarView` blocks/unblocks dates via `updateBusiness`. |
| `BusinessPackagesPage` | `getActiveBusiness`, `updateBusiness` | Edits `business.packages` (used by public `BusinessDetailPage` checkout). |
| `BusinessPortfolioPage` | `getActiveBusiness`, `updateBusiness` | Gallery editor with `LightboxModal`. |
| `BusinessPromotionsPage` | `getPromotions`, `getSettings`, `requestPromotion`, `getActiveBusiness`, `subscribe` | Requests promotion placement; admin approves via `togglePromotion`. |
| `BusinessReviewsPage` | `getReviews`, `replyToReview`, `getActiveBusiness`, `subscribe` | Reply stored on review (`businessReply`). |
| `BusinessFinancesPage` | `getBusinessTransactions`, `getPayoutRequests`, `createPayoutRequest`, `getBankDetails`, `saveBankDetails`, `getBookings`, `subscribe` | Invoices, bank details, payout requests. |
| `BusinessAnalyticsPage` | `getBookings`, `getOffers`, `getRequests` | Read-only derived metrics. |
| `BusinessSettingsPage` | `getActiveBusiness`, `updateBusiness` | Storefront profile, categories, location, subscription tier display. |

---

## 6. Admin Portal Map

Guard: `AdminProtectedRoute` calls `storage.verifyAdminRole()` (Firebase custom claim **or** `users/{uid}.role === 'ADMIN'`). Local localStorage role is only a hint.

```mermaid
flowchart TB
  AGUARD["AdminProtectedRoute<br/>getCurrentUser · verifyAdminRole · subscribe"]
  ASIDE["AdminSidebar"]
  subgraph ADMIN["/admin/* pages"]
    ADASH["AdminDashboardPage /admin<br/>seedFirestoreCollections · fetchFirestoreDashboardData<br/>getFirestoreSyncStatus · getUsers · getBusinesses<br/>getCategories · getEvents · getBookings<br/>getTransactions · getAuditLogs · subscribe"]
    ATX["AdminTransactionsPage /admin/transactions<br/>getTransactions · subscribe · PDF"]
    AUSR["AdminUsersPage /admin/users<br/>getUsers · fetchUsers · updateUser<br/>deleteUser · setCurrentUser · logAdminAction"]
    ABIZ["AdminBusinessesPage /admin/businesses<br/>getBusinesses · fetchBusinesses · getCategories<br/>updateBusiness · logAdminAction"]
    AVER["AdminVerificationsPage /admin/verifications<br/>getVerifications · updateVerificationStatus"]
    AEVT["AdminEventsPage /admin/events<br/>getEvents · fetchEvents · deleteEvent · logAdminAction"]
    ACAT["AdminCategoriesPage /admin/categories<br/>getCategories · saveCategory · deleteCategory · resetCategories<br/>getNavigationMenu · saveNavMenuItem · deleteNavMenuItem<br/>moveNavMenuItem · resetNavigationMenu"]
    ACONT["AdminContentPage /admin/content<br/>getSiteContent · saveSiteContent · resetSiteContent"]
    APROMO["AdminPromotionsPage /admin/promotions<br/>getBusinesses · getPromotions · togglePromotion"]
    ASUB["AdminSubscriptionsPage /admin/subscriptions<br/>getSubscriptionPlans · saveSubscriptionPlans"]
    AEMAIL["AdminEmailsPage /admin/emails<br/>getEmailTemplates · saveEmailTemplate<br/>getCurrentUser · logAdminAction"]
    ASET["AdminSettingsPage /admin/settings<br/>getSettings · saveSettings · logAdminAction"]
    ALOG["AdminLogsPage /admin/audit + /admin/logs<br/>getAuditLogs · logAdminAction · getCurrentUser"]
  end

  AGUARD --> ASIDE
  AGUARD --> ADMIN
  ADMIN --> STORE[("storageService")]
  STORE -.-> FSINIT[("firestoreInit<br/>firestore dashboard fetch / seed")]
```

| Page | Special behaviour | Firestore / local collections touched |
| --- | --- | --- |
| `AdminDashboardPage` | Can re-seed collections (`seedFirestoreCollections(true)`), fetch dashboard snapshot; displays sync status. | all collections (`users`, `businesses`, `categories`, `events`, `bookings`, `transactions`, `auditLogs`, …) |
| `AdminTransactionsPage` | Read-only ledger + PDF export. | `transactions` |
| `AdminUsersPage` | Role edits, delete user, impersonate via `setCurrentUser` (local session only), audit logs. | `users`, `auditLogs` |
| `AdminBusinessesPage` | Verify/feature businesses (trust signals), audit logs. | `businesses`, `categories`, `auditLogs` |
| `AdminVerificationsPage` | Approve/reject applications; approval flips business `verified`. | `verificationApplications`, `businesses` |
| `AdminEventsPage` | Moderate/delete events, audit logs. | `events`, `auditLogs` |
| `AdminCategoriesPage` | Category CRUD/reset + navigation menu CRUD/reorder. | `categories`, `navMenu` |
| `AdminContentPage` | Global CMS blocks, footer, brand copy. | `settings/siteContent` (`ep_site_content`) |
| `AdminPromotionsPage` | Toggle promotion active/inactive. | `promotions` |
| `AdminSubscriptionsPage` | Edit plan prices/features. | `subscriptionPlans` |
| `AdminEmailsPage` | Edit transactional email templates. | `emailTemplates` |
| `AdminSettingsPage` | Commission %, deposit %, currency, escrow terms. | `settings` (`ep_platform_settings`) |
| `AdminLogsPage` | Audit log viewer + admin actions. | `auditLogs` |

---

## 7. Payments Subsystem — Deep Dive

See [`docs/PAYMENTS.md`](./PAYMENTS.md) for the full server contract.

```mermaid
sequenceDiagram
  autonumber
  participant User as Customer
  participant Page as Page (Offers/Workspace/BusinessDetail/Pricing)
  participant Modal as PayPalCheckoutModal
  participant Pricing as payments/pricing.ts
  participant Svc as paypalService
  participant API as Payments API
  participant PayPal as PayPal Orders v2
  participant FS as Firestore
  participant Store as storageService

  Page->>Modal: open(offer | customItem, onSuccess)
  Modal->>Pricing: calculateDepositQuote / calculateQuoteForCheckoutItem
  Pricing-->>Modal: canonical quote (20% deposit, 2% fee, 0% cash)

  alt LIVE online (VITE_PAYMENTS_API_URL set)
    Modal->>Svc: loadSdk() → render PayPal Buttons
    User->>Modal: click PayPal button
    Modal->>Svc: createOrder(CreateOrderInput)
    Svc->>Svc: zod validate + Firebase ID token + Idempotency-Key
    Svc->>API: POST /payments/paypal/orders
    API->>PayPal: create order (server recomputes price)
    API-->>Svc: { order: { id, status } }
    User->>PayPal: approve in hosted window
    PayPal-->>Modal: onApprove(orderID)
    Modal->>Svc: captureOrder(orderId, expectedAmount, currency)
    Svc->>API: POST /payments/paypal/orders/{id}/capture
    API->>PayPal: capture order
    PayPal-->>API: capture result
    API->>FS: Admin SDK: write transaction + booking depositStatus=PAID
    API-->>Svc: capture payload
    Svc->>Svc: verify mode=live, status=COMPLETED, orderId, amount & currency to the cent
    Svc-->>Modal: PayPalCapture
    Modal->>Modal: result.isDemo = false, status = COMPLETED
  else DEMO online (no API URL)
    Modal->>Svc: createOrder() → local DEMO-ORD id (mode demo)
    User->>Modal: Simulate payment
    Modal->>Svc: captureOrder() → status DEMO (never COMPLETED)
    Modal->>Modal: result.isDemo = true, status = DEMO
  else CASH in person
    User->>Modal: Confirm booking with cash
    Modal->>Modal: generate CASH-EVT-xxxx voucher, status PENDING, fee 0
  end

  Modal->>Page: onSuccess(PayPalSuccessResult)
  Page->>Store: acceptOffer(offerId, paymentDetails) or createDirectBooking(...)
  Store->>Pricing: recompute canonical deposit/fee (ignores client hints)
  Store->>Store: localStorage booking + transaction
  alt result.isDemo or CASH
    Store->>Store: booking.depositStatus = PENDING, tx.status = PENDING
    Note over Store: Firestore transaction sync is blocked by rules until backend verifies
  else LIVE verified
    Store->>Store: booking.depositStatus = PAID, tx.status = COMPLETED
  end
  Store-->>Page: notify()
```

| Module | Key exports / methods | Purpose |
| --- | --- | --- |
| `src/services/payments/pricing.ts` | `DEPOSIT_RATE`, `PLATFORM_FEE_RATE`, `roundMoney`, `calculateDepositQuote`, `calculateSubscriptionQuote`, `calculateQuoteForCheckoutItem`, `quoteToCents`, `amountsMatch`, `formatMoney` | Single source of truth for amounts. Integer-cent rounding, bounds (`PAYMENT_LIMITS`), supported currencies (`EUR`, `USD`, `GBP`, `BGN`). |
| `src/services/payments/validation.ts` | `createOrderRequestSchema`, `captureOrderRequestSchema`, `paypalCaptureResponseSchema`, `parseOrThrow` | Zod validation of all payment payloads at the client boundary. |
| `src/services/payments/errors.ts` | `PaymentError`, `isPaymentError`, `normalizePaymentError` | Typed error codes (`VALIDATION`, `CONFIG`, `AUTH`, `NETWORK`, `TIMEOUT`, `DECLINED`, `SERVER`, `CANCELLED`, `UNKNOWN`) with `retryable` flag. |
| `src/services/paypalService.ts` | `PayPalService` (exported class) · default `paypalService` | Mode detection, SDK loading, `createOrder`, `captureOrder`, timeout + retry + idempotency, strict response verification. Demo capture returns `status: 'DEMO'`. |
| `PayPalCheckoutModal` | props `{ isOpen, onClose, offer?, customItem?, onSuccess }` | Accessible checkout dialog, channel tabs (online/cash), live SDK buttons, demo simulator, cash voucher, success receipt, PDF download. Never collects card PAN/CVC. |
| Consumers | `CustomerOffersPage`, `EventWorkspacePage`, `BusinessDetailPage`, `StaticPages` (PricingPage) | Pass `paymentDetails`/`isDemo` into `storageService`; demo never grants paid tier or `PAID` deposit. |

### Consumers → storage call matrix

| Consumer | Checkout item | Success handler |
| --- | --- | --- |
| `CustomerOffersPage` | `offer` | `storage.acceptOffer(offerId, { paypalTransactionId, paypalOrderId, paypalCaptureId, paymentMethod, fundingSource, isDemo })` |
| `EventWorkspacePage` | `offer` or `customItem` | `storage.acceptOffer(offerId, paymentDetails)` |
| `BusinessDetailPage` | package `customItem` (`PACKAGE_DEPOSIT`) | `storage.createDirectBooking({ ...booking fields, paymentMethod, fundingSource, paypalTransactionId, paypalOrderId, paypalCaptureId, purchaseDescription, isDemo })` |
| `StaticPages` (`PricingPage`) | `customItem` (`SUBSCRIPTION`) | `storage.createTransaction(...)`; `storage.updateBusiness({ ...userBiz, subscriptionTier })` **only** for verified live payments; demo writes `[DEMO]` transaction as `PENDING` |

---

## 8. Data Layer & Sync Architecture

```mermaid
flowchart LR
  subgraph UI["Pages / Components"]
    READ["storage.getX() / fetchX()"]
    WRITE["storage.action() e.g. addOffer, acceptOffer, saveEvent"]
    SUB["storage.subscribe(callback)"]
  end

  subgraph SVC["storageService singleton"]
    MEM["In-memory helpers<br/>readJson/writeJson · debounce notify() 50ms"]
    AUTHFN["Auth facade<br/>Firebase Auth + users/{uid}"]
    DOMAIN["Domain methods<br/>categories · users · businesses · events<br/>requests · offers · bookings · transactions<br/>conversations · notifications · reviews<br/>verifications · promotions · finance · settings"]
    FEED["fetch* methods<br/>query Firestore → localStorage"]
    LISTEN["Realtime listeners<br/>platform + user-scoped onSnapshot"]
  end

  subgraph LOCAL["localStorage (ep_* keys)"]
    KEYS["JSON cache of every collection"]
  end

  subgraph FS["Firestore collections"]
    COL["users · businesses · categories · events · requests<br/>offers · bookings · transactions · reviews · conversations<br/>notifications · verificationApplications · promotions<br/>payoutRequests · subscriptionPlans · auditLogs<br/>settings · emailTemplates · navMenu"]
  end

  subgraph SYNC["firestoreInit.ts"]
    SEED["initializeFirestoreCollections (seed catalog)"]
    FETCHALL["fetchFirestoreDashboardData"]
    ONE["syncDocToFirestore(collection, id, data)<br/>setDoc(..., { merge: true })"]
    BOOT["ensureInitialDeploymentSeededAndFetch"]
  end

  READ --> MEM --> KEYS
  WRITE --> DOMAIN --> KEYS
  DOMAIN --> ONE --> COL
  DOMAIN --> MEM
  DOMAIN -->|this.notify()| SUB
  FEED --> COL
  FEED -->|write cache| KEYS
  FEED --> SUB
  COL -. onSnapshot .-> LISTEN -->|write cache| KEYS
  LISTEN --> SUB
  AUTHFN <--> COL
  BOOT --> SEED --> COL
  BOOT --> FETCHALL --> COL
  BOOT -->|batch hydrate| KEYS
```

### Read/write contract

1. **Reads** are synchronous from localStorage (`getBookings()`, `getOffers()`, …) so React renders instantly and survives offline/refresh.
2. **Writes** are synchronous locally (optimistic) + fire-and-forget `syncDocToFirestore()` (`setDoc` merge) + `notify()`.
3. **Realtime** `onSnapshot` listeners keep the cache fresh across tabs/devices for platform collections and the signed-in user’s own collections.
4. **Security** — `firestore.rules` blocks client writes to money-bearing fields (`transactions`, booking amounts/deposit status, trust signals); the trusted backend writes those with the Admin SDK. `syncDocToFirestore` catches and logs rule rejections, leaving local demo state intact.
5. **Resilience** — all localStorage reads go through `readJson`/`writeJson` safe helpers; corrupt entries fall back instead of crashing renders.

### localStorage key map

| Key | Shape | Owner / UI |
| --- | --- | --- |
| `ep_current_user` / `ep_session_user` | `User` | Auth session cache (`storageService`) |
| `ep_users` | `User[]` | Admin users, auth lookups |
| `ep_categories` | `Category[]` | Navbar, Home, Browse, Admin CMS |
| `ep_nav_menu` | `NavMenuItem[]` | Navbar (admin-edited CMS) |
| `ep_site_content` | `SiteContent` | Navbar, Footer, AnnouncementBar, Admin Content |
| `ep_businesses` | `Business[]` | Public listings, Business portal, Admin |
| `ep_events` | `CustomerEvent[]` | MyEvents, EventWorkspace, Profile, Admin |
| `ep_requests` | `CustomerRequest[]` | MyRequests, EventWorkspace, Business leads |
| `ep_offers` | `BusinessOffer[]` | Offers pages, EventWorkspace, Business offers |
| `ep_bookings` | `Booking[]` | Customer/Business bookings, Calendar, Finances |
| `ep_transactions` | `Transaction[]` | Bookings, Finances, Admin transactions |
| `ep_conversations` | `Conversation[]` | Messages |
| `ep_notifications` | `NotificationItem[]` | Navbar bell + notifications |
| `ep_reviews` | `Review[]` | BusinessDetail, Category/Home, Reviews pages |
| `ep_verifications` | `VerificationApplication[]` | BecomeVerifiedPartner, Admin verifications |
| `ep_promotions` | `PromotionItem[]` | Business promotions, Admin promotions |
| `ep_payout_requests` | `PayoutRequest[]` | Business finances |
| `ep_proposal_templates` | `ProposalTemplate[]` | SendOfferModal templates |
| `ep_bank_${businessId?}` (`ep_bank_default`) | `BankDetails` | Finances, InvoiceModal |
| `ep_audit_logs` | `AuditLogItem[]` | Admin logs, writes from admin actions/auth |
| `ep_subscription_plans` | `SubscriptionPlan[]` | PricingPage, Admin subscriptions |
| `ep_platform_settings` | `PlatformSettings` | Promotions, Admin settings |
| `ep_email_templates` | `EmailTemplate[]` | Admin emails |
| `ep_favorites` | `string[]` (business ids) | BusinessCard, FavoritesPage |
| `ep_purged_demo_v5` | `'true'` | One-time legacy purge flag |
| `eventor_cookie_preferences` | cookie consent JSON | CookiesPage |

### Firestore collection sync matrix

| Collection | Client reads | Client writes (`storageService`) | Realtime listener | Notes |
| --- | --- | --- | --- | --- |
| `categories` | public | admin | global | seeded from `mockData.CATEGORIES` |
| `navMenu` | public | admin | global | admin ordering |
| `subscriptionPlans` | public | admin | global | seeded from `mockData` |
| `settings` | public | admin | `settings/siteContent` doc | CMS + fees; no secrets |
| `businesses` | public | owner (`organizationId`) + admin | global | trust signals locked by rules |
| `users` | own doc / admin | own profile, admin | admin only | role escalation prevented by rules |
| `events` | owner / admin | customer | user-scoped | |
| `requests` | customer / business / admin | customer create/delete; business `offersCount` | user-scoped | rules restrict business update to `offersCount` |
| `offers` | request owner / business / admin | business create; customer status; business edit | via fetch / local | prices validated by rules |
| `bookings` | customer / business / admin | customer create (`depositStatus: PENDING`), parties status only | user-scoped | payment fields server/admin only |
| `transactions` | customer / business / admin | **admin/server only** | user-scoped | client sync attempts may be rejected by rules (expected) |
| `reviews` | public | customer create/edit (own booking); business reply | global | rating 1–5, comment ≤ 2000, photos ≤ 8 |
| `conversations` + `messages` subcollection | participants / admin | participants | via fetch / local | message sender must equal uid |
| `notifications` | recipient / admin | self or admin | user-scoped | merged with local notifications |
| `verificationApplications` | owner / admin | owner create/edit (not status) | local/fetch | admin approves |
| `promotions` | public | admin toggle; business creates request? | global | business request → admin approval |
| `payoutRequests` | owner / admin | business create (`PENDING`) | local/fetch | admin only updates |
| `auditLogs` | admin | admin create | local/fetch | immutable |
| `emailTemplates` | **admin only** | admin | local/fetch | — |
| `bankDetails` | owner | business | local/fetch | synced via `syncDocToFirestore('bankDetails', ...)` |

---

## 9. Service Function Reference by Domain

### 9.1 Auth & session (`storageService`)
`getCurrentUser`, `setCurrentUser`, `isLoggedIn`, `login`, `register`, `authenticateWithGoogle`, `requestPasswordReset`, `verifyAdminRole`, `logout`, `updateUser`, `deleteUser`.

### 9.2 Platform CMS (`storageService`)
`getCategories`, `fetchCategories`, `saveCategory`, `deleteCategory`, `resetCategories`,
`getNavigationMenu`, `fetchNavigationMenu`, `saveNavMenuItem`, `deleteNavMenuItem`, `resetNavigationMenu`, `moveNavMenuItem`,
`getSiteContent`, `saveSiteContent`, `resetSiteContent`,
`getSubscriptionPlans`, `saveSubscriptionPlans`,
`getSettings`, `saveSettings`,
`getEmailTemplates`, `saveEmailTemplate`.

### 9.3 Businesses & users
`getUsers`, `fetchUsers`, `getBusinesses`, `fetchBusinesses`, `getBusinessBySlug`, `hasBusiness`, `getBusinessForUser`, `createBusiness`, `updateBusiness`, `getActiveBusiness`.

### 9.4 Events
`getEvents`, `fetchEvents`, `getEventById`, `saveEvent`, `deleteEvent`.

### 9.5 Requests & offers (marketplace)
| Function | Writes | Side effects |
| --- | --- | --- |
| `getRequests`, `fetchRequests`, `getUserRequests` | — | `getUserRequests` filters strictly by customer id/email; no “all” fallback when filter is active |
| `addRequest` | `ep_requests`, Firestore `requests` | sets `status: 'Pending'`, `offersCount: 0` |
| `deleteRequest`, `updateRequestStatus` | `ep_requests` | syncs request doc |
| `getOffers`, `fetchOffers`, `getRequestOffers` | — | — |
| `addOffer` | `ep_offers`, Firestore `offers` | increments request `offersCount`, creates customer notification |
| `acceptOffer(offerId, paymentDetails?)` | `ep_offers`, `ep_bookings`, `ep_transactions`, Firestore syncs | idempotent by `offerId`; recomputes canonical deposit/fee; `isDemo`/cash → `PENDING`; creates booking + transaction + notification |
| `createDirectBooking(data)` | `ep_bookings`, `ep_transactions` | idempotent by capture/order id; canonical quote; `isDemo`/cash → `PENDING` |

### 9.6 Bookings, payments & finance
| Function | Purpose |
| --- | --- |
| `createTransaction(txData)` | Creates transaction record (`ep_transactions` + Firestore sync) with status/type/method/funding. |
| `getBookings`, `fetchBookings` | Read bookings (cache/Firestore). |
| `updateBookingStatus(bookingId, status)` | Party updates booking lifecycle status (rules allow status-only). |
| `confirmCashDeposit(bookingId, proof)` | Marks deposit `PAID`, attaches receipt proof, updates/creates transaction. Backend verification recommended in production. |
| `getTransactions`, `getCustomerTransactions`, `getBusinessTransactions`, `fetchTransactions` | Ledger reads scoped by role. |
| `getBankDetails`, `saveBankDetails` | Business bank info. |
| `getPayoutRequests`, `createPayoutRequest` | Payout workflow (`PENDING`). |
| `requestPromotion`, `getPromotions`, `togglePromotion` | Paid placement request/approval. |

### 9.7 Communication & engagement
`getConversations`, `sendMessage(conversationId, content, sender)` (writes conversation, syncs Firestore, notifies recipient),
`getNotifications`, `addNotification`, `markNotificationAsRead`, `markAllNotificationsAsRead`,
`getReviews`, `addReview` (recomputes business rating/reviewCount), `replyToReview`,
`getFavorites`, `toggleFavorite`.

### 9.8 Verification, audit & sync
`getVerifications`, `fetchVerifications`, `submitVerificationApplication`, `updateVerificationStatus` (approved → updates business `verified`),
`getAuditLogs`, `fetchAuditLogs`, `logAdminAction`, `saveAuditLog`,
`getFirestoreSyncStatus`, `subscribe`, `syncWithFirestore`, `seedFirestoreCollections`, `fetchFirestoreDashboardData`,
`setupRealtimeFirestoreListeners`, `setupUserRealtimeListeners`.

### 9.9 `firestoreInit.ts`
| Export | Role |
| --- | --- |
| `checkFirestoreInitialized()` | Probe if taxonomy seeded. |
| `initializeFirestoreCollections(force)` | Seed categories / subscription plans / nav menu into Firestore. |
| `fetchCollectionFromFirestore`, `fetchCollectionWithCountFromFirestore` | Generic collection reads. |
| `syncDocToFirestore(colName, id, data)` | `setDoc(..., { merge: true })`; strips `undefined` via JSON round-trip; logs and swallows errors. |
| `fetchFirestoreDashboardData()` | Bulk read for admin dashboard. |
| `ensureInitialDeploymentSeededAndFetch()` | Boot routine used by `syncWithFirestore()`. |

### 9.10 Utilities
| Module | Functions |
| --- | --- |
| `src/utils/pdfExport.ts` | `downloadVoucherPdf` (cash voucher), `downloadReceiptPdf` (PayPal/demo receipt), `downloadInvoicePdf` (business invoice). |
| `src/services/payments/*` | See §7. |
| `src/types/validation.ts` | Zod base schemas (`UserSchema`, `CategorySchema`, `BusinessSchema`) for shared entity validation. |
| `src/i18n/LanguageContext.tsx` | `useTranslation()` (`language`, `isBg`, `t`) used by nearly every page/component. |

---

## 10. Shared Component → Function Map

| Component | Where used | Functions / services called | Emits / navigates |
| --- | --- | --- | --- |
| `Navbar` | App shell | `getCurrentUser`, `getNotifications`, `getCategories`, `getNavigationMenu`, `getSiteContent`, `getBusinesses`, `logout`, `markNotificationAsRead`, `markAllNotificationsAsRead`, `subscribe` | navigate role dashboards, `/login`, `/requests`, `/events/new`, `/pricing`, `/tools` |
| `Footer` / `AnnouncementBar` | App shell | `getSiteContent`, `getCategories`, `subscribe` | links `/businesses`, legal pages |
| `AdminProtectedRoute` | `/admin/*` | `getCurrentUser`, `verifyAdminRole`, `subscribe` | allow / login redirect / Access denied |
| `BusinessProtectedRoute` | `/business/*` (except onboarding) | `getCurrentUser`, `hasBusiness`, `updateUser`, `subscribe` | allow / `/business/onboarding` / `/login` |
| `BusinessLayout` + `BusinessSidebar` | all business pages | `getActiveBusiness`, `getCurrentUser`, `getRequests`, `getOffers`, `getBookings`, `getReviews` | nav links to all business sections + `/messages` |
| `AdminSidebar` | all admin pages | none (pure navigation) | all `/admin/*` links |
| `EventWizardModal` | Home, Dashboard, Events, Workspace, Profile | `getCurrentUser`, `getCategories`, `saveEvent` | navigate `/events/:id`; redirects to `/login`/`/register` if anonymous |
| `RequestQuoteModal` | Browse, Category, BusinessDetail, Workspace, MyRequests | `getCurrentUser`, `getEvents`, `addRequest` | creates request (notifies businesses via Firestore) |
| `SendOfferModal` | Business Dashboard, Business Leads | `getCurrentUser`, `getBusinesses`, `getProposalTemplates`, `addOffer` | creates offer + notification |
| `CompareOffersModal` | Customer Offers, EventWorkspace, MyRequests | none (props/callback only) | `onAcceptOffer(offer)` → page chooses checkout/accept |
| `PayPalCheckoutModal` | Customer Offers, EventWorkspace, BusinessDetail, PricingPage | `getCurrentUser`, `paypalService.*`, `payments/pricing`, `payments/errors` | `onSuccess(PayPalSuccessResult)`; PDF downloads |
| `InvoiceModal` | Business Bookings, Business Finances | `getActiveBusiness`, `getBankDetails`, `downloadInvoicePdf` | — |
| `LightboxModal` | BusinessDetail, BusinessPortfolio | none | — |
| `BusinessCard` | Home, Browse, Category, Favorites | `getFavorites`, `toggleFavorite` | links to `/business/:slug` |
| `SearchBar` / `FilterPanel` | Home / Browse | `getCategories` | filters query params / navigation |
| `CalendarView` | BusinessCalendar | `getBusinesses`, `updateBusiness` | saves blocked/available dates |
| `ChecklistTracker` / `BudgetTracker` / `TimelineTracker` | EventWorkspace | `saveEvent` | updates event plan |
| `RatingStars`, `VerifiedBadge`, `EmptyState`, `LoadingSkeleton`, `ToastContext` | everywhere | UI only | — |
| `ui/Button`, `ui/Badge`, `ui/Alert` | new design system primitives (used in checkout, extensible) | UI only | — |

---

## 11. Route Guards & Role Access Matrix

| Surface | Guard | Allowed roles | Fallback |
| --- | --- | --- | --- |
| Public pages | none | everyone | — |
| `/business/onboarding` | none (page checks user) | signed-in `CUSTOMER` (upgrades to `BUSINESS_OWNER`), `BUSINESS_*`, `ADMIN` | prompts login |
| `/business/*` | `BusinessProtectedRoute` | `BUSINESS`, `BUSINESS_OWNER`, `BUSINESS_MANAGER`, `BUSINESS_STAFF`, `ADMIN` | no user → access gate with login / self-upgrade; business user without storefront → `/business/onboarding` |
| `/admin/*` | `AdminProtectedRoute` | verified `ADMIN` (Firestore role or custom claim) | Access Denied screen |
| Customer routes (`/dashboard`, `/events`, `/requests`, `/offers`, `/bookings`, `/messages`, `/favorites`, `/reviews`, `/profile`) | none at router (pages read current user) | any visitor; data functions scope by `currentUser` | login prompts from actions |

### Role escalation protections
- Public `register` / `authenticateWithGoogle` map roles to `CUSTOMER` or `BUSINESS_OWNER` only.
- `firestore.rules` blocks self-promotion to `ADMIN` and blocks editing `verified`, `featured`, `rating`, `reviewCount` from business owners.
- Admin guard re-verifies role against Firebase token claims + Firestore; localStorage is never trusted for admin access.
- Booking/transaction financial fields and review ownership are validated in rules; trusted backend owns payment confirmation.

---

## 12. Coupling Warnings — “If you change X, also check Y”

| Change | Must also check |
| --- | --- |
| Pricing rules (deposit %, fee %, currency) | `src/services/payments/pricing.ts`, `PayPalCheckoutModal`, `storageService.acceptOffer` / `createDirectBooking`, `StaticPages` pricing, `docs/PAYMENTS.md`, `PlatformSettings` in admin, rules bounds in `firestore.rules` (`platformFee <= totalAmount * 0.25`). |
| `PayPalSuccessResult` shape or `PaymentMode` | All four consumers: `CustomerOffersPage`, `EventWorkspacePage`, `BusinessDetailPage`, `StaticPages`; `storageService` paymentDetails type. |
| New Firestore collection | `storageService` getters/sync calls, `firestoreInit.ts` dashboard fetch & seeding, `firestore.rules`, `setupRealtimeFirestoreListeners` / user listeners, localStorage key table. |
| New localStorage key | Safe helpers `readJson`/`writeJson`, purge list if demo data, `storage.subscribe` notify path. |
| New route | `App.tsx` lazy import + route (+ guard wrapper if `/business` or `/admin`), sidebar/nav links, `docs/ARCHITECTURE.md`. |
| New role | `types/index.ts` `Role`, validation schema, both route guards, `setupUserRealtimeListeners` scoping, `firestore.rules` helpers (`isBusinessRole`, role checks), auth pages. |
| Review/booking/review UI changes | Mirror constraints in `firestore.rules` (rating 1–5, comment lengths, photos ≤ 8, booking fields immutability, `depositStatus: PENDING` on create). |
| Payment/money state changes | `transactions` / `bookings` Firestore rules (server/admin-only writes), `docs/PAYMENTS.md`, demo behavior (`isDemo` never grants paid tier), `confirmCashDeposit` review. |

### Known follow-ups visible on the map
1. **Legacy direct accept** — `MyRequestsPage` calls `storage.acceptOffer(offer.id)` without opening `PayPalCheckoutModal` (no payment/deposit metadata). Align it with `CustomerOffersPage` to route through checkout.
2. **Cash deposit self-confirmation** — `CustomerBookingsPage.confirmCashDeposit()` marks `depositStatus: 'PAID'` client-side. In production this should be vendor/server verified (rules already block it in Firestore, but local cache still shows PAID).
3. **Transactions client sync** — `storageService.createTransaction()` calls `syncDocToFirestore('transactions', ...)`, which `firestore.rules` rejects for non-admin clients by design. The ledger becomes authoritative once the payments backend writes it; consider hiding the client sync warning noise.
4. **Unused/alias files** — `HowToUseAppPage.tsx` is not routed; `CustomerRequestsPage.tsx` re-exports `MyRequestsPage`; route aliases exist for SEO/back-compat.
