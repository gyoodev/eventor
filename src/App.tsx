import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/common/ToastContext';
import { LanguageProvider } from './i18n/LanguageContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { BusinessProtectedRoute } from './components/business/BusinessProtectedRoute';

// ─── Eager-loaded (always needed immediately) ────────────────────────────────
import { NotFoundPage } from './pages/NotFoundPage';

// ─── Public Pages ─────────────────────────────────────────────────────────────
const HomePage = React.lazy(() => import('./pages/public/HomePage').then(m => ({ default: m.HomePage })));
const BrowseBusinessesPage = React.lazy(() => import('./pages/public/BrowseBusinessesPage').then(m => ({ default: m.BrowseBusinessesPage })));
const CategoryDetailPage = React.lazy(() => import('./pages/public/CategoryDetailPage').then(m => ({ default: m.CategoryDetailPage })));
const BusinessDetailPage = React.lazy(() => import('./pages/public/BusinessDetailPage').then(m => ({ default: m.BusinessDetailPage })));
const UserProfilePage = React.lazy(() => import('./pages/user/UserProfilePage').then(m => ({ default: m.UserProfilePage })));
const PlanningToolsPage = React.lazy(() => import('./pages/public/PlanningToolsPage').then(m => ({ default: m.PlanningToolsPage })));
const BecomeVerifiedPartnerPage = React.lazy(() => import('./pages/public/BecomeVerifiedPartnerPage').then(m => ({ default: m.BecomeVerifiedPartnerPage })));

// ─── Customer Pages ───────────────────────────────────────────────────────────
const CustomerDashboardPage = React.lazy(() => import('./pages/customer/CustomerDashboardPage').then(m => ({ default: m.CustomerDashboardPage })));
const EventWorkspacePage = React.lazy(() => import('./pages/customer/EventWorkspacePage').then(m => ({ default: m.EventWorkspacePage })));
const CustomerRequestsPage = React.lazy(() => import('./pages/customer/CustomerRequestsPage').then(m => ({ default: m.CustomerRequestsPage })));
const CustomerOffersPage = React.lazy(() => import('./pages/customer/CustomerOffersPage').then(m => ({ default: m.CustomerOffersPage })));
const CustomerBookingsPage = React.lazy(() => import('./pages/customer/CustomerBookingsPage').then(m => ({ default: m.CustomerBookingsPage })));
const MessagesPage = React.lazy(() => import('./pages/customer/MessagesPage').then(m => ({ default: m.MessagesPage })));
const FavoritesPage = React.lazy(() => import('./pages/customer/FavoritesPage').then(m => ({ default: m.FavoritesPage })));
const CustomerReviewsPage = React.lazy(() => import('./pages/customer/CustomerReviewsPage').then(m => ({ default: m.CustomerReviewsPage })));
const MyEventsPage = React.lazy(() => import('./pages/customer/MyEventsPage').then(m => ({ default: m.MyEventsPage })));

// ─── Business Pages ───────────────────────────────────────────────────────────
const BusinessDashboardPage = React.lazy(() => import('./pages/business/BusinessDashboardPage').then(m => ({ default: m.BusinessDashboardPage })));
const BusinessLeadsPage = React.lazy(() => import('./pages/business/BusinessLeadsPage').then(m => ({ default: m.BusinessLeadsPage })));
const BusinessOffersPage = React.lazy(() => import('./pages/business/BusinessOffersPage').then(m => ({ default: m.BusinessOffersPage })));
const BusinessBookingsPage = React.lazy(() => import('./pages/business/BusinessBookingsPage').then(m => ({ default: m.BusinessBookingsPage })));
const BusinessCalendarPage = React.lazy(() => import('./pages/business/BusinessCalendarPage').then(m => ({ default: m.BusinessCalendarPage })));
const BusinessPackagesPage = React.lazy(() => import('./pages/business/BusinessPackagesPage').then(m => ({ default: m.BusinessPackagesPage })));
const BusinessPortfolioPage = React.lazy(() => import('./pages/business/BusinessPortfolioPage').then(m => ({ default: m.BusinessPortfolioPage })));
const BusinessSettingsPage = React.lazy(() => import('./pages/business/BusinessSettingsPage').then(m => ({ default: m.BusinessSettingsPage })));
const BusinessReviewsPage = React.lazy(() => import('./pages/business/BusinessReviewsPage').then(m => ({ default: m.BusinessReviewsPage })));
const BusinessFinancesPage = React.lazy(() => import('./pages/business/BusinessFinancesPage').then(m => ({ default: m.BusinessFinancesPage })));
const BusinessAnalyticsPage = React.lazy(() => import('./pages/business/BusinessAnalyticsPage').then(m => ({ default: m.BusinessAnalyticsPage })));
const BusinessPromotionsPage = React.lazy(() => import('./pages/business/BusinessPromotionsPage').then(m => ({ default: m.BusinessPromotionsPage })));
const BusinessOnboardingPage = React.lazy(() => import('./pages/business/BusinessOnboardingPage').then(m => ({ default: m.BusinessOnboardingPage })));

