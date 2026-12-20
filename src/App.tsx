import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/common/ToastContext';
import { LanguageProvider } from './i18n/LanguageContext';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { AnnouncementBar } from './components/common/AnnouncementBar';
import { BusinessProtectedRoute } from './components/business/BusinessProtectedRoute';
import { Christmas } from './components/common/Christmas';
import { AdminProtectedRoute } from './components/admin/AdminProtectedRoute';
import { IconOrb } from './components/ui/AnimatedIcon';
import { CustomerNav } from './components/ui/CustomerNav';
import { MotionConfig } from 'framer-motion';
import { Loader2 } from 'lucide-react';

// ─── Eager-loaded (always needed immediately) ────────────────────────────────
import { NotFoundPage } from './pages/NotFoundPage';

// ─── Helpers ──────────────────────────────────────────────────────────────────
/**
 * Creates a lazy component from a module with named exports.
 * Avoids duplicating a useState/useEffect wrapper for every multi-export page.
 */
const lazyNamed = <M extends Record<string, unknown>>(
  loader: () => Promise<M>,
  exportName: keyof M
): React.LazyExoticComponent<React.ComponentType> =>
  React.lazy(() =>
    loader().then((mod) => ({ default: mod[exportName] as React.ComponentType }))
  );

// ─── Public Pages ─────────────────────────────────────────────────────────────
const HomePage = lazyNamed(() => import('./pages/public/HomePage'), 'HomePage');
const BrowseBusinessesPage = lazyNamed(() => import('./pages/public/BrowseBusinessesPage'), 'BrowseBusinessesPage');
const CategoryDetailPage = lazyNamed(() => import('./pages/public/CategoryDetailPage'), 'CategoryDetailPage');
const BusinessDetailPage = lazyNamed(() => import('./pages/public/BusinessDetailPage'), 'BusinessDetailPage');
const UserProfilePage = lazyNamed(() => import('./pages/user/UserProfilePage'), 'UserProfilePage');
const PlanningToolsPage = lazyNamed(() => import('./pages/public/PlanningToolsPage'), 'PlanningToolsPage');
const BecomeVerifiedPartnerPage = lazyNamed(() => import('./pages/public/BecomeVerifiedPartnerPage'), 'BecomeVerifiedPartnerPage');

const HowItWorksPage = lazyNamed(() => import('./pages/public/StaticPages'), 'HowItWorksPage');
const PricingPage = lazyNamed(() => import('./pages/public/StaticPages'), 'PricingPage');
const FAQPage = lazyNamed(() => import('./pages/public/StaticPages'), 'FAQPage');
const AboutPage = lazyNamed(() => import('./pages/public/StaticPages'), 'AboutPage');

const TermsPage = lazyNamed(() => import('./pages/public/LegalPages'), 'TermsPage');
const PrivacyPage = lazyNamed(() => import('./pages/public/LegalPages'), 'PrivacyPage');
const CookiesPage = lazyNamed(() => import('./pages/public/LegalPages'), 'CookiesPage');

const LoginPage = lazyNamed(() => import('./pages/public/AuthPages'), 'LoginPage');
const RegisterPage = lazyNamed(() => import('./pages/public/AuthPages'), 'RegisterPage');
const ForgotPasswordPage = lazyNamed(() => import('./pages/public/AuthPages'), 'ForgotPasswordPage');

// ─── Customer Pages ───────────────────────────────────────────────────────────
const CustomerDashboardPage = lazyNamed(() => import('./pages/customer/CustomerDashboardPage'), 'CustomerDashboardPage');
const EventWorkspacePage = lazyNamed(() => import('./pages/customer/EventWorkspacePage'), 'EventWorkspacePage');
const CustomerRequestsPage = lazyNamed(() => import('./pages/customer/CustomerRequestsPage'), 'CustomerRequestsPage');
const CustomerOffersPage = lazyNamed(() => import('./pages/customer/CustomerOffersPage'), 'CustomerOffersPage');
const CustomerBookingsPage = lazyNamed(() => import('./pages/customer/CustomerBookingsPage'), 'CustomerBookingsPage');
const MessagesPage = lazyNamed(() => import('./pages/customer/MessagesPage'), 'MessagesPage');
const BusinessMessagesPage = lazyNamed(() => import('./pages/customer/MessagesPage'), 'BusinessMessagesPage');
const FavoritesPage = lazyNamed(() => import('./pages/customer/FavoritesPage'), 'FavoritesPage');
const CustomerReviewsPage = lazyNamed(() => import('./pages/customer/CustomerReviewsPage'), 'CustomerReviewsPage');
const MyEventsPage = lazyNamed(() => import('./pages/customer/MyEventsPage'), 'MyEventsPage');

