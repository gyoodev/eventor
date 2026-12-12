import type { SiteContent } from '../types';

/**
 * Default (fallback) content for every editable global block.
 * These values are used until an admin publishes changes from
 * /admin/content, and as a safety net when a stored document is partial.
 */
export const DEFAULT_SITE_CONTENT: SiteContent = {
  version: 1,
  brand: {
    primary: 'Event',
    accent: 'or',
    taglineBg: 'Next-Gen Event Ecosystem',
    taglineEn: 'Next-Gen Event Ecosystem',
  },
  announcement: {
    enabled: true,
    textBg: 'Проверени изпълнители, реални отзиви и спокойно планиране.',
    textEn: 'Verified providers, real reviews and stress-free planning.',
    linkLabelBg: 'Стани партньор',
    linkLabelEn: 'Become a partner',
    linkUrl: '/verified-partner',
    variant: 'gradient',
    dismissible: true,
  },
  navigation: {
    groups: [
      { id: 'explore', labelBg: 'Открий', labelEn: 'Explore', isActive: true },
      { id: 'planning', labelBg: 'Планиране', labelEn: 'Planning', isActive: true },
      { id: 'business', labelBg: 'За бизнеса', labelEn: 'For Businesses', isActive: true },
    ],
    popularCities: [
      { id: 'city-sofia', nameBg: 'София', nameEn: 'Sofia', param: 'Sofia', isActive: true },
      { id: 'city-plovdiv', nameBg: 'Пловдив', nameEn: 'Plovdiv', param: 'Plovdiv', isActive: true },
      { id: 'city-varna', nameBg: 'Варна', nameEn: 'Varna', param: 'Varna', isActive: true },
      { id: 'city-burgas', nameBg: 'Бургас', nameEn: 'Burgas', param: 'Burgas', isActive: true },
    ],
    exploreCta: {
      badgeBg: 'БЪРЗО ЗАПИТВАНЕ',
      badgeEn: 'INSTANT RFQ',
      titleBg: 'Организирате събитие?',
      titleEn: 'Planning an Event?',
      textBg: 'Публикувайте запитване и сравнете топ оферти.',
      textEn: 'Post your needs and compare verified quotes.',
      buttonBg: 'Създай събитие',
      buttonEn: 'Create Event',
      buttonUrl: '/events/new',
      isActive: true,
    },
  },
  newsletter: {
    enabled: true,
    badgeBg: 'НОВИНИ & ТЕНДЕНЦИИ 2026/2027',
    badgeEn: 'EVENT TRENDS 2026/2027',
    titleBg: 'Планирайте събития с лекота и увереност',
    titleEn: 'Plan Events with Ease & Confidence',
    descriptionBg:
      'Получавайте вдъхновение, сезонни идеи и ексклузивни оферти от най-добрите изпълнители в България.',
    descriptionEn:
      'Get inspiration, seasonal ideas and exclusive offers from the best event providers in Bulgaria.',
    placeholderBg: 'Въведете вашия имейл адрес',
    placeholderEn: 'Enter your email address',
    buttonBg: 'Абонирай се',
    buttonEn: 'Subscribe',
    successBg: 'Благодарим ви! Проверете имейла си за потвърждение.',
    successEn: 'Thank you! Check your inbox to confirm your subscription.',
    legalBg: 'Защита на данните съгласно GDPR · Без спам, отписване по всяко време',
    legalEn: '100% GDPR protected · No spam, unsubscribe anytime',
    trustLine1Bg: 'Без спам',
    trustLine1En: 'No spam ever',
    trustLine2Bg: 'Отписване по всяко време',
    trustLine2En: 'One-click unsubscribe',
    trustLine3Bg: 'Ексклузивни оферти',
    trustLine3En: 'Exclusive offers',
  },
  footer: {
    enabled: true,
    brandDescriptionBg:
      'Водещата интелигентна екосистема за планиране на сватби, рождени дни и корпоративни събития в България. Свързваме организатори с проверени първокласни изпълнители.',
    brandDescriptionEn:
      'The premier smart marketplace connecting event hosts with verified pros, venues, photographers, and entertainment across Bulgaria.',
    statusBg: 'Всички системи работят',
    statusEn: 'All systems operational',
    contactEmail: 'support@eventor.bg',
    contactPhone: '+359 2 493 0123',
    contactHoursBg: 'Пон - Пет: 09:00 - 18:00',
    contactHoursEn: 'Mon - Fri: 09:00 - 18:00',
    columns: [
      {
        id: 'footer-categories',
        kind: 'categories',
        titleBg: 'Категории',
        titleEn: 'Categories',
        order: 1,
        links: [],
      },
      {
        id: 'footer-locations',
        kind: 'links',
        titleBg: 'Топ градове',
        titleEn: 'Top Cities',
        order: 2,
        links: [
          { id: 'loc-sofia', labelBg: 'София', labelEn: 'Sofia', url: '/businesses?city=Sofia', icon: 'map-pin', isActive: true },
          { id: 'loc-plovdiv', labelBg: 'Пловдив', labelEn: 'Plovdiv', url: '/businesses?city=Plovdiv', icon: 'map-pin', isActive: true },
          { id: 'loc-varna', labelBg: 'Варна', labelEn: 'Varna', url: '/businesses?city=Varna', icon: 'map-pin', isActive: true },
          { id: 'loc-burgas', labelBg: 'Бургас', labelEn: 'Burgas', url: '/businesses?city=Burgas', icon: 'map-pin', isActive: true },
          { id: 'loc-ruse', labelBg: 'Русе', labelEn: 'Ruse', url: '/businesses?city=Ruse', icon: 'map-pin', isActive: true },
          { id: 'loc-stara-zagora', labelBg: 'Стара Загора', labelEn: 'Stara Zagora', url: '/businesses?city=Stara%20Zagora', icon: 'map-pin', isActive: true },
          { id: 'loc-veliko-tarnovo', labelBg: 'Велико Търново', labelEn: 'Veliko Tarnovo', url: '/businesses?city=Veliko%20Tarnovo', icon: 'map-pin', isActive: true },
          { id: 'loc-bansko', labelBg: 'Банско & Боровец', labelEn: 'Bansko & Borovets', url: '/businesses?city=Bansko', icon: 'map-pin', isActive: true },
          { id: 'loc-all', labelBg: 'Всички 28 области →', labelEn: 'All 28 Regions →', url: '/businesses', icon: 'map-pin', isActive: true },
        ],
      },
      {
        id: 'footer-planners',
        kind: 'links',
        titleBg: 'За организатори',
        titleEn: 'For Planners',
        order: 3,
        links: [
          { id: 'plan-tools', labelBg: 'Инструменти & Бюджети', labelEn: 'Planning Tools', url: '/tools', icon: 'calculator', isActive: true },
          { id: 'plan-create', labelBg: 'Създай събитие', labelEn: 'Create Event', url: '/events/new', isActive: true },
          { id: 'plan-how', labelBg: 'Как работи', labelEn: 'How It Works', url: '/how-it-works', isActive: true },
          { id: 'plan-find', labelBg: 'Намери изпълнители', labelEn: 'Find Providers', url: '/businesses', isActive: true },
          { id: 'plan-requests', labelBg: 'Моите запитвания', labelEn: 'My Requests', url: '/requests', isActive: true },
          { id: 'plan-faq', labelBg: 'Често задавани въпроси', labelEn: 'Planning FAQs', url: '/faq', isActive: true },
          { id: 'plan-profile', labelBg: 'Моят профил', labelEn: 'My Profile', url: '/profile', isActive: true },
        ],
      },
      {
        id: 'footer-providers',
        kind: 'links',
        titleBg: 'За изпълнители',
        titleEn: 'For Providers',
        order: 4,
        links: [
          { id: 'prov-verified', labelBg: 'Стани Партньор', labelEn: 'Become Partner', url: '/verified-partner', icon: 'shield-check', isActive: true },
          { id: 'prov-pricing', labelBg: 'Абонаментни планове', labelEn: 'Membership Plans', url: '/pricing', isActive: true },
          { id: 'prov-leads', labelBg: 'Нови запитвания', labelEn: 'New Leads', url: '/business/leads', isActive: true },
          { id: 'prov-get-verified', labelBg: 'Проверка & Верификация', labelEn: 'Get Verified', url: '/verified-partner', isActive: true },
          { id: 'prov-promotions', labelBg: 'Реклама и промоции', labelEn: 'Promotions', url: '/pricing', isActive: true },
          { id: 'prov-portal', labelBg: 'Бизнес вход', labelEn: 'Provider Portal', url: '/login', isActive: true },
        ],
      },
    ],
    socialLinks: [
      { id: 'social-instagram', platform: 'instagram', url: 'https://instagram.com', isActive: true },
      { id: 'social-facebook', platform: 'facebook', url: 'https://facebook.com', isActive: true },
      { id: 'social-linkedin', platform: 'linkedin', url: 'https://linkedin.com', isActive: true },
      { id: 'social-youtube', platform: 'youtube', url: 'https://youtube.com', isActive: true },
    ],
    trustPillarsEnabled: true,
    trustPillars: [
      {
        id: 'trust-payments',
        icon: 'shield-check',
        titleBg: 'Сигурни методи за плащане',
        titleEn: 'Secure Payment Methods',
        subtitleBg: 'Високо ниво на системна защита',
        subtitleEn: 'High-grade 256-bit encryption',
        isActive: true,
      },
      {
        id: 'trust-privacy',
        icon: 'lock',
        titleBg: 'Поверителност и конфиденциалност',
        titleEn: 'Privacy & Confidentiality',
        subtitleBg: 'Между бизнеса и клиента',
        subtitleEn: 'End-to-end client confidentiality',
        isActive: true,
      },
      {
        id: 'trust-verified',
        icon: 'badge-check',
        titleBg: '100% Проверени изпълнители',
        titleEn: '100% Verified Providers',
        subtitleBg: 'Ръчно одобрени фирмени профили',
        subtitleEn: 'Manually vetted vendor profiles',
        isActive: true,
      },
    ],
    languageSwitcherEnabled: true,
    developerLabelBg: 'Разработено от',
    developerLabelEn: 'Developed by',
    developerName: 'GKDEV',
    developerUrl: 'https://www.gkdev.org',
    copyrightBg: '© {year} Eventor Technologies Inc. Всички права запазени.',
    copyrightEn: '© {year} Eventor Technologies Inc. All rights reserved.',
    legalLinks: [
      { id: 'legal-about', labelBg: 'За нас', labelEn: 'About', url: '/about', isActive: true },
      { id: 'legal-terms', labelBg: 'Условия за ползване', labelEn: 'Terms of Service', url: '/terms', isActive: true },
      { id: 'legal-privacy', labelBg: 'Политика за поверителност', labelEn: 'Privacy Policy', url: '/privacy', isActive: true },
      { id: 'legal-cookies', labelBg: 'Бисквитки', labelEn: 'Cookies', url: '/cookies', isActive: true },
    ],
  },
};

