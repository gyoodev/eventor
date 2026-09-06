import React, { useState } from 'react';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { storage } from '../../services/storageService';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { PayPalCheckoutItem, SubscriptionPlan } from '../../types';

export const HowItWorksPage: React.FC = () => {
  const { language } = useTranslation();

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-5">
          <span className="badge bg-primary rounded-pill px-3 py-1 mb-2">
            {language === 'bg' ? 'Как работи' : 'How It Works'}
          </span>
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-2">
            {language === 'bg'
              ? 'Планиране с лекота. Проверени професионалисти.'
              : 'Effortless Planning. Verified Professionals.'}
          </h1>
          <p className="text-muted lead fs-6">
            {language === 'bg'
              ? 'Eventor свързва организаторите на лични и корпоративни събития с водещите доставчици на услуги в България.'
              : "Eventor seamlessly bridges private & corporate event hosts with Europe's premier event vendors."}
          </p>
        </div>

        {/* Customer Flow */}
        <div className="bg-white rounded-4 p-5 shadow-sm border border-light mb-5">
          <h3 className="fw-extrabold text-dark mb-4 text-center">
            {language === 'bg' ? 'За Организатори и Клиенти' : 'For Event Planners & Customers'}
          </h3>
          <div className="row g-4">
            {[
              {
                num: '1',
                title: language === 'bg' ? 'Създайте работно поле' : 'Create Event Workspace',
                desc:
                  language === 'bg'
                    ? 'Посочете тип събитие (сватба, рожден ден, корпоративно), брой гости, град и ориентировъчен бюджет.'
                    : 'Specify event type (Wedding, Birthday, Corporate), guest count, city, and target budget.',
              },
              {
                num: '2',
                title: language === 'bg' ? 'Заявете оферти' : 'Request Service Quotes',
                desc:
                  language === 'bg'
                    ? 'Изпратете изискванията си едновременно до топ местни фотографи, кетъринг компании, диджеи и зали.'
                    : 'Broadcast requirements to top local photographers, caterers, DJs, and venues.',
              },
              {
                num: '3',
                title: language === 'bg' ? 'Сравнете предложения' : 'Compare Side-by-Side',
                desc:
                  language === 'bg'
                    ? 'Прегледайте цени, включени услуги, портфолио, отзиви от клиенти и време за реакция в удобна матрица.'
                    : 'Review prices, included deliverables, past client reviews, and response times in our comparison matrix.',
              },
              {
                num: '4',
                title: language === 'bg' ? 'Резервирайте със сигурност' : 'Book with Escrow Protection',
                desc:
                  language === 'bg'
                    ? 'Потвърдете резервацията с 20% капаро, защитено чрез PayPal ескроу до самото събитие.'
                    : 'Lock in your booking with a 20% deposit held securely via PayPal until the event.',
              },
            ].map((s) => (
              <div className="col-md-3 col-6" key={s.num}>
                <div className="p-3 rounded-3 bg-light text-center h-100">
                  <div className="display-4 fw-extrabold text-primary mb-2">{s.num}</div>
                  <h6 className="fw-bold text-dark mb-2">{s.title}</h6>
                  <p className="text-muted small mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Business Flow */}
        <div className="bg-white rounded-4 p-5 shadow-sm border border-light">
          <h3 className="fw-extrabold text-dark mb-4 text-center">
            {language === 'bg' ? 'За Фирми и Свободни Професионалисти' : 'For Businesses & Freelancers'}
          </h3>
          <div className="row g-4">
            {[
              {
                num: '1',
                title: language === 'bg' ? 'Създайте профил и портфолио' : 'Build Profile & Portfolio',
                desc:
                  language === 'bg'
                    ? 'Покажете своите галерии, пакети, цени, градове на обслужване и професионални сертификати.'
                    : 'Showcase your photo galleries, packages, pricing, service areas, and company credentials.',
              },
              {
                num: '2',
                title: language === 'bg' ? 'Получавайте реални запитвания' : 'Receive Matched Leads',
                desc:
                  language === 'bg'
                    ? 'Получавайте мигновени известия щом клиент във вашия регион и категория пусне запитване.'
                    : 'Get instant notifications when customers in your category and location submit requests.',
              },
              {
                num: '3',
                title: language === 'bg' ? 'Изпращайте оферти за секунди' : 'Send Offers in Under 60s',
                desc:
                  language === 'bg'
                    ? 'Използвайте нашия удобен интерфейс за изпращане на персонализирани предложения с детайлни услуги.'
                    : 'Use our streamlined mobile-first creator to send professional offers with custom deliverables.',
              },
              {
                num: '4',
                title: language === 'bg' ? 'Потвърдени резервации' : 'Get Confirmed Bookings',
                desc:
                  language === 'bg'
                    ? 'Получавайте капаро директно през PayPal, управлявайте датите в календара си и трупайте реални отзиви.'
                    : 'Receive instant deposit payout notifications, sync dates to your calendar, and grow client reviews.',
              },
            ].map((s) => (
              <div className="col-md-3 col-6" key={s.num}>
                <div className="p-3 rounded-3 bg-light text-center h-100">
                  <div className="display-4 fw-extrabold text-secondary mb-2">{s.num}</div>
                  <h6 className="fw-bold text-dark mb-2">{s.title}</h6>
                  <p className="text-muted small mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const { showToast } = useToast();
  const { language } = useTranslation();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlanItem, setSelectedPlanItem] = useState<PayPalCheckoutItem | null>(null);
  const plans = storage.getSubscriptionPlans();

  const handleUpgrade = (plan: SubscriptionPlan) => {
    if (plan.priceMonthly === 0) {
      showToast(
        language === 'bg' ? 'Активирахте безплатния план завинаги!' : 'Enrolled in Free tier forever!',
        'info'
      );
      return;
    }

    const calculatedPrice = billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8 * 12) : plan.priceMonthly;
    const checkoutItem: PayPalCheckoutItem = {
      id: `sub-${plan.tier}`,
      type: 'SUBSCRIPTION',
      name: `Eventor ${plan.name} Membership`,
      purchaseDescription:
        language === 'bg'
          ? `Абонамент за Eventor Pro: ${plan.name} (${billingCycle === 'yearly' ? 'Годишно плащане с 20% отстъпка' : 'Месечно таксуване'}). Включва неограничени отговори на запитвания, значка за верификация и приоритетно позициониране.`
          : `Eventor Business SaaS Membership: ${plan.name} (${billingCycle === 'yearly' ? 'Annual Billing with 20% Discount' : 'Monthly Billing'}). Includes unlimited RFQ replies, verified badge, priority listing.`,
      totalPrice: calculatedPrice,
      depositAmount: calculatedPrice,
      platformFee: 0,
      category: 'Business Membership',
      billingCycle,
    };
    setSelectedPlanItem(checkoutItem);
  };

  const handlePaymentSuccess = (result: PayPalSuccessResult) => {
    showToast(
      language === 'bg'
        ? `PayPal абонаментът е потвърден успешно! ${result.purchaseDescription}`
        : `PayPal Subscription confirmed! ${result.purchaseDescription}`,
      'success'
    );
  };

  return (
    <div className="py-5 bg-light">
      <PayPalCheckoutModal
        isOpen={!!selectedPlanItem}
        onClose={() => setSelectedPlanItem(null)}
        customItem={selectedPlanItem}
        onSuccess={handlePaymentSuccess}
      />

      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-5">
          <span className="badge bg-success rounded-pill px-3 py-1 mb-2">
            {language === 'bg' ? 'Бизнес Членство' : 'Business Membership'}
          </span>
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-2">
            {language === 'bg' ? 'Увеличете Вашите Резервации' : 'Supercharge Your Event Bookings'}
          </h1>
          <p className="text-muted lead fs-6">
            {language === 'bg'
              ? 'Прозрачни планове, създадени за независими професионалисти, студиа и премиум локации.'
              : 'Transparent pricing designed for independent freelancers, studios, and luxury venues.'}
          </p>

          {/* Billing Cycle Selector */}
          <div className="d-inline-flex align-items-center bg-white p-1.5 rounded-pill shadow-xs border mt-3">
            <button
              className={`btn btn-sm rounded-pill px-3 fw-bold ${billingCycle === 'monthly' ? 'btn-primary' : 'btn-light border-0 text-muted'}`}
              onClick={() => setBillingCycle('monthly')}
            >
              {language === 'bg' ? 'Месечно таксуване' : 'Monthly Billing'}
            </button>
            <button
              className={`btn btn-sm rounded-pill px-3 fw-bold ${billingCycle === 'yearly' ? 'btn-primary' : 'btn-light border-0 text-muted'}`}
              onClick={() => setBillingCycle('yearly')}
            >
              {language === 'bg' ? 'Годишно таксуване' : 'Annual Billing'}{' '}
              <span className="badge bg-warning text-dark ms-1">
                {language === 'bg' ? 'Спестете 20%' : 'Save 20%'}
              </span>
            </button>
          </div>
        </div>

        <div className="row g-4 justify-content-center mb-5">
          {plans.map((plan) => (
            <div className="col-lg-4 col-md-6 col-12" key={plan.tier}>
              <div
                className={`card h-100 border-0 rounded-4 shadow-sm bg-white p-4 d-flex flex-column ${
                  plan.isPopular ? 'border-2 border-primary position-relative' : ''
                }`}
                style={{ border: plan.isPopular ? '2px solid #0D8DB8' : undefined }}
              >
                {plan.isPopular && (
                  <span
                    className="position-absolute top-0 start-50 translate-middle badge bg-primary text-white rounded-pill px-3 py-1 fw-bold shadow-xs"
                    style={{ fontSize: '0.75rem' }}
                  >
                    {language === 'bg' ? 'НАЙ-ПОПУЛЯРЕН' : 'MOST POPULAR'}
                  </span>
                )}

                <div className="mb-3">
                  <h5 className="fw-bold text-dark mb-1">{plan.name}</h5>
                  <div className="d-flex align-items-baseline gap-1 my-2">
                    <span className="display-5 fw-extrabold text-dark">
                      €{billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8) : plan.priceMonthly}
                    </span>
                    <span className="text-muted small">
                      {language === 'bg' ? '/ месец' : '/ month'}
                    </span>
                  </div>
                  <span className="text-muted small">
                    {plan.priceMonthly === 0
                      ? language === 'bg'
                        ? 'Безплатно завинаги'
                        : 'Free forever'
                      : language === 'bg'
                      ? 'Сигурно PayPal таксуване · Отказ по всяко време'
                      : 'Secure PayPal Billing · Cancel anytime'}
                  </span>
                </div>

                <hr className="border-light-subtle my-2" />

                <ul className="list-unstyled d-flex flex-column gap-2.5 my-3 flex-grow-1 small">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="d-flex align-items-center gap-2 text-secondary">
                      <i className="bi bi-check-circle-fill text-success fs-6"></i>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <button
                  className={`btn rounded-pill py-2.5 fw-bold w-100 mt-auto ${
                    plan.isPopular ? 'btn-primary shadow-sm' : 'btn-outline-dark'
                  }`}
                  onClick={() => handleUpgrade(plan)}
                >
                  {plan.priceMonthly === 0
                    ? language === 'bg'
                      ? 'Започни Безплатно'
                      : 'Get Started Free'
                    : language === 'bg'
                    ? `Избери ${plan.name} с PayPal`
                    : `Choose ${plan.name} with PayPal`}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const FAQPage: React.FC = () => {
  const { language } = useTranslation();

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-5">
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-2">
            {language === 'bg' ? 'Често Задавани Въпроси' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-muted">
            {language === 'bg'
              ? 'Всичко, което трябва да знаете за платформата Eventor и сигурността на плащанията.'
              : 'Everything you need to know about Eventor marketplace and booking security.'}
          </p>
        </div>

        <div className="max-w-3xl mx-auto bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
          <div className="accordion accordion-flush" id="generalFaq">
            {[
              {
                q:
                  language === 'bg'
                    ? 'Как системата за капаро защитава клиентите?'
                    : 'How does the deposit payment system protect customers?',
                a:
                  language === 'bg'
                    ? 'Когато приемете оферта, вашето 20% капаро се задържа сигурно в ескроу чрез PayPal. Изпълнителят получава плащането си само след като услугата и договорните ангажименти бъдат потвърдени за събитието.'
                    : 'When you accept an offer, your 20% deposit is held in escrow through PayPal. The business is only paid out once the service milestones and booking agreements are confirmed.',
              },
              {
                q:
                  language === 'bg'
                    ? 'Как Eventor верифицира бизнес изпълнителите?'
                    : 'How does Eventor verify businesses?',
                a:
                  language === 'bg'
                    ? 'Бизнесите изпращат ЕИК/БУЛСТАТ, професионални застраховки, документи за самоличност и реално портфолио. Нашият екип валидира всеки доставчик преди да му присъди значката ✓ ПОТВЪРДЕН.'
                    : 'Businesses submit national company registration numbers, professional insurance, identity documents, and portfolio proofs. Our admin compliance team validates every provider before granting the ✓ VERIFIED badge.',
              },
              {
                q:
                  language === 'bg'
                    ? 'Какво се случва, ако изпълнител отмени ангажимента?'
                    : 'What happens if a vendor cancels?',
                a:
                  language === 'bg'
                    ? 'В редкия случай на отмяна от страна на изпълнителя, вашето капаро се възстановява на 100% незабавно, а нашият екип ви съдейства да резервирате алтернативен проверен професионалист.'
                    : 'In the rare event of vendor cancellation, your deposit is 100% refunded immediately, and our concierge assistance team helps you re-book alternative verified providers immediately.',
              },
              {
                q:
                  language === 'bg'
                    ? 'Могат ли фирмите да отговарят на клиентски отзиви?'
                    : 'Can businesses respond to customer reviews?',
                a:
                  language === 'bg'
                    ? 'Да, откритият и честен диалог е фундаментален. Изпълнителите могат да публикуват официални отговори на отзивите, а оценки могат да оставят само клиенти с реално завършени и платени резервации.'
                    : 'Yes, transparent dialogue is fundamental. Businesses can submit formal replies to reviews, and only customers with completed, paid bookings can submit verified ratings.',
              },
            ].map((faq, i) => (
              <div className="accordion-item" key={i}>
                <h2 className="accordion-header" id={`gen-h-${i}`}>
                  <button
                    className="accordion-button collapsed fw-bold text-dark"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#gen-c-${i}`}
                  >
                    {faq.q}
                  </button>
                </h2>
                <div id={`gen-c-${i}`} className="accordion-collapse collapse" data-bs-parent="#generalFaq">
                  <div className="accordion-body text-secondary small" style={{ lineHeight: 1.6 }}>
                    {faq.a}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { language } = useTranslation();

  return (
    <div className="py-5 bg-light">
      <div className="container">
        <div className="max-w-3xl mx-auto text-center mb-5">
          <h1 className="display-5 fw-extrabold text-dark tracking-tight mb-3">
            {language === 'bg'
              ? 'Свързваме Незабравимите Моменти с Истински Майстори'
              : 'Connecting Memorable Moments with Master Craftsmen'}
          </h1>
          <p className="lead text-secondary">
            {language === 'bg'
              ? 'Създаден, за да премахне стреса и хаоса при планирането на събития, Eventor обединява проверени фотографи, класни локации, диджеи и кулинарни творци в една интуитивна платформа.'
              : 'Founded to eliminate the chaos of planning celebrations, Eventor unites verified photographers, world-class venues, DJs, and culinary artists under one intuitive platform.'}
          </p>
        </div>

        <div className="row g-4 mb-5">
          {[
            { num: '12,400+', lbl: language === 'bg' ? 'Организирани събития' : 'Events Planned' },
            { num: '1,640+', lbl: language === 'bg' ? 'Проверени изпълнители' : 'Verified Providers' },
            { num: '98.8%', lbl: language === 'bg' ? 'Доволни клиенти' : 'Satisfaction Score' },
            { num: '€2.4M+', lbl: language === 'bg' ? 'Координирани резервации' : 'Gross Bookings Coordinated' },
          ].map((stat, idx) => (
            <div className="col-md-3 col-6" key={idx}>
              <div className="p-4 bg-white rounded-4 border text-center shadow-xs">
                <div className="display-6 fw-extrabold text-primary mb-1">{stat.num}</div>
                <div className="text-muted small fw-semibold">{stat.lbl}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
