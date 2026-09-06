import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { PlatformSettings } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Настройки на Платформата' : 'Platform Settings'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Глобални финансови параметри, ескроу защита, системна валута и интеграции.'
                    : 'Configure marketplace commissions, escrow policies, currency, and system health.'}
                </p>
              </div>

              <button
                type="submit"
                form="settings-form"
                className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-xs d-flex align-items-center gap-2"
                disabled={isSaving}
              >
                <i className="bi bi-check2-circle fs-5"></i>
                <span>{isSaving ? (isBg ? 'Запазване...' : 'Saving...') : (isBg ? 'Запази промените' : 'Save Changes')}</span>
              </button>
            </div>

            <form id="settings-form" onSubmit={handleSave}>
              <div className="row g-4">
                {/* 1. Financial & Escrow Settings */}
                <div className="col-12">
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                    <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                      <div className="rounded-circle bg-primary bg-opacity-10 text-primary p-2 d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                        <i className="bi bi-wallet2 fs-5"></i>
                      </div>
                      <div>
                        <h5 className="fw-bold text-dark mb-0">
                          {isBg ? 'Финансови параметри и Ескроу защита' : 'Commission & Escrow Settings'}
                        </h5>
                        <small className="text-muted">
                          {isBg ? 'Комисионни на платформата и автоматично освобождаване на плащания.' : 'Marketplace commission cuts and automated escrow payouts.'}
                        </small>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-4 col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Комисионна на платформата (%)' : 'Marketplace Fee (%)'}
                        </label>
                        <div className="input-group">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            step="0.5"
                            className="form-control"
                            value={settings.platformFeePercentage}
                            onChange={(e) => handleChange('platformFeePercentage', parseFloat(e.target.value) || 0)}
                            required
                          />
                          <span className="input-group-text bg-light text-muted">%</span>
                        </div>
                        <div className="form-text small">
                          {isBg ? 'Приспада се автоматично от всяка реализирана резервация.' : 'Deducted automatically from each verified customer booking.'}
                        </div>
                      </div>

                      <div className="col-md-4 col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Срок за ескроу изплащане (дни)' : 'Escrow Hold Duration (Days)'}
                        </label>
                        <div className="input-group">
                          <input
                            type="number"
                            min="1"
                            max="30"
                            className="form-control"
                            value={settings.escrowReleaseDays}
                            onChange={(e) => handleChange('escrowReleaseDays', parseInt(e.target.value, 10) || 1)}
                            required
                          />
                          <span className="input-group-text bg-light text-muted">{isBg ? 'дни' : 'days'}</span>
                        </div>
                        <div className="form-text small">
                          {isBg ? 'Дни след края на събитието преди превеждане към изпълнителя.' : 'Days after event conclusion before releasing funds to vendor.'}
                        </div>
                      </div>

                      <div className="col-md-4 col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Основна валута на системата' : 'Platform Currency'}
                        </label>
                        <select
                          className="form-select"
                          value={settings.defaultCurrency}
                          onChange={(e) => handleChange('defaultCurrency', e.target.value)}
                        >
                          <option value="EUR">EUR (€) - European Euro</option>
                          <option value="BGN">BGN (лв) - Български лев</option>
                          <option value="USD">USD ($) - US Dollar</option>
                        </select>
                        <div className="form-text small">
                          {isBg ? 'Валута по подразбиране за нови оферти и такси.' : 'Default currency used for new invoices and plans.'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. System Operations & Maintenance */}
                <div className="col-12">
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                    <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                      <div className="rounded-circle bg-warning bg-opacity-10 text-warning p-2 d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                        <i className="bi bi-shield-check fs-5"></i>
                      </div>
                      <div>
                        <h5 className="fw-bold text-dark mb-0">
                          {isBg ? 'Системна синхронизация и режим на поддръжка' : 'Sync & System Maintenance'}
                        </h5>
                        <small className="text-muted">
                          {isBg ? 'Контрол върху базата данни, активността и достъпа.' : 'Manage real-time database sync and platform access status.'}
                        </small>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6 col-12">
                        <div className="p-3 border rounded-3 bg-light bg-opacity-50">
                          <div className="form-check form-switch mb-1">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="maintenanceToggle"
                              checked={settings.maintenanceMode}
                              onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                            />
                            <label className="form-check-label fw-bold text-dark" htmlFor="maintenanceToggle">
                              {isBg ? 'Режим на техническа поддръжка' : 'Maintenance Mode'}
                            </label>
                          </div>
                          <p className="text-muted small mb-0">
                            {isBg
                              ? 'Когато е активиран, само администратори имат достъп до системата. Клиентите виждат съобщение за поддръжка.'
                              : 'When enabled, only administrators can access the app. Customers see a maintenance screen.'}
                          </p>
                        </div>
                      </div>

                      <div className="col-md-6 col-12">
                        <div className="p-3 border rounded-3 bg-light bg-opacity-50">
                          <div className="form-check form-switch mb-1">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              role="switch"
                              id="syncToggle"
                              checked={settings.enableRealtimeSync}
                              onChange={(e) => handleChange('enableRealtimeSync', e.target.checked)}
                            />
                            <label className="form-check-label fw-bold text-dark" htmlFor="syncToggle">
                              {isBg ? 'Реално-времева синхронизация (Firestore)' : 'Realtime Firestore Sync'}
                            </label>
                          </div>
                          <p className="text-muted small mb-0">
                            {isBg
                              ? 'Автоматично отразяване на събития, резервации и съобщения в облачната база данни.'
                              : 'Automatically broadcast state mutations and bookings to Google Firebase Firestore.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Support Contacts & SEO Defaults */}
                <div className="col-12">
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                    <div className="d-flex align-items-center gap-2 mb-3 pb-2 border-bottom">
                      <div className="rounded-circle bg-info bg-opacity-10 text-info p-2 d-flex align-items-center justify-content-center" style={{ width: 40, height: 40 }}>
                        <i className="bi bi-headset fs-5"></i>
                      </div>
                      <div>
                        <h5 className="fw-bold text-dark mb-0">
                          {isBg ? 'Контакти за поддръжка и SEO параметри' : 'Support Contacts & Platform Identity'}
                        </h5>
                        <small className="text-muted">
                          {isBg ? 'Контакти, показвани във фактури, имейли и заглавия на страници.' : 'Contact info rendered on invoices, email notifications, and footer.'}
                        </small>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6 col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Имейл за контакт и поддръжка' : 'Support Email'}
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><i className="bi bi-envelope"></i></span>
                          <input
                            type="email"
                            className="form-control"
                            value={settings.supportEmail}
                            onChange={(e) => handleChange('supportEmail', e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="col-md-6 col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Телефон за денонощна поддръжка' : 'Support Telephone'}
                        </label>
                        <div className="input-group">
                          <span className="input-group-text bg-light text-muted"><i className="bi bi-telephone"></i></span>
                          <input
                            type="tel"
                            className="form-control"
                            value={settings.supportPhone}
                            onChange={(e) => handleChange('supportPhone', e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div className="col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Глобално заглавие на платформата (SEO Title)' : 'Default SEO Title'}
                        </label>
                        <input
                          type="text"
                          className="form-control"
                          value={settings.seoTitle}
                          onChange={(e) => handleChange('seoTitle', e.target.value)}
                          required
                        />
                      </div>

                      <div className="col-12">
                        <label className="form-label small fw-semibold text-dark">
                          {isBg ? 'Глобално описание за търсачки (Meta Description)' : 'Meta Description'}
                        </label>
                        <textarea
                          className="form-control"
                          rows={2}
                          value={settings.seoDescription}
                          onChange={(e) => handleChange('seoDescription', e.target.value)}
                          required
                        ></textarea>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