// ─── Admin Pages ──────────────────────────────────────────────────────────────
const AdminDashboardPage = React.lazy(() => import('./pages/admin/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminUsersPage = React.lazy(() => import('./pages/admin/AdminUsersPage').then(m => ({ default: m.AdminUsersPage })));
const AdminBusinessesPage = React.lazy(() => import('./pages/admin/AdminBusinessesPage').then(m => ({ default: m.AdminBusinessesPage })));
const AdminVerificationsPage = React.lazy(() => import('./pages/admin/AdminVerificationsPage').then(m => ({ default: m.AdminVerificationsPage })));
const AdminEventsPage = React.lazy(() => import('./pages/admin/AdminEventsPage').then(m => ({ default: m.AdminEventsPage })));
const AdminCategoriesPage = React.lazy(() => import('./pages/admin/AdminCategoriesPage').then(m => ({ default: m.AdminCategoriesPage })));
const AdminPromotionsPage = React.lazy(() => import('./pages/admin/AdminPromotionsPage').then(m => ({ default: m.AdminPromotionsPage })));
const AdminSubscriptionsPage = React.lazy(() => import('./pages/admin/AdminSubscriptionsPage').then(m => ({ default: m.AdminSubscriptionsPage })));
const AdminEmailsPage = React.lazy(() => import('./pages/admin/AdminEmailsPage').then(m => ({ default: m.AdminEmailsPage })));
const AdminSettingsPage = React.lazy(() => import('./pages/admin/AdminSettingsPage').then(m => ({ default: m.AdminSettingsPage })));
const AdminLogsPage = React.lazy(() => import('./pages/admin/AdminLogsPage').then(m => ({ default: m.AdminLogsPage })));
const AdminTransactionsPage = React.lazy(() => import('./pages/admin/AdminTransactionsPage').then(m => ({ default: m.AdminTransactionsPage })));

// ─── Page Loader Fallback ─────────────────────────────────────────────────────
const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-8 h-8 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin" />
  </div>
);

// ─── Lazy wrappers for multi-export modules ───────────────────────────────────
const HowItWorksPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/StaticPages').then(m => setComp(() => m.HowItWorksPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const PricingPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/StaticPages').then(m => setComp(() => m.PricingPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const FAQPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/StaticPages').then(m => setComp(() => m.FAQPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const AboutPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/StaticPages').then(m => setComp(() => m.AboutPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const TermsPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/LegalPages').then(m => setComp(() => m.TermsPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const PrivacyPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/LegalPages').then(m => setComp(() => m.PrivacyPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const CookiesPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/LegalPages').then(m => setComp(() => m.CookiesPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const LoginPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/AuthPages').then(m => setComp(() => m.LoginPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};
const RegisterPageLazy: React.FC = () => {
  const [Comp, setComp] = React.useState<React.ComponentType | null>(null);
  React.useEffect(() => { import('./pages/public/AuthPages').then(m => setComp(() => m.RegisterPage)); }, []);
  return Comp ? <Comp /> : <PageLoader />;
};

// ─── Scroll to top on navigation ─────────────────────────────────────────────
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/businesses" element={<BrowseBusinessesPage />} />
                  <Route path="/businesses/" element={<BrowseBusinessesPage />} />
                  <Route path="/businesses/:category" element={<BrowseBusinessesPage />} />
                  <Route path="/category/:slug" element={<CategoryDetailPage />} />
                  <Route path="/category/:slug/" element={<CategoryDetailPage />} />
                  <Route path="/how-it-works" element={<HowItWorksPageLazy />} />
                  <Route path="/how-it-works/" element={<HowItWorksPageLazy />} />
                  <Route path="/pricing" element={<PricingPageLazy />} />
                  <Route path="/pricing/" element={<PricingPageLazy />} />
                  <Route path="/faq" element={<FAQPageLazy />} />
                  <Route path="/faq/" element={<FAQPageLazy />} />
                  <Route path="/about" element={<AboutPageLazy />} />
                  <Route path="/about/" element={<AboutPageLazy />} />
                  <Route path="/terms" element={<TermsPageLazy />} />
                  <Route path="/terms/" element={<TermsPageLazy />} />
                  <Route path="/conditions" element={<TermsPageLazy />} />
                  <Route path="/conditions/" element={<TermsPageLazy />} />
                  <Route path="/terms-and-conditions" element={<TermsPageLazy />} />
                  <Route path="/privacy" element={<PrivacyPageLazy />} />
                  <Route path="/privacy/" element={<PrivacyPageLazy />} />
                  <Route path="/privacy-policy" element={<PrivacyPageLazy />} />
                  <Route path="/cookies" element={<CookiesPageLazy />} />
                  <Route path="/cookies/" element={<CookiesPageLazy />} />
                  <Route path="/cookie-policy" element={<CookiesPageLazy />} />
                  <Route path="/login" element={<LoginPageLazy />} />
                  <Route path="/login/" element={<LoginPageLazy />} />
                  <Route path="/register" element={<RegisterPageLazy />} />
                  <Route path="/register/" element={<RegisterPageLazy />} />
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
                  <Route path="/business" element={<BusinessProtectedRoute><BusinessDashboardPage /></BusinessProtectedRoute>} />
                  <Route path="/business/" element={<BusinessProtectedRoute><BusinessDashboardPage /></BusinessProtectedRoute>} />
                  <Route path="/business/dashboard" element={<BusinessProtectedRoute><BusinessDashboardPage /></BusinessProtectedRoute>} />
                  <Route path="/business/dashboard/" element={<BusinessProtectedRoute><BusinessDashboardPage /></BusinessProtectedRoute>} />
                  <Route path="/business/leads" element={<BusinessProtectedRoute><BusinessLeadsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/leads/" element={<BusinessProtectedRoute><BusinessLeadsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/offers" element={<BusinessProtectedRoute><BusinessOffersPage /></BusinessProtectedRoute>} />
                  <Route path="/business/offers/" element={<BusinessProtectedRoute><BusinessOffersPage /></BusinessProtectedRoute>} />
                  <Route path="/business/bookings" element={<BusinessProtectedRoute><BusinessBookingsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/bookings/" element={<BusinessProtectedRoute><BusinessBookingsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/calendar" element={<BusinessProtectedRoute><BusinessCalendarPage /></BusinessProtectedRoute>} />
                  <Route path="/business/calendar/" element={<BusinessProtectedRoute><BusinessCalendarPage /></BusinessProtectedRoute>} />
                  <Route path="/business/packages" element={<BusinessProtectedRoute><BusinessPackagesPage /></BusinessProtectedRoute>} />
                  <Route path="/business/packages/" element={<BusinessProtectedRoute><BusinessPackagesPage /></BusinessProtectedRoute>} />
                  <Route path="/business/portfolio" element={<BusinessProtectedRoute><BusinessPortfolioPage /></BusinessProtectedRoute>} />
                  <Route path="/business/portfolio/" element={<BusinessProtectedRoute><BusinessPortfolioPage /></BusinessProtectedRoute>} />
                  <Route path="/business/settings" element={<BusinessProtectedRoute><BusinessSettingsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/settings/" element={<BusinessProtectedRoute><BusinessSettingsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/reviews" element={<BusinessProtectedRoute><BusinessReviewsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/reviews/" element={<BusinessProtectedRoute><BusinessReviewsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/finances" element={<BusinessProtectedRoute><BusinessFinancesPage /></BusinessProtectedRoute>} />
                  <Route path="/business/finances/" element={<BusinessProtectedRoute><BusinessFinancesPage /></BusinessProtectedRoute>} />
                  <Route path="/business/analytics" element={<BusinessProtectedRoute><BusinessAnalyticsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/analytics/" element={<BusinessProtectedRoute><BusinessAnalyticsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/promotions" element={<BusinessProtectedRoute><BusinessPromotionsPage /></BusinessProtectedRoute>} />
                  <Route path="/business/promotions/" element={<BusinessProtectedRoute><BusinessPromotionsPage /></BusinessProtectedRoute>} />

                  {/* Public Business Storefront Detail */}
                  <Route path="/business/:slug" element={<BusinessDetailPage />} />
                  <Route path="/business/:slug/" element={<BusinessDetailPage />} />

                  {/* Admin Routes & Aliases */}
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/admin/" element={<AdminDashboardPage />} />
                  <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
                  <Route path="/admin/dashboard/" element={<AdminDashboardPage />} />
                  <Route path="/admin/transactions" element={<AdminTransactionsPage />} />
                  <Route path="/admin/transactions/" element={<AdminTransactionsPage />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/users/" element={<AdminUsersPage />} />
                  <Route path="/admin/businesses" element={<AdminBusinessesPage />} />
                  <Route path="/admin/businesses/" element={<AdminBusinessesPage />} />
                  <Route path="/admin/verifications" element={<AdminVerificationsPage />} />
                  <Route path="/admin/verifications/" element={<AdminVerificationsPage />} />
                  <Route path="/admin/events" element={<AdminEventsPage />} />
                  <Route path="/admin/events/" element={<AdminEventsPage />} />
                  <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                  <Route path="/admin/categories/" element={<AdminCategoriesPage />} />
                  <Route path="/admin/promotions" element={<AdminPromotionsPage />} />
                  <Route path="/admin/promotions/" element={<AdminPromotionsPage />} />
                  <Route path="/admin/subscriptions" element={<AdminSubscriptionsPage />} />
                  <Route path="/admin/subscriptions/" element={<AdminSubscriptionsPage />} />
                  <Route path="/admin/emails" element={<AdminEmailsPage />} />
                  <Route path="/admin/emails/" element={<AdminEmailsPage />} />
                  <Route path="/admin/settings" element={<AdminSettingsPage />} />
                  <Route path="/admin/settings/" element={<AdminSettingsPage />} />
                  <Route path="/admin/audit" element={<AdminLogsPage />} />
                  <Route path="/admin/audit/" element={<AdminLogsPage />} />
                  <Route path="/admin/logs" element={<AdminLogsPage />} />
                  <Route path="/admin/logs/" element={<AdminLogsPage />} />

                  {/* Fallback 404 */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  );
};