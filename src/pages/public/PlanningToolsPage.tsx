import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';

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
      badgeBg: 'bg-primary',
      tasks: [
        { id: 't-1', text: isBg ? 'Определяне на ориентировъчен бюджет и брой гости' : 'Determine estimated budget & preliminary guest count' },
        { id: 't-2', text: isBg ? 'Избор на сезон, дата и резервация на локация / ресторант' : 'Select date & secure primary venue/hall reservation' },
        { id: 't-3', text: isBg ? 'Наемане на сватбен агент / водещ' : 'Hire event planner or Master of Ceremonies' },
      ],
    },
    {
      period: isBg ? '6 - 9 месеца преди събитието' : '6 - 9 Months Before',
      badgeBg: 'bg-info',
      tasks: [
        { id: 't-4', text: isBg ? 'Резервиране на фотограф и видеографски екип' : 'Book professional photographer & videographer' },
        { id: 't-5', text: isBg ? 'Договаряне на DJ, озвучител и жива музика' : 'Secure DJ, sound engineers & live performers' },
        { id: 't-6', text: isBg ? 'Финализиране на тематика и консултация с декоратор' : 'Finalize concept, color palette & floral decor' },
      ],
    },
    {
      period: isBg ? '2 - 3 месеца преди събитието' : '2 - 3 Months Before',
      badgeBg: 'bg-warning',
      tasks: [
        { id: 't-7', text: isBg ? 'Изпращане на покани и събиране на потвърждения (RSVP)' : 'Send invitations and track guest RSVPs' },
        { id: 't-8', text: isBg ? 'Дегустация на кетъринг меню и поръчка на торта' : 'Menu tasting session & celebration cake order' },
      ],
    },
    {
      period: isBg ? '1 - 2 седмици преди събитието' : '1 - 2 Weeks Before',
      badgeBg: 'bg-success',
      tasks: [
        { id: 't-9', text: isBg ? 'Финално разпределение на масите и табло за гостите' : 'Final seating chart and place cards printing' },
        { id: 't-10', text: isBg ? 'Преговор на графика и тайминга с всички изпълнители' : 'Confirm minute-by-minute timeline with all vendors' },
      ],
    },
  ];

  const totalTasksCount = timelineMilestones.reduce((acc, m) => acc + m.tasks.length, 0);
  const completedTasksCount = Object.values(checkedTasks).filter(Boolean).length;
  const checklistPercent = Math.round((completedTasksCount / totalTasksCount) * 100);

  // Catering Estimator State
  const [eventDurationHours, setEventDurationHours] = useState<number>(5);
  const [drinkingStyle, setDrinkingStyle] = useState<'moderate' | 'high'>('moderate');

  const factor = drinkingStyle === 'high' ? 1.3 : 1.0;
  const wineBottles = Math.ceil((guestCount * 0.5 * factor * (eventDurationHours / 4)));
  const champagneBottles = Math.ceil(guestCount / 6);
  const beerBottles = Math.ceil(guestCount * 1.5 * factor);
  const waterBottles = Math.ceil(guestCount * 1.8);
  const fingerFoodPieces = Math.ceil(guestCount * (eventDurationHours >= 4 ? 12 : 7));

  const budgetCategories = [
    {
      key: 'venue',
      nameBg: 'Локация & Наем на зала',
      nameEn: 'Venue & Hall Rental',
      icon: 'bi-building',
      color: '#0D8DB8',
      link: '/businesses?category=venues',
    },
    {
      key: 'catering',
      nameBg: 'Кетъринг & Храна',
      nameEn: 'Catering & Food Service',
      icon: 'bi-cup-straw',
      color: '#10B981',
      link: '/businesses?category=catering',
    },
    {
      key: 'photoVideo',
      nameBg: 'Фотография & Видео',
      nameEn: 'Photography & Video',
      icon: 'bi-camera-fill',
      color: '#8B5CF6',
      link: '/businesses?category=photo-video',
    },
    {
      key: 'music',
      nameBg: 'DJ, Водещ & Музика',
      nameEn: 'DJ, MC & Music',
      icon: 'bi-music-note-beamed',
      color: '#F59E0B',
      link: '/businesses?category=dj-music',
    },
    {
      key: 'decor',
      nameBg: 'Декорация & Цветя',
      nameEn: 'Decor & Flowers',
      icon: 'bi-flower1',
      color: '#EC4899',
      link: '/businesses?category=decor',
    },
    {
      key: 'cake',
      nameBg: 'Торта & Сладкиши',
      nameEn: 'Cake & Desserts',
      icon: 'bi-cake2-fill',
      color: '#EF4444',
      link: '/businesses?category=cakes',
    },
    {
      key: 'contingency',
      nameBg: 'Непредвидени разходи',
      nameEn: 'Contingency Buffer',
      icon: 'bi-shield-check',
      color: '#64748B',
      link: '#',
    },
  ];

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        {/* Luxury Hero Banner */}
        <div
          className="rounded-4 p-4 p-md-5 mb-4 text-white position-relative overflow-hidden shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 40%, #0D8DB8 100%)',
          }}
        >
          <div className="position-relative" style={{ zIndex: 2 }}>
            <span className="badge bg-warning text-dark fw-bold rounded-pill px-3 py-1 mb-3 text-uppercase shadow-xs">
              <i className="bi bi-stars me-1"></i> {isBg ? 'Интерактивни Инструменти' : 'Smart Planning Suite'}
            </span>
            <h1 className="fw-extrabold display-6 mb-3 text-white">
              {isBg ? 'Инструменти и Калкулатори за Планиране' : 'Event Budget & Planning Suite'}
            </h1>
            <p className="text-white-75 lead mb-4" style={{ maxWidth: '680px', fontSize: '1.05rem' }}>
              {isBg
                ? 'Прецизно планирайте разходите по категории, следете хронологичния напредък на подготовката и изчислете нужните количества храна и напитки.'
                : 'Accurately allocate budgets across key event categories, keep track of milestones, and estimate beverage quantities for an unforgettable experience.'}
            </p>

            {/* Switcher Buttons */}
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn rounded-pill px-4 py-2.5 fw-bold transition-all ${
                  activeTool === 'budget'
                    ? 'btn-light text-primary shadow-sm'
                    : 'btn-outline-light'
                }`}
                onClick={() => setActiveTool('budget')}
              >
                <i className="bi bi-pie-chart-fill me-2"></i>
                {isBg ? 'Бюджетен калкулатор' : 'Budget Allocator'}
              </button>
              <button
                type="button"
                className={`btn rounded-pill px-4 py-2.5 fw-bold transition-all ${
                  activeTool === 'timeline'
                    ? 'btn-light text-primary shadow-sm'
                    : 'btn-outline-light'
                }`}
                onClick={() => setActiveTool('timeline')}
              >
                <i className="bi bi-calendar2-check-fill me-2"></i>
                {isBg ? 'Чеклист & График' : 'Timeline Checklist'}
              </button>
              <button
                type="button"
                className={`btn rounded-pill px-4 py-2.5 fw-bold transition-all ${
                  activeTool === 'catering'
                    ? 'btn-light text-primary shadow-sm'
                    : 'btn-outline-light'
                }`}
                onClick={() => setActiveTool('catering')}
              >
                <i className="bi bi-cup-straw me-2"></i>
                {isBg ? 'Кетъринг & Напитки' : 'Catering Estimator'}
              </button>
            </div>
          </div>
        </div>

        {/* TOOL 1: BUDGET CALCULATOR */}
        {activeTool === 'budget' && (
          <div className="row g-4">
            {/* Controls & Summary */}
            <div className="col-lg-5 col-12">
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                <h4 className="fw-extrabold text-dark mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-sliders text-primary"></i>
                  {isBg ? 'Параметри на бюджета' : 'Budget Parameters'}
                </h4>

                {/* Event Type Select */}
                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Тип събитие' : 'Event Type'}
                  </label>
                  <select
                    className="form-select rounded-3 fw-semibold"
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
                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label small fw-bold text-muted mb-0">
                      {isBg ? 'Общ планиран бюджет' : 'Total Planned Budget'}
                    </label>
                    <span className="badge bg-primary bg-opacity-10 text-primary fw-bold fs-6">
                      {totalBudget.toLocaleString()} лв.
                    </span>
                  </div>
                  <input
                    type="range"
                    className="form-range"
                    min="2000"
                    max="60000"
                    step="500"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(Number(e.target.value))}
                  />
                  <div className="d-flex gap-1.5 mt-2">
                    {[5000, 10000, 15000, 25000, 40000].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`btn btn-sm rounded-pill flex-grow-1 ${
                          totalBudget === preset ? 'btn-primary' : 'btn-light text-muted'
                        }`}
                        style={{ fontSize: '0.72rem' }}
                        onClick={() => setTotalBudget(preset)}
                      >
                        {preset / 1000}k
                      </button>
                    ))}
                  </div>
                </div>

                {/* Guest Count Slider */}
                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label small fw-bold text-muted mb-0">
                      {isBg ? 'Брой гости' : 'Guest Count'}
                    </label>
                    <span className="badge bg-dark text-white fw-bold fs-6">
                      {guestCount} {isBg ? 'гости' : 'guests'}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="form-range"
                    min="10"
                    max="400"
                    step="5"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                  />
                </div>

                {/* KPI Highlight Cards */}
                <div className="row g-2 mb-4">
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light text-center">
                      <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
                        {isBg ? 'Стойност на гост' : 'Cost per Guest'}
                      </div>
                      <div className="fw-extrabold text-primary fs-5 mt-1">
                        ~{costPerGuest} лв.
                      </div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-3 rounded-3 bg-light text-center">
                      <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
                        {isBg ? 'Препоръчан буфер' : 'Contingency'}
                      </div>
                      <div className="fw-extrabold text-success fs-5 mt-1">
                        {Math.round(totalBudget * (percentages.contingency / 100)).toLocaleString()} лв.
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA: Create event with this budget */}
                <button
                  type="button"
                  className="btn btn-primary rounded-pill py-2.5 fw-bold shadow-sm w-100 mt-auto"
                  onClick={() => navigate(`/events/new?budget=${totalBudget}&guests=${guestCount}`)}
                >
                  <i className="bi bi-calendar-plus me-2"></i>
                  {isBg ? 'Създай събитие с този бюджет' : 'Create Event with this Budget'}
                </button>
              </div>
            </div>

            {/* Category Breakdown Sliders & Cards */}
            <div className="col-lg-7 col-12">
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="fw-extrabold text-dark mb-0">
                    {isBg ? 'Разпределение по пера' : 'Category Allocation'}
                  </h4>
                  <span className="badge bg-light text-muted border">
                    {isBg ? 'Интерактивни проценти' : 'Interactive %'}
                  </span>
                </div>

                {/* Visual Segment Bar */}
                <div className="d-flex rounded-pill overflow-hidden mb-4 shadow-2xs" style={{ height: '14px' }}>
                  {budgetCategories.map((cat) => {
                    const pct = percentages[cat.key] || 0;
                    return (
                      <div
                        key={cat.key}
                        style={{
                          width: `${pct}%`,
                          backgroundColor: cat.color,
                        }}
                        title={`${isBg ? cat.nameBg : cat.nameEn}: ${pct}%`}
                      />
                    );
                  })}
                </div>

                {/* Allocation Rows */}
                <div className="d-flex flex-column gap-3">
                  {budgetCategories.map((cat) => {
                    const pct = percentages[cat.key] || 0;
                    const amount = Math.round(totalBudget * (pct / 100));
                    return (
                      <div
                        key={cat.key}
                        className="p-3 rounded-3 border border-light d-flex flex-column gap-2 hover-bg-light transition-all"
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div className="d-flex align-items-center gap-2.5">
                            <div
                              className="p-2 rounded-2 d-flex align-items-center justify-content-center text-white shadow-2xs"
                              style={{ width: 34, height: 34, backgroundColor: cat.color }}
                            >
                              <i className={`bi ${cat.icon} fs-6`}></i>
                            </div>
                            <div>
                              <span className="fw-bold text-dark small">
                                {isBg ? cat.nameBg : cat.nameEn}
                              </span>
                              <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                {pct}% {isBg ? 'от общия бюджет' : 'of total'}
                              </div>
                            </div>
                          </div>

                          <div className="text-end">
                            <div className="fw-extrabold text-dark fs-6 font-monospace">
                              {amount.toLocaleString()} лв.
                            </div>
                            {cat.link !== '#' && (
                              <Link
                                to={cat.link}
                                className="small text-primary text-decoration-none fw-semibold"
                                style={{ fontSize: '0.72rem' }}
                              >
                                {isBg ? 'Намери изпълнители' : 'Find Vendors'} →
                              </Link>
                            )}
                          </div>
                        </div>

                        {/* Slider for percentage */}
                        <div className="d-flex align-items-center gap-2">
                          <input
                            type="range"
                            className="form-range flex-grow-1"
                            min="1"
                            max="60"
                            value={pct}
                            onChange={(e) => handlePercentageChange(cat.key, Number(e.target.value))}
                          />
                          <span className="font-monospace small text-muted" style={{ width: 35, fontSize: '0.75rem' }}>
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
          <div className="row g-4">
            <div className="col-lg-4 col-12">
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                <h4 className="fw-extrabold text-dark mb-2">
                  {isBg ? 'Прогрес на подготовката' : 'Planning Progress'}
                </h4>
                <p className="text-muted small mb-4">
                  {isBg
                    ? 'Следете кои ключови задачи вече сте отметнали, за да сте спокойни за графика.'
                    : 'Check off essential tasks to make sure your celebration stays right on schedule.'}
                </p>

                {/* Circular / Bar Progress */}
                <div className="p-4 rounded-4 bg-light text-center mb-4">
                  <div className="display-4 fw-extrabold text-primary mb-1">
                    {checklistPercent}%
                  </div>
                  <div className="fw-bold text-dark small">
                    {completedTasksCount} / {totalTasksCount} {isBg ? 'завършени задачи' : 'tasks completed'}
                  </div>
                  <div className="progress mt-3 rounded-pill" style={{ height: '8px' }}>
                    <div
                      className="progress-bar bg-primary"
                      role="progressbar"
                      style={{ width: `${checklistPercent}%` }}
                    />
                  </div>
                </div>

                <div className="alert alert-success border-0 rounded-3 small">
                  <i className="bi bi-lightbulb-fill me-2 text-success"></i>
                  {isBg
                    ? 'Съвет: Резервирайте локация и фотограф поне 9 месеца предварително, особено за уикенди през лятото.'
                    : 'Tip: Book venue & photographer at least 9 months ahead, especially for prime summer weekends.'}
                </div>
              </div>
            </div>

            <div className="col-lg-8 col-12">
              <div className="d-flex flex-column gap-3">
                {timelineMilestones.map((m, idx) => (
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4" key={idx}>
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className={`badge ${m.badgeBg} rounded-pill px-3 py-1.5 fw-bold`} style={{ fontSize: '0.75rem' }}>
                        {m.period}
                      </span>
                    </div>

                    <div className="d-flex flex-column gap-2">
                      {m.tasks.map((task) => {
                        const isDone = !!checkedTasks[task.id];
                        return (
                          <label
                            key={task.id}
                            className={`d-flex align-items-center gap-3 p-3 rounded-3 border transition-all cursor-pointer ${
                              isDone ? 'bg-light border-light text-muted' : 'border-light hover-bg-light'
                            }`}
                            style={{ cursor: 'pointer' }}
                          >
                            <input
                              type="checkbox"
                              className="form-check-input mt-0 fs-5"
                              checked={isDone}
                              onChange={() => toggleTask(task.id)}
                            />
                            <span className={`small fw-semibold ${isDone ? 'text-decoration-line-through' : 'text-dark'}`}>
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
          <div className="row g-4">
            <div className="col-lg-5 col-12">
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                <h4 className="fw-extrabold text-dark mb-3 d-flex align-items-center gap-2">
                  <i className="bi bi-calculator-fill text-primary"></i>
                  {isBg ? 'Параметри на банкета' : 'Party Drink Settings'}
                </h4>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Брой гости' : 'Guest Count'}
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="500"
                    className="form-control rounded-3 fw-bold fs-5 text-dark"
                    value={guestCount}
                    onChange={(e) => setGuestCount(Number(e.target.value))}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Продължителност (часа)' : 'Event Duration (Hours)'}
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min="2"
                    max="10"
                    value={eventDurationHours}
                    onChange={(e) => setEventDurationHours(Number(e.target.value))}
                  />
                  <div className="text-end font-monospace text-primary fw-bold">
                    {eventDurationHours} {isBg ? 'часа' : 'hours'}
                  </div>
                </div>

                <div className="mb-4">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Интензивност на консумация' : 'Consumption Level'}
                  </label>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className={`btn rounded-pill w-50 small fw-bold ${
                        drinkingStyle === 'moderate' ? 'btn-primary' : 'btn-light'
                      }`}
                      onClick={() => setDrinkingStyle('moderate')}
                    >
                      {isBg ? 'Умерена' : 'Moderate'}
                    </button>
                    <button
                      type="button"
                      className={`btn rounded-pill w-50 small fw-bold ${
                        drinkingStyle === 'high' ? 'btn-primary' : 'btn-light'
                      }`}
                      onClick={() => setDrinkingStyle('high')}
                    >
                      {isBg ? 'Купонджийска (+30%)' : 'Festive (+30%)'}
                    </button>
                  </div>
                </div>

                <div className="alert alert-info border-0 rounded-3 small mt-auto">
                  <i className="bi bi-info-circle-fill me-2"></i>
                  {isBg
                    ? 'Калкулаторът взема предвид стандартните европейски банкетни формули за събития с продължителност 4-8 часа.'
                    : 'Estimates are based on standard European hospitality guidelines for 4-8 hour celebrations.'}
                </div>
              </div>
            </div>

            <div className="col-lg-7 col-12">
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4">
                <h4 className="fw-extrabold text-dark mb-3">
                  {isBg ? 'Препоръчителни количества за покупка' : 'Estimated Quantities'}
                </h4>

                <div className="row g-3">
                  <div className="col-md-6 col-12">
                    <div className="p-3 rounded-4 bg-light border border-light d-flex align-items-center gap-3">
                      <div className="p-2.5 rounded-3 bg-danger bg-opacity-10 text-danger fs-4">
                        <i className="bi bi-cup-straw"></i>
                      </div>
                      <div>
                        <div className="text-muted small">{isBg ? 'Тихо вино (бутилки 750ml)' : 'Table Wine (Bottles)'}</div>
                        <div className="fw-extrabold text-dark fs-4">{wineBottles} бр.</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6 col-12">
                    <div className="p-3 rounded-4 bg-light border border-light d-flex align-items-center gap-3">
                      <div className="p-2.5 rounded-3 bg-warning bg-opacity-10 text-warning fs-4">
                        <i className="bi bi-stars"></i>
                      </div>
                      <div>
                        <div className="text-muted small">{isBg ? 'Пенливо вино / Шампанско' : 'Champagne / Sparkling'}</div>
                        <div className="fw-extrabold text-dark fs-4">{champagneBottles} бр.</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6 col-12">
                    <div className="p-3 rounded-4 bg-light border border-light d-flex align-items-center gap-3">
                      <div className="p-2.5 rounded-3 bg-info bg-opacity-10 text-info fs-4">
                        <i className="bi bi-droplet-fill"></i>
                      </div>
                      <div>
                        <div className="text-muted small">{isBg ? 'Минерална вода (бутилки 1.5L)' : 'Mineral Water (1.5L)'}</div>
                        <div className="fw-extrabold text-dark fs-4">{waterBottles} бр.</div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-6 col-12">
                    <div className="p-3 rounded-4 bg-light border border-light d-flex align-items-center gap-3">
                      <div className="p-2.5 rounded-3 bg-success bg-opacity-10 text-success fs-4">
                        <i className="bi bi-egg-fried"></i>
                      </div>
                      <div>
                        <div className="text-muted small">{isBg ? 'Кетъринг хапки / Finger Food' : 'Appetizer Bites'}</div>
                        <div className="fw-extrabold text-dark fs-4">{fingerFoodPieces} бр.</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-top d-flex justify-content-between align-items-center">
                  <span className="text-muted small">
                    {isBg ? 'Търсите професионален кетъринг екип?' : 'Looking for professional catering?'}
                  </span>
                  <Link to="/businesses?category=catering" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-bold">
                    {isBg ? 'Разгледай кетъринг агенции' : 'Browse Caterers'} →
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
