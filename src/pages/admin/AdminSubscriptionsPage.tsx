import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  CreditCard, 
  Check, 
  Save, 
  Sparkles, 
  Zap, 
  CheckCircle2 
} from 'lucide-react';

export const AdminSubscriptionsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [plans, setPlans] = useState(() => storage.getSubscriptionPlans());
  const { showToast } = useToast();

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setPlans(storage.getSubscriptionPlans());
    });
    return unsub;
  }, []);

  const handleUpdatePrice = (tier: string, newPrice: number) => {
    const updated = plans.map((p) => (p.tier === tier ? { ...p, priceMonthly: newPrice } : p));
    setPlans(updated);
    storage.saveSubscriptionPlans(updated);
    showToast(
      isBg
        ? `Цената за ниво ${tier} беше обновена на €${newPrice} и синхронизирана с Firestore!`
        : `Updated pricing for ${tier} tier to €${newPrice} & synced to Firestore!`,
      'success'
    );
  };

  const translateFeature = (feature: string) => {
    if (!isBg) return feature;
    const map: Record<string, string> = {
      '10 Quotes / mo': '10 Оферти / месец',
      'Verified badge': 'Официална значка за верификация',
      'Direct customer chat': 'Директен чат с клиенти',
      'Unlimited Quotes': 'Неограничен брой оферти',
      'Priority search placement': 'Приоритетно класиране при търсене',
      'Top search placement': 'Челна позиция в каталога',
      'Analytics & insights': 'Детайлна статистика и анализи',
      'Custom branding': 'Индивидуален брандинг и галерии',
      'Dedicated account manager': 'Персонален акаунт мениджър',
      '0% platform commission': '0% комисионна към платформата',
      'SMS & WhatsApp notifications': 'SMS и WhatsApp известия',
      'Featured homepage spotlight': 'Препоръчан изпълнител на начална страница',
    };
    return map[feature] || feature;
  };

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Абонаментни Планове и SaaS Нива' : 'Subscription Plans & SaaS Tiers'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Конфигуриране на цени, квоти за запитвания и функционалности за бизнес партньори.'
                      : 'Configure pricing, request quotas, and feature entitlements for partner vendors.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-600 self-start sm:self-auto">
              <Zap className="w-4 h-4 text-cyan-600" />
              <span>{plans.length} {isBg ? 'активни плана' : 'active tiers'}</span>
            </div>
          </div>

          {/* Pricing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((p) => {
              const isPopular = p.tier === 'Pro' || p.tier === 'Premium';
              return (
                <div
                  key={p.tier}
                  className={`bg-white rounded-3xl p-6 shadow-xs border flex flex-col justify-between transition-all relative ${
                    isPopular
                      ? 'border-cyan-500 ring-2 ring-cyan-500/20 shadow-md'
                      : 'border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-xs">
                        <Sparkles className="w-3 h-3" />
                        {isBg ? 'Най-популярен' : 'Most Popular'}
                      </span>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-slate-900 text-lg">{p.name}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wide bg-cyan-50 text-cyan-700 border border-cyan-200/60">
                        {p.tier}
                      </span>
                    </div>

                    <div className="mb-4 pt-2">
                      <label className="block text-2xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                        {isBg ? 'Месечна такса (€)' : 'Monthly Price (€)'}
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">€</span>
                        <input
                          type="number"
                          className="w-full pl-8 pr-4 py-2 text-xl font-extrabold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={p.priceMonthly}
                          onChange={(e) => handleUpdatePrice(p.tier, Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 mb-5 text-xs text-slate-600">
                      <span>
                        {isBg ? 'Макс. запитвания:' : 'Max Inquiries:'}{' '}
                        <strong className="text-slate-900">
                          {p.maxRequests === 'Unlimited' ? (isBg ? 'Неограничени' : 'Unlimited') : p.maxRequests}
                        </strong>
                      </span>
                    </div>

                    {/* Features list */}
                    <div className="space-y-2.5 mb-6 text-xs text-slate-600">
                      {p.features.map((f, i) => (
                        <div key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                          <span>{translateFeature(f)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/60 transition-all active:scale-98 flex items-center justify-center gap-1.5"
                    onClick={() =>
                      showToast(
                        isBg ? `Конфигурацията за план ${p.name} е запазена` : `Saved tier ${p.name}`,
                        'info'
                      )
                    }
                  >
                    <Save className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isBg ? 'Запази конфигурацията' : 'Save Configuration'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
