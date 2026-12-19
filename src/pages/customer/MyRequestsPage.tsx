import { PayPalCheckoutModal } from '../../components/common/PayPalCheckoutModal';
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { storage } from '../../services/storageService';
import { CustomerRequest, BusinessOffer, RequestStatus } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { CompareOffersModal } from '../../components/marketplace/CompareOffersModal';
import { CitySelect } from '../../components/common/CitySelect';
import { RatingStars } from '../../components/common/RatingStars';
import { VerifiedBadge } from '../../components/common/VerifiedBadge';
import {
  Send,
  Tag,
  Radio,
  CheckCircle2,
  Sparkles,
  XCircle,
  Plus,
  Search,
  X,
  Clock,
  Calendar,
  Users,
  Wallet,
  MapPin,
  MessageSquare,
  Columns,
  MoreVertical,
  Trash2,
  Inbox,
  ChevronDown,
  ChevronUp,
  Zap,
  User as UserIcon,
  ArrowRight,
  Filter,
} from 'lucide-react';

export const MyRequestsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const currentUser = storage.getCurrentUser();
  const [requests, setRequests] = useState<CustomerRequest[]>(() =>
    storage.getUserRequests(currentUser?.id, currentUser?.email)
  );
  const [allOffers, setAllOffers] = useState<BusinessOffer[]>(() => storage.getOffers());

  // Modals state
  const [isNewRequestModalOpen, setIsNewRequestModalOpen] = useState(false);
  const [comparingOffers, setComparingOffers] = useState<BusinessOffer[] | null>(null);

  // Expanded offers view state (set of request IDs)
  const [expandedRequestIds, setExpandedRequestIds] = useState<Set<string>>(new Set(['req-photo-sofia']));

  // Filtering & Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedCity, setSelectedCity] = useState<string>('');

  useEffect(() => {
    storage.fetchRequests();
    storage.fetchOffers();
    const unsub = storage.subscribe(() => {
      setRequests(storage.getUserRequests(currentUser?.id, currentUser?.email));
      setAllOffers(storage.getOffers());
    });
    return unsub;
  }, [currentUser?.id, currentUser?.email]);

  const toggleExpand = (reqId: string) => {
    setExpandedRequestIds((prev) => {
      const next = new Set(prev);
      if (next.has(reqId)) next.delete(reqId);
      else next.add(reqId);
      return next;
    });
  };

  const getOffersForRequest = (reqId: string) => {
    return allOffers.filter((o) => o.requestId === reqId);
  };

  const handleDeleteRequest = async (reqId: string, title: string) => {
    if (window.confirm(isBg ? `Сигурни ли сте, че искате да изтриете запитването "${title}"?` : `Are you sure you want to delete "${title}"?`)) {
      try { await storage.deleteRequest(reqId); }
      catch { showToast(isBg?'Неуспешно изтриване.':'Delete failed.','danger');return; }
      showToast(isBg ? 'Запитването беше изтрито успешно.' : 'Request deleted successfully.', 'info');
    }
  };

  const handleCancelRequest = async (reqId: string) => {
    try { await storage.updateRequestStatus(reqId, 'Cancelled'); }
    catch { showToast(isBg?'Неуспешен отказ.':'Could not cancel.','danger');return; }
    showToast(isBg ? 'Запитването беше маркирано като отказано.' : 'Request marked as cancelled.', 'warning');
  };

  const [checkout, setCheckout] = React.useState<BusinessOffer>();
  const handleAcceptOffer = (offer: BusinessOffer) => {
    setCheckout(offer);
    setComparingOffers(null);
  };

  // Status badge styling with Lucide icons
  const renderStatusBadge = (status: RequestStatus) => {
    switch (status) {
      case 'Published':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/25">
            <Radio className="w-3.5 h-3.5 animate-pulse text-primary" />
            <span>{isBg ? 'Публикувано / Очаква оферти' : 'Published'}</span>
          </span>
        );
      case 'Offers Received':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Tag className="w-3.5 h-3.5 text-amber-600" />
            <span>{isBg ? 'Получени оферти' : 'Offers Received'}</span>
          </span>
        );
      case 'Accepted':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isBg ? 'Приета оферта' : 'Accepted'}</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">
            <Sparkles className="w-3.5 h-3.5 text-sky-600" />
            <span>{isBg ? 'Завършено' : 'Completed'}</span>
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
            <XCircle className="w-3.5 h-3.5" />
            <span>{isBg ? 'Отказано' : 'Cancelled'}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {status}
          </span>
        );
    }
  };

  // Categories list for filter
  const categoriesList = Array.from(new Set(requests.map((r) => r.categoryName).filter(Boolean)));

  // Filter requests
  const filteredRequests = requests.filter((r) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      r.eventTitle.toLowerCase().includes(q) ||
      r.requirements.toLowerCase().includes(q) ||
      r.categoryName.toLowerCase().includes(q) ||
      r.city.toLowerCase().includes(q);

    const matchesStatus = selectedStatus === 'ALL' || r.status === selectedStatus;
    const matchesCategory = selectedCategory === 'ALL' || r.categoryName === selectedCategory;
    const matchesCity = !selectedCity || r.city.toLowerCase() === selectedCity.toLowerCase();

    return matchesQuery && matchesStatus && matchesCategory && matchesCity;
  });

  // KPI calculations
  const totalCount = requests.length;
  const publishedCount = requests.filter((r) => r.status === 'Published').length;
  const offersReceivedCount = requests.filter((r) => r.status === 'Offers Received').length;
  const acceptedCount = requests.filter((r) => r.status === 'Accepted' || r.status === 'Completed').length;

  return (
    <div className="py-10 bg-gradient-to-b from-slate-50 via-slate-50 to-white min-h-[90vh]">
      {/* Modals */}
      <PayPalCheckoutModal isOpen={!!checkout} offer={checkout} onClose={() => setCheckout(undefined)}
        onSuccess={result => {
          if (checkout && result.status !== 'COMPLETED') storage.acceptOffer(checkout.id, result);
        }} />
      <RequestQuoteModal
        isOpen={isNewRequestModalOpen}
        onClose={() => setIsNewRequestModalOpen(false)}
      />

      <CompareOffersModal
        isOpen={!!comparingOffers}
        onClose={() => setComparingOffers(null)}
        offers={comparingOffers || []}
        onAcceptOffer={handleAcceptOffer}
      />

      <div className="container mx-auto px-4 max-w-6xl">
        {/* Breadcrumb Navigation */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-xs text-slate-400 mb-6"
        >
          <Link to="/" className="hover:text-primary transition-colors">
            {isBg ? 'Начало' : 'Home'}
          </Link>
          <span>/</span>
          <Link to="/profile?tab=activity" className="hover:text-primary transition-colors">
            {isBg ? 'Моят профил' : 'My Profile'}
          </Link>
          <span>/</span>
          <span className="text-primary font-bold">
            {isBg ? 'Моите запитвания' : 'My Requests'}
          </span>
        </motion.div>

        {/* Page Hero Header with Glassmorphism */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="ep-panel-heading mb-6 overflow-hidden"
        >
          {/* Subtle Ambient Background Light */}
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-secondary/10 blur-3xl pointer-events-none"></div>

          <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                  <Send className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Клиентски панел' : 'Client Panel'}</span>
                </span>
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                  {totalCount} {isBg ? 'запитвания' : 'requests'}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-2">
                {isBg ? 'Моите изпратени запитвания' : 'My Service Requests'}
              </h1>
              <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
                {isBg
                  ? 'Проследявайте статуса на вашите запитвания за услуги, преглеждайте получените оферти от проверени изпълнители и избирайте най-изгодното предложение.'
                  : 'Track the status of your service requests, review incoming offers from verified vendors, compare pricing, and accept the best proposals.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                className="px-6 py-3 rounded-full font-bold text-xs text-slate-900 bg-gradient-to-r from-primary to-secondary shadow-md shadow-primary/20 hover:shadow-xl hover:shadow-secondary/30 transition-all flex items-center gap-2"
                onClick={() => setIsNewRequestModalOpen(true)}
              >
                <Plus className="w-4 h-4" />
                <span>{isBg ? 'Ново запитване' : 'New Request'}</span>
              </motion.button>
              <Link
                to="/profile?tab=activity"
                className="px-5 py-3 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors flex items-center gap-2"
              >
                <UserIcon className="w-4 h-4 text-slate-500" />
                <span>{isBg ? 'Към профила' : 'Back to Profile'}</span>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* 4 Stat KPI Cards with Staggered Framer Motion */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: isBg ? 'Общо изпратени' : 'Total Requests', count: totalCount, color: 'text-primary', icon: Send, bg: 'bg-sky-50' },
            { label: isBg ? 'Очакващи оферти' : 'Awaiting Offers', count: publishedCount, color: 'text-[#0D8DB8]', icon: Clock, bg: 'bg-cyan-50' },
            { label: isBg ? 'С получени оферти' : 'Offers Received', count: offersReceivedCount, color: 'text-amber-500', icon: Tag, bg: 'bg-amber-50' },
            { label: isBg ? 'Приети / Завършени' : 'Accepted / Completed', count: acceptedCount, color: 'text-emerald-500', icon: CheckCircle2, bg: 'bg-emerald-50' },
          ].map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.08 }}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className="p-5 bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-500">{stat.label}</span>
                  <div className={`w-8 h-8 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className={`text-3xl font-black ${stat.color} tracking-tight`}>
                  {stat.count}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-xs mb-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Search Input */}
            <div className="md:col-span-4 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                className="w-full pl-10 pr-9 py-2.5 rounded-2xl text-xs bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-slate-800 placeholder:text-slate-400"
                placeholder={isBg ? 'Търсене по събитие, категория или изисквания...' : 'Search title, category, city...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  onClick={() => setSearchQuery('')}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Status Filter */}
            <div className="md:col-span-3">
              <select
                className="w-full px-3 py-2.5 rounded-2xl text-xs font-semibold bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-800 cursor-pointer"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички статуси' : 'All Statuses'}</option>
                <option value="Published">{isBg ? 'Публикувани (Очакващи)' : 'Published'}</option>
                <option value="Offers Received">{isBg ? 'С получени оферти' : 'Offers Received'}</option>
                <option value="Accepted">{isBg ? 'Приети оферти' : 'Accepted'}</option>
                <option value="Completed">{isBg ? 'Завършени' : 'Completed'}</option>
                <option value="Cancelled">{isBg ? 'Отказани' : 'Cancelled'}</option>
              </select>
            </div>

            {/* Category Filter */}
            <div className="md:col-span-2">
              <select
                className="w-full px-3 py-2.5 rounded-2xl text-xs font-semibold bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-800 cursor-pointer"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички категории' : 'All Categories'}</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {/* City Filter */}
            <div className="md:col-span-3">
              <CitySelect
                className="w-full px-3 py-2.5 rounded-2xl text-xs font-semibold bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary outline-none transition-all text-slate-800 cursor-pointer"
                value={selectedCity}
                onChange={(val) => setSelectedCity(val)}
                language={language}
                includeAllOption={true}
                allOptionLabel={isBg ? 'Всички градове / области' : 'All Cities / Regions'}
              />
            </div>
          </div>
        </motion.div>

        {/* Requests Feed */}
        {filteredRequests.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-12 bg-white rounded-3xl border border-slate-200/80 text-center shadow-xs"
          >
            <div className="w-16 h-16 rounded-3xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-8 h-8" />
            </div>
            <h4 className="font-extrabold text-slate-900 text-lg mb-2">
              {isBg ? 'Няма намерени запитвания' : 'No Requests Found'}
            </h4>
            <p className="text-slate-500 text-xs max-w-md mx-auto mb-6 leading-relaxed">
              {searchQuery || selectedStatus !== 'ALL' || selectedCategory !== 'ALL' || selectedCity
                ? isBg
                  ? 'Няма резултати, отговарящи на избраните филтри. Опитайте да ги нулирате.'
                  : 'No requests matched your active filters. Try clearing your filters.'
                : isBg
                ? 'Все още нямате създадени клиентски запитвания за услуги. Изпратете първото си запитване и получете конкретни оферти от топ изпълнители!'
                : 'You have not submitted any quote requests yet. Create your first request to receive verified offers!'}
            </p>
            <div className="flex justify-center gap-3">
              {searchQuery || selectedStatus !== 'ALL' || selectedCategory !== 'ALL' || selectedCity ? (
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-full text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStatus('ALL');
                    setSelectedCategory('ALL');
                    setSelectedCity('');
                  }}
                >
                  {isBg ? 'Изчисти филтрите' : 'Clear Filters'}
                </button>
              ) : null}
              <button
                type="button"
                className="px-6 py-2.5 rounded-full text-xs font-bold text-slate-900 bg-gradient-to-r from-primary to-secondary shadow-md shadow-primary/20 hover:shadow-xl hover:shadow-secondary/30 transition-all flex items-center gap-2"
                onClick={() => setIsNewRequestModalOpen(true)}
              >
                <Plus className="w-4 h-4" />
                <span>{isBg ? 'Публикувай ново запитване' : 'Post New Request'}</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-5">
            {filteredRequests.map((req, reqIndex) => {
              const reqOffers = getOffersForRequest(req.id);
              const isExpanded = expandedRequestIds.has(req.id);

              return (
                <motion.div
                  key={req.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: reqIndex * 0.05 }}
                  className="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow overflow-hidden"
                >
                  {/* Card Header & Summary Bar */}
                  <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5 mb-2">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary text-white shadow-xs">
                            {req.categoryName}
                          </span>
                          {renderStatusBadge(req.status)}
                          <span className="text-slate-400 text-xs flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{isBg ? `Публикувано на ${req.createdAt}` : `Posted on ${req.createdAt}`}</span>
                          </span>
                        </div>
                        <h3 className="font-black text-slate-900 text-xl tracking-tight">
                          {req.eventTitle}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        {reqOffers.length > 0 && (
                          <button
                            type="button"
                            className={`px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
                              isExpanded
                                ? 'bg-primary text-white shadow-sm shadow-primary/30'
                                : 'bg-primary/10 text-primary hover:bg-primary/20 border border-primary/25'
                            }`}
                            onClick={() => toggleExpand(req.id)}
                          >
                            <Tag className="w-3.5 h-3.5" />
                            <span>
                              {isBg ? `Оферти (${reqOffers.length})` : `Offers (${reqOffers.length})`}
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}

                        {req.eventId && (
                          <Link
                            to={`/events/${req.eventId}`}
                            className="px-4 py-2 rounded-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                          >
                            <Calendar className="w-3.5 h-3.5 text-primary" />
                            <span>{isBg ? 'Към събитието' : 'Workspace'}</span>
                          </Link>
                        )}

                        {/* Actions menu */}
                        <div className="relative group">
                          <button
                            type="button"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                          <div className="absolute right-0 mt-1 w-48 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20">
                            {req.status !== 'Cancelled' && req.status !== 'Accepted' && (
                              <button
                                type="button"
                                className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-amber-600 hover:bg-amber-50 transition-colors"
                                onClick={() => handleCancelRequest(req.id)}
                              >
                                <XCircle className="w-4 h-4" />
                                <span>{isBg ? 'Откажи запитването' : 'Cancel Request'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
                              onClick={() => handleDeleteRequest(req.id, req.eventTitle)}
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>{isBg ? 'Изтрий запитването' : 'Delete Request'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Metadata Badges Strip */}
                    <div className="flex flex-wrap items-center gap-5 mt-4 pt-4 border-t border-slate-200/60 text-xs text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-rose-500" />
                        <span className="font-semibold text-slate-800">{req.city}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{isBg ? `Дата: ${req.date}` : `Date: ${req.date}`}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-sky-500" />
                        <span>{req.guestCount} {isBg ? 'гости' : 'guests'}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Wallet className="w-4 h-4 text-emerald-500" />
                        <span>
                          {isBg ? 'Бюджет:' : 'Budget:'} <strong className="text-slate-900 font-bold">€{req.budgetMin} – €{req.budgetMax}</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Requirements Section */}
                  <div className="p-6">
                    <h6 className="font-bold text-slate-400 text-[11px] uppercase tracking-wider mb-2">
                      {isBg ? 'Изисквания & Детайли за услугата:' : 'Requirements & Details:'}
                    </h6>
                    <p className="text-slate-700 text-sm leading-relaxed">
                      {req.requirements}
                    </p>
                  </div>

                  {/* Offers Section with Smooth Height Animation */}
                  <AnimatePresence>
                    {reqOffers.length > 0 && isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden border-t border-slate-100 bg-slate-50/70 p-6"
                      >
                        <div className="flex justify-between items-center mb-4">
                          <div className="flex items-center gap-2">
                            <Inbox className="w-4 h-4 text-primary" />
                            <h5 className="font-extrabold text-slate-800 text-sm">
                              {isBg ? `Получени оферти от професионалисти (${reqOffers.length})` : `Offers from Professionals (${reqOffers.length})`}
                            </h5>
                          </div>

                          {reqOffers.length >= 2 && (
                            <button
                              type="button"
                              className="px-3.5 py-1.5 rounded-full text-xs font-bold text-primary bg-white border border-primary/30 hover:bg-primary hover:text-white transition-all shadow-2xs flex items-center gap-1.5"
                              onClick={() => setComparingOffers(reqOffers)}
                            >
                              <Columns className="w-3.5 h-3.5" />
                              <span>{isBg ? 'Сравни офертите един до друг' : 'Compare Side-by-Side'}</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                          {reqOffers.map((offer) => (
                            <motion.div
                              key={offer.id}
                              whileHover={{ y: -2 }}
                              className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
                            >
                              <div>
                                <div className="flex justify-between items-start gap-3 mb-3">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={offer.businessLogo}
                                      alt={offer.businessName}
                                      className="w-12 h-12 rounded-2xl object-cover shadow-xs border border-slate-100"
                                    />
                                    <div>
                                      <div className="flex items-center gap-1.5">
                                        <Link
                                          to={`/business/${offer.businessSlug || offer.businessId}`}
                                          className="font-bold text-slate-900 hover:text-primary transition-colors text-sm"
                                        >
                                          {offer.businessName}
                                        </Link>
                                        {offer.businessVerified && <VerifiedBadge size="sm" />}
                                      </div>
                                      <div className="flex items-center gap-2 text-xs mt-0.5">
                                        <RatingStars rating={offer.businessRating} size="sm" />
                                        <span className="text-slate-400 text-[11px]">
                                          ({offer.businessReviewCount} {isBg ? 'отзива' : 'reviews'})
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="text-right">
                                    <div className="text-xl font-black text-slate-900">
                                      €{offer.price}
                                    </div>
                                    <span className="text-slate-400 text-[11px]">
                                      {offer.durationHours} {isBg ? 'часа ангажимент' : 'hours included'}
                                    </span>
                                  </div>
                                </div>

                                <p className="text-slate-600 text-xs mb-4 leading-relaxed line-clamp-2">
                                  {offer.description}
                                </p>
                              </div>

                              <div className="flex justify-between items-center pt-3 border-t border-slate-100 mt-2">
                                <span className="text-slate-400 text-[11px] flex items-center gap-1">
                                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                                  <span>{isBg ? `Отговор до ${offer.responseTimeMin} мин.` : `Replies in ${offer.responseTimeMin} min`}</span>
                                </span>

                                <div className="flex gap-2">
                                  <Link
                                    to="/messages"
                                    className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    <span>{isBg ? 'Чат' : 'Chat'}</span>
                                  </Link>

                                  {offer.status === 'Accepted' ? (
                                    <span className="px-3.5 py-1.5 rounded-full text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>{isBg ? 'Приета' : 'Accepted'}</span>
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="px-4 py-1.5 rounded-full text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-xs flex items-center gap-1"
                                      onClick={() => handleAcceptOffer(offer)}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      <span>{isBg ? 'Приеми офертата' : 'Accept'}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Empty offers notification bar */}
                  {reqOffers.length === 0 && (
                    <div className="p-4 bg-amber-50/50 border-t border-amber-100 text-center text-slate-500 text-xs flex items-center justify-center gap-2">
                      <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
                      <span>
                        {isBg
                          ? 'Запитването се разглежда от проверени професионалисти в платформата. Очаквайте първите конкретни предложения скоро!'
                          : 'Your request is currently being reviewed by local professionals. Offers will appear here soon!'}
                      </span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
