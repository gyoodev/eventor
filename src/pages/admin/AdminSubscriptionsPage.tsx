import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Абонаментни Планове и SaaS Нива' : 'Subscription Plans & SaaS Tiers'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Конфигуриране на цени, квоти за запитвания и функционалности за бизнес партньори.'
                    : 'Configure pricing, request quotas, and feature entitlements.'}
                </p>
              </div>
            </div>

            <div className="row g-4">
              {plans.map((p) => (
                <div className="col-md-4 col-12" key={p.tier}>
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                    <h5 className="fw-bold text-dark mb-1">{p.name}</h5>
                    <span className="badge bg-primary rounded-pill px-2.5 py-0.5 small align-self-start mb-3">
                      {isBg ? `План ${p.tier}` : `${p.tier} Tier`}
                    </span>

                    <div className="mb-3">
                      <label className="form-label small text-muted fw-bold">
                        {isBg ? 'Месечна такса (€)' : 'Monthly Price (€)'}
                      </label>
                      <input
                        type="number"
                        className="form-control fw-extrabold text-primary fs-5"
                        value={p.priceMonthly}
                        onChange={(e) => handleUpdatePrice(p.tier, Number(e.target.value))}
                      />
                    </div>

                    <div className="small mb-3 text-muted">
                      <span>
                        {isBg ? 'Макс. запитвания:' : 'Max Inquiries:'}{' '}
                        <strong>{p.maxRequests === 'Unlimited' ? (isBg ? 'Неограничени' : 'Unlimited') : p.maxRequests}</strong>
                      </span>
                    </div>

                    <ul className="list-unstyled small d-flex flex-column gap-1.5 flex-grow-1 text-secondary">
                      {p.features.map((f, i) => (
                        <li key={i} className="d-flex align-items-center gap-1.5">
                          <i className="bi bi-check-circle-fill text-success"></i>
                          <span>{translateFeature(f)}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      className="btn btn-outline-primary rounded-pill btn-sm w-100 mt-3"
                      onClick={() =>
                        showToast(
                          isBg ? `Конфигурацията за план ${p.name} е запазена` : `Saved tier ${p.name}`,
                          'info'
                        )
                      }
                    >
                      {isBg ? 'Запази конфигурацията' : 'Save Configuration'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
