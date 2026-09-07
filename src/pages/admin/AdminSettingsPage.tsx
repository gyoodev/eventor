import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { PlatformSettings } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Settings, 
  Wallet, 
  ShieldAlert, 
  Headphones, 
  Check, 
  Mail, 
  Phone, 
  Globe, 
  FileText,
  Activity,
  Coins
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [settings, setSettings] = useState<PlatformSettings>(() => storage.getSettings());
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setSettings(storage.getSettings());
    });
    return unsub;
  }, []);

  const handleChange = <K extends keyof PlatformSettings>(key: K, value: PlatformSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      storage.saveSettings(settings);
      storage.logAdminAction(
        'SETTINGS_UPDATE',
        'Platform Settings',
        'SUCCESS',
        {
          fee: `${settings.platformFeePercentage}%`,
          escrowDays: settings.escrowReleaseDays,
          currency: settings.defaultCurrency,
          maintenance: settings.maintenanceMode,
        }
      );

      showToast(
        isBg
          ? 'Системните настройки бяха успешно запазени и приложени!'
          : 'Platform settings were saved and applied successfully!',
        'success'
      );
    } catch (err: any) {
      showToast(
        err?.message || (isBg ? 'Грешка при запазване на настройките' : 'Error saving settings'),
        'danger'
      );
    } finally {
      setIsSaving(false);
    }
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
                  <Settings className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Настройки на Платформата' : 'Platform Settings'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Глобални финансови параметри, ескроу защита, системна валута и интеграции.'
                      : 'Configure marketplace commissions, escrow policies, currency, and system health.'}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              form="settings-form"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-xs transition-all active:scale-95 disabled:opacity-60 self-start sm:self-auto"
              disabled={isSaving}
            >
              <Check className="w-4 h-4" />
              <span>{isSaving ? (isBg ? 'Запазване...' : 'Saving...') : (isBg ? 'Запази промените' : 'Save Changes')}</span>
            </button>
          </div>

          <form id="settings-form" onSubmit={handleSave} className="space-y-6">
            {/* 1. Financial & Escrow Settings */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80">
              <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {isBg ? 'Финансови параметри и Ескроу защита' : 'Commission & Escrow Settings'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBg ? 'Комисионни на платформата и автоматично освобождаване на плащания.' : 'Marketplace commission cuts and automated escrow payouts.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Комисионна на платформата (%)' : 'Marketplace Fee (%)'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="50"
                      step="0.5"
                      className="w-full pl-3 pr-8 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={settings.platformFeePercentage}
                      onChange={(e) => handleChange('platformFeePercentage', parseFloat(e.target.value) || 0)}
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">%</span>
                  </div>
                  <p className="mt-1 text-2xs text-slate-400">
                    {isBg ? 'Приспада се автоматично от всяка реализирана резервация.' : 'Deducted automatically from each verified customer booking.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Срок за ескроу изплащане (дни)' : 'Escrow Hold Duration (Days)'}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="30"
                      className="w-full pl-3 pr-12 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={settings.escrowReleaseDays}
                      onChange={(e) => handleChange('escrowReleaseDays', parseInt(e.target.value, 10) || 1)}
                      required
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                      {isBg ? 'дни' : 'days'}
                    </span>
                  </div>
                  <p className="mt-1 text-2xs text-slate-400">
                    {isBg ? 'Дни след събитието преди превеждане към изпълнителя.' : 'Days after event conclusion before releasing funds.'}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Основна валута на системата' : 'Platform Currency'}
                  </label>
                  <select
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all cursor-pointer"
                    value={settings.defaultCurrency}
                    onChange={(e) => handleChange('defaultCurrency', e.target.value)}
                  >
                    <option value="EUR">EUR (€) - European Euro</option>
                    <option value="BGN">BGN (лв) - Български лев</option>
                    <option value="USD">USD ($) - US Dollar</option>
                  </select>
                  <p className="mt-1 text-2xs text-slate-400">
                    {isBg ? 'Валута по подразбиране за нови оферти и планове.' : 'Default currency used for new invoices and plans.'}
                  </p>
                </div>
              </div>
            </div>

            {/* 2. System Operations & Maintenance */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80">
              <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {isBg ? 'Системна синхронизация и режим на поддръжка' : 'Sync & System Maintenance'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBg ? 'Контрол върху базата данни, активността и достъпа.' : 'Manage database synchronization and platform access status.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 text-xs">
                      {isBg ? 'Режим на техническа поддръжка' : 'Maintenance Mode'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.maintenanceMode}
                        onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                    </label>
                  </div>
                  <p className="text-2xs text-slate-500 leading-relaxed">
                    {isBg
                      ? 'Когато е активиран, само администратори имат достъп до системата. Клиентите виждат съобщение за поддръжка.'
                      : 'When enabled, only administrators can access the app. Customers see a maintenance screen.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 text-xs">
                      {isBg ? 'Реално-времева синхронизация (Firestore)' : 'Realtime Firestore Sync'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.enableRealtimeSync}
                        onChange={(e) => handleChange('enableRealtimeSync', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-500"></div>
                    </label>
                  </div>
                  <p className="text-2xs text-slate-500 leading-relaxed">
                    {isBg
                      ? 'Автоматично отразяване на събития, резервации и съобщения в облачната база данни.'
                      : 'Automatically broadcast state mutations and bookings to Google Firebase Firestore.'}
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Support Contacts & SEO Defaults */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80">
              <div className="flex items-center gap-3 pb-4 mb-5 border-b border-slate-100">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Headphones className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {isBg ? 'Контакти за поддръжка и SEO параметри' : 'Support Contacts & Platform Identity'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {isBg ? 'Контакти, показвани във фактури, имейли и заглавия на страници.' : 'Contact info rendered on invoices, notifications, and footer.'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Имейл за контакт и поддръжка' : 'Support Email'}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="email"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={settings.supportEmail}
                      onChange={(e) => handleChange('supportEmail', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Телефон за денонощна поддръжка' : 'Support Telephone'}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={settings.supportPhone}
                      onChange={(e) => handleChange('supportPhone', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Глобално заглавие на платформата (SEO Title)' : 'Default SEO Title'}
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={settings.seoTitle}
                      onChange={(e) => handleChange('seoTitle', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {isBg ? 'Глобално описание за търсачки (Meta Description)' : 'Meta Description'}
                  </label>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                    value={settings.seoDescription}
                    onChange={(e) => handleChange('seoDescription', e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