// ─── Business Pages ───────────────────────────────────────────────────────────
const BusinessDashboardPage = lazyNamed(() => import('./pages/business/BusinessDashboardPage'), 'BusinessDashboardPage');
const BusinessLeadsPage = lazyNamed(() => import('./pages/business/BusinessLeadsPage'), 'BusinessLeadsPage');
const BusinessOffersPage = lazyNamed(() => import('./pages/business/BusinessOffersPage'), 'BusinessOffersPage');
const BusinessBookingsPage = lazyNamed(() => import('./pages/business/BusinessBookingsPage'), 'BusinessBookingsPage');
const BusinessCalendarPage = lazyNamed(() => import('./pages/business/BusinessCalendarPage'), 'BusinessCalendarPage');
const BusinessPackagesPage = lazyNamed(() => import('./pages/business/BusinessPackagesPage'), 'BusinessPackagesPage');
const BusinessPortfolioPage = lazyNamed(() => import('./pages/business/BusinessPortfolioPage'), 'BusinessPortfolioPage');
const BusinessSettingsPage = lazyNamed(() => import('./pages/business/BusinessSettingsPage'), 'BusinessSettingsPage');
const BusinessReviewsPage = lazyNamed(() => import('./pages/business/BusinessReviewsPage'), 'BusinessReviewsPage');
const BusinessFinancesPage = lazyNamed(() => import('./pages/business/BusinessFinancesPage'), 'BusinessFinancesPage');
const BusinessAnalyticsPage = lazyNamed(() => import('./pages/business/BusinessAnalyticsPage'), 'BusinessAnalyticsPage');
const BusinessPromotionsPage = lazyNamed(() => import('./pages/business/BusinessPromotionsPage'), 'BusinessPromotionsPage');
const BusinessOnboardingPage = lazyNamed(() => import('./pages/business/BusinessOnboardingPage'), 'BusinessOnboardingPage');

// ─── Admin Pages ──────────────────────────────────────────────────────────────
const InvitationPage = lazyNamed(() => import('./components/events/Guests'), 'InvitationPage');
const AdminDashboardPage = lazyNamed(() => import('./pages/admin/AdminDashboardPage'), 'AdminDashboardPage');
const AdminUsersPage = lazyNamed(() => import('./pages/admin/AdminUsersPage'), 'AdminUsersPage');
const AdminBusinessesPage = lazyNamed(() => import('./pages/admin/AdminBusinessesPage'), 'AdminBusinessesPage');
const AdminVerificationsPage = lazyNamed(() => import('./pages/admin/AdminVerificationsPage'), 'AdminVerificationsPage');
const AdminEventsPage = lazyNamed(() => import('./pages/admin/AdminEventsPage'), 'AdminEventsPage');
const AdminCategoriesPage = lazyNamed(() => import('./pages/admin/AdminCategoriesPage'), 'AdminCategoriesPage');
const AdminContentPage = lazyNamed(() => import('./pages/admin/AdminContentPage'), 'AdminContentPage');
const AdminPromotionsPage = lazyNamed(() => import('./pages/admin/AdminPromotionsPage'), 'AdminPromotionsPage');
const AdminSubscriptionsPage = lazyNamed(() => import('./pages/admin/AdminSubscriptionsPage'), 'AdminSubscriptionsPage');
const AdminEmailsPage = lazyNamed(() => import('./pages/admin/AdminEmailsPage'), 'AdminEmailsPage');
const AdminSettingsPage = lazyNamed(() => import('./pages/admin/AdminSettingsPage'), 'AdminSettingsPage');
const AdminLogsPage = lazyNamed(() => import('./pages/admin/AdminLogsPage'), 'AdminLogsPage');
const AdminTransactionsPage = lazyNamed(() => import('./pages/admin/AdminTransactionsPage'), 'AdminTransactionsPage');

