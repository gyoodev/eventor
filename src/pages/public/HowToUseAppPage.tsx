import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { storage } from '../../services/storageService';
interface ToolCategory {
  id: string;
  labelBg: string;
  labelEn: string;
}

interface ToolItem {
  id: string;
  title: string;
  description: string;
  category: string;
  steps: Array<{
    num: string;
    title: string;
    desc: string;
    icon: React.ComponentType;
  }>;
}

const clientTools: ToolItem[] = [
  {
    id: 'client-1',
    title: isBg ? 'Пълен процес за организатори на събития' : 'Full Event Planning Process for Hosts',
    description: isBg ? 'От създаване на събитие до финалното заснемане' : 'From event creation to final documentation',
    category: 'planning',
    steps: [
      {
        num: '01',
        title: isBg ? 'Създайте събитие' : 'Create Event',
        desc: isBg ? 'Посочете тип събитие (сватба, рожден ден, корпоративно), брой гости, град и бюджет. Eventor ще генерира автоматичен временен план и checklist.' : 'Specify event type (Wedding, Birthday, Corporate), guest count, city, and target budget. Eventor will automatically generate a timeline and checklist.',
        icon: Sparkles,
      },
      {
        num: '02',
        title: isBg ? 'Получайте оферти' : 'Receive Offers',
        desc: isBg ? 'Изпратете изискванията си едновременно до топ местни фотографи, кетъринг компании, диджеи ижали. Щетете до 8 конкурентни оферти в рамките на 24-48 часа.' : 'Broadcast requirements to top local photographers, caterers, DJs, and venues. Receive up to 8 competitive offers within 24-48 hours.',
        icon: Send,
      },
      {
        num: '03',
        title: isBg ? 'Сравнете предложенията' : 'Compare Offers',
        desc: isBg ? 'Прегледайте цени, включени услуги, портфолио, отзиви от клиенти и време за реакция в удобна матрица за Laterala comparison.' : 'Review prices, included deliverables, past client reviews, and response times in our side-by-side comparison matrix.',
        icon: Sliders,
      },
      {
        num: '04',
        title: isBg ? 'Резервирайте със сигурност' : 'Book with Escrow Protection',
        desc: isBg ? 'Потвърдете резервацията с 20% капаро, защитено чрез PayPal ескроу до самото събитие. Останалите 80% се изплатят директно на изпълнителя в деня на събитието.' : 'Confirm booking with 20% deposit held securely via PayPal escrow until the event. The remaining 80% is paid directly to the vendor on event day.',
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: 'client-2',
    title: isBg ? 'Бюджет Tracker и Timeline' : 'Budget Tracker & Timeline',
    description: isBg ? 'Мониторене на бюджет и хронометраж' : 'Budget monitoring and timeline tracking',
    category: 'budget',
    steps: [
      {
        num: '01',
        title: isBg ? 'Интерактивен бюджетен донор' : 'Interactive Budget Donut',
        desc: isBg ? 'Визуализация на използвания бюджет с Recharts donut chart, категорични линейни графики и динамично отслеждане на запарчен/изпратен бюджет.' : 'Budget utilization progress with Recharts interactive donut chart, category line items, and dynamic allocated/spent tracking.',
        icon: Award,
      },
      {
        num: '02',
        title: isBg ? 'Хронометраж на събития' : 'Event Timeline Schedule',
        desc: isBg ? 'Хронологиченschedule на里程�mani (например 15:00 Пристигане на гости, 16:00 Ритуал, 18:30 Пеинь, 20:30 Първо танцане).' : 'Chronological milestone schedule (e.g. 15:00 Guest arrival, 16:00 Ceremony, 18:30 Dinner, 20:30 First dance).',
        icon: Calendar,
      },
    ],
  },
  {
    id: 'client-3',
    title: isBg ? 'Авто-генерирани чеклисти' : 'Auto-Generated Checklist',
    description: isBg ? 'Задачи базирани на типа събитие с возможность добавяне на Custom задачи' : 'Tasks based on event type with custom task addition capability',
    category: 'checklist',
    steps: [
      {
        num: '01',
        title: isBg ? '7-ступенчен казуал' : '7-Step Event Creation Wizard',
        desc: isBg ? 'Избор на тип събитие, дата & час, град, брой гости, оценен бюджет, нужни услуги и custom Vizualizaton notes.' : 'Select event type, date & time, city, guest count, estimated budget, needed services, and custom vision notes.',
        icon: CheckCircle2,
      },
      {
        num: '02',
        title: isBg ? 'Интерактивна матрица за сравнение' : 'Side-by-Side Comparison Matrix',
        desc: isBg ? 'Compare received offers on price, deliverables, hours of coverage, ratings, and response times.' : 'Compare received offers on price, deliverables, hours of coverage, ratings, and response times.',
        icon: ShieldCheck,
      },
    ],
  },
];
const businessTools: ToolItem[] = [
  {
    id: 'business-1',
    title: isBg ? 'КОМПЛЕТО КОРМЕРЦИЙН ПОРТАЛ' : 'BUSINESS PROVIDER PORTAL',
    description: isBg ? 'Корекционирайте бизнеса си, получавайте запитвания и управлявайте резервациите' : 'Manage your business, receive requests, and manage bookings',
    category: 'business',
    steps: [
      {
        num: '01',
        title: isBg ? 'KPI Метрики дашборд' : 'KPI Metrics Dashboard',
        desc: isBg ? 'Месечни графика с Lead-oфори, офори, резервации и доходи. Месечен доход и седмични прегледове на профила.' : 'Monthly performance tracking (Leads, Offers, Bookings, Revenue) with Recharts monthly revenue and weekly profile views charts.',
        icon: Award,
      },
      {
        num: '02',
        title: isBg ? 'High-Match Lead Discovery' : 'High-Match Lead Discovery',
        desc: isBg ? 'МатчScore%计算 (Category, City, Budget, Date availability)' : 'Computed Match Score % (category, city, budget, date availability)',
        icon: Search,
      },
      {
        num: '03',
        title: isBg ? 'Мобил първо предложение' : 'Sub-60-Second Offer Creator',
        desc: isBg ? 'Mobile-first proposal modal с price, coverage duration, pitch note, deliverable checklist, and validity date.' : 'Mobile-first proposal modal with price, coverage duration, pitch note, deliverable checklist, and validity date.',
        icon: Zap,
      },
      {
        num: '04',
        title: isBg ? 'Интеравен календар' : 'Interavailability Calendar',
        desc: isBg ? 'Визуална месечна календаря, показваща потвърдени резервации и позволява блокиране на дати с едно клик.' : 'Visual month calendar showing confirmed bookings and allowing one-click date blocking.',
        icon: Calendar,
      },
    ],
  },
  {
    id: 'business-2',
    title: isBg ? 'Пакетни и Add-on Менеджър' : 'Package & Add-on Manager',
    description: isBg ? 'Многот trousers builder с customizable features, pricing, and duration.' : 'Multi-tier package builder with customizable features, pricing, and duration.',
    category: 'packages',
    steps: [
      {
        num: '01',
        title: isBg ? 'Masonry Portfolio with Lightbox' : 'Masonry Portfolio with Lightbox',
        desc: isBg ? 'Filterable media gallery с event category tags and high-resolution lightbox viewer.' : 'Filterable media gallery with event category tags and high-resolution lightbox viewer.',
        icon: Award,
      },
      {
        num: '02',
        title: isBg ? 'Package Builder' : 'Package Builder',
        desc: isBg ? 'Build multi-tier packages with custom features, pricing, and duration. Set what\'s included in each tier.' : 'Build multi-tier packages with custom features, pricing, and duration. Set what\'s included in each tier.',
        icon: Briefcase,
      },
    ],
  },
  {
    id: 'business-3',
    title: isBg ? 'Официална верификация' : 'Official Verification',
    description: isBg ? 'Документарна система за БУЛСТАТ и акредитационни сертификати' : 'Document submission system for Commercial Register and accreditation certificates',
    category: 'verification',
    steps: [
      {
        num: '01',
        title: isBg ? 'Document Submission' : 'Document Submission',
        desc: isBg ? 'Submit Commercial Register certificate (БУЛСТАТ), liability insurance, and accreditation certificates for review.' : 'Submit Commercial Register certificate (BULSTAT), liability insurance, and accreditation certificates for review.',
        icon: ShieldCheck,
      },
      {
        num: '02',
        title: isBg ? '3-step Verification' : '3-Step Verification',
        desc: isBg ? '1) Validation of BULSTAT in Commercial Register 2) Professional certificates check 3) Portfolio and client references review' : '1) National company registration & BULSTAT check 2) Proof of liability insurance and trade certifications 3) Authentication of portfolio media and references',
        icon: Award,
      },
      {
        num: '03',
        title: isBg ? '✓ Verified Badge' : '✓ Verified Badge',
        desc: isBg ? 'After approval, receive the official ✓ Verified trust badge visible on your profile and listings.' : 'After approval, receive the official ✓ Verified trust badge visible on your profile and listings.',
        icon: CheckCircle2,
      },
    ],
  },
  {
    id: 'business-4',
    title: isBg ? 'Промосиони и Спонзоране разположение' : 'Promotions & Sponsored Placement',
    description: isBg ? 'Запазнете фенстър-бара с дати за начална и крайна дата.' : 'Schedule featured spotlight banners with start and end dates.',
    category: 'promotions',
    steps: [
      {
        num: '01',
        title: isBg ? 'Featured Spotlight Banner' : 'Featured Spotlight Banner',
        desc: isBg ? 'Schedule featured banners on homepage carousel with custom start/end dates.' : 'Schedule featured banners on homepage carousel with custom start/end dates.',
        icon: ExternalLink,
      },
      {
        num: '02',
        title: isBg ? 'Sponsored Placement' : 'Sponsored Placement',
        desc: isBg ? 'Pay for top placement in category & city search results.' : 'Pay for top placement in category & city search results.',
        icon: Award,
      },
    ],
  },
];
export const HowToUseAppPage: React.FC = () => {
return (
          {/* Tab Switcher */}
          <div className="flex items-center gap-4 border-b border-slate-100 pb-4 mb-6">
          {/* CTA */}
        </div>
      </div>
    </div>
  );
};
        <div className="mt-12 pt-8 border-t border-slate-100 text-center">
          {selectedTab === 'clients' ? (
            <Link
              to="/events/new"
              className="btn-primary-modern text-xs sm:text-sm py-2.5 px-6 shadow-md"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              <span>{isBg ? 'Започнете планирането сега' : 'Start Planning Now'}</span>
            </Link>
          ) : (
            <Link
              to="/business/dashboard"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isBg ? 'Влизане в Дашборда' : 'Access Business Dashboard'}</span>
            </Link>
          )}
            <button
              type="button"
              onClick={() => setSelectedTab('clients')}
              className={`px-6 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                selectedTab === 'clients' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{isBg ? 'Клиенти' : 'Clients'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedTab('businesses')}
              className={`px-6 py-3 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                selectedTab === 'businesses' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}
              }`}
            >
              <span>{isBg ? 'Бизниси' : 'Businesses'}</span>
            </button>
          </div>

          {/* Client Tools */}
          {selectedTab === 'clients' && (
            <div className="space-y-8">
              {clientTools.map((tool) => (
                <div
                  key={tool.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                        {isBg ? tool.title : tool.title.replace(isBg ? '' : '').trim()}
                      </h2>
                      <p className="text-slate-500 text-sm mt-1">
                        {isBg ? tool.description : ''}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-cyan-100/70 flex items-center justify-center">
                      <tool.steps[0].icon className="w-6 h-6 text-cyan-600" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {tool.steps.map((step) => (
                      <div
                        key={step.num}
                        className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex flex-col justify-between hover:border-cyan-300 transition-all group"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl font-black text-cyan-600 font-mono">{step.num}</span>
                          <div
                            className="w-10 h-10 rounded-xl bg-cyan-100/70 text-cyan-700 flex items-center justify-center group-hover:bg-cyan-600 group-hover:text-white transition-colors"
                          >
                            <step.icon className="w-5 h-5" />
                          </div>
                        </div>
                        <h3 className="font-bold text-slate-900 text-base mb-1">
                          {isBg ? step.title : step.title}
                        </h3>
                        <p className="text-slate-500 text-xs leading-relaxed">
                          {isBg ? step.desc : step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Business Tools */}
          {selectedTab === 'businesses' && (
            <div className="space-y-8">
              {businessTools.map((tool) => (
                <div
                  key={tool.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                        {isBg ? tool.title : tool.title.replace(isBg ? '' : '').trim()}
                      </h2>
                      <p className="text-slate-500 text-sm mt-1">
                        {isBg ? tool.description : ''}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-cyan-100/70 flex items-center justify-center">
                      <tool.steps[0].icon className="w-6 h-6 text-cyan-600" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {tool.steps.map((step) => (
                      <div
                        key={step.num}
                        className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex flex-col justify-between hover:border-emerald-300 transition-all group"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-2xl font-black text-emerald-600 font-mono">{step.num}</span>
                          <div
                            className="w-10 h-10 rounded-xl bg-emerald-100/70 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors"
                          >
                            <step.icon className="w-5 h-5" />
                          </div>
                        </div>
                        <h3 className="font-bold text-slate-900 text-base mb-1">
                          {isBg ? step.title : step.title}
                        </h3>
                        <p className="text-slate-500 text-xs leading-relaxed">
                          {isBg ? step.desc : step.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 mb-12">
    <div className="min-h-screen bg-slate-50/70 py-12 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Как да използваме приложението' : 'How to Use the App'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            {isBg ? 'Пълност и подробнаGuidance' : 'Full and Comprehensive Guide'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {isBg
              ? 'ЕдиновременнаGuidance за нови потребители или рефреш за съществуващи. Навигация по всички функции за клиенти и бизнеси.'
              : 'One-time guidance for new users or refresher for existing. Navigation through all features for clients and businesses.'}
          </p>
        </div>
  const { language, isBg } = useTranslation();
  const { showToast } = useToast();

