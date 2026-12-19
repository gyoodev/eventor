import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { storage } from '../../services/storageService';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { PayPalCheckoutItem, SubscriptionPlan } from '../../types';
import {
  Sparkles,
  Send,
  Sliders,
  ShieldCheck,
  Building2,
  Bell,
  Zap,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  HelpCircle,
  Users,
  Award,
  HeartHandshake,
  TrendingUp,
  Search,
  X,
  ThumbsUp,
  ThumbsDown,
  Copy,
  FileText,
  Mail,
  Phone,
  ExternalLink,
  Lock,
} from 'lucide-react';

export const HowItWorksPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Как работи' : 'How It Works'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            {isBg
              ? 'Планиране с лекота. Проверени професионалисти.'
              : 'Effortless Planning. Verified Professionals.'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {isBg
              ? 'Eventor свързва организаторите на лични и корпоративни събития с водещите проверени доставчици на услуги в България.'
              : "Eventor seamlessly bridges private & corporate event hosts with Europe's premier verified event vendors."}
          </p>
        </div>

        {/* Customer Flow */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/80 mb-12">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-extrabold text-cyan-700 uppercase tracking-wider block mb-1">
              {isBg ? 'Лесен процес в 4 стъпки' : 'Simple 4-Step Process'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {isBg ? 'За Организатори и Клиенти' : 'For Event Planners & Hosts'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01',
                Icon: Sparkles,
                title: isBg ? 'Създайте събитие' : 'Create Event Workspace',
                desc: isBg
                  ? 'Посочете тип събитие (сватба, рожден ден, корпоративно), брой гости, град и ориентировъчен бюджет.'
                  : 'Specify event type (Wedding, Birthday, Corporate), guest count, city, and target budget.',
              },
              {
                num: '02',
                Icon: Send,
                title: isBg ? 'Заявете оферти' : 'Request Service Quotes',
                desc: isBg
                  ? 'Изпратете изискванията си едновременно до топ местни фотографи, кетъринг компании, диджеи и зали.'
                  : 'Broadcast requirements to top local photographers, caterers, DJs, and venues.',
              },
              {
                num: '03',
                Icon: Sliders,
                title: isBg ? 'Сравнете предложения' : 'Compare Side-by-Side',
                desc: isBg
                  ? 'Прегледайте цени, включени услуги, портфолио, отзиви от клиенти и време за реакция в удобна матрица.'
                  : 'Review prices, included deliverables, past client reviews, and response times in our comparison matrix.',
              },
              {
                num: '04',
                Icon: ShieldCheck,
                title: isBg ? 'Резервирайте със сигурност' : 'Book with Escrow Protection',
                desc: isBg
                  ? 'Потвърдете резервацията с 20% капаро, защитено чрез PayPal ескроу до самото събитие.'
                  : 'Lock in your booking with a 20% deposit held securely via PayPal until the event.',
              },
            ].map((s) => {
              const StepIcon = s.Icon;
              return (
                <div
                  key={s.num}
                  className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex flex-col justify-between hover:border-cyan-300 transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl font-black text-cyan-600 font-mono">{s.num}</span>
                      <div className="w-10 h-10 rounded-xl bg-cyan-100/70 text-cyan-700 flex items-center justify-center group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                        <StepIcon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mb-2">{s.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <Link to="/events/new" className="btn-primary-modern text-xs sm:text-sm py-2.5 px-6 shadow-md">
              <Sparkles className="w-4 h-4 mr-1.5" />
              <span>{isBg ? 'Започнете планирането сега' : 'Start Planning Now'}</span>
            </Link>
          </div>
        </div>

        {/* Business Flow */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-200/80">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-xs font-extrabold text-emerald-700 uppercase tracking-wider block mb-1">
              {isBg ? 'За професионалисти' : 'For Service Providers'}
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {isBg ? 'За Фирми и Свободни Професионалисти' : 'For Businesses & Freelancers'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: '01',
                Icon: Building2,
                title: isBg ? 'Създайте профил и портфолио' : 'Build Profile & Portfolio',
                desc: isBg
                  ? 'Покажете своите галерии, пакети, цени, градове на обслужване и професионални сертификати.'
                  : 'Showcase your photo galleries, packages, pricing, service areas, and company credentials.',
              },
              {
                num: '02',
                Icon: Bell,
                title: isBg ? 'Получавайте реални запитвания' : 'Receive Matched Leads',
                desc: isBg
                  ? 'Получавайте мигновени известия щом клиент във вашия регион и категория пусне запитване.'
                  : 'Get instant notifications when customers in your category and location submit requests.',
              },
              {
                num: '03',
                Icon: Zap,
                title: isBg ? 'Изпращайте оферти за секунди' : 'Send Offers in Seconds',
                desc: isBg
                  ? 'Използвайте нашия удобен интерфейс за изпращане на персонализирани предложения с детайлни услуги.'
                  : 'Use our streamlined creator to send professional offers with custom deliverables.',
              },
              {
                num: '04',
                Icon: CalendarCheck,
                title: isBg ? 'Потвърдени резервации' : 'Get Confirmed Bookings',
                desc: isBg
                  ? 'Получавайте капаро директно през PayPal, управлявайте датите в календара си и трупайте реални отзиви.'
                  : 'Receive instant deposit payout notifications, sync dates to your calendar, and grow client reviews.',
              },
            ].map((s) => {
              const StepIcon = s.Icon;
              return (
                <div
                  key={s.num}
                  className="p-6 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex flex-col justify-between hover:border-emerald-300 transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl font-black text-emerald-600 font-mono">{s.num}</span>
                      <div className="w-10 h-10 rounded-xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                        <StepIcon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mb-2">{s.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 text-center">
            <Link
              to="/verified-partner"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isBg ? 'Кандидатствай за верифициран партньор' : 'Apply as Verified Partner'}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PricingPage: React.FC = () => {
  const { showToast } = useToast();
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [selectedPlanItem, setSelectedPlanItem] = useState<PayPalCheckoutItem | null>(null);
  const plans = storage.getSubscriptionPlans();

  const handleUpgrade = (plan: SubscriptionPlan) => {
    if (plan.priceMonthly === 0) {
      showToast(
        isBg ? 'Активирахте безплатния план завинаги!' : 'Enrolled in Free tier forever!',
        'info'
      );
      return;
    }

    const calculatedPrice = billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8 * 12) : plan.priceMonthly;
    const checkoutItem: PayPalCheckoutItem = {
      id: `sub-${plan.tier}`,
      type: 'SUBSCRIPTION',
      name: `Eventor ${plan.name} Membership`,
      purchaseDescription: isBg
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
    const user = storage.getCurrentUser();
    const userBiz = user ? storage.getBusinessForUser(user.id) : undefined;
    // SECURITY: demo/simulated payments must never grant a paid membership.
    if (result.isDemo) {
      storage.createTransaction({
        customerId: user?.id || 'guest',
        customerName: user?.name || 'Customer',
        customerEmail: user?.email || 'customer@eventor.bg',
        businessId: userBiz?.id,
        businessName: userBiz?.name,
        amount: result.depositAmount,
        grossAmount: result.depositAmount,
        platformFee: result.platformFee ?? 0,
        netAmount: result.depositAmount,
        currency: 'EUR',
        type: 'SUBSCRIPTION',
        paymentMethod: result.paymentMethod === 'CARD' || result.fundingSource === 'CARD' ? 'CARD' : 'PAYPAL',
        fundingSource: result.fundingSource,
        status: 'PENDING',
        transactionRef: result.captureId || result.transactionId,
        description: `[DEMO] ${result.purchaseDescription || 'Business Subscription Plan'}`,
      });
      showToast(
        isBg
          ? 'Демо плащането е симулирано. Абонаментът НЕ е активиран — в реален режим се потвърждава от сървъра.'
          : 'Demo payment simulated. The subscription was NOT activated — live mode verifies it server-side.',
        'info'
      );
      return;
    }

    storage.createTransaction({
      customerId: user?.id || 'guest',
      customerName: user?.name || 'Customer',
      customerEmail: user?.email || 'customer@eventor.bg',
      businessId: userBiz?.id,
      businessName: userBiz?.name,
      amount: result.depositAmount,
      grossAmount: result.grossAmount ?? result.depositAmount,
      platformFee: result.platformFee ?? 0,
      netAmount: result.netAmount ?? result.depositAmount,
      currency: 'EUR',
      type: 'SUBSCRIPTION',
      paymentMethod: result.paymentMethod === 'CARD' || result.fundingSource === 'CARD' ? 'CARD' : 'PAYPAL',
      fundingSource: result.fundingSource,
      status: 'COMPLETED',
      transactionRef: result.captureId || result.transactionId || `SUB-${Date.now()}`,
      description: result.purchaseDescription || 'Business Subscription Plan',
      completedAt: new Date().toISOString(),
    });

    if (userBiz && selectedPlanItem) {
      const matchedTier = selectedPlanItem.name.includes('Premium') || selectedPlanItem.name.includes('VIP')
        ? 'Premium'
        : selectedPlanItem.name.includes('Pro')
        ? 'Pro'
        : 'Free';
      storage.updateBusiness({ ...userBiz, subscriptionTier: matchedTier });
    }

    showToast(
      isBg
        ? `PayPal абонаментът е потвърден успешно! ${result.purchaseDescription}`
        : `PayPal Subscription confirmed! ${result.purchaseDescription}`,
      'success'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 pb-20">
      <PayPalCheckoutModal
        isOpen={!!selectedPlanItem}
        onClose={() => setSelectedPlanItem(null)}
        customItem={selectedPlanItem}
        onSuccess={handlePaymentSuccess}
      />

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isBg ? 'Бизнес Членство' : 'Business Membership'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            {isBg ? 'Увеличете Вашите Резервации' : 'Supercharge Your Event Bookings'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {isBg
              ? 'Прозрачни планове, създадени за независими професионалисти, студиа и премиум локации.'
              : 'Transparent pricing designed for independent freelancers, studios, and luxury venues.'}
          </p>

          {/* Billing Cycle Selector */}
          <div className="inline-flex items-center bg-white p-1.5 rounded-full shadow-sm border border-slate-200 mt-6">
            <button
              type="button"
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                billingCycle === 'monthly'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              onClick={() => setBillingCycle('monthly')}
            >
              {isBg ? 'Месечно таксуване' : 'Monthly Billing'}
            </button>
            <button
              type="button"
              className={`inline-flex items-center gap-1 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                billingCycle === 'yearly'
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
              onClick={() => setBillingCycle('yearly')}
            >
              <span>{isBg ? 'Годишно таксуване' : 'Annual Billing'}</span>
              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-amber-400 text-slate-950 ml-1">
                {isBg ? '-20%' : '-20%'}
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
          {plans.map((plan) => {
            const calculatedPrice = billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8) : plan.priceMonthly;
            return (
              <div
                key={plan.tier}
                className={`bg-white rounded-3xl p-8 border transition-all flex flex-col justify-between relative ${
                  plan.isPopular
                    ? 'border-cyan-500 ring-2 ring-cyan-500/20 shadow-xl scale-105 z-10'
                    : 'border-slate-200/80 shadow-sm hover:border-slate-300'
                }`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-cyan-600 text-white shadow-md">
                    {isBg ? 'НАЙ-ПОПУЛЯРЕН' : 'MOST POPULAR'}
                  </div>
                )}

                <div>
                  <h3 className="font-bold text-slate-900 text-xl mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 my-3">
                    <span className="text-4xl font-black text-slate-900 font-mono">
                      €{calculatedPrice}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {isBg ? '/ месец' : '/ month'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-6">
                    {plan.priceMonthly === 0
                      ? (isBg ? 'Безплатно завинаги' : 'Free forever')
                      : (isBg ? 'Сигурно PayPal таксуване · Отказ по всяко време' : 'Secure PayPal Billing · Cancel anytime')}
                  </p>

                  <div className="border-t border-slate-100 pt-5 mb-6">
                    <ul className="space-y-3 text-xs">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2.5 text-slate-700 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  className={`w-full py-3 rounded-2xl text-xs font-bold transition-all shadow-sm cursor-pointer ${
                    plan.isPopular
                      ? 'btn-primary-modern'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                  }`}
                  onClick={() => handleUpgrade(plan)}
                >
                  {plan.priceMonthly === 0
                    ? (isBg ? 'Започни Безплатно' : 'Get Started Free')
                    : (isBg ? `Избери ${plan.name} с PayPal` : `Choose ${plan.name} with PayPal`)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const FAQPage: React.FC = () => {
  const { language } = useTranslation();
  const { showToast } = useToast();
  const isBg = language === 'bg';
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [feedbackGiven, setFeedbackGiven] = useState<Record<number, 'yes' | 'no'>>({});

  const categories = [
    { id: 'all', labelBg: 'Всички въпроси', labelEn: 'All Questions' },
    { id: 'hosts', labelBg: 'За Организатори', labelEn: 'For Hosts & Planners' },
    { id: 'vendors', labelBg: 'За Изпълнители', labelEn: 'For Vendors & Pros' },
    { id: 'escrow', labelBg: 'Плащания & Капаро', labelEn: 'Payments & Escrow' },
    { id: 'verification', labelBg: 'Верификация & Сигурност', labelEn: 'Verification & Safety' },
    { id: 'cancellations', labelBg: 'Анулации & Връщане', labelEn: 'Cancellations & Refunds' },
  ];

  const allFaqs = [
    {
      id: 1,
      category: 'escrow',
      qBg: 'Как точно работи системата с 20% капаро и ескроу защита?',
      qEn: 'How does the 20% deposit escrow model protect my booking?',
      aBg: 'Когато приемете оферта на избран изпълнител, заплащате 20% капаро през сигурен PayPal шлюз с 256-битово криптиране. Тази сума се блокира в ескроу сметка на платформата и не се освобождава директно към доставчика до самото събитие. Останалите 80% от договорената сума се изплащат директно на изпълнителя в деня на събитието.',
      aEn: 'When you accept an offer, you pay a 20% deposit via PayPal. This deposit is held securely in escrow by the platform until event milestones are confirmed. The remaining 80% balance is settled directly with the vendor on the day of the event.',
      badge: 'Escrow',
    },
    {
      id: 2,
      category: 'verification',
      qBg: 'Как Eventor верифицира фирмите и свободните професионалисти?',
      qEn: 'How does Eventor verify businesses and freelance vendors?',
      aBg: 'Всеки доставчик със значка „✓ Потвърден Партньор“ преминава през тристепенна проверка от нашия екип: 1) Валидация на ЕИК/БУЛСТАТ в Търговския регистър; 2) Проверка на професионални сертификати и валидна застраховка „Гражданска отговорност“; 3) Одит на авторско портфолио и препоръки от реални клиенти.',
      aEn: 'Every vendor bearing the "✓ Verified Partner" badge undergoes a 3-step compliance audit: 1) National company registration & BULSTAT check; 2) Proof of liability insurance and trade certifications; 3) Authentication of portfolio media and references.',
      badge: 'Security',
    },
    {
      id: 3,
      category: 'cancellations',
      qBg: 'Какво се случва, ако изпълнител неочаквано отмени резервацията?',
      qEn: 'What happens if a vendor unexpectedly cancels my booking?',
      aBg: 'В редкия случай на отмяна от страна на изпълнител, вие получавате 100% ПЪЛНО ВЪЗСТАНОВЯВАНЕ на платеното капаро в рамките на 3 работни дни. В допълнение, екипът на Eventor Concierge се свързва с вас спешно и ви съдейства безплатно да намерите и ангажирате алтернативен свободен проверен професионалист със същия клас и бюджет.',
      aEn: 'If a vendor cancels, your 20% deposit is 100% refunded immediately within 3 business days. Simultaneously, our Eventor Concierge assistance team immediately helps you find and secure an alternative verified pro of equal caliber without extra fees.',
      badge: 'Protection',
    },
    {
      id: 4,
      category: 'cancellations',
      qBg: 'Какви са условията, ако аз като клиент трябва да анулирам събитието?',
      qEn: 'What are the refund rules if I need to cancel my event booking?',
      aBg: 'Политиката ни за анулации е балансирана и предвидима: 1) Повече от 30 дни преди събитието: получавате 100% от капарото обратно (минус транзакционна такса до 3%); 2) Между 14 и 30 дни: 50% възстановяване на капарото (останалите 50% компенсират изпълнителя за блокирания календар); 3) Под 14 дни преди събитието: капарото не се възстановява и се предава на изпълнителя.',
      aEn: 'Our tiered cancellation schedule is transparent: 1) More than 30 days prior: 100% deposit refund (less nominal payment processing fee); 2) 14 to 30 days prior: 50% refund (balance compensates vendor for the locked date); 3) Under 14 days prior: deposit is retained as liquidated damages for the vendor.',
      badge: 'Policy',
    },
    {
      id: 5,
      category: 'hosts',
      qBg: 'Колко оферти мога да получа за моето запитване (RFQ)?',
      qEn: 'How many quotes can I receive for my event request?',
      aBg: 'Няма ограничение! Когато създадете събитие и публикувате запитване (RFQ), то се разпределя до всички подходящи проверени доставчици във вашия регион и категория. Обикновено клиентите получават между 3 и 8 конкурентни оферти в рамките на 24 до 48 часа.',
      aEn: 'There is no limit! When you publish an RFQ, it is broadcast to relevant verified vendors in your region and budget range. Hosts typically receive between 3 and 8 tailored proposals within 24 to 48 hours.',
      badge: 'Planning',
    },
    {
      id: 6,
      category: 'hosts',
      qBg: 'Безплатно ли е за клиенти и домакини да пускат запитвания?',
      qEn: 'Is it completely free for clients to submit requests and compare quotes?',
      aBg: 'Да, пускането на запитвания, сравняването на оферти в матрицата и директната комуникация с изпълнителите през защитения чат са 100% безплатни за клиентите. Eventor не начислява комисиони за организаторите на събития.',
      aEn: 'Yes, creating event workspaces, broadcasting RFQs, comparing side-by-side matrices, and chatting with vendors is 100% free for clients. Eventor charges zero booking fees to customers.',
      badge: 'Free',
    },
    {
      id: 7,
      category: 'vendors',
      qBg: 'Какви са таксите и членските планове за изпълнители и фирми?',
      qEn: 'What are the membership plans and fees for business providers?',
      aBg: 'Предлагаме три нива: 1) Basic (Безплатен) — до 5 отговора на запитвания месечно, стандартно портфолио; 2) Pro (€29/месец) — неограничени оферти, значка „✓ Потвърден“, приоритет при търсене; 3) Elite Agency (€79/месец) — банерна реклама, персонален акаунт мениджър и достъп до VIP корпоративни събития.',
      aEn: 'We offer three transparent tiers: 1) Basic (Free forever) — up to 5 RFQ replies/month; 2) Pro (€29/mo) — unlimited RFQ quotes, verified badge, priority indexing; 3) Elite Agency (€79/mo) — top carousel features, personal account manager, and VIP corporate briefs.',
      badge: 'Membership',
    },
    {
      id: 8,
      category: 'vendors',
      qBg: 'Кога и как изпълнителите получават своето капаро и хонорар?',
      qEn: 'When and how do vendors receive deposit payouts?',
      aBg: 'Капарото (20%) се превежда към банковата сметка (IBAN) или PayPal акаунта на изпълнителя след потвърждение на резервацията и спазване на договорните условия. Окончателният баланс (80%) се получава директно от клиента в деня на събитието.',
      aEn: 'The 20% deposit is transferred to the vendor upon milestone confirmation directly via SEPA bank transfer or PayPal. The remaining 80% balance is remitted directly by the host at the event.',
      badge: 'Payouts',
    },
    {
      id: 9,
      category: 'verification',
      qBg: 'Могат ли изпълнителите да виждат личния ми телефон или имейл преди да приема оферта?',
      qEn: 'Can vendors see my phone number or email before I accept a quote?',
      aBg: 'Не! За да защитим личното ви пространство от спам и нежелани обаждания, контактните ви данни са скрити. Всички първоначални уточнения се водят през вградения защитен чат на Eventor. Телефонът и имейлът ви се споделят единствено с изпълнителя, чиято оферта официално сте приели и резервирали.',
      aEn: 'No! To prevent unsolicited calls and protect your privacy, your phone number and email remain hidden during the inquiry phase. Contact details are only exchanged with the specific vendor whose offer you formally accept.',
      badge: 'Privacy',
    },
    {
      id: 10,
      category: 'verification',
      qBg: 'Как се гарантира истинността на отзивите и рейтингите?',
      qEn: 'How do you prevent fake reviews and ratings?',
      aBg: 'В Eventor е невъзможно външно лице или бот да напише фиктивен отзив. Право да оставят оценка и текстов коментар имат ЕДИНСТВЕНО клиенти, които имат потвърдена, платена и реално завършена резервация през платформата.',
      aEn: 'Only customers with an officially completed and paid booking through Eventor can submit a star rating and written review. Fabricated testimonials and review manipulation are technically blocked.',
      badge: 'Reviews',
    },
    {
      id: 11,
      category: 'hosts',
      qBg: 'Мога ли да договоря индивидуални промени в пакета на изпълнителя?',
      qEn: 'Can I request custom package modifications or special deliverables?',
      aBg: 'Абсолютно! Чрез чата на запитването можете да обсъдите специфични желания (допълнителни часове за снимки, дрон кадри, персонализирано меню или специфичен плейлист). Изпълнителят може лесно да редактира или преиздаде офертата с актуализираните параметри преди да я приемете.',
      aEn: 'Absolutely! You can use the built-in messaging system to negotiate custom hours, drone footage, dietary catering requirements, or song playlists. Vendors can easily adjust quote items before you accept.',
      badge: 'Custom',
    },
    {
      id: 12,
      category: 'hosts',
      qBg: 'Какво се случва при форсмажорни обстоятелства или лошо време?',
      qEn: 'What occurs in case of force majeure or inclement weather?',
      aBg: 'В случай на непреодолима сила (природни бедствия, извънредни забрани), резервацията може да бъде пренасрочена за нова взаимно удобна дата без финансови санкции. Капарото остава валидно и се прехвърля автоматично за новата дата.',
      aEn: 'In certified force majeure circumstances, bookings can be rescheduled to an alternate agreeable date with zero penalty fees. The 20% escrow deposit remains securely assigned to the revised date.',
      badge: 'Flexibility',
    },
    {
      id: 13,
      category: 'vendors',
      qBg: 'Как мога да кандидатствам за верификация на фирмата ми?',
      qEn: 'How do I apply for official vendor verification?',
      aBg: 'След като се регистрирате като Изпълнител, отидете в страницата „Стани Партньор“ (/verified-partner) или в профила си. Прикачете удостоверение за ЕИК, валидна застраховка и линк към представително портфолио. Нашите одитори преглеждат заявката в рамките на 24 часа.',
      aEn: 'From your vendor portal or the "/verified-partner" page, upload your BULSTAT/EIK certificate, liability insurance, and portfolio links. Our verification officers review submissions within 24 business hours.',
      badge: 'Partner',
    },
    {
      id: 14,
      category: 'escrow',
      qBg: 'Какви начини на плащане се поддържат за капарото?',
      qEn: 'What payment methods are supported for deposit checkout?',
      aBg: 'Поддържаме всички популярни методи през системата на PayPal: кредитни и дебитни карти (Visa, Mastercard, American Express), директен PayPal баланс, както и корпоративен банков превод по фактура за суми над 1,000 лв.',
      aEn: 'We support Visa, Mastercard, American Express, PayPal wallet balances, and corporate SEPA wire transfers for business invoice orders above €500.',
      badge: 'Checkout',
    },
    {
      id: 15,
      category: 'verification',
      qBg: 'Какви мерки за сигурност и GDPR защита прилага Eventor?',
      qEn: 'What data security and GDPR safeguards are enforced?',
      aBg: 'Цялата платформа работи с 256-битово SSL криптиране, съхранява базите данни в защитени облачни сървъри в Европейския съюз и спазва стриктно Регламент (ЕС) 2016/679. Подробности можете да прочетете в нашата Политика за поверителност (/privacy).',
      aEn: 'Eventor utilizes 256-bit TLS encryption, hosts data in tier-4 EU cloud regions, and adheres strictly to EU GDPR 2016/679 mandates. Read full details on our dedicated Privacy Policy page (/privacy).',
      badge: 'GDPR',
    },
    {
      id: 16,
      category: 'hosts',
      qBg: 'Към кого да се обърна, ако имам въпрос или възникне спор?',
      qEn: 'Who can I contact if I have questions or need dispute support?',
      aBg: 'Нашият отдел „Клиентска поддръжка и медиация“ е на линия всеки делничен ден от 09:00 до 18:00 ч. на тел. +359 2 493 0123 и имейл support@eventor.bg. За спешни въпроси по време на сватби и събития през уикенда разполагаме с дежурен отговорник.',
      aEn: 'Our customer support and dispute concierge team is available weekdays 09:00 - 18:00 via +359 2 493 0123 and support@eventor.bg, with on-call duty managers for weekend event emergencies.',
      badge: 'Support',
    },
  ];

  // Filter logic
  const filteredFaqs = allFaqs.filter((faq) => {
    const matchesCategory = activeCategory === 'all' || faq.category === activeCategory;
    const q = isBg ? faq.qBg : faq.qEn;
    const a = isBg ? faq.aBg : faq.aEn;
    const matchesSearch =
      searchQuery.trim() === '' ||
      q.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleFeedback = (faqId: number, type: 'yes' | 'no') => {
    setFeedbackGiven((prev) => ({ ...prev, [faqId]: type }));
    showToast(
      isBg ? 'Благодарим ви за обратната връзка!' : 'Thank you for your feedback!',
      'success'
    );
  };

  const handleCopyLink = (faqId: number) => {
    const url = `${window.location.origin}/faq#faq-${faqId}`;
    navigator.clipboard.writeText(url);
    showToast(
      isBg ? 'Линкът към въпроса е копиран!' : 'Question link copied to clipboard!',
      'info'
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 pb-24">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Top Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Помощен център' : 'Help & Knowledge Center'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            {isBg ? 'Често Задавани Въпроси' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {isBg
              ? 'Всичко, което трябва да знаете за резервирането, 20% капаро в ескроу, верификацията на изпълнители и сигурността в Eventor.'
              : 'Everything you need to know about bookings, 20% escrow deposits, vendor verification, and peace of mind on Eventor.'}
          </p>

          {/* Interactive Search Bar */}
          <div className="relative max-w-xl mx-auto mt-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              className="w-full pl-12 pr-10 py-3.5 bg-white border border-slate-200/90 rounded-2xl text-sm font-medium text-slate-900 placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
              placeholder={isBg ? 'Търсете по ключова дума (напр. капаро, анулация, верификация)...' : 'Search by keyword (e.g., deposit, cancellation, refund)...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                title={isBg ? 'Изчисти търсенето' : 'Clear search'}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 justify-start sm:justify-center scrollbar-none">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setActiveCategory(cat.id);
                  setOpenIndex(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/20'
                    : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {isBg ? cat.labelBg : cat.labelEn}
              </button>
            );
          })}
        </div>

        {/* Results Counter if search active */}
        {searchQuery && (
          <div className="text-xs font-semibold text-slate-500 mb-4 px-2">
            {isBg
              ? `Намерени са ${filteredFaqs.length} резултата за „${searchQuery}“:`
              : `Found ${filteredFaqs.length} results for "${searchQuery}":`}
          </div>
        )}

        {/* FAQ Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm">
            <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800 mb-1">
              {isBg ? 'Няма намерени отговори' : 'No matching questions found'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {isBg
                ? 'Опитайте с друга ключова дума или се свържете директно с нашия екип.'
                : 'Try adjusting your search terms or reach out directly to our support desk.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-cyan-600 bg-cyan-50 hover:bg-cyan-100 transition-colors cursor-pointer"
            >
              {isBg ? 'Покажи всички въпроси' : 'Show all questions'}
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredFaqs.map((faq, i) => {
              const isOpen = openIndex === i;
              const q = isBg ? faq.qBg : faq.qEn;
              const a = isBg ? faq.aBg : faq.aEn;
              const feedback = feedbackGiven[faq.id];

              return (
                <div
                  key={faq.id}
                  id={`faq-${faq.id}`}
                  className={`bg-white border rounded-2xl transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'border-cyan-500/70 shadow-md ring-2 ring-cyan-500/10'
                      : 'border-slate-200/80 shadow-2xs hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    className="w-full p-5 sm:p-6 text-left font-bold text-slate-900 text-sm sm:text-base flex items-start justify-between gap-4 bg-white hover:bg-slate-50/70 transition-colors cursor-pointer"
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                  >
                    <div className="flex items-start gap-3">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-slate-100 text-slate-600 shrink-0 mt-0.5">
                        {faq.badge}
                      </span>
                      <span className="leading-snug">{q}</span>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 transition-transform duration-200 shrink-0 mt-0.5 ${
                        isOpen ? 'rotate-180 text-cyan-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/40">
                      <p className="mb-4">{a}</p>

                      {/* Accordion Footer: Feedback & Copy Link */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/50 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-medium text-slate-500">
                            {isBg ? 'Полезен ли беше този отговор?' : 'Was this helpful?'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFeedback(faq.id, 'yes')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                              feedback === 'yes'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <ThumbsUp className="w-3 h-3 text-emerald-600" />
                            <span>{isBg ? 'Да' : 'Yes'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(faq.id, 'no')}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                              feedback === 'no'
                                ? 'bg-amber-50 text-amber-700 border-amber-300'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            <ThumbsDown className="w-3 h-3 text-amber-600" />
                            <span>{isBg ? 'Не' : 'No'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyLink(faq.id)}
                          className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-cyan-600 transition-colors cursor-pointer"
                          title={isBg ? 'Копирай линк' : 'Copy link'}
                        >
                          <Copy className="w-3 h-3" />
                          <span>{isBg ? 'Копирай линк' : 'Copy link'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Still Have Questions Bento Card */}
        <div className="mt-14 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-sm relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="text-xs font-extrabold text-cyan-600 uppercase tracking-wider block mb-1">
                {isBg ? 'Персонално съдействие' : 'Direct Assistance'}
              </span>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
                {isBg ? 'Не намирате отговора на Вашия въпрос?' : 'Still have questions? We are here to help'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                {isBg
                  ? 'Нашият консиерж екип е на разположение да отговори на всяко запитване за организация, технически въпроси по плащанията или персонализирани пакети.'
                  : 'Our concierge and customer support team is on standby to assist with event specs, payments, or customized vendor agreements.'}
              </p>

              <div className="flex flex-wrap gap-4 text-xs font-bold">
                <a
                  href="mailto:support@eventor.bg"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-50 text-cyan-800 hover:bg-cyan-100 border border-cyan-200 transition-colors"
                >
                  <Mail className="w-4 h-4 text-cyan-600" />
                  <span>support@eventor.bg</span>
                </a>
                <a
                  href="tel:+35924930123"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 transition-colors"
                >
                  <Phone className="w-4 h-4 text-slate-600" />
                  <span>+359 2 493 0123</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 bg-slate-50/80 rounded-2xl p-5 border border-slate-200/70">
              <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Полезни правни връзки' : 'Related Legal Documents'}</span>
              </h4>
              <ul className="space-y-2.5 text-xs">
                <li>
                  <Link to="/terms" className="text-cyan-700 hover:underline font-semibold flex items-center justify-between">
                    <span>{isBg ? 'Общи условия за ползване' : 'Terms of Service'}</span>
                    <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="text-cyan-700 hover:underline font-semibold flex items-center justify-between">
                    <span>{isBg ? 'Политика за поверителност (GDPR)' : 'Privacy Policy (GDPR)'}</span>
                    <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="text-cyan-700 hover:underline font-semibold flex items-center justify-between">
                    <span>{isBg ? 'Политика за бисквитките' : 'Cookie Preferences'}</span>
                    <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="text-cyan-700 hover:underline font-semibold flex items-center justify-between">
                    <span>{isBg ? 'Как работи платформата' : 'How It Works'}</span>
                    <ChevronDown className="w-3.5 h-3.5 -rotate-90 text-slate-400" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 pb-20">
      <div className="container mx-auto px-4 max-w-5xl">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'За Eventor' : 'About Eventor'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            {isBg
              ? 'Свързваме Незабравимите Моменти с Истински Майстори'
              : 'Connecting Memorable Moments with Master Craftsmen'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            {isBg
              ? 'Създаден, за да премахне стреса и хаоса при планирането на събития, Eventor обединява проверени фотографи, класни локации, диджеи и кулинарни творци в една интуитивна платформа.'
              : 'Founded to eliminate the chaos of planning celebrations, Eventor unites verified photographers, world-class venues, DJs, and culinary artists under one intuitive platform.'}
          </p>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-12">
          {[
            { num: '12,400+', lbl: isBg ? 'Организирани събития' : 'Events Planned', Icon: CalendarCheck, color: 'text-cyan-600' },
            { num: '1,640+', lbl: isBg ? 'Проверени изпълнители' : 'Verified Providers', Icon: ShieldCheck, color: 'text-emerald-600' },
            { num: '98.8%', lbl: isBg ? 'Доволни клиенти' : 'Satisfaction Score', Icon: Award, color: 'text-amber-500' },
            { num: '€2.4M+', lbl: isBg ? 'Координирани резервации' : 'Gross Bookings', Icon: TrendingUp, color: 'text-purple-600' },
          ].map((stat, idx) => {
            const StatIcon = stat.Icon;
            return (
              <div key={idx} className="p-6 bg-white rounded-3xl border border-slate-200/80 text-center shadow-sm">
                <StatIcon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
                <div className={`text-2xl sm:text-3xl font-black font-mono mb-1 ${stat.color}`}>{stat.num}</div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">{stat.lbl}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
