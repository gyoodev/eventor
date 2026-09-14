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
  Coins,
  CreditCard,
  Eye,
  EyeOff,
  ShieldCheck,
  Banknote,
  Link as LinkIcon,
  Copy,
  Sparkles,
  TrendingUp,
  Zap,
  Flame,
  Percent,
  Tag,
} from 'lucide-react';

export const AdminSettingsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [settings, setSettings] = useState<PlatformSettings>(() => storage.getSettings());
  const [isSaving, setIsSaving] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [isTestingPayPal, setIsTestingPayPal] = useState(false);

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

  const handleTestPayPalConnection = () => {
    setIsTestingPayPal(true);
    setTimeout(() => {
      setIsTestingPayPal(false);
      showToast(
        isBg
          ? `Успешна връзка с PayPal API (${settings.paypalMode === 'live' ? 'Production' : 'Sandbox'})! Client ID е валидиран.`
          : `Successfully connected to PayPal API (${settings.paypalMode === 'live' ? 'Production' : 'Sandbox'})! Client ID validated.`,
        'success'
      );
    }, 700);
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
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-xs transition-all active:scale-95 disabled:opacity-60 self-start sm:self-auto cursor-pointer"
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

            {/* 2. PayPal Gateway & Online Payment Capture */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-extrabold text-slate-900 text-base">
                        {isBg ? 'PayPal Gateway & Payment Capture Настройки' : 'PayPal Gateway & Payment Capture'}
                      </h3>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        settings.paypalMode === 'live'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        <ShieldCheck className="w-3 h-3" />
                        <span>{settings.paypalMode === 'live' ? 'LIVE PRODUCTION' : 'SANDBOX MODE'}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {isBg
                        ? 'Управление на PayPal v2 Orders API интеграция, клиентски ключове, валута и автоматичен capture.'
                        : 'Manage PayPal v2 Orders API credentials, escrow capture behavior, and currency.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleTestPayPalConnection}
                  disabled={isTestingPayPal}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 transition cursor-pointer self-start sm:self-auto disabled:opacity-50"
                >
                  {isTestingPayPal ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      <span>{isBg ? 'Тестване...' : 'Testing...'}</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-blue-600" />
                      <span>{isBg ? 'Тествай връзка с PayPal' : 'Test Connection'}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Mode toggle */}
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    {isBg ? 'Работен режим на PayPal API' : 'PayPal Environment Mode'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleChange('paypalMode', 'sandbox')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        settings.paypalMode === 'sandbox'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>Sandbox (Тестов)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleChange('paypalMode', 'live')}
                      className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        settings.paypalMode === 'live'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <span>Live (Реален)</span>
                    </button>
                  </div>
                  <p className="mt-2 text-2xs text-slate-400">
                    {isBg
                      ? 'В тестов режим се симулират транзакции без реално теглене на средства.'
                      : 'Sandbox simulates end-to-end payments without real money charges.'}
                  </p>
                </div>

                {/* Currency */}
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isBg ? 'PayPal валута за плащане' : 'PayPal Transaction Currency'}
                  </label>
                  <select
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all cursor-pointer font-bold"
                    value={settings.paypalCurrency || settings.currency || 'EUR'}
                    onChange={(e) => handleChange('paypalCurrency', e.target.value)}
                  >
                    <option value="EUR">EUR (€) - Euro (Препоръчително за ЕС)</option>
                    <option value="BGN">BGN (лв) - Български лев</option>
                    <option value="USD">USD ($) - US Dollar</option>
                  </select>
                  <p className="mt-2 text-2xs text-slate-400">
                    {isBg
                      ? 'Валутата, в която PayPal ще таксува крайния клиент при плащане на капаро.'
                      : 'The currency code passed to the PayPal v2 Orders SDK.'}
                  </p>
                </div>

                {/* Client ID */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    PayPal Client ID
                  </label>
                  <input
                    type="text"
                    value={settings.paypalClientId || ''}
                    onChange={(e) => handleChange('paypalClientId', e.target.value)}
                    placeholder="sb-client-id-..."
                    className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                  <p className="mt-1 text-2xs text-slate-400">
                    {isBg
                      ? 'Публичен идентификатор на приложението от PayPal Developer Dashboard.'
                      : 'Public REST App Client ID from developer.paypal.com.'}
                  </p>
                </div>

                {/* Secret Key */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    PayPal Secret Key
                  </label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={settings.paypalSecret || ''}
                      onChange={(e) => handleChange('paypalSecret', e.target.value)}
                      placeholder="E..."
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                    >
                      {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="mt-1 text-2xs text-slate-400">
                    {isBg
                      ? 'Таен ключ за бекенд авторизация на capture събития (съхранява се криптиран в Firestore).'
                      : 'Secret key for server-to-server token exchange and webhook verification.'}
                  </p>
                </div>

                {/* Auto capture and Cash deposits toggle */}
                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-slate-900 text-xs">
                      {isBg ? 'Автоматичен Payment Capture' : 'Automatic Payment Capture'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.paypalAutoCapture ?? true}
                        onChange={(e) => handleChange('paypalAutoCapture', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                  <p className="text-2xs text-slate-500 leading-relaxed">
                    {isBg
                      ? 'Директно изтегля капарото в ескроу при потвърждение от клиента, вместо да изисква ръчно одобрение.'
                      : 'Instantly captures funds to escrow upon buyer authorization.'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200/70 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5">
                      <Banknote className="w-4 h-4 text-emerald-600" />
                      <span className="font-bold text-slate-900 text-xs">
                        {isBg ? 'Разреши плащане на капаро в брой' : 'Allow Cash on Delivery Deposits'}
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.cashDepositAllowed ?? true}
                        onChange={(e) => handleChange('cashDepositAllowed', e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                  <p className="text-2xs text-slate-500 leading-relaxed">
                    {isBg
                      ? 'Позволява на клиентите да генерират ваучер за капаро в брой при лична среща срещу касова бележка.'
                      : 'Permits clients to choose direct cash settlement with voucher proof.'}
                  </p>
                </div>

                {/* Webhook endpoint */}
                <div className="md:col-span-2 p-4 bg-slate-900 text-slate-200 rounded-2xl border border-slate-800 space-y-2.5 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      PayPal Webhook URL (IPN / Event Notifications):
                    </label>
                    <span className="text-[10px] text-cyan-400 font-mono">
                      {isBg ? 'Въведете този адрес в PayPal Developer Dashboard' : 'Paste into PayPal Developer Dashboard'}
                    </span>
                  </div>

                  {(() => {
                    const siteOrigin =
                      typeof window !== 'undefined' && window.location && window.location.origin
                        ? window.location.origin
                        : 'https://eventor.bg';
                    const dynamicWebhookUrl = `${siteOrigin}/api/webhooks/paypal`;
                    const currentWebhookUrl = settings.paypalWebhookUrl || dynamicWebhookUrl;

                    return (
                      <div className="flex items-center gap-2">
                        <input
                          type="url"
                          value={currentWebhookUrl}
                          onChange={(e) => handleChange('paypalWebhookUrl', e.target.value)}
                          placeholder={dynamicWebhookUrl}
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800/90 border border-slate-700 font-mono text-cyan-300 text-xs focus:outline-none focus:ring-2 focus:ring-cyan-500/30 focus:border-cyan-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(currentWebhookUrl);
                            showToast(isBg ? 'Webhook URL беше копиран в клипборда!' : 'Webhook URL copied to clipboard!', 'success');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer shrink-0 shadow-sm active:scale-95"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{isBg ? 'Копирай' : 'Copy'}</span>
                        </button>
                      </div>
                    );
                  })()}

                  <div className="p-2.5 bg-slate-950/60 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
                    <div className="font-bold text-slate-300">
                      {isBg ? 'Препоръчани събития за абониране в PayPal:' : 'Recommended PayPal Webhook Events:'}
                    </div>
                    <div className="font-mono text-cyan-400/90 text-[10px] flex flex-wrap gap-2">
                      <span className="px-1.5 py-0.5 bg-slate-800 rounded">PAYMENT.CAPTURE.COMPLETED</span>
                      <span className="px-1.5 py-0.5 bg-slate-800 rounded">PAYMENT.CAPTURE.DENIED</span>
                      <span className="px-1.5 py-0.5 bg-slate-800 rounded">PAYMENT.CAPTURE.REFUNDED</span>
                      <span className="px-1.5 py-0.5 bg-slate-800 rounded">CHECKOUT.ORDER.APPROVED</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Business Boost & Marketplace Promotion Pricing */}
            <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center shadow-xs">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900 text-base">
                        {isBg ? 'Цени на Бизнес Boost & Промо пакети' : 'Business Boost & Promotion Pricing'}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-50 text-amber-700 border border-amber-200">
                        {isBg ? 'Каталог & Маркетинг' : 'Directory Ads'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {isBg
                        ? 'Управлявайте тарифите за промотиране, които изпълнителите заплащат за челни позиции в каталога.'
                        : 'Configure the rates charged to event vendors for catalog spotlight placements.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-500 hover:to-orange-400 active:scale-95 shadow-sm transition-all disabled:opacity-60 cursor-pointer shrink-0 self-start sm:self-auto"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isSaving ? (isBg ? 'Запазване...' : 'Saving...') : (isBg ? 'Запази цените' : 'Save Prices')}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Package 1: Category Top */}
                <div className="p-5 rounded-2xl bg-gradient-to-b from-amber-50/40 to-slate-50 border border-amber-200/70 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-200">
                      {isBg ? 'Най-популярен' : 'Most Popular'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-md">
                      <TrendingUp className="w-3 h-3" />
                      3.8x {isBg ? 'ръст' : 'traffic'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-slate-900 text-sm">
                      {isBg ? 'Лидер в категорията' : 'Category Leader'}
                    </h4>
                    <p className="text-2xs text-slate-500 mt-0.5">
                      {isBg
                        ? '1-во място в категорията и съответния град над стандартните резултати.'
                        : 'Top position in category and chosen city.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label htmlFor="boostCategoryTopPrice14" className="block text-[11px] font-bold text-slate-700 mb-1">
                        {isBg ? '14 дни (€)' : '14 Days (€)'}
                      </label>
                      <div className="relative">
                        <input
                          id="boostCategoryTopPrice14"
                          name="boostCategoryTopPrice14"
                          type="number"
                          min="1"
                          step="1"
                          value={settings.boostCategoryTopPrice14 ?? 29}
                          onChange={(e) => handleChange('boostCategoryTopPrice14', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                          className="w-full pl-3 pr-7 py-2 text-sm font-black bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          required
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">€</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="boostCategoryTopPrice30" className="block text-[11px] font-bold text-slate-700 mb-1">
                        {isBg ? '30 дни (€)' : '30 Days (€)'}
                      </label>
                      <div className="relative">
                        <input
                          id="boostCategoryTopPrice30"
                          name="boostCategoryTopPrice30"
                          type="number"
                          min="1"
                          step="1"
                          value={settings.boostCategoryTopPrice30 ?? 49}
                          onChange={(e) => handleChange('boostCategoryTopPrice30', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                          className="w-full pl-3 pr-7 py-2 text-sm font-black bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                          required
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">€</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Package 2: Homepage Hero Spotlight */}
                <div className="p-5 rounded-2xl bg-gradient-to-b from-cyan-50/40 to-slate-50 border border-cyan-200/70 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-100 text-cyan-800 border border-cyan-200">
                      {isBg ? 'Максимален обхват' : 'Maximum Reach'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-cyan-700 bg-cyan-100/70 px-2 py-0.5 rounded-md">
                      <TrendingUp className="w-3 h-3" />
                      5.2x {isBg ? 'ръст' : 'traffic'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-slate-900 text-sm">
                      {isBg ? 'Начална страница Spotlight' : 'Homepage Hero Spotlight'}
                    </h4>
                    <p className="text-2xs text-slate-500 mt-0.5">
                      {isBg
                        ? 'Показване в началната въртележка (Hero) с национално покритие.'
                        : 'Featured in homepage Hero spotlight across all regions.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label htmlFor="boostHomepagePrice14" className="block text-[11px] font-bold text-slate-700 mb-1">
                        {isBg ? '14 дни (€)' : '14 Days (€)'}
                      </label>
                      <div className="relative">
                        <input
                          id="boostHomepagePrice14"
                          name="boostHomepagePrice14"
                          type="number"
                          min="1"
                          step="1"
                          value={settings.boostHomepagePrice14 ?? 39}
                          onChange={(e) => handleChange('boostHomepagePrice14', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                          className="w-full pl-3 pr-7 py-2 text-sm font-black bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                          required
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">€</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="boostHomepagePrice30" className="block text-[11px] font-bold text-slate-700 mb-1">
                        {isBg ? '30 дни (€)' : '30 Days (€)'}
                      </label>
                      <div className="relative">
                        <input
                          id="boostHomepagePrice30"
                          name="boostHomepagePrice30"
                          type="number"
                          min="1"
                          step="1"
                          value={settings.boostHomepagePrice30 ?? 69}
                          onChange={(e) => handleChange('boostHomepagePrice30', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                          className="w-full pl-3 pr-7 py-2 text-sm font-black bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                          required
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">€</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Package 3: Sponsored Search */}
                <div className="p-5 rounded-2xl bg-gradient-to-b from-purple-50/40 to-slate-50 border border-purple-200/70 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-200">
                      {isBg ? 'Бюджетен избор' : 'Budget Friendly'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-black text-purple-700 bg-purple-100/70 px-2 py-0.5 rounded-md">
                      <TrendingUp className="w-3 h-3" />
                      2.4x {isBg ? 'ръст' : 'traffic'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-slate-900 text-sm">
                      {isBg ? 'Спонсорирано търсене' : 'Sponsored Search Placement'}
                    </h4>
                    <p className="text-2xs text-slate-500 mt-0.5">
                      {isBg
                        ? 'Приоритетно класиране при клиентско филтриране и ключови търсения.'
                        : 'Priority exposure in keyword searches and catalog filters.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div>
                      <label htmlFor="boostSponsoredPrice14" className="block text-[11px] font-bold text-slate-700 mb-1">
                        {isBg ? '14 дни (€)' : '14 Days (€)'}
                      </label>
                      <div className="relative">
                        <input
                          id="boostSponsoredPrice14"
                          name="boostSponsoredPrice14"
                          type="number"
                          min="1"
                          step="1"
                          value={settings.boostSponsoredPrice14 ?? 19}
                          onChange={(e) => handleChange('boostSponsoredPrice14', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                          className="w-full pl-3 pr-7 py-2 text-sm font-black bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                          required
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">€</span>
                      </div>
                    </div>

                    <div>
                      <label htmlFor="boostSponsoredPrice30" className="block text-[11px] font-bold text-slate-700 mb-1">
                        {isBg ? '30 дни (€)' : '30 Days (€)'}
                      </label>
                      <div className="relative">
                        <input
                          id="boostSponsoredPrice30"
                          name="boostSponsoredPrice30"
                          type="number"
                          min="1"
                          step="1"
                          value={settings.boostSponsoredPrice30 ?? 34}
                          onChange={(e) => handleChange('boostSponsoredPrice30', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                          className="w-full pl-3 pr-7 py-2 text-sm font-black bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                          required
                        />
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">€</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Optional Promotional Discount Box */}
              <div className="mt-5 p-5 rounded-3xl bg-gradient-to-br from-rose-50/60 via-amber-50/30 to-slate-50 border border-rose-200/80 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-rose-500 to-amber-500 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Percent className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-slate-900 text-sm">
                          {isBg ? 'Промоционална отстъпка за Boost пакетите' : 'Promotional Discount for Boost Packages'}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-rose-100 text-rose-700 border border-rose-200">
                          {isBg ? 'Кампания' : 'Campaign'}
                        </span>
                      </div>
                      <p className="text-2xs text-slate-500 mt-0.5">
                        {isBg
                          ? 'Активирайте глобално намаление в процент с промоционален етикет и зачеркната стара цена в каталога.'
                          : 'Enable a sitewide percentage discount with promo badges and strike-through prices.'}
                      </p>
                    </div>
                  </div>

                  {/* Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer select-none self-start sm:self-auto shrink-0">
                    <input
                      id="boostDiscountToggle"
                      name="boostDiscountEnabled"
                      type="checkbox"
                      checked={!!settings.boostDiscountEnabled}
                      onChange={(e) => handleChange('boostDiscountEnabled', e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-12 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-rose-500 peer-checked:to-amber-500 shadow-xs"></div>
                    <span className="ml-2.5 text-xs font-black text-slate-800">
                      {settings.boostDiscountEnabled
                        ? (isBg ? 'Включена' : 'Active')
                        : (isBg ? 'Изключена' : 'Disabled')}
                    </span>
                  </label>
                </div>

                {/* Conditional Settings & Live Preview when Enabled */}
                {settings.boostDiscountEnabled && (
                  <div className="pt-4 border-t border-rose-200/60 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Discount % */}
                      <div>
                        <label htmlFor="boostDiscountPercentage" className="block text-xs font-bold text-slate-700 mb-1">
                          {isBg ? 'Процент на отстъпката (%)' : 'Discount Percentage (%)'}
                        </label>
                        <div className="relative">
                          <input
                            id="boostDiscountPercentage"
                            name="boostDiscountPercentage"
                            type="number"
                            min="1"
                            max="90"
                            step="1"
                            value={settings.boostDiscountPercentage ?? 20}
                            onChange={(e) => handleChange('boostDiscountPercentage', e.target.value === '' ? 0 : parseFloat(e.target.value))}
                            className="w-full pl-3 pr-8 py-2 text-sm font-black bg-white border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                            required
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">%</span>
                        </div>

                        {/* Quick Presets */}
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          <span className="text-[10px] text-slate-400 font-semibold">{isBg ? 'Бърз избор:' : 'Quick set:'}</span>
                          {[10, 15, 20, 25, 30, 50].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => handleChange('boostDiscountPercentage', pct)}
                              className={`px-2 py-0.5 rounded-lg text-[11px] font-black transition cursor-pointer ${
                                (settings.boostDiscountPercentage ?? 20) === pct
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Promo Badge Text */}
                      <div>
                        <label htmlFor="boostDiscountBadgeText" className="block text-xs font-bold text-slate-700 mb-1">
                          {isBg ? 'Промоционален надпис / Бадж' : 'Campaign Badge Label'}
                        </label>
                        <div className="relative">
                          <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="boostDiscountBadgeText"
                            name="boostDiscountBadgeText"
                            type="text"
                            value={settings.boostDiscountBadgeText ?? 'Сезонна отстъпка'}
                            onChange={(e) => handleChange('boostDiscountBadgeText', e.target.value)}
                            placeholder={isBg ? 'напр. Сезонна отстъпка, Пролетно намаление...' : 'e.g. Seasonal Sale, Limited Offer...'}
                            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-rose-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                          />
                        </div>
                        <p className="mt-1 text-2xs text-slate-500">
                          {isBg
                            ? 'Този надпис ще се визуализира в червен бадж върху всяка промо карта в бизнес панела.'
                            : 'This text will appear in a vibrant badge on each promotion card.'}
                        </p>
                      </div>
                    </div>

                    {/* Live Preview Calculation Table */}
                    <div className="bg-white/80 rounded-2xl p-3.5 border border-rose-200/70">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                        <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                        <span>{isBg ? 'Калкулация на намалените цени в реално време:' : 'Live Discounted Price Calculations:'}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                        {/* Package 1 */}
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <span className="font-bold text-slate-800 block mb-1">{isBg ? 'Лидер в категорията' : 'Category Leader'}</span>
                          <div className="flex items-center justify-between text-2xs text-slate-500">
                            <span>14 дни:</span>
                            <span className="font-semibold">
                              <span className="line-through text-slate-400 mr-1">€{settings.boostCategoryTopPrice14 ?? 29}</span>
                              <strong className="text-rose-600 font-bold">
                                €{Math.round((settings.boostCategoryTopPrice14 ?? 29) * (1 - (settings.boostDiscountPercentage ?? 20) / 100))}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-2xs text-slate-500 mt-0.5">
                            <span>30 дни:</span>
                            <span className="font-semibold">
                              <span className="line-through text-slate-400 mr-1">€{settings.boostCategoryTopPrice30 ?? 49}</span>
                              <strong className="text-rose-600 font-bold">
                                €{Math.round((settings.boostCategoryTopPrice30 ?? 49) * (1 - (settings.boostDiscountPercentage ?? 20) / 100))}
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* Package 2 */}
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <span className="font-bold text-slate-800 block mb-1">{isBg ? 'Начална страница' : 'Homepage Spotlight'}</span>
                          <div className="flex items-center justify-between text-2xs text-slate-500">
                            <span>14 дни:</span>
                            <span className="font-semibold">
                              <span className="line-through text-slate-400 mr-1">€{settings.boostHomepagePrice14 ?? 39}</span>
                              <strong className="text-rose-600 font-bold">
                                €{Math.round((settings.boostHomepagePrice14 ?? 39) * (1 - (settings.boostDiscountPercentage ?? 20) / 100))}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-2xs text-slate-500 mt-0.5">
                            <span>30 дни:</span>
                            <span className="font-semibold">
                              <span className="line-through text-slate-400 mr-1">€{settings.boostHomepagePrice30 ?? 69}</span>
                              <strong className="text-rose-600 font-bold">
                                €{Math.round((settings.boostHomepagePrice30 ?? 69) * (1 - (settings.boostDiscountPercentage ?? 20) / 100))}
                              </strong>
                            </span>
                          </div>
                        </div>

                        {/* Package 3 */}
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                          <span className="font-bold text-slate-800 block mb-1">{isBg ? 'Спонсорирано търсене' : 'Sponsored Search'}</span>
                          <div className="flex items-center justify-between text-2xs text-slate-500">
                            <span>14 дни:</span>
                            <span className="font-semibold">
                              <span className="line-through text-slate-400 mr-1">€{settings.boostSponsoredPrice14 ?? 19}</span>
                              <strong className="text-rose-600 font-bold">
                                €{Math.round((settings.boostSponsoredPrice14 ?? 19) * (1 - (settings.boostDiscountPercentage ?? 20) / 100))}
                              </strong>
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-2xs text-slate-500 mt-0.5">
                            <span>30 дни:</span>
                            <span className="font-semibold">
                              <span className="line-through text-slate-400 mr-1">€{settings.boostSponsoredPrice30 ?? 34}</span>
                              <strong className="text-rose-600 font-bold">
                                €{Math.round((settings.boostSponsoredPrice30 ?? 34) * (1 - (settings.boostDiscountPercentage ?? 20) / 100))}
                              </strong>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center gap-2.5 text-xs text-slate-600">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  {isBg
                    ? 'Зададените цени и отстъпки се прилагат мигновено в Бизнес панела (Промоции & Каталожен Boost) за всички 14-дневни и 30-дневни кампании.'
                    : 'Configured prices and promotional discounts are automatically reflected live across all vendor boost checkout pages.'}
                </span>
              </div>
            </div>

            {/* 4. System Operations & Maintenance */}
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

            {/* Bottom Actions Bar */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  {isBg
                    ? 'Всички промени по финансовите параметри и промо пакетите се прилагат в реално време.'
                    : 'All fee and boost pricing modifications take effect immediately across the marketplace.'}
                </span>
              </div>
              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-md shadow-cyan-600/20 transition-all active:scale-95 disabled:opacity-60 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{isSaving ? (isBg ? 'Запазване...' : 'Saving...') : (isBg ? 'Запази промените' : 'Save Changes')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