/**
 * Shallow merge helpers that preserve newly added defaults while keeping
 * admin-authored arrays (columns, links, pillars) intact.
 */
export function mergeSiteContent(stored?: Partial<SiteContent> | null): SiteContent {
  if (!stored || typeof stored !== 'object') return DEFAULT_SITE_CONTENT;
  return {
    ...DEFAULT_SITE_CONTENT,
    ...stored,
    brand: { ...DEFAULT_SITE_CONTENT.brand, ...(stored.brand || {}) },
    announcement: { ...DEFAULT_SITE_CONTENT.announcement, ...(stored.announcement || {}) },
    navigation: {
      ...DEFAULT_SITE_CONTENT.navigation,
      ...(stored.navigation || {}),
      groups:
        Array.isArray(stored.navigation?.groups) && stored.navigation!.groups!.length > 0
          ? stored.navigation!.groups!
          : DEFAULT_SITE_CONTENT.navigation.groups,
      popularCities:
        Array.isArray(stored.navigation?.popularCities) && stored.navigation!.popularCities!.length > 0
          ? stored.navigation!.popularCities!
          : DEFAULT_SITE_CONTENT.navigation.popularCities,
      exploreCta: {
        ...DEFAULT_SITE_CONTENT.navigation.exploreCta,
        ...(stored.navigation?.exploreCta || {}),
      },
    },
    newsletter: { ...DEFAULT_SITE_CONTENT.newsletter, ...(stored.newsletter || {}) },
    footer: {
      ...DEFAULT_SITE_CONTENT.footer,
      ...(stored.footer || {}),
      columns:
        Array.isArray(stored.footer?.columns) && stored.footer!.columns!.length > 0
          ? stored.footer!.columns!
          : DEFAULT_SITE_CONTENT.footer.columns,
      socialLinks:
        Array.isArray(stored.footer?.socialLinks)
          ? stored.footer!.socialLinks!
          : DEFAULT_SITE_CONTENT.footer.socialLinks,
      trustPillars:
        Array.isArray(stored.footer?.trustPillars) && stored.footer!.trustPillars!.length > 0
          ? stored.footer!.trustPillars!
          : DEFAULT_SITE_CONTENT.footer.trustPillars,
      legalLinks:
        Array.isArray(stored.footer?.legalLinks) && stored.footer!.legalLinks!.length > 0
          ? stored.footer!.legalLinks!
          : DEFAULT_SITE_CONTENT.footer.legalLinks,
    },
  };
}
