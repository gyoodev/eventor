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
  const isBg = language === 'bg';
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: isBg
        ? 'Как системата за капаро защитава клиентите?'
        : 'How does the deposit payment system protect customers?',
      a: isBg
        ? 'Когато приемете оферта, вашето 20% капаро се задържа сигурно в ескроу чрез PayPal. Изпълнителят получава плащането си само след като услугата и договорните ангажименти бъдат потвърдени за събитието.'
        : 'When you accept an offer, your 20% deposit is held in escrow through PayPal. The business is only paid out once the service milestones and booking agreements are confirmed.',
    },
    {
      q: isBg
        ? 'Как Eventor верифицира бизнес изпълнителите?'
        : 'How does Eventor verify businesses?',
      a: isBg
        ? 'Бизнесите изпращат ЕИК/БУЛСТАТ, професионални застраховки, документи за самоличност и реално портфолио. Нашият екип валидира всеки доставчик преди да му присъди значката ✓ ПОТВЪРДЕН.'
        : 'Businesses submit national company registration numbers, professional insurance, identity documents, and portfolio proofs. Our admin compliance team validates every provider before granting the ✓ VERIFIED badge.',
    },
    {
      q: isBg
        ? 'Какво се случва, ако изпълнител отмени ангажимента?'
        : 'What happens if a vendor cancels?',
      a: isBg
        ? 'В редкия случай на отмяна от страна на изпълнителя, вашето капаро се възстановява на 100% незабавно, а нашият екип ви съдейства да резервирате алтернативен проверен професионалист.'
        : 'In the rare event of vendor cancellation, your deposit is 100% refunded immediately, and our concierge assistance team helps you re-book alternative verified providers immediately.',
    },
    {
      q: isBg
        ? 'Могат ли фирмите да отговарят на клиентски отзиви?'
        : 'Can businesses respond to customer reviews?',
      a: isBg
        ? 'Да, откритият и честен диалог е фундаментален. Изпълнителите могат да публикуват официални отговори на отзивите, а оценки могат да оставят само клиенти с реално завършени и платени резервации.'
        : 'Yes, transparent dialogue is fundamental. Businesses can submit formal replies to reviews, and only customers with completed, paid bookings can submit verified ratings.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 py-12 pb-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Помощен център' : 'Help Center'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-3">
            {isBg ? 'Често Задавани Въпроси' : 'Frequently Asked Questions'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base">
            {isBg
              ? 'Всичко, което трябва да знаете за платформата Eventor и сигурността на плащанията.'
              : 'Everything you need to know about Eventor marketplace and booking security.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-3">
          {faqs.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="border border-slate-200/70 rounded-2xl overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  className="w-full p-5 text-left font-bold text-slate-900 text-sm sm:text-base flex items-center justify-between gap-4 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? 'rotate-180 text-cyan-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="p-5 pt-1 bg-slate-50/60 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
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
