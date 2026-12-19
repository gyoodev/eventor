import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  Sparkles,
  Send,
  Sliders,
  ShieldCheck,
  Award,
  Calendar,
  CheckCircle2,
  Search,
  Zap,
  Briefcase,
  ExternalLink,
} from 'lucide-react';

interface ToolStep {
  num: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface ToolItem {
  id: string;
  title: string;
  description: string;
  category: string;
  steps: ToolStep[];
}

const getClientTools = (isBg: boolean): ToolItem[] => [
  {
    id: 'client-1',
    title: isBg ? 'Пълен процес за организатори на събития' : 'Full Event Planning Process for Hosts',
    description: isBg ? 'От създаване на събитие до финалната реализация' : 'From event creation to final celebration',
    category: 'planning',
    steps: [
      {
        num: '01',
        title: isBg ? 'Създайте събитие' : 'Create Event',
        desc: isBg
          ? 'Посочете тип събитие (сватба, рожден ден, корпоративно), брой гости, град и бюджет. Eventor ще генерира автоматичен времеви план и чеклист.'
          : 'Specify event type (Wedding, Birthday, Corporate), guest count, city, and target budget. Eventor will automatically generate a timeline and checklist.',
        icon: Sparkles,
      },
      {
        num: '02',
        title: isBg ? 'Получавайте оферти' : 'Receive Offers',
        desc: isBg
          ? 'Изпратете изискванията си едновременно до топ местни фотографи, кетъринг компании, диджеи и зали. Получете конкурентни оферти в рамките на 24-48 часа.'
          : 'Broadcast requirements to top local photographers, caterers, DJs, and venues. Receive competitive offers within 24-48 hours.',
        icon: Send,
      },
      {
        num: '03',
        title: isBg ? 'Сравнете предложенията' : 'Compare Offers',
        desc: isBg
          ? 'Прегледайте цени, включени услуги, портфолио, отзиви от клиенти и време за реакция в удобна матрица за сравнение.'
          : 'Review prices, included deliverables, past client reviews, and response times in our side-by-side comparison matrix.',
        icon: Sliders,
      },
      {
        num: '04',
        title: isBg ? 'Резервирайте със сигурност' : 'Book with Escrow Protection',
        desc: isBg
          ? 'Потвърдете резервацията с 20% капаро, защитено чрез PayPal ескроу до самото събитие. Останалите 80% се изплащат директно на изпълнителя.'
          : 'Confirm booking with a 20% deposit held securely via PayPal escrow until the event. The remaining 80% is paid directly to the vendor.',
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: 'client-2',
    title: isBg ? 'Бюджетен тракер и график' : 'Budget Tracker & Timeline',
    description: isBg ? 'Проследяване на бюджета и хронологичен график' : 'Budget monitoring and timeline tracking',
    category: 'budget',
    steps: [
      {
        num: '01',
        title: isBg ? 'Интерактивен бюджетен анализ' : 'Interactive Budget Donut',
        desc: isBg
          ? 'Визуализация на използвания бюджет с интерактивни графики и динамично проследяване на разпределените и изразходваните средства.'
          : 'Budget utilization progress with interactive charts, category line items, and dynamic allocated/spent tracking.',
        icon: Award,
      },
      {
        num: '02',
        title: isBg ? 'Хронология на събитието' : 'Event Timeline Schedule',
        desc: isBg
          ? 'Хронологичен график на ключовите моменти (например 15:00 Пристигане на гости, 16:00 Церемония, 18:30 Вечеря, 20:30 Първи танц).'
          : 'Chronological milestone schedule (e.g. 15:00 Guest arrival, 16:00 Ceremony, 18:30 Dinner, 20:30 First dance).',
        icon: Calendar,
      },
    ],
  },
  {
    id: 'client-3',
    title: isBg ? 'Автоматично генерирани чеклисти' : 'Auto-Generated Checklist',
    description: isBg ? 'Задачи според типа събитие с възможност за добавяне на собствени задачи' : 'Tasks based on event type with custom task support',
    category: 'checklist',
    steps: [
      {
        num: '01',
        title: isBg ? '7-стъпков асистент за събития' : '7-Step Event Creation Wizard',
        desc: isBg
          ? 'Избор на тип събитие, дата и час, град, брой гости, ориентировъчен бюджет, нужни услуги и персонални бележки.'
          : 'Select event type, date & time, city, guest count, estimated budget, needed services, and custom vision notes.',
        icon: CheckCircle2,
      },
      {
        num: '02',
        title: isBg ? 'Интерактивна матрица за сравнение' : 'Side-by-Side Comparison Matrix',
        desc: isBg
          ? 'Сравнете получените оферти по цена, включени услуги, часове ангажимент, рейтинг и време за отговор.'
          : 'Compare received offers on price, deliverables, hours of coverage, ratings, and response times.',
        icon: ShieldCheck,
      },
    ],
  },
];

const getBusinessTools = (isBg: boolean): ToolItem[] => [
  {
    id: 'business-1',
    title: isBg ? 'Бизнес портал за изпълнители' : 'Business Provider Portal',
    description: isBg ? 'Управлявайте профила си, получавайте запитвания и организирайте резервациите' : 'Manage your business, receive requests, and manage bookings',
    category: 'business',
    steps: [
      {
        num: '01',
        title: isBg ? 'KPI метрики и анализи' : 'KPI Metrics Dashboard',
        desc: isBg
          ? 'Месечно проследяване на запитвания, оферти, резервации и приходи с визуални графики в реално време.'
          : 'Monthly performance tracking (Leads, Offers, Bookings, Revenue) with interactive revenue and profile views charts.',
        icon: Award,
      },
      {
        num: '02',
        title: isBg ? 'Откриване на подходящи запитвания' : 'High-Match Lead Discovery',
        desc: isBg
          ? 'Автоматично изчисляване на съвпадение (категория, град, бюджет, свободна дата).'
          : 'Computed Match Score % (category, city, budget, date availability).',
        icon: Search,
      },
      {
        num: '03',
        title: isBg ? 'Бързо изпращане на оферта' : 'Sub-60-Second Offer Creator',
        desc: isBg
          ? 'Удобен мобилен формуляр с цена, продължителност, описание, включени услуги и срок на валидност.'
          : 'Mobile-first proposal modal with price, coverage duration, pitch note, deliverable checklist, and validity date.',
        icon: Zap,
      },
      {
        num: '04',
        title: isBg ? 'Интерактивен календар' : 'Availability Calendar',
        desc: isBg
          ? 'Месечен календар с потвърдени резервации и възможност за блокиране на дати с един клик.'
          : 'Visual month calendar showing confirmed bookings and allowing one-click date blocking.',
        icon: Calendar,
      },
    ],
  },
  {
    id: 'business-2',
    title: isBg ? 'Мениджър на пакети и портфолио' : 'Package & Portfolio Manager',
    description: isBg ? 'Създавайте ценови пакети с персонализирани услуги, цени и продължителност' : 'Multi-tier package builder with customizable features, pricing, and duration',
    category: 'packages',
    steps: [
      {
        num: '01',
        title: isBg ? 'Портфолио галерия с Lightbox' : 'Masonry Portfolio with Lightbox',
        desc: isBg
          ? 'Филтрируема медийна галерия с категории събития и преглед на снимки с висока резолюция.'
          : 'Filterable media gallery with event category tags and high-resolution lightbox viewer.',
        icon: Award,
      },
      {
        num: '02',
        title: isBg ? 'Конструктор на пакети' : 'Package Builder',
        desc: isBg
          ? 'Изградете многостепенни пакети с индивидуални характеристики, цени и времетраене.'
          : "Build multi-tier packages with custom features, pricing, and duration. Set what's included in each tier.",
        icon: Briefcase,
      },
    ],
  },
  {
    id: 'business-3',
    title: isBg ? 'Официална верификация' : 'Official Verification',
    description: isBg ? 'Система за подаване на документи за БУЛСТАТ и сертификати' : 'Document submission system for Commercial Register and accreditation certificates',
    category: 'verification',
    steps: [
      {
        num: '01',
        title: isBg ? 'Подаване на документи' : 'Document Submission',
        desc: isBg
          ? 'Изпратете удостоверение от Търговския регистър (БУЛСТАТ) и сертификати за преглед.'
          : 'Submit Commercial Register certificate (BULSTAT), liability insurance, and accreditation certificates for review.',
        icon: ShieldCheck,
      },
      {
        num: '02',
        title: isBg ? '3-стъпкова проверка' : '3-Step Verification',
        desc: isBg
          ? '1) Проверка на БУЛСТАТ в Търговския регистър 2) Проверка на сертификати 3) Преглед на портфолио и отзиви.'
          : '1) National company registration & BULSTAT check 2) Proof of certifications 3) Authentication of portfolio media and references.',
        icon: Award,
      },
      {
        num: '03',
        title: isBg ? 'Значка за верифициран партньор' : 'Verified Badge',
        desc: isBg
          ? 'След одобрение получавате официалната значка за доверие на вашия профил и обяви.'
          : 'After approval, receive the official Verified trust badge visible on your profile and listings.',
        icon: CheckCircle2,
      },
    ],
  },
  {
    id: 'business-4',
    title: isBg ? 'Промоции и спонсорирано позициониране' : 'Promotions & Sponsored Placement',
    description: isBg ? 'Планирайте промоционални банери и топ позиции с начални и крайни дати' : 'Schedule featured spotlight banners with start and end dates',
    category: 'promotions',
    steps: [
      {
        num: '01',
        title: isBg ? 'Препоръчан банер' : 'Featured Spotlight Banner',
        desc: isBg
          ? 'Планирайте банери на началната страница с избрани дати за старт и край.'
          : 'Schedule featured banners on the homepage carousel with custom start/end dates.',
        icon: ExternalLink,
      },
      {
        num: '02',
        title: isBg ? 'Спонсорирано позициониране' : 'Sponsored Placement',
        desc: isBg
          ? 'Отличете бизнеса си на челни позиции в резултатите по категория и град.'
          : 'Pay for top placement in category & city search results.',
        icon: Award,
      },
    ],
  },
];

export const HowToUseAppPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const [selectedTab, setSelectedTab] = useState<'clients' | 'businesses'>('clients');

  const clientTools = getClientTools(isBg);
  const businessTools = getBusinessTools(isBg);
  const activeTools = selectedTab === 'clients' ? clientTools : businessTools;

  return (
    <div className="min-h-screen bg-slate-50/70 py-12 pb-20">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="ep-panel-heading text-center max-w-5xl mx-auto mb-10">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-cyan-100 text-cyan-800 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Как да използваме приложението' : 'How to Use the App'}</span>
          </span>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            {isBg ? 'Пълно и подробно ръководство' : 'Full and Comprehensive Guide'}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {isBg
              ? 'Бърз наръчник за нови потребители и преглед на всички функции за клиенти и бизнес партньори.'
              : 'Quick guidance for new users and an overview of all features for clients and business providers.'}
          </p>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 mb-12">
          {/* Tab Switcher */}
          <div className="flex items-center gap-4 border-b border-slate-100 pb-4 mb-6">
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
                selectedTab === 'businesses' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{isBg ? 'Бизнеси' : 'Businesses'}</span>
            </button>
          </div>

          {/* Tools Grid */}
          <div className="space-y-8">
            {activeTools.map((tool) => {
              const HeaderIcon = tool.steps[0]?.icon || Sparkles;
              return (
                <div
                  key={tool.id}
                  className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                        {tool.title}
                      </h2>
                      <p className="text-slate-500 text-sm mt-1">
                        {tool.description}
                      </p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-cyan-100/70 flex items-center justify-center shrink-0">
                      <HeaderIcon className="w-6 h-6 text-cyan-600" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {tool.steps.map((step) => {
                      const StepIcon = step.icon;
                      const isBusinessTab = selectedTab === 'businesses';
                      return (
                        <div
                          key={step.num}
                          className={`p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex flex-col justify-between transition-all group ${
                            isBusinessTab ? 'hover:border-emerald-300' : 'hover:border-cyan-300'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span
                              className={`text-2xl font-black font-mono ${
                                isBusinessTab ? 'text-emerald-600' : 'text-cyan-600'
                              }`}
                            >
                              {step.num}
                            </span>
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                                isBusinessTab
                                  ? 'bg-emerald-100/70 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white'
                                  : 'bg-cyan-100/70 text-cyan-700 group-hover:bg-cyan-600 group-hover:text-white'
                              }`}
                            >
                              <StepIcon className="w-5 h-5" />
                            </div>
                          </div>
                          <h3 className="font-bold text-slate-900 text-base mb-1">
                            {step.title}
                          </h3>
                          <p className="text-slate-500 text-xs leading-relaxed">
                            {step.desc}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="mt-12 pt-8 border-t border-slate-100 text-center">
            {selectedTab === 'clients' ? (
              <Link
                to="/events/new"
                className="btn-primary-modern inline-flex items-center text-xs sm:text-sm py-2.5 px-6 shadow-md"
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
          </div>
        </div>
      </div>
    </div>
  );
};
