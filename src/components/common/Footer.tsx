import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from './ToastContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { storage } from '../../services/storageService';
import { EventorLogo } from './EventorLogo';
import {
  Sparkles,
  Mail,
  Phone,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ShieldCheck,
  Lock,
  BadgeCheck,
  Globe,
  ExternalLink,
  Calculator,
  MapPin,
  Zap,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { t, language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const categories = storage.getCategories();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast(isBg ? 'Моля, въведете валиден имейл адрес.' : 'Please enter a valid email address.', 'warning');
      return;
    }
    setIsSubscribed(true);
    showToast(t('footer.newsletterSuccess'), 'success');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-gradient-to-b from-[#0A192F] to-[#06101E] text-slate-200 overflow-hidden mt-auto" style={{ backgroundColor: '#06101E' }}>
      {/* 1. Ambient Background Glow Orbs (contained within footer) */}
      <div className="absolute top-10 -left-20 w-[500px] h-[500px] rounded-full bg-secondary/10 blur-[100px] pointer-events-none"></div>
      <div className="absolute top-1/2 -right-20 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none"></div>

      {/* 2. Top Horizon Glowing Hairline */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-secondary/60 to-transparent z-10"></div>

      {/* 3. Top Decorative SVG Transition Wave */}
      <div className="relative w-full overflow-hidden leading-none z-10 opacity-70">
        <svg
          viewBox="0 0 1440 60"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full block h-10 min-w-[960px]"
          preserveAspectRatio="none"
        >
          <path
            d="M0,20L48,25C96,30,192,40,288,38C384,36,480,24,576,23C672,24,768,36,864,40C960,45,1056,42,1152,36C1248,28,1344,16,1392,11L1440,7L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z"
            fill="#FFFFFD"
            fillOpacity="0.04"
          />
        </svg>
      </div>

      <div className="container mx-auto px-4 relative pt-4 pb-6 z-20">
        {/* 4. Interactive Pre-Footer Bento Newsletter Card */}
        <div className="rounded-3xl p-6 md:p-10 mb-12 bg-white/[0.04] backdrop-blur-2xl border border-white/10 shadow-2xl hover:border-secondary/30 transition-all duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider bg-secondary/15 text-secondary border border-secondary/30">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isBg ? 'НОВИНИ & ТЕНДЕНЦИИ 2026/2027' : 'EVENT TRENDS 2026/2027'}</span>
                </span>
                <span className="badge badge-sm badge-ghost text-slate-300 border-white/10">
                  Eventor Community
                </span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                {isBg ? 'Планирайте събития с лекота и увереност' : 'Plan Events with Ease & Confidence'}
              </h3>
              <p className="text-sm text-slate-300 max-w-lg leading-relaxed">
                {t('footer.newsletterDesc')}
              </p>

              {/* Trust Pills */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-secondary" /> {isBg ? 'Без спам' : 'No spam ever'}
                </span>
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-secondary" /> {isBg ? 'Отписване по всяко време' : 'One-click unsubscribe'}
                </span>
                <span className="flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" /> {isBg ? 'Ексклузивни оферти' : 'Exclusive offers'}
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              {isSubscribed ? (
                <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-white flex items-center gap-4 shadow-sm animate-in fade-in">
                  <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h6 className="font-bold text-white text-base">
                      {isBg ? 'Благодарим ви за абонамента!' : 'Subscription Confirmed!'}
                    </h6>
                    <p className="text-xs text-slate-300">
                      {t('footer.newsletterSuccess')}
                    </p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                    <div className="relative flex-1 group">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-cyan-400 transition-colors pointer-events-none">
                        <Mail className="w-5 h-5" />
                      </div>
                      <input
                        type="email"
                        className="w-full h-12 pl-12 pr-4 bg-white/[0.08] hover:bg-white/[0.11] focus:bg-white/[0.14] border border-white/20 focus:border-cyan-400 rounded-2xl text-sm font-medium text-white placeholder:text-slate-400/90 shadow-inner focus:outline-none focus:ring-4 focus:ring-cyan-500/20 transition-all"
                        placeholder={t('footer.newsletterPlaceholder')}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="h-12 px-7 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:from-cyan-300 hover:via-teal-200 hover:to-emerald-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer group"
                    >
                      <span>{t('footer.newsletterButton')}</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400/80 pl-1 flex items-center gap-2">
                    <span>🔒 {isBg ? 'Защита на данните съгласно GDPR' : '100% Privacy & GDPR Protected'}</span>
                    <span>•</span>
                    <span>{isBg ? 'Без спам, отписване по всяко време' : 'No spam, unsubscribe anytime'}</span>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* 5. Main Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-12">
          {/* Column 1: Brand Identity & Support (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <EventorLogo size="lg" theme="dark" showTagline={true} clickable={true} />

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {isBg
                ? 'Водещата интелигентна екосистема за планиране на сватби, рождени дни и корпоративни събития в България. Свързваме организатори с проверени първокласни изпълнители.'
                : 'The premier smart marketplace connecting event hosts with verified pros, venues, photographers, and entertainment across Bulgaria.'}
            </p>

            {/* Live Operational Status Capsule */}
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{t('footer.operationalStatus')}</span>
              </div>
            </div>

            {/* Direct Contact Links */}
            <div className="space-y-1.5 text-xs text-slate-300">
              <a href="mailto:support@eventor.bg" className="flex items-center gap-2 hover:text-secondary transition-colors">
                <Mail className="w-3.5 h-3.5 text-secondary" />
                <span>support@eventor.bg</span>
              </a>
              <a href="tel:+35924930123" className="flex items-center gap-2 hover:text-secondary transition-colors">
                <Phone className="w-3.5 h-3.5 text-secondary" />
                <span>+359 2 493 0123 (Пон - Пет: 09:00 - 18:00)</span>
              </a>
            </div>

            {/* Social Media Buttons */}
            <div className="flex gap-2 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-secondary/20 hover:text-secondary border border-white/10 hover:border-secondary/40 flex items-center justify-center text-slate-300 transition-all hover:-translate-y-1"
                title="Instagram"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-secondary/20 hover:text-secondary border border-white/10 hover:border-secondary/40 flex items-center justify-center text-slate-300 transition-all hover:-translate-y-1"
                title="Facebook"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.57 5H18V0h-3.808C10.595 0 9 1.583 9 4.615V8z"/>
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-secondary/20 hover:text-secondary border border-white/10 hover:border-secondary/40 flex items-center justify-center text-slate-300 transition-all hover:-translate-y-1"
                title="LinkedIn"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z"/>
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-xl bg-white/5 hover:bg-secondary/20 hover:text-secondary border border-white/10 hover:border-secondary/40 flex items-center justify-center text-slate-300 transition-all hover:-translate-y-1"
                title="YouTube"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Categories (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h6 className="font-bold text-white text-sm tracking-wide">
              {t('footer.categoriesTitle')}
            </h6>
            <ul className="space-y-2 text-xs">
              {categories.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link
                    to={`/category/${c.slug}`}
                    className="text-slate-400 hover:text-secondary transition-colors flex items-center gap-1.5 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-secondary transition-colors"></span>
                    <span>{isBg ? (c.nameBg || c.name) : (c.nameEn || c.name)}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/businesses"
                  className="badge badge-sm badge-ghost text-secondary border-secondary/30 hover:bg-secondary/20 gap-1"
                >
                  <span>{isBg ? 'Всички категории' : 'All Categories'}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Top Cities (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h6 className="font-bold text-white text-sm tracking-wide">
              {t('footer.locationsTitle')}
            </h6>
            <ul className="space-y-2 text-xs">
              {[
                { name: isBg ? 'София' : 'Sofia', param: 'Sofia' },
                { name: isBg ? 'Пловдив' : 'Plovdiv', param: 'Plovdiv' },
                { name: isBg ? 'Варна' : 'Varna', param: 'Varna' },
                { name: isBg ? 'Бургас' : 'Burgas', param: 'Burgas' },
                { name: isBg ? 'Русе' : 'Ruse', param: 'Ruse' },
                { name: isBg ? 'Стара Загора' : 'Stara Zagora', param: 'Stara Zagora' },
                { name: isBg ? 'Велико Търново' : 'Veliko Tarnovo', param: 'Veliko Tarnovo' },
                { name: isBg ? 'Банско & Боровец' : 'Bansko & Borovets', param: 'Bansko' },
              ].map((loc) => (
                <li key={loc.param}>
                  <Link
                    to={`/businesses?city=${encodeURIComponent(loc.param)}`}
                    className="text-slate-400 hover:text-secondary transition-colors flex items-center gap-1.5"
                  >
                    <MapPin className="w-3 h-3 text-secondary" />
                    <span>{loc.name}</span>
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  to="/businesses"
                  className="text-secondary hover:underline font-semibold flex items-center gap-1"
                >
                  <MapPin className="w-3 h-3" />
                  <span>{isBg ? 'Всички 28 области →' : 'All 28 Regions →'}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: For Planners (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h6 className="font-bold text-white text-sm tracking-wide">
              {t('footer.forPlannersTitle')}
            </h6>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/tools" className="text-secondary font-semibold hover:underline flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Инструменти & Бюджети' : 'Planning Tools'}</span>
                </Link>
              </li>
              <li>
                <Link to="/events/new" className="text-slate-400 hover:text-secondary transition-colors block">
                  {t('nav.createEvent')}
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="text-slate-400 hover:text-secondary transition-colors block">
                  {t('nav.howItWorks')}
                </Link>
              </li>
              <li>
                <Link to="/businesses" className="text-slate-400 hover:text-secondary transition-colors block">
                  {t('nav.findPros')}
                </Link>
              </li>
              <li>
                <Link to="/requests" className="text-slate-400 hover:text-secondary transition-colors block">
                  {isBg ? 'Моите запитвания' : 'My Requests'}
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-slate-400 hover:text-secondary transition-colors block">
                  {isBg ? 'Често задавани въпроси' : 'Planning FAQs'}
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-slate-400 hover:text-secondary transition-colors block">
                  {t('nav.profile')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: For Providers (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h6 className="font-bold text-white text-sm tracking-wide">
              {t('footer.forProvidersTitle')}
            </h6>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/verified-partner" className="text-sky-400 font-semibold hover:underline flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Стани Партньор' : 'Become Partner'}</span>
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-slate-400 hover:text-secondary transition-colors block">
                  {isBg ? 'Абонаментни планове' : 'Membership Plans'}
                </Link>
              </li>
              <li>
                <Link to="/business/leads" className="text-slate-400 hover:text-secondary transition-colors block">
                  {t('nav.newLeads')}
                </Link>
              </li>
              <li>
                <Link to="/verified-partner" className="text-slate-400 hover:text-secondary transition-colors block">
                  {isBg ? 'Проверка & Верификация' : 'Get Verified'}
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="text-slate-400 hover:text-secondary transition-colors block">
                  {isBg ? 'Реклама и промоции' : 'Promotions'}
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-slate-400 hover:text-secondary transition-colors block">
                  {isBg ? 'Бизнес вход' : 'Provider Portal'}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* 6. Redesigned 4-Pillars Trust & Security Bento Dock */}
        <div className="rounded-3xl p-3 bg-white/[0.03] backdrop-blur-md border border-white/10 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Pillar 1 */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-secondary/30 transition-all flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-secondary/15 text-secondary border border-secondary/30 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">
                  {isBg ? 'Сигурни методи за плащане' : 'Secure Payment Methods'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {isBg ? 'Високо ниво на системна защита' : 'High-grade 256-bit encryption'}
                </div>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-secondary/30 transition-all flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 text-sky-400 border border-sky-400/30 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">
                  {isBg ? 'Поверителност и конфиденциалност' : 'Privacy & Confidentiality'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {isBg ? 'Между бизнеса и клиента' : 'End-to-end client confidentiality'}
                </div>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-secondary/30 transition-all flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400/15 text-amber-400 border border-amber-400/30 flex items-center justify-center shrink-0">
                <BadgeCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-white text-xs">
                  {isBg ? '100% Проверени изпълнители' : '100% Verified Providers'}
                </div>
                <div className="text-[11px] text-slate-400">
                  {isBg ? 'Ръчно одобрени фирмени профили' : 'Manually vetted vendor profiles'}
                </div>
              </div>
            </div>

            {/* Pillar 4 */}
            <div className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-secondary/30 transition-all flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-white text-xs">{isBg ? 'Избор на език' : 'Language'}</div>
                  <div className="text-[11px] text-slate-400">{isBg ? 'Български / English' : 'Switch locale'}</div>
                </div>
              </div>
              <LanguageSwitcher variant="light" />
            </div>
          </div>
        </div>

        {/* 7. Bottom Sub-Bar */}
        <div className="pt-6 pb-6 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          {/* Copyright + Scroll to Top */}
          <div className="flex items-center gap-3 order-2 lg:order-1">
            <span>
              © {currentYear} <strong className="text-white">Eventor Technologies Inc.</strong> {t('footer.rightsReserved')}
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white/5 hover:bg-secondary/15 hover:text-secondary border border-white/10 hover:border-secondary/30 text-slate-300 transition-all cursor-pointer"
              onClick={scrollToTop}
              title={isBg ? 'Към началото на страницата' : 'Scroll to top'}
            >
              <ArrowUp className="w-3 h-3" />
              <span>{isBg ? 'Към началото' : 'Top'}</span>
            </button>
          </div>

          {/* GKDEV Credit */}
          <div className="flex items-center gap-2 order-1 lg:order-2">
            <span className="text-slate-400">{isBg ? 'Разработено от' : 'Developed by'}</span>
            <a
              href="https://www.gkdev.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wider bg-white/5 hover:bg-secondary/15 text-secondary border border-secondary/30 hover:border-secondary/60 hover:shadow-sm hover:shadow-secondary/20 transition-all"
              title="GKDEV — High-Performance Web Development"
            >
              <span>GKDEV</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>

          {/* Legal Links */}
          <div className="flex items-center gap-3 order-3 text-slate-400">
            <Link to="/about" className="hover:text-secondary transition-colors">
              {isBg ? 'За нас' : 'About'}
            </Link>
            <span className="text-white/20">·</span>
            <Link to="/terms" className="hover:text-secondary transition-colors">
              {t('footer.termsOfService')}
            </Link>
            <span className="text-white/20">·</span>
            <Link to="/privacy" className="hover:text-secondary transition-colors">
              {t('footer.privacyPolicy')}
            </Link>
            <span className="text-white/20">·</span>
            <Link to="/cookies" className="hover:text-secondary transition-colors">
              {isBg ? 'Бисквитки' : 'Cookies'}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
