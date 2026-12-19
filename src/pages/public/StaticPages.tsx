import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { storage } from '../../services/storageService';
import { PayPalCheckoutModal, PayPalSuccessResult } from '../../components/common/PayPalCheckoutModal';
import { PayPalCheckoutItem, SubscriptionPlan } from '../../types';
import { PageHero, SectionHeading } from '../../components/ui/PageHero';
import { AnimatedIcon, IconOrb } from '../../components/ui/AnimatedIcon';
import { Reveal } from '../../components/ui/Reveal';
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

/* =========================================================================
   HOW IT WORKS PAGE
   ========================================================================= */

export const HowItWorksPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const hostSteps = [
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
  ];

  const vendorSteps = [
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
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero
        variant="dark"
        size="lg"
        align="center"
        eyebrow={isBg ? 'Как работи' : 'How It Works'}
        eyebrowIcon={Sparkles}
        icon={Sparkles}
        tone="cyan"
        iconAnimation="float"
        title={
          isBg ? (
            <>
              Планиране с лекота.{' '}
              <span className="ep-text-gradient">Проверени професионалисти.</span>
            </>
          ) : (
            <>
              Effortless Planning.{' '}
              <span className="ep-text-gradient">Verified Professionals.</span>
            </>
          )
        }
        description={
          isBg
            ? 'Eventor свързва организаторите на лични и корпоративни събития с водещите проверени доставчици на услуги в България.'
            : "Eventor seamlessly bridges private & corporate event hosts with Europe's premier verified event vendors."
        }
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-20 space-y-10">
        {/* Customer Flow */}
        <Reveal>
          <section className="ep-card ep-card-sheen p-6 sm:p-10 lg:p-12">
            <SectionHeading
              align="center"
              eyebrow={isBg ? 'Лесен процес в 4 стъпки' : 'Simple 4-Step Process'}
              icon={Users}
              tone="cyan"
              title={
                isBg ? (
                  <>
                    За Организатори и <span className="ep-text-gradient">Клиенти</span>
                  </>
                ) : (
                  <>
                    For Event Planners &amp; <span className="ep-text-gradient">Hosts</span>
                  </>
                )
              }
              className="mb-10"
            />

            <div className="relative">
              {/* Flow connector on desktop */}
              <div
                className="hidden lg:block absolute top-[3.25rem] left-[8%] right-[8%] ep-dashed-flow opacity-70"
                aria-hidden="true"
              />

              <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {hostSteps.map((s, idx) => {
                  const StepIcon = s.Icon;
                  return (
                    <Reveal key={s.num} delay={idx * 90}>
                      <div className="group relative h-full rounded-3xl bg-gradient-to-b from-white to-slate-50/90 border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:shadow-cyan-600/10 hover:border-cyan-300/80 transition-all duration-300 ep-lift">
                        <div className="flex items-center justify-between mb-5">
                          <span className="text-4xl font-black text-cyan-600/90 font-mono tracking-tight">
                            {s.num}
                          </span>
                          <IconOrb
                            icon={StepIcon}
                            tone="cyan"
                            size="md"
                            animation="wiggle"
                            pulse={idx === 0}
                          />
                        </div>
                        <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-2 tracking-tight">
                          {s.title}
                        </h3>
                        <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                          {s.desc}
                        </p>
                        <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-700/80">
                          <span>
                            {isBg ? `Стъпка ${s.num}` : `Step ${s.num}`}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/events/new"
                className="btn-primary-modern inline-flex items-center justify-center gap-2 text-xs sm:text-sm py-3 px-7 !rounded-2xl font-bold"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isBg ? 'Започнете планирането сега' : 'Start Planning Now'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/tools"
                className="btn-secondary-modern inline-flex items-center justify-center gap-2 text-xs sm:text-sm py-3 px-7 !rounded-2xl font-bold text-slate-700"
              >
                <Sliders className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Разгледайте инструментите' : 'Explore Planning Tools'}</span>
              </Link>
            </div>
          </section>
        </Reveal>

        {/* Business Flow */}
        <Reveal delay={80}>
          <section className="ep-card ep-card-sheen p-6 sm:p-10 lg:p-12 overflow-hidden">
            <div
              className="ep-aurora top-[-6rem] right-[-6rem] w-72 h-72 bg-emerald-400/15"
              aria-hidden="true"
            />

            <div className="relative">
              <SectionHeading
                align="center"
                eyebrow={isBg ? 'За професионалисти' : 'For Service Providers'}
                icon={Building2}
                tone="emerald"
                title={
                  isBg ? (
                    <>
                      За Фирми и <span className="ep-text-gradient">Свободни Професионалисти</span>
                    </>
                  ) : (
                    <>
                      For Businesses &amp; <span className="ep-text-gradient">Freelancers</span>
                    </>
                  )
                }
                className="mb-10"
              />

              <div className="relative">
                <div
                  className="hidden lg:block absolute top-[3.25rem] left-[8%] right-[8%] h-0.5 rounded-full bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
                  aria-hidden="true"
                />

                <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {vendorSteps.map((s, idx) => {
                    const StepIcon = s.Icon;
                    return (
                      <Reveal key={s.num} delay={idx * 90}>
                        <div className="group relative h-full rounded-3xl bg-gradient-to-b from-white to-emerald-50/40 border border-slate-200/80 p-6 shadow-sm hover:shadow-xl hover:shadow-emerald-600/10 hover:border-emerald-300/80 transition-all duration-300 ep-lift">
                          <div className="flex items-center justify-between mb-5">
                            <span className="text-4xl font-black text-emerald-600/90 font-mono tracking-tight">
                              {s.num}
                            </span>
                            <IconOrb
                              icon={StepIcon}
                              tone="emerald"
                              size="md"
                              animation="wiggle"
                              pulse={idx === 0}
                            />
                          </div>
                          <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-2 tracking-tight">
                            {s.title}
                          </h3>
                          <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                            {s.desc}
                          </p>
                          <div className="mt-5 pt-4 border-t border-emerald-100/80 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700/80">
                            <span>
                              {isBg ? `Стъпка ${s.num}` : `Step ${s.num}`}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              </div>

              <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  to="/verified-partner"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white shadow-lg shadow-emerald-600/25 hover:-translate-y-0.5 active:scale-[0.98] transition-all"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isBg ? 'Кандидатствай за верифициран партньор' : 'Apply as Verified Partner'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/pricing"
                  className="btn-secondary-modern inline-flex items-center justify-center gap-2 text-xs sm:text-sm py-3 px-7 !rounded-2xl font-bold text-slate-700"
                >
                  <Zap className="w-4 h-4 text-emerald-600" />
                  <span>{isBg ? 'Вижте плановете' : 'See Membership Plans'}</span>
                </Link>
              </div>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
};

/* =========================================================================
   PRICING PAGE
   ========================================================================= */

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
    <div className="min-h-screen bg-slate-50">
      <PayPalCheckoutModal
        isOpen={!!selectedPlanItem}
        onClose={() => setSelectedPlanItem(null)}
        customItem={selectedPlanItem}
        onSuccess={handlePaymentSuccess}
      />

      <PageHero
        variant="dark"
        size="lg"
        align="center"
        eyebrow={isBg ? 'Бизнес Членство' : 'Business Membership'}
        eyebrowIcon={ShieldCheck}
        icon={ShieldCheck}
        tone="emerald"
        iconAnimation="float"
        title={
          isBg ? (
            <>
              Увеличете Вашите <span className="ep-text-gradient">Резервации</span>
            </>
          ) : (
            <>
              Supercharge Your <span className="ep-text-gradient">Event Bookings</span>
            </>
          )
        }
        description={
          isBg
            ? 'Прозрачни планове, създадени за независими професионалисти, студиа и премиум локации.'
            : 'Transparent pricing designed for independent freelancers, studios, and luxury venues.'
        }
      >
        {/* Billing Cycle Selector */}
        <div className="inline-flex items-center bg-white/10 p-1.5 rounded-full border border-white/15 backdrop-blur-md mt-1">
          <button
            type="button"
            className={`px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
            onClick={() => setBillingCycle('monthly')}
          >
            {isBg ? 'Месечно таксуване' : 'Monthly Billing'}
          </button>
          <button
            type="button"
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              billingCycle === 'yearly'
                ? 'bg-white text-slate-900 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
            onClick={() => setBillingCycle('yearly')}
          >
            <span>{isBg ? 'Годишно таксуване' : 'Annual Billing'}</span>
            <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-amber-400 text-slate-950">
              {isBg ? '-20%' : '-20%'}
            </span>
          </button>
        </div>
      </PageHero>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {plans.map((plan, idx) => {
            const calculatedPrice = billingCycle === 'yearly' ? Math.round(plan.priceMonthly * 0.8) : plan.priceMonthly;
            const TierIcon = plan.tier === 'Premium' ? Award : plan.tier === 'Pro' ? Zap : Sparkles;
            const tone = plan.isPopular ? 'cyan' : plan.tier === 'Premium' ? 'violet' : 'emerald';
            return (
              <Reveal key={plan.tier} delay={idx * 100} className="h-full">
                <div
                  className={`relative h-full flex flex-col justify-between rounded-3xl p-7 sm:p-8 transition-all duration-300 ${
                    plan.isPopular
                      ? 'bg-slate-950 text-white ep-gradient-border-dark shadow-2xl shadow-cyan-950/30 md:-translate-y-3'
                      : 'ep-card ep-card-sheen bg-white text-slate-900'
                  }`}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-gradient-to-r from-cyan-400 to-teal-300 text-slate-950 shadow-lg shadow-cyan-500/30 whitespace-nowrap">
                      {isBg ? 'НАЙ-ПОПУЛЯРЕН' : 'MOST POPULAR'}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div>
                        <h3 className={`font-extrabold text-xl tracking-tight ${plan.isPopular ? 'text-white' : 'text-slate-900'}`}>
                          {plan.name}
                        </h3>
                        <p className={`text-[11px] font-bold uppercase tracking-wider mt-0.5 ${plan.isPopular ? 'text-cyan-300' : 'text-cyan-700'}`}>
                          {plan.tier === 'Free'
                            ? (isBg ? 'За начало' : 'Starter')
                            : plan.tier === 'Pro'
                            ? (isBg ? 'За растеж' : 'Growth')
                            : (isBg ? 'За лидери' : 'Elite')}
                        </p>
                      </div>
                      <IconOrb
                        icon={TierIcon}
                        tone={tone}
                        size="lg"
                        animation="float"
                        pulse={plan.isPopular}
                        className={plan.isPopular ? 'ring-1 ring-white/20' : ''}
                      />
                    </div>

                    <div className="flex items-baseline gap-1.5 my-4">
                      <span className={`text-5xl font-black font-mono tracking-tight ${plan.isPopular ? 'text-white' : 'text-slate-900'}`}>
                        €{calculatedPrice}
                      </span>
                      <span className={`text-xs font-semibold ${plan.isPopular ? 'text-slate-400' : 'text-slate-400'}`}>
                        {isBg ? '/ месец' : '/ month'}
                      </span>
                    </div>
                    <p className={`text-xs mb-6 ${plan.isPopular ? 'text-slate-400' : 'text-slate-500'}`}>
                      {plan.priceMonthly === 0
                        ? (isBg ? 'Безплатно завинаги' : 'Free forever')
                        : (isBg ? 'Сигурно PayPal таксуване · Отказ по всяко време' : 'Secure PayPal Billing · Cancel anytime')}
                    </p>

                    <div className={`border-t pt-6 mb-6 ${plan.isPopular ? 'border-white/10' : 'border-slate-100'}`}>
                      <ul className="space-y-3 text-xs sm:text-[13px]">
                        {plan.features.map((feat, i) => (
                          <li
                            key={i}
                            className={`flex items-start gap-2.5 font-medium ${plan.isPopular ? 'text-slate-200' : 'text-slate-700'}`}
                          >
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                plan.isPopular ? 'bg-cyan-400/20 text-cyan-300' : 'bg-emerald-50 text-emerald-600'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            </span>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`w-full py-3.5 rounded-2xl text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer active:scale-[0.98] ${
                      plan.isPopular
                        ? 'bg-gradient-to-r from-cyan-400 to-teal-300 text-slate-950 hover:from-cyan-300 hover:to-teal-200 shadow-lg shadow-cyan-500/20'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                    onClick={() => handleUpgrade(plan)}
                  >
                    {plan.priceMonthly === 0
                      ? (isBg ? 'Започни Безплатно' : 'Get Started Free')
                      : (isBg ? `Избери ${plan.name} с PayPal` : `Choose ${plan.name} with PayPal`)}
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Trust strip */}
        <Reveal delay={160}>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                Icon: Lock,
                title: isBg ? 'Защитено плащане' : 'Protected Checkout',
                desc: isBg ? 'Всички транзакции минават през PayPal с 256-битово криптиране.' : 'Every transaction is processed through encrypted PayPal gateways.',
              },
              {
                Icon: ShieldCheck,
                title: isBg ? 'Проверена значка' : 'Verified Badge',
                desc: isBg ? 'Профилът ви получава значка за доверие след одит.' : 'Earn the trusted partner badge after compliance review.',
              },
              {
                Icon: Zap,
                title: isBg ? 'Неограничени оферти' : 'Unlimited Quote Replies',
                desc: isBg ? 'Отговаряйте на всички подходящи запитвания без лимит.' : 'Respond to every matching customer request without caps.',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-3.5 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm"
              >
                <IconOrb icon={item.Icon} tone={i === 0 ? 'cyan' : i === 1 ? 'emerald' : 'amber'} size="sm" animation="none" />
                <div>
                  <div className="text-sm font-bold text-slate-900">{item.title}</div>
                  <div className="text-xs text-slate-500 leading-relaxed mt-0.5">{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
};

/* =========================================================================
   FAQ PAGE
   ========================================================================= */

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
    <div className="min-h-screen bg-slate-50">
      <PageHero
        variant="dark"
        size="lg"
        align="center"
        eyebrow={isBg ? 'Помощен център' : 'Help & Knowledge Center'}
        eyebrowIcon={HelpCircle}
        icon={HelpCircle}
        tone="cyan"
        iconAnimation="bounce"
        title={
          isBg ? (
            <>
              Често Задавани <span className="ep-text-gradient">Въпроси</span>
            </>
          ) : (
            <>
              Frequently Asked <span className="ep-text-gradient">Questions</span>
            </>
          )
        }
        description={
          isBg
            ? 'Всичко, което трябва да знаете за резервирането, 20% капаро в ескроу, верификацията на изпълнители и сигурността в Eventor.'
            : 'Everything you need to know about bookings, 20% escrow deposits, vendor verification, and peace of mind on Eventor.'
        }
      >
        {/* Interactive Search Bar */}
        <div className="relative w-full max-w-xl mt-2">
          <div className="relative flex items-center rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md focus-within:border-cyan-300/70 focus-within:ring-4 focus-within:ring-cyan-400/15 transition-all">
            <Search className="absolute left-4 w-5 h-5 text-cyan-300 pointer-events-none" />
            <input
              type="text"
              className="w-full pl-12 pr-11 py-3.5 bg-transparent rounded-2xl text-sm font-medium text-white placeholder:text-slate-400 outline-none"
              placeholder={isBg ? 'Търсете по ключова дума (напр. капаро, анулация, верификация)...' : 'Search by keyword (e.g., deposit, cancellation, refund)...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white cursor-pointer transition-colors"
                title={isBg ? 'Изчисти търсенето' : 'Clear search'}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </PageHero>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 -mt-10 pb-24">
        {/* Category Pills */}
        <div className="ep-card p-3 sm:p-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 justify-start sm:justify-center no-scrollbar">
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
                  className={`ep-pill-tab ${
                    isActive ? 'ep-pill-tab-active' : 'ep-pill-tab-idle'
                  }`}
                >
                  {isBg ? cat.labelBg : cat.labelEn}
                </button>
              );
            })}
          </div>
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
          <div className="ep-card p-12 text-center">
            <div className="flex justify-center mb-4">
              <IconOrb icon={HelpCircle} tone="slate" size="xl" animation="wiggle" />
            </div>
            <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">
              {isBg ? 'Няма намерени отговори' : 'No matching questions found'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mb-6 max-w-md mx-auto">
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
              className="btn-primary-modern inline-flex items-center gap-2 px-5 py-2.5 !rounded-2xl text-xs font-bold cursor-pointer"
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
                  className={`bg-white border rounded-2xl transition-all duration-300 overflow-hidden scroll-mt-24 ${
                    isOpen
                      ? 'border-cyan-400/70 shadow-xl shadow-cyan-600/10 ring-1 ring-cyan-500/10'
                      : 'border-slate-200/80 shadow-sm hover:border-cyan-200 hover:shadow-md'
                  }`}
                >
                  <button
                    type="button"
                    className="w-full p-5 sm:p-6 text-left font-bold text-slate-900 text-sm sm:text-base flex items-start justify-between gap-4 bg-white hover:bg-slate-50/70 transition-colors cursor-pointer"
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider shrink-0 mt-0.5 transition-colors ${
                          isOpen
                            ? 'bg-cyan-600 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {faq.badge}
                      </span>
                      <span className="leading-snug">{q}</span>
                    </div>

                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                        isOpen ? 'bg-cyan-600 text-white rotate-180' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-6 pt-4 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-gradient-to-b from-slate-50/80 to-white">
                      <p className="mb-5">{a}</p>

                      {/* Accordion Footer: Feedback & Copy Link */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70 text-xs text-slate-400">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold text-slate-500">
                            {isBg ? 'Полезен ли беше този отговор?' : 'Was this helpful?'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleFeedback(faq.id, 'yes')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                              feedback === 'yes'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 shadow-xs'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-emerald-50/60 hover:border-emerald-200'
                            }`}
                          >
                            <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{isBg ? 'Да' : 'Yes'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFeedback(faq.id, 'no')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                              feedback === 'no'
                                ? 'bg-amber-50 text-amber-700 border-amber-300 shadow-xs'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-amber-50/60 hover:border-amber-200'
                            }`}
                          >
                            <ThumbsDown className="w-3.5 h-3.5 text-amber-600" />
                            <span>{isBg ? 'Не' : 'No'}</span>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyLink(faq.id)}
                          className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold text-slate-500 hover:text-cyan-600 transition-colors cursor-pointer"
                          title={isBg ? 'Копирай линк' : 'Copy link'}
                        >
                          <Copy className="w-3.5 h-3.5" />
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
        <Reveal delay={100}>
          <div className="mt-14 relative overflow-hidden rounded-3xl bg-slate-950 border border-slate-800 shadow-2xl shadow-slate-900/20 p-8 sm:p-10">
            <div className="ep-hero-grid ep-hero-grid-dark" aria-hidden="true" />
            <div className="ep-aurora top-[-8rem] right-[-4rem] w-80 h-80 bg-cyan-500/25" aria-hidden="true" />
            <div className="ep-aurora bottom-[-10rem] left-[-4rem] w-72 h-72 bg-indigo-500/20" aria-hidden="true" />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <div className="flex items-center gap-3 mb-4">
                  <IconOrb icon={HeartHandshake} tone="cyan" size="md" animation="float" pulse />
                  <span className="ep-chip !bg-white/10 !border-white/15 text-cyan-200">
                    {isBg ? 'Персонално съдействие' : 'Direct Assistance'}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
                  {isBg ? (
                    <>
                      Не намирате отговора на Вашия въпрос?{' '}
                      <span className="ep-text-gradient">Ние сме насреща.</span>
                    </>
                  ) : (
                    <>
                      Still have questions? <span className="ep-text-gradient">We are here to help</span>
                    </>
                  )}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6 max-w-xl">
                  {isBg
                    ? 'Нашият консиерж екип е на разположение да отговори на всяко запитване за организация, технически въпроси по плащанията или персонализирани пакети.'
                    : 'Our concierge and customer support team is on standby to assist with event specs, payments, or customized vendor agreements.'}
                </p>

                <div className="flex flex-wrap gap-3 text-xs font-bold">
                  <a
                    href="mailto:support@eventor.bg"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white hover:bg-white/20 border border-white/15 backdrop-blur-md transition-colors"
                  >
                    <Mail className="w-4 h-4 text-cyan-300" />
                    <span>support@eventor.bg</span>
                  </a>
                  <a
                    href="tel:+35924930123"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 text-slate-200 hover:bg-white/15 border border-white/10 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-cyan-300" />
                    <span>+359 2 493 0123</span>
                  </a>
                </div>

                <div className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {isBg
                      ? 'Плащанията са защитени с 256-битово криптиране и PayPal Buyer Protection.'
                      : 'Payments secured with 256-bit encryption and PayPal Buyer Protection.'}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 ep-glass-dark rounded-2xl p-5">
                <h4 className="font-bold text-white text-xs uppercase tracking-wider mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-300" />
                  <span>{isBg ? 'Полезни правни връзки' : 'Related Legal Documents'}</span>
                </h4>
                <ul className="space-y-2 text-xs">
                  {[
                    { to: '/terms', label: isBg ? 'Общи условия за ползване' : 'Terms of Service' },
                    { to: '/privacy', label: isBg ? 'Политика за поверителност (GDPR)' : 'Privacy Policy (GDPR)' },
                    { to: '/cookies', label: isBg ? 'Политика за бисквитките' : 'Cookie Preferences' },
                    { to: '/how-it-works', label: isBg ? 'Как работи платформата' : 'How It Works' },
                  ].map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="group flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-cyan-400/30 text-slate-200 hover:text-cyan-200 font-semibold transition-all"
                      >
                        <span>{link.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-300 transition-colors" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

/* =========================================================================
   ABOUT PAGE
   ========================================================================= */

export const AboutPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const stats = [
    { num: '12,400+', lbl: isBg ? 'Организирани събития' : 'Events Planned', Icon: CalendarCheck, tone: 'cyan' as const },
    { num: '1,640+', lbl: isBg ? 'Проверени изпълнители' : 'Verified Providers', Icon: ShieldCheck, tone: 'emerald' as const },
    { num: '98.8%', lbl: isBg ? 'Доволни клиенти' : 'Satisfaction Score', Icon: Award, tone: 'amber' as const },
    { num: '€2.4M+', lbl: isBg ? 'Координирани резервации' : 'Gross Bookings', Icon: TrendingUp, tone: 'violet' as const },
  ];

  const values = [
    {
      Icon: ShieldCheck,
      tone: 'cyan' as const,
      title: isBg ? 'Доверие без компромис' : 'Trust by Design',
      desc: isBg
        ? 'Всяка фирма преминава през проверка на ЕИК/БУЛСТАТ, сертификати и реално портфолио, преди да получи значката си за верификация.'
        : 'Every provider is screened for company registration, certifications, and a genuine portfolio before earning the verified badge.',
    },
    {
      Icon: HeartHandshake,
      tone: 'emerald' as const,
      title: isBg ? 'Човешко съдействие' : 'Human Concierge Care',
      desc: isBg
        ? 'Зад платформата стои екип, който помага при избор на доставчик, възникнал спор или спешна промяна в последния момент.'
        : 'Behind the platform stands a real team ready to help with vendor selection, disputes, or last-minute changes.',
    },
    {
      Icon: Users,
      tone: 'violet' as const,
      title: isBg ? 'Проверена общност' : 'A Verified Community',
      desc: isBg
        ? 'Свързваме организатори и професионалисти, които споделят едни и същи стандарти за качество и отношение към детайла.'
        : 'We connect hosts and professionals who share the same standards for quality, reliability, and attention to detail.',
    },
    {
      Icon: Lock,
      tone: 'amber' as const,
      title: isBg ? 'Защитени плащания' : 'Protected Payments',
      desc: isBg
        ? '20% капаро през PayPal ескроу пази двете страни до самото събитие, а останалата част се урежда директно с изпълнителя.'
        : 'A 20% PayPal escrow deposit protects both sides until the event, while the balance is settled directly with the vendor.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <PageHero
        variant="dark"
        size="lg"
        align="center"
        eyebrow={isBg ? 'За Eventor' : 'About Eventor'}
        eyebrowIcon={Sparkles}
        icon={Sparkles}
        tone="teal"
        iconAnimation="float"
        title={
          isBg ? (
            <>
              Свързваме Незабравимите Моменти с{' '}
              <span className="ep-text-gradient">Истински Майстори</span>
            </>
          ) : (
            <>
              Connecting Memorable Moments with{' '}
              <span className="ep-text-gradient">Master Craftsmen</span>
            </>
          )
        }
        description={
          isBg
            ? 'Създаден, за да премахне стреса и хаоса при планирането на събития, Eventor обединява проверени фотографи, класни локации, диджеи и кулинарни творци в една интуитивна платформа.'
            : 'Founded to eliminate the chaos of planning celebrations, Eventor unites verified photographers, world-class venues, DJs, and culinary artists under one intuitive platform.'
        }
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 pb-24">
        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-14">
          {stats.map((stat, idx) => {
            const StatIcon = stat.Icon;
            return (
              <Reveal key={stat.lbl} delay={idx * 80}>
                <div className="ep-card ep-card-sheen p-5 sm:p-7 text-center h-full">
                  <div className="flex justify-center mb-3">
                    <IconOrb icon={StatIcon} tone={stat.tone} size="md" animation="float" />
                  </div>
                  <div className="text-2xl sm:text-4xl font-black font-mono tracking-tight text-slate-900 mb-1">
                    {stat.num}
                  </div>
                  <div className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider">
                    {stat.lbl}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Mission / Values */}
        <Reveal>
          <section className="mb-14">
            <SectionHeading
              align="center"
              eyebrow={isBg ? 'Нашата мисия' : 'Our Mission'}
              icon={HeartHandshake}
              tone="cyan"
              title={
                isBg ? (
                  <>
                    Защо съществува <span className="ep-text-gradient">Eventor</span>
                  </>
                ) : (
                  <>
                    Why <span className="ep-text-gradient">Eventor</span> Exists
                  </>
                )
              }
              description={
                isBg
                  ? 'Вярваме, че организацията на събитие трябва да носи радост, а не тревоги. Затова изградихме прозрачна екосистема от проверени професионалисти, сигурни плащания и интуитивни инструменти.'
                  : 'We believe planning a celebration should bring joy, not stress. That is why we built a transparent ecosystem of verified professionals, secure payments, and intuitive planning tools.'
              }
              className="mb-10"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {values.map((v, idx) => {
                const ValueIcon = v.Icon;
                return (
                  <Reveal key={v.title} delay={idx * 80}>
                    <div className="ep-card p-6 sm:p-7 h-full flex items-start gap-4">
                      <IconOrb icon={ValueIcon} tone={v.tone} size="lg" animation="hover" />
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-base sm:text-lg mb-1.5 tracking-tight">
                          {v.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{v.desc}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>
        </Reveal>

        {/* CTA */}
        <Reveal delay={120}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-[#0A192F] to-cyan-950 border border-slate-800 p-8 sm:p-12 text-center">
            <div className="ep-hero-grid ep-hero-grid-dark" aria-hidden="true" />
            <div className="ep-aurora top-[-6rem] left-1/4 w-72 h-72 bg-cyan-500/20" aria-hidden="true" />
            <div className="relative">
              <div className="flex justify-center mb-4">
                <IconOrb icon={Sparkles} tone="cyan" size="lg" animation="float" pulse />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
                {isBg ? 'Готови ли сте за следващото си събитие?' : 'Ready for your next celebration?'}
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm max-w-xl mx-auto mb-7 leading-relaxed">
                {isBg
                  ? 'Разгледайте как работи платформата или отговорете на няколко въпроса, за да откриете правилните професионалисти.'
                  : 'See how the platform works or answer a few quick questions to discover the right professionals.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/events/new"
                  className="btn-primary-modern inline-flex items-center gap-2 px-6 py-3 !rounded-2xl text-sm font-bold"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isBg ? 'Започнете планирането' : 'Start Planning'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold text-white bg-white/10 hover:bg-white/20 border border-white/15 transition-colors"
                >
                  <span>{isBg ? 'Как работи' : 'How It Works'}</span>
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};
