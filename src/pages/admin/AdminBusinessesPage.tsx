import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { Business } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Building2, 
  Search, 
  Filter, 
  Star, 
  ExternalLink, 
  ShieldCheck, 
  ShieldAlert, 
  Sparkles, 
  MapPin,
  Tag
} from 'lucide-react';

export const AdminBusinessesPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState('');

  useEffect(() => {
    storage.fetchBusinesses();
    const unsub = storage.subscribe(() => {
      setBusinesses(storage.getBusinesses());
    });
    return unsub;
  }, []);

  const filteredBusinesses = businesses.filter((b) => {
    if (
      search &&
      !b.name.toLowerCase().includes(search.toLowerCase()) &&
      !b.city.toLowerCase().includes(search.toLowerCase()) &&
      !b.categoryName.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    if (categoryFilter && b.categoryId !== categoryFilter && b.categoryName !== categoryFilter) {
      return false;
    }
    if (verifiedFilter === 'verified' && !b.verified) return false;
    if (verifiedFilter === 'unverified' && b.verified) return false;
    return true;
  });

  const handleToggleVerified = (b: Business) => {
    const updated = { ...b, verified: !b.verified };
    storage.updateBusiness(updated);
    storage.logAdminAction(
      'BUSINESS_VERIFY',
      b.name,
      'SUCCESS',
      { status: updated.verified ? 'VERIFIED' : 'UNVERIFIED' }
    );
    showToast(
      isBg
        ? `Статусът на верификация за "${b.name}" е обновен на: ${updated.verified ? 'Верифициран' : 'Непотвърден'}`
        : `Verification status for "${b.name}" updated to: ${updated.verified ? 'Verified' : 'Unverified'}`,
      'info'
    );
  };

  const handleToggleFeatured = (b: Business) => {
    const updated = { ...b, featured: !b.featured };
    storage.updateBusiness(updated);
    storage.logAdminAction(
      'BUSINESS_FEATURE',
      b.name,
      'SUCCESS',
      { featured: updated.featured }
    );
    showToast(
      isBg
        ? `Промо статусът на "${b.name}" беше обновен!`
        : `Featured status for "${b.name}" updated!`,
      'info'
    );
  };

  const categories = storage.getCategories();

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
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Бизнес Профили & Изпълнители' : 'Business Directory & Vendors'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Управление на регистрираните агенции, локации, фотографи и изпълнители.'
                      : 'Manage verified vendor profiles, ratings, badges, and catalog listings.'}
                  </p>
                </div>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-600 self-start sm:self-auto">
              <Building2 className="w-4 h-4 text-cyan-600" />
              <span>{businesses.length} {isBg ? 'регистрирани фирми' : 'registered vendors'}</span>
            </div>
          </div>

          {/* Filter Toolbar */}
          <div className="bg-white p-4 rounded-2xl shadow-xs border border-slate-200/80 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all placeholder:text-slate-400"
                  placeholder={isBg ? 'Търсене по фирма, категория или град...' : 'Search by name, category, or city...'}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="md:col-span-3 relative">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  className="w-full pl-10 pr-8 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all appearance-none cursor-pointer text-slate-700"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="">{isBg ? 'Всички категории' : 'All Categories'}</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 relative">
                <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  className="w-full pl-10 pr-8 py-2.5 text-sm bg-slate-50/50 hover:bg-slate-50 focus:bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all appearance-none cursor-pointer text-slate-700"
                  value={verifiedFilter}
                  onChange={(e) => setVerifiedFilter(e.target.value)}
                >
                  <option value="">{isBg ? 'Всички статуси' : 'All Badges'}</option>
                  <option value="verified">{isBg ? 'Само верифицирани' : 'Verified Only'}</option>
                  <option value="unverified">{isBg ? 'Непотвърдени' : 'Unverified Only'}</option>
                </select>
              </div>
            </div>
          </div>

          {/* Businesses Table */}
          <div className="bg-white rounded-2xl shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/75 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 px-4 sm:px-6">{isBg ? 'Изпълнител / Фирма' : 'Business'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Категория' : 'Category'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Град' : 'City'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Рейтинг' : 'Rating'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Статус' : 'Status'}</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">{isBg ? 'Действия' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredBusinesses.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 px-4">
                        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
                          <Building2 className="w-7 h-7" />
                        </div>
                        <p className="font-semibold text-slate-700 mb-1">
                          {isBg ? 'Няма намерени бизнес профили.' : 'No businesses found.'}
                        </p>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          {isBg
                            ? 'Опитайте с други критерии за търсене или филтриране.'
                            : 'Try adjusting your search query or category filters.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredBusinesses.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <img
                              src={b.logoImage || b.coverImage}
                              alt={b.name}
                              className="w-11 h-11 rounded-xl object-cover ring-2 ring-slate-100 shrink-0"
                            />
                            <div className="min-w-0 max-w-xs">
                              <span className="font-semibold text-slate-900 block truncate">{b.name}</span>
                              <span className="text-xs text-slate-400 block truncate">
                                {b.tagline || (isBg ? 'Няма описание' : 'No tagline')}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200/70">
                            {b.categoryName}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{b.city}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <div className="flex items-center text-amber-500 font-semibold text-xs">
                              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400 mr-0.5" />
                              <span>{b.rating ? b.rating.toFixed(1) : '5.0'}</span>
                            </div>
                            <span className="text-xs text-slate-400">({b.reviewCount || 0})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {b.verified ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                {isBg ? 'Верифициран' : 'Verified'}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                                <ShieldAlert className="w-3 h-3 text-slate-400" />
                                {isBg ? 'Непотвърден' : 'Unverified'}
                              </span>
                            )}
                            {b.featured && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200/60">
                                <Sparkles className="w-3 h-3 text-amber-500" />
                                {isBg ? 'Промо' : 'Featured'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 sm:px-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              to={`/business/${b.slug}`}
                              className="p-1.5 rounded-xl border border-slate-200 hover:border-cyan-500 text-slate-600 hover:text-cyan-600 hover:bg-cyan-50/40 transition-all inline-flex items-center justify-center"
                              title={isBg ? 'Преглед на профила' : 'View Profile'}
                              target="_blank"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                            <button
                              type="button"
                              className={`p-1.5 rounded-xl border transition-all inline-flex items-center justify-center ${
                                b.verified
                                  ? 'border-amber-200 text-amber-700 bg-amber-50/60 hover:bg-amber-100'
                                  : 'border-emerald-200 text-emerald-700 bg-emerald-50/60 hover:bg-emerald-100'
                              }`}
                              title={
                                b.verified
                                  ? isBg
                                    ? 'Отмени верификация'
                                    : 'Revoke Verification'
                                  : isBg
                                  ? 'Одобри верификация'
                                  : 'Verify'
                              }
                              onClick={() => handleToggleVerified(b)}
                            >
                              {b.verified ? (
                                <ShieldAlert className="w-4 h-4" />
                              ) : (
                                <ShieldCheck className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              type="button"
                              className={`p-1.5 rounded-xl border transition-all inline-flex items-center justify-center ${
                                b.featured
                                  ? 'border-amber-400 bg-amber-400 text-white hover:bg-amber-500 shadow-2xs'
                                  : 'border-slate-200 text-slate-400 hover:text-amber-500 hover:border-amber-300 hover:bg-amber-50/40'
                              }`}
                              title={
                                b.featured
                                  ? isBg
                                    ? 'Премахни от Промо'
                                    : 'Unfeature'
                                  : isBg
                                  ? 'Маркирай като Промо'
                                  : 'Feature'
                              }
                              onClick={() => handleToggleFeatured(b)}
                            >
                              <Star className={`w-4 h-4 ${b.featured ? 'fill-white' : ''}`} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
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
