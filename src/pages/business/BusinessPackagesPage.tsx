import React, { useState } from 'react';
import {
  Plus,
  CheckCircle2,
  Trash2,
  Clock,
  Sparkles,
  Layers,
  X,
  Euro,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { PackageItem, Business } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessPackagesPage: React.FC = () => {
  const { language } = useTranslation();
  const businesses = storage.getBusinesses();
  const currentBiz: Business = businesses.find((b) => b.id === 'biz-1') || businesses[0] || {
    id: 'biz-1',
    name: 'My Business',
    packages: [],
  } as any;

  const [packages, setPackages] = useState<PackageItem[]>(currentBiz.packages || []);
  const { showToast } = useToast();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(650);
  const [durationHours, setDurationHours] = useState(6);
  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState('');

  const isBg = language === 'bg';

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const featureList = features
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const newPkg: PackageItem = {
      id: `pkg-${Date.now()}`,
      name: name.trim(),
      price,
      durationHours,
      description: description.trim(),
      features: featureList.length > 0 ? featureList : (isBg ? ['Пълно непрекъснато покритие', 'Файлове с висока резолюция'] : ['Full continuous coverage', 'High resolution files']),
    };

    const updated = [...packages, newPkg];
    setPackages(updated);
    if (currentBiz.id) {
      storage.updateBusiness({ ...currentBiz, packages: updated });
    }
    showToast(isBg ? `Пакетът "${name}" беше създаден успешно!` : `Package "${name}" created successfully!`, 'success');
    setIsAdding(false);
    setName('');
    setDescription('');
    setFeatures('');
  };

  const handleDelete = (id: string) => {
    const updated = packages.filter((p) => p.id !== id);
    setPackages(updated);
    if (currentBiz.id) {
      storage.updateBusiness({ ...currentBiz, packages: updated });
    }
    showToast(isBg ? 'Пакетът е премахнат' : 'Package removed', 'info');
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-bold tracking-wide uppercase mb-3">
              <Layers className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Ценови листи' : 'Pricing & Tiers'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              {isBg ? 'Услуги и пакетни цени' : 'Services & Packages'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              {isBg
                ? 'Създайте ясни пакетни нива с прозрачни цени, за да привлечете повече запитвания и резервации.'
                : 'Create transparent package tiers to attract high-intent customers and secure advance deposits.'}
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/20 cursor-pointer"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="w-4 h-4" />
            <span>{isBg ? 'Добави пакет' : 'Add Package'}</span>
          </button>
        </div>

        {/* Add Package Card Form */}
        {isAdding && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cyan-500/30 ring-2 ring-cyan-500/10 shadow-xl space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {isBg ? 'Създай ново пакетно предложение' : 'Create New Package Tier'}
              </h3>
              <button
                type="button"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                onClick={() => setIsAdding(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Име на пакета' : 'Package Name'}
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    placeholder={isBg ? 'напр. Граждански брак & Портретна сесия' : 'e.g. Civil Wedding & Portrait Session'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Цена (€)' : 'Price (€)'}
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Времетраене (Часове)' : 'Duration (Hours)'}
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    required
                  />
                </div>

                <div className="md:col-span-12">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Кратко описание' : 'Brief Description'}
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    placeholder={isBg ? 'Кратко описание на пакета...' : 'Short description for the package card...'}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="md:col-span-12">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Включени услуги и резултати (по един на ред)' : 'Included Deliverables (One per line)'}
                  </label>
                  <textarea
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    rows={4}
                    placeholder={
                      isBg
                        ? 'напр.&#10;6 часа непрекъснато заснемане&#10;350 обработени снимки с висока резолюция&#10;Онлайн галерия за сваляне'
                        : 'e.g.&#10;6 hours continuous coverage&#10;350 high-res edited photos&#10;Private gallery download'
                    }
                    value={features}
                    onChange={(e) => setFeatures(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  onClick={() => setIsAdding(false)}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                >
                  {isBg ? 'Запази пакета' : 'Save Package'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Packages Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm flex flex-col justify-between hover:border-cyan-500/30 transition-all"
            >
              <div>
                <div className="flex justify-between items-start gap-3 mb-2">
                  <h3 className="font-extrabold text-slate-900 text-base">{pkg.name}</h3>
                  <span className="text-xl font-black text-cyan-600 font-mono">€{pkg.price}</span>
                </div>
                <div className="inline-flex items-center gap-1 text-xs text-slate-400 font-medium mb-3">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>
                    {pkg.durationHours} {isBg ? 'часа обслужване' : 'hours service'}
                  </span>
                </div>
                <p className="text-slate-500 text-xs mb-4 leading-relaxed">{pkg.description}</p>

                <div className="border-t border-slate-100 pt-4 mb-6">
                  <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 transition cursor-pointer"
                  onClick={() => handleDelete(pkg.id)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Премахни' : 'Remove'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
