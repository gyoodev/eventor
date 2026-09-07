import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { PromotionItem } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Sparkles, 
  Plus, 
  Calendar, 
  Building2, 
  Play, 
  Pause, 
  Clock, 
  Check, 
  X,
  Target
} from 'lucide-react';

export const AdminPromotionsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [promotions, setPromotions] = useState<PromotionItem[]>(storage.getPromotions());
  const businesses = storage.getBusinesses();
  const { showToast } = useToast();

  const [isAdding, setIsAdding] = useState(false);
  const [selectedBizId, setSelectedBizId] = useState(businesses[0]?.id || '');
  const [placement, setPlacement] = useState<'HOMEPAGE' | 'CATEGORY_TOP' | 'SPONSORED'>('HOMEPAGE');
  const [startDate, setStartDate] = useState('2026-09-01');
  const [endDate, setEndDate] = useState('2026-10-01');

  useEffect(() => {
    return storage.subscribe(() => {
      setPromotions(storage.getPromotions());
    });
  }, []);

  const handleToggle = (id: string) => {
    storage.togglePromotion(id);
    showToast(isBg ? 'Статусът на промоцията е обновен!' : 'Promotion status updated!', 'info');
  };

  const handleCreatePromo = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBiz = businesses.find((b) => b.id === selectedBizId) || businesses[0];
    const newPromo: PromotionItem = {
      id: `promo-${Date.now()}`,
      businessId: targetBiz.id,
      businessName: targetBiz.name,
      placement,
      startDate,
      endDate,
      active: true,
    };

    const next = [...promotions, newPromo];
    setPromotions(next);
    localStorage.setItem('ep_promotions', JSON.stringify(next));
    showToast(
      isBg
        ? `Промоцията за ${targetBiz.name} е насрочена успешно!`
        : `Promotion scheduled for ${targetBiz.name}!`,
      'success'
    );
    setIsAdding(false);
  };

  const getPlacementBadge = (p: string) => {
    if (p === 'HOMEPAGE') {
      return {
        label: isBg ? 'Начална страница' : 'Homepage Hero',
        classes: 'bg-amber-50 text-amber-700 border-amber-200/70',
      };
    }
    if (p === 'CATEGORY_TOP') {
      return {
        label: isBg ? 'Банер в категория' : 'Category Top Banner',
        classes: 'bg-cyan-50 text-cyan-700 border-cyan-200/70',
      };
    }
    return {
      label: isBg ? 'Спонсорирано класиране' : 'Sponsored Search',
      classes: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    };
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
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Спонсорирани и Промоционални Позиции' : 'Sponsored & Featured Promotions'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Насрочване на челни позиции в каталога и платени препоръки на началната страница.'
                      : 'Schedule top spot placements and paid homepage spotlights.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-xs transition-all active:scale-95 self-start sm:self-auto"
              onClick={() => setIsAdding(true)}
            >
              <Plus className="w-4 h-4" />
              <span>{isBg ? 'Насрочи промоция' : 'Schedule Promotion'}</span>
            </button>
          </div>

          {/* Add Promotion Form */}
          {isAdding && (
            <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-cyan-500/30 mb-8 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center">
                    <Target className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {isBg ? 'Създаване на промоционален график' : 'Create Promotion Schedule'}
                  </h3>
                </div>
                <button
                  type="button"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                  onClick={() => setIsAdding(false)}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePromo}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Изберете бизнес' : 'Select Business'}
                    </label>
                    <select
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all cursor-pointer"
                      value={selectedBizId}
                      onChange={(e) => setSelectedBizId(e.target.value)}
                    >
                      {businesses.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} ({b.categoryName} - {b.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Рекламна позиция' : 'Ad Placement Tier'}
                    </label>
                    <select
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all cursor-pointer"
                      value={placement}
                      onChange={(e) => setPlacement(e.target.value as any)}
                    >
                      <option value="HOMEPAGE">
                        {isBg ? 'Препоръчан на начална страница (Hero Spotlight)' : 'Homepage Hero Spotlight'}
                      </option>
                      <option value="CATEGORY_TOP">
                        {isBg ? 'Фиксиран банер на първа позиция в категория' : 'Category Top Fixed Banner'}
                      </option>
                      <option value="SPONSORED">
                        {isBg ? 'Спонсорирано класиране при търсене' : 'Sponsored Search Listing'}
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Начална дата' : 'Start Date'}
                    </label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Крайна дата' : 'End Date'}
                    </label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 mt-5 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                    onClick={() => setIsAdding(false)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 rounded-xl shadow-xs transition-all active:scale-95"
                  >
                    <Check className="w-4 h-4" />
                    <span>{isBg ? 'Активирай промоцията' : 'Activate Promotion'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Promotions Table */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4 sm:px-6">{isBg ? 'Бизнес' : 'Business'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Рекламна позиция' : 'Placement Slot'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Период на кампанията' : 'Schedule Period'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Статус' : 'Status'}</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">{isBg ? 'Действие' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {promotions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-16 px-4">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <Sparkles className="w-7 h-7" />
                        </div>
                        <p className="font-semibold text-slate-700 mb-1">
                          {isBg ? 'Няма активни промоции.' : 'No active promotion slots.'}
                        </p>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          {isBg
                            ? 'Насрочете нова рекламна кампания за партньор от бутона по-горе.'
                            : 'Click "Schedule Promotion" above to boost a business in listings.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    promotions.map((p) => {
                      const placementInfo = getPlacementBadge(p.placement);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3.5 px-4 sm:px-6">
                            <div className="flex items-center gap-2.5">
                              <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                              <span className="font-semibold text-slate-900">{p.businessName}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${placementInfo.classes}`}>
                              {placementInfo.label}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                            <div className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>{p.startDate} → {p.endDate}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                p.active
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                                  : 'bg-slate-100 text-slate-600 border-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${p.active ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                              {p.active ? (isBg ? 'АКТИВНА' : 'ACTIVE') : (isBg ? 'ПАУЗИРАНА' : 'PAUSED')}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                            <button
                              type="button"
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                                p.active
                                  ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                                  : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                              }`}
                              onClick={() => handleToggle(p.id)}
                            >
                              {p.active ? (
                                <>
                                  <Pause className="w-3.5 h-3.5" />
                                  <span>{isBg ? 'Паузирай' : 'Pause Slot'}</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  <span>{isBg ? 'Възобнови' : 'Resume'}</span>
                                </>
                              )}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
