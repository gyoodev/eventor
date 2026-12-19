import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  PieChart,
  CalendarCheck,
  Utensils,
  Sliders,
  CalendarPlus,
  Sparkles,
  Building2,
  Camera,
  Music,
  Flower2,
  ShieldCheck,
  Check,
  Lightbulb,
  Calculator,
  Wine,
  GlassWater,
  PartyPopper,
  ArrowRight,
  Info,
  Layers,
} from 'lucide-react';

export const PlanningToolsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();

  const [activeTool, setActiveTool] = useState<'budget' | 'timeline' | 'catering'>('budget');

  // Budget Calculator State
  const [eventType, setEventType] = useState<'Wedding' | 'Corporate' | 'Birthday' | 'Party'>('Wedding');
  const [totalBudget, setTotalBudget] = useState<number>(15000);
  const [guestCount, setGuestCount] = useState<number>(100);

  // Category percentages
  const [percentages, setPercentages] = useState<{ [key: string]: number }>({
    venue: 35,
    catering: 25,
    photoVideo: 12,
    music: 10,
    decor: 10,
    cake: 5,
    contingency: 3,
  });

  const handlePercentageChange = (key: string, val: number) => {
    setPercentages((prev) => ({ ...prev, [key]: val }));
  };

  const costPerGuest = guestCount > 0 ? Math.round(totalBudget / guestCount) : 0;

  // Timeline Checklist State
  const [checkedTasks, setCheckedTasks] = useState<{ [key: string]: boolean }>({
    't-1': true,
    't-2': true,
    't-3': false,
    't-4': false,
    't-5': false,
    't-6': false,
    't-7': false,
    't-8': false,
  });

  const toggleTask = (id: string) => {
    setCheckedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const timelineMilestones = [
    {
      period: isBg ? '12+ месеца преди събитието' : '12+ Months Before',
      badgeClass: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      tasks: [
        { id: 't-1', text: isBg ? 'Определяне на ориентировъчен бюджет и брой гости' : 'Determine estimated budget & preliminary guest count' },
        { id: 't-2', text: isBg ? 'Избор на сезон, дата и резервация на локация / ресторант' : 'Select date & secure primary venue/hall reservation' },
        { id: 't-3', text: isBg ? 'Наемане на сватбен агент / водещ' : 'Hire event planner or Master of Ceremonies' },
      ],
    },
    {
      period: isBg ? '6 – 9 месеца преди събитието' : '6 – 9 Months Before',
      badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      tasks: [
        { id: 't-4', text: isBg ? 'Избор на фотограф и видеооператор (резервиране с капаро)' : 'Book photographer and videographer with deposit' },
        { id: 't-5', text: isBg ? 'Избор на DJ, музиканти и озвучаване' : 'Contract live band, DJ, and sound technicians' },
        { id: 't-6', text: isBg ? 'Концепция за декорация, цветова палитра и флорист' : 'Finalize theme, styling concept & floral designer' },
      ],
    },
    {
      period: isBg ? '2 – 3 месеца преди събитието' : '2 – 3 Months Before',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
      tasks: [
        { id: 't-7', text: isBg ? 'Дегустация на кетъринг меню, избор на торта и сладкиши' : 'Catering food tasting & custom cake selection' },
        { id: 't-8', text: isBg ? 'Изпращане на официални покани и събиране на потвърждения (RSVP)' : 'Send invitations and track confirmed RSVPs' },
      ],
    },
    {
      period: isBg ? 'Последна седмица' : 'Final Week Countdown',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      tasks: [
        { id: 't-9', text: isBg ? 'Предаване на финален брой гости и план на масите на локацията' : 'Provide final guest count and seating chart to venue' },
        { id: 't-10', text: isBg ? 'Финален график и тайминг с всички изпълнители в Eventor' : 'Coordinate final day-of schedule with all vendors' },
      ],
    },
  ];

  const totalTasksCount = timelineMilestones.reduce((acc, curr) => acc + curr.tasks.length, 0);
  const completedTasksCount = Object.values(checkedTasks).filter(Boolean).length;
  const checklistPercent = Math.round((completedTasksCount / totalTasksCount) * 100);

  // Catering Estimator State
  const [eventDurationHours, setEventDurationHours] = useState<number>(5);
  const [drinkingStyle, setDrinkingStyle] = useState<'moderate' | 'high'>('moderate');

  // Multipliers based on drinking style
  const multiplier = drinkingStyle === 'high' ? 1.3 : 1.0;
  const wineBottles = Math.ceil((guestCount * 0.7 * (eventDurationHours / 4)) * multiplier);
  const champagneBottles = Math.ceil(guestCount / 5);
  const waterBottles = Math.ceil(guestCount * 1.2 * (eventDurationHours / 4));
  const fingerFoodPieces = Math.ceil(guestCount * (eventDurationHours > 4 ? 8 : 5));

  const budgetCategories = [
    {
      key: 'venue',
      nameBg: 'Локация & Зала',
      nameEn: 'Venue & Banquet Hall',
      Icon: Building2,
      color: '#0D8DB8',
      link: '/businesses?category=venues',
    },
    {
      key: 'catering',
      nameBg: 'Кетъринг, Меню & Напитки',
      nameEn: 'Catering, Food & Bar',
      Icon: Utensils,
      color: '#10B981',
      link: '/businesses?category=catering',
    },
    {
      key: 'photoVideo',
      nameBg: 'Фотография & Видео',
      nameEn: 'Photography & Video',
      Icon: Camera,
      color: '#8B5CF6',
      link: '/businesses?category=photography',
    },
    {
      key: 'music',
      nameBg: 'DJ, Водещ & Музика',
      nameEn: 'DJ, MC & Music',
      Icon: Music,
      color: '#F59E0B',
      link: '/businesses?category=djs-music',
    },
    {
      key: 'decor',
      nameBg: 'Декорация & Цветя',
      nameEn: 'Decor & Flowers',
      Icon: Flower2,
      color: '#EC4899',
      link: '/businesses?category=decor-flowers',
    },
    {
      key: 'cake',
      nameBg: 'Торта & Сладкиши',
      nameEn: 'Cake & Desserts',
      Icon: PartyPopper,
      color: '#EF4444',
      link: '/businesses?category=cakes-desserts',
    },
    {
      key: 'contingency',
      nameBg: 'Непредвидени разходи',
      nameEn: 'Contingency Buffer',
      Icon: ShieldCheck,
      color: '#64748B',
      link: '#',
    },
  ];

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 pb-16">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Luxury Hero Banner */}
        <div className="rounded-3xl p-6 sm:p-10 mb-8 text-white relative overflow-hidden bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 shadow-xl border border-slate-800">
          <div className="ep-hero-grid ep-hero-grid-dark" />
          <div className="ep-aurora bg-indigo-400/30 w-96 h-72 -right-20 -top-20" />
          <div className="ep-flow-line absolute bottom-0 inset-x-0" />
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-400 text-slate-950 shadow-sm mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isBg ? 'Интерактивни Инструменти' : 'Smart Planning Suite'}</span>
            </span>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight mb-3">
              {isBg ? 'Инструменти и Калкулатори за Планиране' : 'Event Budget & Planning Suite'}
            </h1>

            <p className="text-cyan-50/80 text-sm sm:text-base max-w-2xl leading-relaxed mb-6">
              {isBg
                ? 'Прецизно планирайте разходите по категории, следете хронологичния напредък на подготовката и изчислете нужните количества храна и напитки.'
                : 'Accurately allocate budgets across key event categories, keep track of milestones, and estimate beverage quantities for an unforgettable experience.'}
            </p>

            {/* Switcher Buttons */}
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTool === 'budget'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                }`}
                onClick={() => setActiveTool('budget')}
              >
                <PieChart className="w-4 h-4" />
                <span>{isBg ? 'Бюджетен калкулатор' : 'Budget Allocator'}</span>
              </button>

              <button
                type="button"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTool === 'timeline'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                }`}
                onClick={() => setActiveTool('timeline')}
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{isBg ? 'Чеклист & График' : 'Timeline Checklist'}</span>
              </button>

              <button
                type="button"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTool === 'catering'
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
                    : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                }`}
                onClick={() => setActiveTool('catering')}
              >
                <Utensils className="w-4 h-4" />
                <span>{isBg ? 'Кетъринг & Напитки' : 'Catering Estimator'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* TOOL 1: BUDGET CALCULATOR */}
        {activeTool === 'budget' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Controls & Summary */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2 pb-4 border-b border-slate-100">
                    <Sliders className="w-5 h-5 text-cyan-600" />
                    <span>{isBg ? 'Параметри на бюджета' : 'Budget Parameters'}</span>
                  </h2>

                  {/* Event Type Select */}
                  <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Тип събитие' : 'Event Type'}
                    </label>
                    <select
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 font-semibold focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value as any)}
                    >
                      <option value="Wedding">{isBg ? 'Сватбено тържество' : 'Wedding Celebration'}</option>
                      <option value="Corporate">{isBg ? 'Корпоративно събитие / Конференция' : 'Corporate Event'}</option>
                      <option value="Birthday">{isBg ? 'Рожден ден / Юбилей' : 'Birthday / Anniversary'}</option>
                      <option value="Party">{isBg ? 'Частно парти / Коктейл' : 'Private Cocktail Party'}</option>
                    </select>
                  </div>

                  {/* Total Budget Slider + Input */}
                  <div className="mb-5">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {isBg ? 'Общ планиран бюджет' : 'Total Planned Budget'}
                      </label>
                      <span className="px-3 py-1 rounded-xl text-sm font-black bg-cyan-50 text-cyan-700 border border-cyan-200/60 font-mono">
                        {totalBudget.toLocaleString()} лв.
                      </span>
                    </div>
                    <input
                      type="range"
                      className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                      min="2000"
                      max="60000"
                      step="500"
                      value={totalBudget}
                      onChange={(e) => setTotalBudget(Number(e.target.value))}
                    />
                    <div className="grid grid-cols-5 gap-1.5 mt-3">
                      {[5000, 10000, 15000, 25000, 40000].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          className={`py-1 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                            totalBudget === preset
                              ? 'bg-cyan-600 text-white shadow-sm'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                          }`}
                          onClick={() => setTotalBudget(preset)}
                        >
                          {preset / 1000}k
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Guest Count Slider */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {isBg ? 'Брой гости' : 'Guest Count'}
                      </label>
                      <span className="px-3 py-1 rounded-xl text-sm font-black bg-slate-900 text-white font-mono">
                        {guestCount} {isBg ? 'гости' : 'guests'}
                      </span>
                    </div>
                    <input
                      type="range"
                      className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                      min="10"
                      max="400"
                      step="5"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                    />
                  </div>

                  {/* KPI Highlight Cards */}
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 text-center">
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {isBg ? 'Стойност на гост' : 'Cost per Guest'}
                      </div>
                      <div className="text-xl sm:text-2xl font-black text-cyan-700 mt-1 font-mono">
                        ~{costPerGuest} лв.
                      </div>
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/60 text-center">
                      <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        {isBg ? 'Препоръчан буфер' : 'Contingency'}
                      </div>
                      <div className="text-xl sm:text-2xl font-black text-emerald-600 mt-1 font-mono">
                        {Math.round(totalBudget * (percentages.contingency / 100)).toLocaleString()} лв.
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA: Create event with this budget */}
                <button
                  type="button"
                  className="btn-primary-modern w-full py-3 text-sm shadow-md"
                  onClick={() => navigate(`/events/new?budget=${totalBudget}&guests=${guestCount}`)}
                >
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  <span>{isBg ? 'Създай събитие с този бюджет' : 'Create Event with this Budget'}</span>
                </button>
              </div>
            </div>

            {/* Category Breakdown Sliders & Cards */}
            <div className="lg:col-span-7">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-100">
                  <h2 className="text-lg font-bold text-slate-900">
                    {isBg ? 'Разпределение по пера' : 'Category Allocation'}
                  </h2>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                    {isBg ? 'Интерактивни проценти' : 'Interactive %'}
                  </span>
                </div>

                {/* Visual Segment Bar */}
                <div className="flex h-3.5 rounded-full overflow-hidden mb-6 shadow-inner bg-slate-100">
                  {budgetCategories.map((cat) => {
                    const pct = percentages[cat.key] || 0;
                    return (
                      <div
                        key={cat.key}
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cat.color,
                        }}
                        className="transition-all duration-300"
                        title={`${isBg ? cat.nameBg : cat.nameEn}: ${pct}%`}
                      />
                    );
                  })}
                </div>

                {/* Allocation Rows */}
                <div className="space-y-3">
                  {budgetCategories.map((cat) => {
                    const pct = percentages[cat.key] || 0;
                    const amount = Math.round(totalBudget * (pct / 100));
                    const IconComp = cat.Icon;
                    return (
                      <div
                        key={cat.key}
                        className="p-4 rounded-2xl border border-slate-200/70 bg-white hover:border-slate-300 hover:shadow-sm transition-all"
                      >
                        <div className="flex items-center justify-between gap-3 mb-2">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-xs shrink-0"
                              style={{ backgroundColor: cat.color }}
                            >
                              <IconComp className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="font-bold text-slate-900 text-sm block">
                                {isBg ? cat.nameBg : cat.nameEn}
                              </span>
                              <span className="text-xs text-slate-400 font-medium">
                                {pct}% {isBg ? 'от общия бюджет' : 'of total'}
                              </span>
                            </div>
                          </div>

                          <div className="text-right">
                            <div className="font-extrabold text-slate-900 text-base font-mono">
                              {amount.toLocaleString()} лв.
                            </div>
                            {cat.link !== '#' && (
                              <Link
                                to={cat.link}
                                className="inline-flex items-center gap-1 text-xs text-cyan-600 hover:text-cyan-700 font-bold hover:underline"
                              >
                                <span>{isBg ? 'Изпълнители' : 'Vendors'}</span>
                                <ArrowRight className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Slider for percentage */}
                        <div className="flex items-center gap-3 pt-1">
                          <input
                            type="range"
                            className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                            min="1"
                            max="60"
                            value={pct}
                            onChange={(e) => handlePercentageChange(cat.key, Number(e.target.value))}
                          />
                          <span className="font-mono text-xs font-bold text-slate-500 w-10 text-right">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TOOL 2: TIMELINE CHECKLIST */}
        {activeTool === 'timeline' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-2">
                    {isBg ? 'Прогрес на подготовката' : 'Planning Progress'}
                  </h2>
                  <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                    {isBg
                      ? 'Следете кои ключови задачи вече сте отметнали, за да сте спокойни за графика.'
                      : 'Check off essential tasks to make sure your celebration stays right on schedule.'}
                  </p>

                  {/* Circular / Bar Progress */}
                  <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/60 text-center mb-6">
                    <div className="text-4xl sm:text-5xl font-black text-cyan-600 mb-1 font-mono">
                      {checklistPercent}%
                    </div>
                    <div className="font-bold text-slate-800 text-xs mt-1">
                      {completedTasksCount} / {totalTasksCount} {isBg ? 'завършени задачи' : 'tasks completed'}
                    </div>
                    <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mt-4">
                      <div
                        className="bg-cyan-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${checklistPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/60 text-xs text-emerald-800 flex items-start gap-2.5">
                  <Lightbulb className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isBg
                      ? 'Съвет: Резервирайте локация и фотограф поне 9 месеца предварително, особено за уикенди през лятото.'
                      : 'Tip: Book venue & photographer at least 9 months ahead, especially for prime summer weekends.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="space-y-5">
                {timelineMilestones.map((m, idx) => (
                  <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm" key={idx}>
                    <div className="mb-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${m.badgeClass}`}>
                        {m.period}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {m.tasks.map((task) => {
                        const isDone = !!checkedTasks[task.id];
                        return (
                          <label
                            key={task.id}
                            className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                              isDone
                                ? 'bg-slate-50/80 border-slate-200/50 text-slate-400'
                                : 'bg-white border-slate-200/80 hover:bg-slate-50/60 text-slate-800'
                            }`}
                          >
                            <input
                              type="checkbox"
                              className="w-5 h-5 rounded-lg border-slate-300 text-cyan-600 focus:ring-cyan-500 cursor-pointer accent-cyan-600"
                              checked={isDone}
                              onChange={() => toggleTask(task.id)}
                            />
                            <span className={`text-xs sm:text-sm font-semibold flex-1 ${isDone ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                              {task.text}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TOOL 3: CATERING & BEVERAGE ESTIMATOR */}
        {activeTool === 'catering' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2 pb-4 border-b border-slate-100">
                    <Calculator className="w-5 h-5 text-cyan-600" />
                    <span>{isBg ? 'Параметри на банкета' : 'Party Drink Settings'}</span>
                  </h2>

                  <div className="mb-5">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Брой гости' : 'Guest Count'}
                    </label>
                    <input
                      type="number"
                      min="5"
                      max="500"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-base font-bold text-slate-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-mono"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                    />
                  </div>

                  <div className="mb-5">
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                        {isBg ? 'Продължителност (часа)' : 'Event Duration (Hours)'}
                      </label>
                      <span className="font-mono text-cyan-700 font-bold text-xs">
                        {eventDurationHours} {isBg ? 'часа' : 'hours'}
                      </span>
                    </div>
                    <input
                      type="range"
                      className="w-full h-2.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
                      min="2"
                      max="10"
                      value={eventDurationHours}
                      onChange={(e) => setEventDurationHours(Number(e.target.value))}
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Интензивност на консумация' : 'Consumption Level'}
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                          drinkingStyle === 'moderate'
                            ? 'bg-cyan-600 text-white shadow-sm'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                        onClick={() => setDrinkingStyle('moderate')}
                      >
                        {isBg ? 'Умерена' : 'Moderate'}
                      </button>
                      <button
                        type="button"
                        className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                          drinkingStyle === 'high'
                            ? 'bg-cyan-600 text-white shadow-sm'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                        onClick={() => setDrinkingStyle('high')}
                      >
                        {isBg ? 'Купонджийска (+30%)' : 'Festive (+30%)'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200/60 text-xs text-cyan-900 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    {isBg
                      ? 'Калкулаторът взема предвид стандартните европейски банкетни формули за събития с продължителност 4-8 часа.'
                      : 'Estimates are based on standard European hospitality guidelines for 4-8 hour celebrations.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-6 pb-4 border-b border-slate-100">
                    {isBg ? 'Препоръчителни количества за покупка' : 'Estimated Quantities'}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                        <Wine className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 font-medium">
                          {isBg ? 'Тихо вино (бутилки 750ml)' : 'Table Wine (Bottles)'}
                        </div>
                        <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
                          {wineBottles} бр.
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                        <PartyPopper className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 font-medium">
                          {isBg ? 'Пенливо вино / Шампанско' : 'Champagne / Sparkling'}
                        </div>
                        <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
                          {champagneBottles} бр.
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-cyan-100 text-cyan-600 flex items-center justify-center shrink-0">
                        <GlassWater className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 font-medium">
                          {isBg ? 'Минерална вода (бутилки 1.5L)' : 'Mineral Water (1.5L)'}
                        </div>
                        <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
                          {waterBottles} бр.
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/60 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                        <Utensils className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-500 font-medium">
                          {isBg ? 'Кетъринг хапки / Finger Food' : 'Appetizer Bites'}
                        </div>
                        <div className="text-2xl font-black text-slate-900 font-mono mt-0.5">
                          {fingerFoodPieces} бр.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    {isBg ? 'Търсите професионален кетъринг екип?' : 'Looking for professional catering?'}
                  </span>
                  <Link
                    to="/businesses?category=catering"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors shrink-0"
                  >
                    <span>{isBg ? 'Разгледай кетъринг агенции' : 'Browse Caterers'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
