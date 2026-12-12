import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from './ToastContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { storage } from '../../services/storageService';
import { EventorLogo } from './EventorLogo';
import { SiteIcon, SocialGlyph, SOCIAL_PLATFORM_LABELS } from './SiteIcon';
import type { SiteContent, SiteLink } from '../../types';
import {
  Sparkles,
  Mail,
  Phone,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ShieldCheck,
  Globe,
  ExternalLink,
  Zap,
} from 'lucide-react';

const isExternalUrl = (url: string) => /^https?:\/\//i.test(url || '');

/**
 * Renders an admin-managed link. Internal paths use the router, absolute
 * URLs open in a new tab. Kept in one place so every footer link behaves
 * the same way.
 */
const FooterLink: React.FC<{
  link: SiteLink;
  isBg: boolean;
  className?: string;
  iconClassName?: string;
  showDot?: boolean;
}> = ({ link, isBg, className = '', iconClassName = '', showDot = false }) => {
  const label = isBg ? link.labelBg || link.labelEn : link.labelEn || link.labelBg;
  const content = (
    <>
      {showDot && (
        <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-secondary transition-colors" />
      )}
      {link.icon && <SiteIcon name={link.icon} className={`w-3.5 h-3.5 ${iconClassName}`} />}
      <span>{label}</span>
    </>
  );

  if (isExternalUrl(link.url)) {
    return (
      <a
        href={link.url}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link to={link.url || '/'} className={className}>
      {content}
    </Link>
  );
};

export const Footer: React.FC = () => {
  const { isBg } = useTranslation();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [content, setContent] = useState<SiteContent>(() => storage.getSiteContent());
  const [categories, setCategories] = useState(() => storage.getCategories());

  useEffect(() => {
    return storage.subscribe(() => {
      setContent(storage.getSiteContent());
      setCategories(storage.getCategories());
    });
  }, []);

  const { footer, newsletter, brand } = content;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast(
        isBg ? 'Моля, въведете валиден имейл адрес.' : 'Please enter a valid email address.',
        'warning'
      );
      return;
    }
    setIsSubscribed(true);
    showToast(isBg ? newsletter.successBg : newsletter.successEn || newsletter.successBg, 'success');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  const columns = useMemo(
    () => [...footer.columns].sort((a, b) => a.order - b.order),
    [footer.columns]
  );
  const socialLinks = footer.socialLinks.filter((social) => social.isActive && social.url);
  const trustPillars = footer.trustPillars.filter((pillar) => pillar.isActive);
  const legalLinks = footer.legalLinks.filter((link) => link.isActive);

  if (!footer.enabled) return null;

  const copyright = (isBg
    ? footer.copyrightBg
    : footer.copyrightEn || footer.copyrightBg
  ).replace('{year}', String(currentYear));

  return (
    <footer
      className="relative bg-gradient-to-b from-[#0A192F] to-[#06101E] text-slate-200 overflow-hidden mt-auto"
      style={{ backgroundColor: '#06101E' }}
    >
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
        {newsletter.enabled && (
          <div className="rounded-3xl p-6 md:p-10 mb-12 bg-white/[0.04] backdrop-blur-2xl border border-white/10 shadow-2xl hover:border-secondary/30 transition-all duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider bg-secondary/15 text-secondary border border-secondary/30">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isBg ? newsletter.badgeBg : newsletter.badgeEn || newsletter.badgeBg}</span>
                  </span>
                  <span className="badge badge-sm badge-ghost text-slate-300 border-white/10">
                    Eventor Community
                  </span>
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                  {isBg ? newsletter.titleBg : newsletter.titleEn || newsletter.titleBg}
                </h3>
                <p className="text-sm text-slate-300 max-w-lg leading-relaxed">
                  {isBg
                    ? newsletter.descriptionBg
                    : newsletter.descriptionEn || newsletter.descriptionBg}
                </p>

                {/* Trust Pills */}
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-secondary" />{' '}
                    {isBg ? newsletter.trustLine1Bg : newsletter.trustLine1En || newsletter.trustLine1Bg}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-secondary" />{' '}
                    {isBg ? newsletter.trustLine2Bg : newsletter.trustLine2En || newsletter.trustLine2Bg}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" />{' '}
                    {isBg ? newsletter.trustLine3Bg : newsletter.trustLine3En || newsletter.trustLine3Bg}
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
                        {isBg ? newsletter.successBg : newsletter.successEn || newsletter.successBg}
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
                          placeholder={
                            isBg
                              ? newsletter.placeholderBg
                              : newsletter.placeholderEn || newsletter.placeholderBg
                          }
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        className="h-12 px-7 rounded-2xl text-xs sm:text-sm font-black uppercase tracking-wider text-slate-950 bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400 hover:from-cyan-300 hover:via-teal-200 hover:to-emerald-300 shadow-lg shadow-cyan-500/25 hover:shadow-cyan-400/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer group"
                      >
                        <span>
                          {isBg ? newsletter.buttonBg : newsletter.buttonEn || newsletter.buttonBg}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-400/80 pl-1 flex items-center gap-2">
                      <span>
                        🔒{' '}
                        {isBg ? newsletter.legalBg : newsletter.legalEn || newsletter.legalBg}
                      </span>
                    </p>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. Main Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-12">
          {/* Column 1: Brand Identity & Support (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <EventorLogo
              size="lg"
              theme="dark"
              showTagline={false}
              clickable={true}
              brandPrimary={brand.primary}
              brandAccent={brand.accent}
              tagline={isBg ? brand.taglineBg : brand.taglineEn}
            />

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              {isBg
                ? footer.brandDescriptionBg
                : footer.brandDescriptionEn || footer.brandDescriptionBg}
            </p>

            {/* Live Operational Status Capsule */}
            {(isBg ? footer.statusBg : footer.statusEn || footer.statusBg) && (
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{isBg ? footer.statusBg : footer.statusEn || footer.statusBg}</span>
                </div>
              </div>
            )}

            {/* Direct Contact Links */}
            <div className="space-y-1.5 text-xs text-slate-300">
              {footer.contactEmail && (
                <a
                  href={`mailto:${footer.contactEmail}`}
                  className="flex items-center gap-2 hover:text-secondary transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-secondary" />
                  <span>{footer.contactEmail}</span>
                </a>
              )}
              {footer.contactPhone && (
                <a
                  href={`tel:${footer.contactPhone.replace(/[^\d+]/g, '')}`}
                  className="flex items-center gap-2 hover:text-secondary transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-secondary" />
                  <span>
                    {footer.contactPhone}
                    {(isBg ? footer.contactHoursBg : footer.contactHoursEn || footer.contactHoursBg)
                      ? ` (${isBg ? footer.contactHoursBg : footer.contactHoursEn || footer.contactHoursBg})`
                      : ''}
                  </span>
                </a>
              )}
            </div>

            {/* Social Media Buttons */}
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {socialLinks.map((social) => {
                  const label = SOCIAL_PLATFORM_LABELS[social.platform] || social.platform;
                  return (
                    <a
                      key={social.id}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-9 h-9 rounded-xl bg-white/5 hover:bg-secondary/20 hover:text-secondary border border-white/10 hover:border-secondary/40 flex items-center justify-center text-slate-300 transition-all hover:-translate-y-1"
                      title={label}
                      aria-label={label}
                    >
                      <SocialGlyph platform={social.platform} className="w-4 h-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Dynamic columns (2 cols each) */}
          {columns.map((column) => (
            <div key={column.id} className="lg:col-span-2 space-y-3">
              <h6 className="font-bold text-white text-sm tracking-wide">
                {isBg ? column.titleBg : column.titleEn || column.titleBg}
              </h6>

              {column.kind === 'categories' ? (
                <ul className="space-y-2 text-xs">
                  {categories.slice(0, 6).map((c) => (
                    <li key={c.id}>
                      <Link
                        to={`/category/${c.slug}`}
                        className="text-slate-400 hover:text-secondary transition-colors flex items-center gap-1.5 group"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-600 group-hover:bg-secondary transition-colors"></span>
                        <span>{isBg ? c.nameBg || c.name : c.nameEn || c.name}</span>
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
              ) : (
                <ul className="space-y-2 text-xs">
                  {column.links
                    .filter((link) => link.isActive)
                    .map((link) => {
                      const accentIcon = link.icon === 'shield-check' || link.icon === 'calculator';
                      return (
                        <li key={link.id}>
                          <FooterLink
                            link={link}
                            isBg={isBg}
                            className={`group transition-colors flex items-center gap-1.5 ${
                              accentIcon
                                ? 'text-secondary font-semibold hover:underline'
                                : 'text-slate-400 hover:text-secondary'
                            }`}
                            iconClassName={accentIcon ? '' : 'text-secondary'}
                            showDot={!link.icon}
                          />
                        </li>
                      );
                    })}
                </ul>
              )}
            </div>
          ))}
        </div>

        {/* 6. Redesigned Trust & Security Bento Dock */}
        {(footer.trustPillarsEnabled || footer.languageSwitcherEnabled) && (
          <div className="rounded-3xl p-3 bg-white/[0.03] backdrop-blur-md border border-white/10 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {footer.trustPillarsEnabled &&
                trustPillars.map((pillar, index) => {
                  const accent =
                    index % 3 === 0
                      ? 'bg-secondary/15 text-secondary border-secondary/30'
                      : index % 3 === 1
                      ? 'bg-primary/20 text-sky-400 border-sky-400/30'
                      : 'bg-amber-400/15 text-amber-400 border-amber-400/30';
                  return (
                    <div
                      key={pillar.id}
                      className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-secondary/30 transition-all flex items-center gap-3"
                    >
                      <div
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${accent}`}
                      >
                        <SiteIcon name={pillar.icon} className="w-5 h-5" fallback={ShieldCheck} />
                      </div>
                      <div>
                        <div className="font-bold text-white text-xs">
                          {isBg ? pillar.titleBg : pillar.titleEn || pillar.titleBg}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {isBg ? pillar.subtitleBg : pillar.subtitleEn || pillar.subtitleBg}
                        </div>
                      </div>
                    </div>
                  );
                })}

              {footer.languageSwitcherEnabled && (
                <div className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 hover:border-secondary/30 transition-all flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs">
                        {isBg ? 'Избор на език' : 'Language'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {isBg ? 'Български / English' : 'Switch locale'}
                      </div>
                    </div>
                  </div>
                  <LanguageSwitcher variant="light" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* 7. Bottom Sub-Bar */}
        <div className="pt-6 pb-6 border-t border-white/10 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          {/* Copyright + Scroll to Top */}
          <div className="flex items-center gap-3 order-2 lg:order-1">
            <span>{copyright}</span>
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

          {/* Developer Credit */}
          {(footer.developerName || footer.developerUrl) && (
            <div className="flex items-center gap-2 order-1 lg:order-2">
              <span className="text-slate-400">
                {isBg ? footer.developerLabelBg : footer.developerLabelEn || footer.developerLabelBg}
              </span>
              <a
                href={footer.developerUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold tracking-wider bg-white/5 hover:bg-secondary/15 text-secondary border border-secondary/30 hover:border-secondary/60 hover:shadow-sm hover:shadow-secondary/20 transition-all"
                title={footer.developerName}
              >
                <span>{footer.developerName}</span>
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          )}

          {/* Legal Links */}
          <div className="flex flex-wrap items-center justify-center gap-3 order-3 text-slate-400">
            {legalLinks.map((link, index) => (
              <React.Fragment key={link.id}>
                {index > 0 && <span className="text-white/20">·</span>}
                <FooterLink
                  link={link}
                  isBg={isBg}
                  className="hover:text-secondary transition-colors"
                />
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