// ─── Page Loader Fallback ─────────────────────────────────────────────────────
const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <IconOrb icon={Loader2} tone="teal" size="lg" animation="spin" pulse />
      </div>
      <span className="text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">
        Loading
      </span>
    </div>
  </div>
);

// ─── Scroll to top on navigation ─────────────────────────────────────────────
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

// ─── Route transition wrapper (soft fade-up between pages) ───────────────────
const RouteTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return <div key={pathname} className="page-enter">{children}</div>;
  return (
    <MotionConfig reducedMotion="user">
      <Christmas />
      <div key={pathname} className="page-enter ep-site">
        <CustomerNav pathname={pathname} />
        {children}
      </div>
    </MotionConfig>
  );
};

const admin = (page: React.ReactNode) => (
  <AdminProtectedRoute>{page}</AdminProtectedRoute>
);

const business = (page: React.ReactNode) => (
  <BusinessProtectedRoute>{page}</BusinessProtectedRoute>
);

function PublicChrome({children}:{children:React.ReactNode}) {
  const {pathname}=useLocation();
  return /^\/business(?:\/(?:dashboard|leads|offers|bookings|calendar|messages|packages|portfolio|reviews|promotions|finances|analytics|settings))?\/?$/i.test(pathname)
    ? null : <>{children}</>;
}

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-white focus:text-slate-900 focus:font-bold focus:shadow-lg focus:ring-2 focus:ring-cyan-500"
          >
            Към основното съдържание
          </a>
          <div className="flex flex-col min-h-screen">
            <PublicChrome><AnnouncementBar /><Navbar /></PublicChrome>
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
              <ErrorBoundary>
                <Suspense fallback={<PageLoader />}>
                  <RouteTransition>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/businesses" element={<BrowseBusinessesPage />} />
                    <Route path="/businesses/" element={<BrowseBusinessesPage />} />
                    <Route path="/businesses/:category" element={<BrowseBusinessesPage />} />
                    <Route path="/category/:slug" element={<CategoryDetailPage />} />
                    <Route path="/category/:slug/" element={<CategoryDetailPage />} />
                    <Route path="/how-it-works" element={<HowItWorksPage />} />
                    <Route path="/how-it-works/" element={<HowItWorksPage />} />
                    <Route path="/pricing" element={<PricingPage />} />
                    <Route path="/pricing/" element={<PricingPage />} />
                    <Route path="/faq" element={<FAQPage />} />
                    <Route path="/faq/" element={<FAQPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/about/" element={<AboutPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/terms/" element={<TermsPage />} />
                    <Route path="/conditions" element={<TermsPage />} />
                    <Route path="/conditions/" element={<TermsPage />} />
                    <Route path="/terms-and-conditions" element={<TermsPage />} />
                    <Route path="/privacy" element={<PrivacyPage />} />
                    <Route path="/privacy/" element={<PrivacyPage />} />
                    <Route path="/privacy-policy" element={<PrivacyPage />} />
                    <Route path="/cookies" element={<CookiesPage />} />
                    <Route path="/cookies/" element={<CookiesPage />} />
                    <Route path="/cookie-policy" element={<CookiesPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/login/" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/register/" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/forgot-password/" element={<ForgotPasswordPage />} />
                    <Route path="/profile" element={<UserProfilePage />} />
                    <Route path="/profile/" element={<UserProfilePage />} />
                    <Route path="/customer/profile" element={<UserProfilePage />} />
                    <Route path="/customer/profile/" element={<UserProfilePage />} />
                    <Route path="/tools" element={<PlanningToolsPage />} />
                    <Route path="/tools/" element={<PlanningToolsPage />} />
                    <Route path="/planning-tools" element={<PlanningToolsPage />} />
                    <Route path="/verified-partner" element={<BecomeVerifiedPartnerPage />} />
                    <Route path="/verified-partner/" element={<BecomeVerifiedPartnerPage />} />
                    <Route path="/become-verified" element={<BecomeVerifiedPartnerPage />} />

                    {/* Customer Routes & Aliases */}
                    <Route path="/dashboard" element={<CustomerDashboardPage />} />
                    <Route path="/dashboard/" element={<CustomerDashboardPage />} />
                    <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
                    <Route path="/customer/dashboard/" element={<CustomerDashboardPage />} />
                    <Route path="/invite" element={<InvitationPage />} />
                    <Route path="/my-events" element={<MyEventsPage />} />
                    <Route path="/my-events/" element={<MyEventsPage />} />
                    <Route path="/events" element={<MyEventsPage />} />
                    <Route path="/events/" element={<MyEventsPage />} />
                    <Route path="/customer/events" element={<MyEventsPage />} />
                    <Route path="/customer/events/" element={<MyEventsPage />} />
                    <Route path="/event" element={<MyEventsPage />} />
                    <Route path="/event/" element={<MyEventsPage />} />
                    <Route path="/events/new" element={<EventWorkspacePage />} />
                    <Route path="/events/new/" element={<EventWorkspacePage />} />
                    <Route path="/event/new" element={<EventWorkspacePage />} />
                    <Route path="/event/new/" element={<EventWorkspacePage />} />
                    <Route path="/events/:id" element={<EventWorkspacePage />} />
                    <Route path="/events/:id/" element={<EventWorkspacePage />} />
                    <Route path="/event/:id" element={<EventWorkspacePage />} />
                    <Route path="/event/:id/" element={<EventWorkspacePage />} />
                    <Route path="/requests" element={<CustomerRequestsPage />} />
                    <Route path="/requests/" element={<CustomerRequestsPage />} />
                    <Route path="/customer/requests" element={<CustomerRequestsPage />} />
                    <Route path="/customer/requests/" element={<CustomerRequestsPage />} />
                    <Route path="/offers" element={<CustomerOffersPage />} />
                    <Route path="/offers/" element={<CustomerOffersPage />} />
                    <Route path="/customer/offers" element={<CustomerOffersPage />} />
                    <Route path="/customer/offers/" element={<CustomerOffersPage />} />
                    <Route path="/bookings" element={<CustomerBookingsPage />} />
                    <Route path="/bookings/" element={<CustomerBookingsPage />} />
                    <Route path="/customer/bookings" element={<CustomerBookingsPage />} />
                    <Route path="/customer/bookings/" element={<CustomerBookingsPage />} />
                    <Route path="/messages" element={<MessagesPage />} />
                    <Route path="/messages/" element={<MessagesPage />} />
                    <Route path="/customer/messages" element={<MessagesPage />} />
                    <Route path="/customer/messages/" element={<MessagesPage />} />
                    <Route path="/favorites" element={<FavoritesPage />} />
                    <Route path="/favorites/" element={<FavoritesPage />} />
                    <Route path="/customer/favorites" element={<FavoritesPage />} />
                    <Route path="/customer/favorites/" element={<FavoritesPage />} />
                    <Route path="/reviews" element={<CustomerReviewsPage />} />
                    <Route path="/reviews/" element={<CustomerReviewsPage />} />
                    <Route path="/customer/reviews" element={<CustomerReviewsPage />} />
                    <Route path="/customer/reviews/" element={<CustomerReviewsPage />} />

                    {/* Business Onboarding */}
                    <Route path="/business/onboarding" element={<BusinessOnboardingPage />} />
                    <Route path="/business/onboarding/" element={<BusinessOnboardingPage />} />

                    {/* Business Protected Routes */}
                    <Route path="/business" element={business(<BusinessDashboardPage />)} />
                    <Route path="/business/" element={business(<BusinessDashboardPage />)} />
                    <Route path="/business/dashboard" element={business(<BusinessDashboardPage />)} />
                    <Route path="/business/dashboard/" element={business(<BusinessDashboardPage />)} />
                    <Route path="/business/leads" element={business(<BusinessLeadsPage />)} />
                    <Route path="/business/leads/" element={business(<BusinessLeadsPage />)} />
                    <Route path="/business/offers" element={business(<BusinessOffersPage />)} />
                    <Route path="/business/offers/" element={business(<BusinessOffersPage />)} />
                    <Route path="/business/bookings" element={business(<BusinessBookingsPage />)} />
                    <Route path="/business/bookings/" element={business(<BusinessBookingsPage />)} />
                    <Route path="/business/calendar" element={business(<BusinessCalendarPage />)} />
                    <Route path="/business/calendar/" element={business(<BusinessCalendarPage />)} />
                    <Route path="/business/messages" element={business(<BusinessMessagesPage />)} />
                    <Route path="/business/messages/" element={business(<BusinessMessagesPage />)} />
                    <Route path="/business/packages" element={business(<BusinessPackagesPage />)} />
                    <Route path="/business/packages/" element={business(<BusinessPackagesPage />)} />
                    <Route path="/business/portfolio" element={business(<BusinessPortfolioPage />)} />
                    <Route path="/business/portfolio/" element={business(<BusinessPortfolioPage />)} />
                    <Route path="/business/settings" element={business(<BusinessSettingsPage />)} />
                    <Route path="/business/settings/" element={business(<BusinessSettingsPage />)} />
                    <Route path="/business/reviews" element={business(<BusinessReviewsPage />)} />
                    <Route path="/business/reviews/" element={business(<BusinessReviewsPage />)} />
                    <Route path="/business/finances" element={business(<BusinessFinancesPage />)} />
                    <Route path="/business/finances/" element={business(<BusinessFinancesPage />)} />
                    <Route path="/business/analytics" element={business(<BusinessAnalyticsPage />)} />
                    <Route path="/business/analytics/" element={business(<BusinessAnalyticsPage />)} />
                    <Route path="/business/promotions" element={business(<BusinessPromotionsPage />)} />
                    <Route path="/business/promotions/" element={business(<BusinessPromotionsPage />)} />

                    {/* Public Business Storefront Detail */}
                    <Route path="/business/:slug" element={<BusinessDetailPage />} />
                    <Route path="/business/:slug/" element={<BusinessDetailPage />} />

                    {/* Admin Routes & Aliases */}
                    <Route path="/admin" element={admin(<AdminDashboardPage />)} />
                    <Route path="/admin/" element={admin(<AdminDashboardPage />)} />
                    <Route path="/admin/dashboard" element={admin(<AdminDashboardPage />)} />
                    <Route path="/admin/dashboard/" element={admin(<AdminDashboardPage />)} />
                    <Route path="/admin/transactions" element={admin(<AdminTransactionsPage />)} />
                    <Route path="/admin/transactions/" element={admin(<AdminTransactionsPage />)} />
                    <Route path="/admin/users" element={admin(<AdminUsersPage />)} />
                    <Route path="/admin/users/" element={admin(<AdminUsersPage />)} />
                    <Route path="/admin/businesses" element={admin(<AdminBusinessesPage />)} />
                    <Route path="/admin/businesses/" element={admin(<AdminBusinessesPage />)} />
                    <Route path="/admin/verifications" element={admin(<AdminVerificationsPage />)} />
                    <Route path="/admin/verifications/" element={admin(<AdminVerificationsPage />)} />
                    <Route path="/admin/events" element={admin(<AdminEventsPage />)} />
                    <Route path="/admin/events/" element={admin(<AdminEventsPage />)} />
                    <Route path="/admin/categories" element={admin(<AdminCategoriesPage />)} />
                    <Route path="/admin/categories/" element={admin(<AdminCategoriesPage />)} />
                    <Route path="/admin/content" element={admin(<AdminContentPage />)} />
                    <Route path="/admin/content/" element={admin(<AdminContentPage />)} />
                    <Route path="/admin/promotions" element={admin(<AdminPromotionsPage />)} />
                    <Route path="/admin/promotions/" element={admin(<AdminPromotionsPage />)} />
                    <Route path="/admin/subscriptions" element={admin(<AdminSubscriptionsPage />)} />
                    <Route path="/admin/subscriptions/" element={admin(<AdminSubscriptionsPage />)} />
                    <Route path="/admin/emails" element={admin(<AdminEmailsPage />)} />
                    <Route path="/admin/emails/" element={admin(<AdminEmailsPage />)} />
                    <Route path="/admin/settings" element={admin(<AdminSettingsPage />)} />
                    <Route path="/admin/settings/" element={admin(<AdminSettingsPage />)} />
                    <Route path="/admin/audit" element={admin(<AdminLogsPage />)} />
                    <Route path="/admin/audit/" element={admin(<AdminLogsPage />)} />
                    <Route path="/admin/logs" element={admin(<AdminLogsPage />)} />
                    <Route path="/admin/logs/" element={admin(<AdminLogsPage />)} />

                    {/* Fallback 404 */}
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                  </RouteTransition>
                </Suspense>
              </ErrorBoundary>
            </main>
            <PublicChrome><Footer /></PublicChrome>
          </div>
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  );
};
