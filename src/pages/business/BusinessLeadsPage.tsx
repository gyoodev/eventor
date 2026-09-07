import React, { useState, useEffect } from 'react';
import {
  Radio,
  RefreshCw,
  Search,
  ShieldCheck,
  Tag,
  Calendar,
  MapPin,
  Users,
  Wallet,
  MessageSquare,
  Mail,
  Zap,
  Inbox,
  Filter,
  Sparkles,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { CustomerRequest } from '../../types';
import { SendOfferModal } from '../../components/business/SendOfferModal';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { getCityDisplayName } from '../../data/bulgariaLocations';

export const BusinessLeadsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [requests, setRequests] = useState<CustomerRequest[]>(() => storage.getRequests());
  const [selectedLead, setSelectedLead] = useState<CustomerRequest | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const fetched = await storage.fetchRequests();
      setRequests(fetched);
    } catch (err) {
      console.warn('Notice loading leads:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
    const unsub = storage.subscribe(() => {
      setRequests(storage.getRequests());
    });
    return unsub;
  }, []);

  const handleRefresh = async () => {
    await loadRequests();
    showToast(
      isBg ? 'Запитванията бяха обновени от Firestore!' : 'Leads refreshed from Firestore!',
      'success'
    );
  };

  // Filter requests
  const filteredRequests = requests.filter((req) => {
    const matchesSearch =
      req.eventTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.requirements.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.categoryName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCity = selectedCity === 'ALL' || req.city.toLowerCase() === selectedCity.toLowerCase();
    const matchesCat =
      selectedCategory === 'ALL' ||
      req.categoryName.toLowerCase().includes(selectedCategory.toLowerCase());

    return matchesSearch && matchesCity && matchesCat;
  });

  const uniqueCities = Array.from(new Set(requests.map((r) => r.city).filter(Boolean)));
  const uniqueCategories = Array.from(new Set(requests.map((r) => r.categoryName).filter(Boolean)));

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <SendOfferModal
        isOpen={!!selectedLead}
        onClose={() => setSelectedLead(null)}
        request={selectedLead}
      />

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header with Stats & Actions */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold tracking-wide uppercase mb-3">
              <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
              <span>{isBg ? 'Firestore Live Запитвания' : 'Firestore Live Feed'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              {isBg ? 'Клиентски запитвания (Leads)' : 'Qualified Customer Leads'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              {isBg
                ? 'Реални запитвания от клиенти в България. Изпращайте директни оферти и договаряйте резервации.'
                : 'Live event requests from customers. Send instant custom proposals and secure bookings.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 active:scale-95 transition cursor-pointer disabled:opacity-60"
              onClick={handleRefresh}
              disabled={isLoading}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isBg ? 'Синхронизирай с Firestore' : 'Sync with Firestore'}</span>
            </button>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                placeholder={isBg ? 'Търси по събитие, категория, изисквания...' : 'Search leads by title or details...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="md:col-span-3">
              <select
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition cursor-pointer"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички категории' : 'All Categories'}</option>
                {uniqueCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition cursor-pointer"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
              >
                <option value="ALL">{isBg ? 'Всички градове' : 'All Cities'}</option>
                {uniqueCities.map((city) => (
                  <option key={city} value={city}>
                    {getCityDisplayName(city, language)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 text-right">
              <span className="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200/60">
                {filteredRequests.length} {isBg ? 'бр.' : 'leads'}
              </span>
            </div>
          </div>
        </div>

        {/* Leads List */}
        {filteredRequests.length > 0 ? (
          <div className="space-y-4">
            {filteredRequests.map((req) => (
              <div
                key={req.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-cyan-500/30 transition-all"
              >
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>96% {isBg ? 'Съвпадение' : 'Match'}</span>
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-cyan-50 text-cyan-800 border border-cyan-100 font-mono">
                        {req.categoryName}
                      </span>
                      {req.offersCount !== undefined && req.offersCount > 0 && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          <Tag className="w-3 h-3 text-amber-600" />
                          <span>
                            {req.offersCount} {isBg ? 'оферти' : 'offers'}
                          </span>
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 font-medium ml-1">
                        {req.createdAt}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">
                      {req.eventTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-slate-500 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" />
                        <strong className="text-slate-800 font-bold">{req.city}</strong>
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                        <span className="text-slate-800">{req.date}</span>
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-sky-500" />
                        <span>{req.guestCount} {isBg ? 'гости' : 'guests'}</span>
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-black font-mono">
                        <Wallet className="w-3.5 h-3.5 text-emerald-500" />
                        <span>
                          {isBg ? 'Бюджет:' : 'Budget:'} €{req.budgetMin} – €{req.budgetMax}
                        </span>
                      </span>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 text-xs text-slate-700 max-w-4xl space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-slate-900">
                        <MessageSquare className="w-3.5 h-3.5 text-cyan-600" />
                        <span>{isBg ? 'Изисквания и детайли от клиента:' : 'Customer Requirements:'}</span>
                      </div>
                      <p className="leading-relaxed text-slate-600 pl-5">
                        {req.requirements}
                      </p>
                    </div>

                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2 pt-1">
                      <span>
                        {isBg ? 'Заявител:' : 'Client:'} <strong className="text-slate-700">{req.customerName}</strong>
                      </span>
                      {req.customerEmail && (
                        <>
                          <span className="text-slate-300">·</span>
                          <span className="inline-flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            <span>{req.customerEmail}</span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="w-full lg:w-auto shrink-0 pt-3 lg:pt-0">
                    <button
                      type="button"
                      className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/20 cursor-pointer"
                      onClick={() => setSelectedLead(req)}
                    >
                      <Zap className="w-4 h-4 fill-white text-white" />
                      <span>{isBg ? 'Изпрати бърза оферта' : 'Send Fast Proposal'}</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Inbox className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {isBg ? 'Няма намерени клиентски запитвания' : 'No Customer Leads Found'}
            </h3>
            <p className="text-slate-500 text-xs mb-6 leading-relaxed">
              {isBg
                ? 'В момента няма активни запитвания, съответстващи на зададените филтри, или базата данни се зарежда.'
                : 'No active leads match the current filters, or data is loading from the database.'}
            </p>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
              onClick={handleRefresh}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isBg ? 'Презареди от базата данни' : 'Reload from Database'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
