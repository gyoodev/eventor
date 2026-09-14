import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/common/ToastContext';
import { LanguageProvider } from './i18n/LanguageContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { BrowseBusinessesPage } from './pages/public/BrowseBusinessesPage';
import { CategoryDetailPage } from './pages/public/CategoryDetailPage';
import { BusinessDetailPage } from './pages/public/BusinessDetailPage';
import { HowItWorksPage, PricingPage, FAQPage, AboutPage } from './pages/public/StaticPages';
import { TermsPage, PrivacyPage, CookiesPage } from './pages/public/LegalPages';
import { LoginPage, RegisterPage } from './pages/public/AuthPages';
import { NotFoundPage } from './pages/NotFoundPage';
import { UserProfilePage } from './pages/user/UserProfilePage';
import { PlanningToolsPage } from './pages/public/PlanningToolsPage';
import { BecomeVerifiedPartnerPage } from './pages/public/BecomeVerifiedPartnerPage';

// Customer Pages
import { CustomerDashboardPage } from './pages/customer/CustomerDashboardPage';
import { EventWorkspacePage } from './pages/customer/EventWorkspacePage';
import { CustomerRequestsPage } from './pages/customer/CustomerRequestsPage';
import { CustomerOffersPage } from './pages/customer/CustomerOffersPage';
import { CustomerBookingsPage } from './pages/customer/CustomerBookingsPage';
import { MessagesPage } from './pages/customer/MessagesPage';
import { FavoritesPage } from './pages/customer/FavoritesPage';
import { CustomerReviewsPage } from './pages/customer/CustomerReviewsPage';
import { MyEventsPage } from './pages/customer/MyEventsPage';

// Business Pages & Route Guard
import { BusinessProtectedRoute } from './components/business/BusinessProtectedRoute';
import { BusinessDashboardPage } from './pages/business/BusinessDashboardPage';
import { BusinessLeadsPage } from './pages/business/BusinessLeadsPage';
import { BusinessOffersPage } from './pages/business/BusinessOffersPage';
import { BusinessBookingsPage } from './pages/business/BusinessBookingsPage';
import { BusinessCalendarPage } from './pages/business/BusinessCalendarPage';
import { BusinessPackagesPage } from './pages/business/BusinessPackagesPage';
import { BusinessPortfolioPage } from './pages/business/BusinessPortfolioPage';
import { BusinessSettingsPage } from './pages/business/BusinessSettingsPage';
import { BusinessReviewsPage } from './pages/business/BusinessReviewsPage';
import { BusinessFinancesPage } from './pages/business/BusinessFinancesPage';
import { BusinessAnalyticsPage } from './pages/business/BusinessAnalyticsPage';
import { BusinessPromotionsPage } from './pages/business/BusinessPromotionsPage';
import { BusinessOnboardingPage } from './pages/business/BusinessOnboardingPage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminBusinessesPage } from './pages/admin/AdminBusinessesPage';
import { AdminVerificationsPage } from './pages/admin/AdminVerificationsPage';
import { AdminEventsPage } from './pages/admin/AdminEventsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminPromotionsPage } from './pages/admin/AdminPromotionsPage';
import { AdminSubscriptionsPage } from './pages/admin/AdminSubscriptionsPage';
import { AdminEmailsPage } from './pages/admin/AdminEmailsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminLogsPage } from './pages/admin/AdminLogsPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';

// Scroll to top on navigation helper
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
                <Route path="/my-requests" element={<CustomerRequestsPage />} />
                <Route path="/my-requests/" element={<CustomerRequestsPage />} />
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

                {/* Business Routes (Protected for BUSINESS and ADMIN roles) */}
                <Route
                  path="/business/onboarding"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessOnboardingPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/onboarding/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessOnboardingPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessDashboardPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessDashboardPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/dashboard"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessDashboardPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/dashboard/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessDashboardPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/leads"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessLeadsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/leads/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessLeadsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/offers"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessOffersPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/offers/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessOffersPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/bookings"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessBookingsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/bookings/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessBookingsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/calendar"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessCalendarPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/calendar/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessCalendarPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/packages"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessPackagesPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/packages/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessPackagesPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/portfolio"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessPortfolioPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/portfolio/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessPortfolioPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/settings"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessSettingsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/settings/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessSettingsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/reviews"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessReviewsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/reviews/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessReviewsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/finances"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessFinancesPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/finances/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessFinancesPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/analytics"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessAnalyticsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/analytics/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessAnalyticsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/promotions"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessPromotionsPage />
                    </BusinessProtectedRoute>
                  }
                />
                <Route
                  path="/business/promotions/"
                  element={
                    <BusinessProtectedRoute>
                      <BusinessPromotionsPage />
                    </BusinessProtectedRoute>
                  }
                />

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
            </main>
            <Footer />
          </div>
        </BrowserRouter>
      </ToastProvider>
    </LanguageProvider>
  );
};
