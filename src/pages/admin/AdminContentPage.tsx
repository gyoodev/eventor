import React, { useEffect, useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { SITE_ICON_OPTIONS } from '../../components/common/SiteIcon';
import type {
  SiteContent,
  SiteLink,
  FooterColumn,
  FooterContent,
  SocialLink,
  SocialPlatform,
  TrustPillar,
  SiteIconName,
  PopularCity,
} from '../../types';
import {
  LayoutTemplate,
  Sparkles,
  Megaphone,
  Menu as MenuIcon,
  Mail,
  PanelBottom,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Link as LinkIcon,
  Check,
  Globe2,
  MapPin,
  ShieldCheck,
  Info,
} from 'lucide-react';

/* ─────────────────────────── small form primitives ─────────────────────────── */

const Field: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  textarea?: boolean;
  type?: string;
  hint?: string;
  className?: string;
}> = ({ label, value, onChange, placeholder, textarea = false, type = 'text', hint, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="block text-[11px] font-bold text-slate-600 mb-1">{label}</span>
    {textarea ? (
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 placeholder:text-slate-400 transition-all resize-y"
      />
    ) : (
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 placeholder:text-slate-400 transition-all"
      />
    )}
    {hint && <span className="block mt-1 text-[10px] text-slate-400">{hint}</span>}
  </label>
);

const Toggle: React.FC<{
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  hint?: string;
}> = ({ checked, onChange, label, hint }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-cyan-300 cursor-pointer"
  >
    <span>
      <span className="block text-xs font-bold text-slate-800">{label}</span>
      {hint && <span className="block text-[10px] text-slate-400">{hint}</span>}
    </span>
    <span
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-cyan-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </span>
  </button>
);

const IconSelect: React.FC<{
  label: string;
  value?: SiteIconName;
  onChange: (value: SiteIconName) => void;
}> = ({ label, value, onChange }) => (
  <label className="block">
    <span className="block text-[11px] font-bold text-slate-600 mb-1">{label}</span>
    <select
      value={value || 'link'}
      onChange={(e) => onChange(e.target.value as SiteIconName)}
      className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
    >
      {SITE_ICON_OPTIONS.map((group) => (
        <optgroup key={group.group} label={group.group}>
          {group.items.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  </label>
);

const IconButton: React.FC<{
  onClick: () => void;
  title: string;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}> = ({ onClick, title, disabled, danger, children }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    title={title}
    className={`p-1.5 rounded-lg border transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
      danger
        ? 'border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-400 hover:bg-rose-50/50'
        : 'border-slate-200 text-slate-500 hover:text-cyan-600 hover:border-cyan-400 hover:bg-cyan-50/50'
    }`}
  >
    {children}
  </button>
);

const Card: React.FC<{
  title: string;
  icon: React.ReactNode;
  description?: string;
  children: React.ReactNode;
}> = ({ title, icon, description, children }) => (
  <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-xs border border-slate-200/80">
    <div className="flex items-start gap-3 mb-5">
      <div className="w-9 h-9 rounded-2xl bg-cyan-50 text-cyan-700 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <h2 className="font-bold text-slate-900 text-sm">{title}</h2>
        {description && <p className="text-[11px] text-slate-500 mt-0.5">{description}</p>}
      </div>
    </div>
    {children}
  </section>
);

const moveItem = <T,>(items: T[], index: number, direction: 'up' | 'down'): T[] => {
  const target = direction === 'up' ? index - 1 : index + 1;
  if (target < 0 || target >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
};

const genId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ──────────────────────────── reusable link editor ─────────────────────────── */

const LinkListEditor: React.FC<{
  links: SiteLink[];
  onChange: (links: SiteLink[]) => void;
  emptyLabel: string;
  compact?: boolean;
}> = ({ links, onChange, emptyLabel, compact = false }) => {
  const update = (id: string, patch: Partial<SiteLink>) =>
    onChange(links.map((link) => (link.id === id ? { ...link, ...patch } : link)));

  return (
    <div className="space-y-2">
      {links.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-[11px] text-slate-400">
          {emptyLabel}
        </div>
      )}

      {links.map((link, index) => (
        <div
          key={link.id}
          className="rounded-2xl border border-slate-200 bg-slate-50/60 p-2.5 space-y-2"
        >
          <div className={compact ? 'grid grid-cols-1 sm:grid-cols-2 gap-2' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
            <Field
              label="Текст (BG)"
              value={link.labelBg}
              onChange={(value) => update(link.id, { labelBg: value })}
            />
            <Field
              label="Text (EN)"
              value={link.labelEn}
              onChange={(value) => update(link.id, { labelEn: value })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Field
              label="URL / път"
              value={link.url}
              onChange={(value) => update(link.id, { url: value })}
              placeholder="/businesses или https://..."
            />
            <IconSelect
              label="Икона"
              value={link.icon}
              onChange={(value) => update(link.id, { icon: value })}
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-0.5">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={link.isActive}
                onChange={(e) => update(link.id, { isActive: e.target.checked })}
                className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500/30"
              />
              {link.isActive ? 'Показан' : 'Скрит'}
            </label>
            <div className="flex items-center gap-1">
              <IconButton
                title="Нагоре"
                disabled={index === 0}
                onClick={() => onChange(moveItem(links, index, 'up'))}
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton
                title="Надолу"
                disabled={index === links.length - 1}
                onClick={() => onChange(moveItem(links, index, 'down'))}
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </IconButton>
              <IconButton
                title="Изтрий"
                danger
                onClick={() => onChange(links.filter((l) => l.id !== link.id))}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </IconButton>
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={() =>
          onChange([
            ...links,
            {
              id: genId('link'),
              labelBg: 'Нов линк',
              labelEn: 'New link',
              url: '/',
              isActive: true,
            },
          ])
        }
        className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 px-3 py-2 text-[11px] font-bold text-cyan-700 hover:bg-cyan-50 transition"
      >
        <Plus className="w-3.5 h-3.5" /> Добави линк
      </button>
    </div>
  );
};

/* ───────────────────────────────── main page ───────────────────────────────── */

type Tab = 'brand' | 'navigation' | 'newsletter' | 'footer';

export const AdminContentPage: React.FC = () => {
  const { isBg } = useTranslation();
  const { showToast } = useToast();
  const [content, setContent] = useState<SiteContent>(() => storage.getSiteContent());
  const [tab, setTab] = useState<Tab>('brand');
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  // Keep the editor in sync with Firestore updates coming from other admins,
  // but never overwrite unsaved local changes.
  useEffect(() => {
    const unsub = storage.subscribe(() => {
      if (!isDirty) setContent(storage.getSiteContent());
    });
    return unsub;
  }, [isDirty]);

  const dirty = (updater: (prev: SiteContent) => SiteContent) => {
    setContent((prev) => updater(prev));
    setIsDirty(true);
  };

  const patchBrand = (updates: Partial<SiteContent['brand']>) =>
    dirty((prev) => ({ ...prev, brand: { ...prev.brand, ...updates } }));
  const patchAnnouncement = (updates: Partial<SiteContent['announcement']>) =>
    dirty((prev) => ({ ...prev, announcement: { ...prev.announcement, ...updates } }));
  const patchNewsletter = (updates: Partial<SiteContent['newsletter']>) =>
    dirty((prev) => ({ ...prev, newsletter: { ...prev.newsletter, ...updates } }));
  const patchNavigation = (updates: Partial<SiteContent['navigation']>) =>
    dirty((prev) => ({ ...prev, navigation: { ...prev.navigation, ...updates } }));
  const patchFooter = (updates: Partial<FooterContent>) =>
    dirty((prev) => ({ ...prev, footer: { ...prev.footer, ...updates } }));

  const handleSave = () => {
    setIsSaving(true);
    try {
      storage.saveSiteContent(content);
      setIsDirty(false);
      showToast(
        isBg ? 'Глобалните блокове бяха запазени.' : 'Site content saved successfully.',
        'success'
      );
    } catch {
      showToast(isBg ? 'Грешка при запазване.' : 'Saving failed.', 'danger');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    setContent(storage.getSiteContent());
    setIsDirty(false);
    showToast(isBg ? 'Промените са отхвърлени.' : 'Changes discarded.', 'info');
  };

  const handleReset = () => {
    if (
      window.confirm(
        isBg
          ? 'Сигурни ли сте, че искате да възстановите фабричното съдържание на сайта?'
          : 'Restore all default site content? This cannot be undone.'
      )
    ) {
      storage.resetSiteContent();
      setContent(storage.getSiteContent());
      setIsDirty(false);
      showToast(isBg ? 'Фабричното съдържание е възстановено.' : 'Default content restored.', 'success');
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'brand', label: isBg ? 'Бранд & Лента' : 'Brand & Bar', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'navigation', label: isBg ? 'Навигация' : 'Navigation', icon: <MenuIcon className="w-4 h-4" /> },
    { id: 'newsletter', label: isBg ? 'Бюлетин' : 'Newsletter', icon: <Mail className="w-4 h-4" /> },
    { id: 'footer', label: isBg ? 'Футър' : 'Footer', icon: <PanelBottom className="w-4 h-4" /> },
  ];

  /* ── footer helpers ─────────────────────────────────────────────────────── */

  const updateColumn = (id: string, updates: Partial<FooterColumn>) =>
    patchFooter({
      columns: content.footer.columns.map((column) =>
        column.id === id ? { ...column, ...updates } : column
      ),
    });

  const moveColumn = (index: number, direction: 'up' | 'down') => {
    const reordered = moveItem(content.footer.columns, index, direction).map((column, idx) => ({
      ...column,
      order: idx + 1,
    }));
    patchFooter({ columns: reordered });
  };

  const removeColumn = (id: string) =>
    patchFooter({ columns: content.footer.columns.filter((column) => column.id !== id) });

  const addColumn = () =>
    patchFooter({
      columns: [
        ...content.footer.columns,
        {
          id: genId('col'),
          kind: 'links',
          titleBg: 'Нова колона',
          titleEn: 'New column',
          order: content.footer.columns.length + 1,
          links: [],
        },
      ],
    });

  const updateSocial = (id: string, updates: Partial<SocialLink>) =>
    patchFooter({
      socialLinks: content.footer.socialLinks.map((social) =>
        social.id === id ? { ...social, ...updates } : social
      ),
    });

  const updatePillar = (id: string, updates: Partial<TrustPillar>) =>
    patchFooter({
      trustPillars: content.footer.trustPillars.map((pillar) =>
        pillar.id === id ? { ...pillar, ...updates } : pillar
      ),
    });

  const updateCity = (id: string, updates: Partial<PopularCity>) =>
    patchNavigation({
      popularCities: content.navigation.popularCities.map((city) =>
        city.id === id ? { ...city, ...updates } : city
      ),
    });

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        <div className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <LayoutTemplate className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Глобални блокове' : 'Global Site Content'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Редактирайте логото, лентата с новини, менюто, бюлетина и целия футър.'
                      : 'Edit the logo, announcement bar, menu labels, newsletter and the entire footer.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-rose-300 text-xs font-semibold text-slate-600 hover:text-rose-600 bg-white hover:bg-rose-50/40 transition-all"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Фабрични' : 'Reset'}</span>
                </button>
                {isDirty && (
                  <button
                    type="button"
                    onClick={handleDiscard}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 transition-all"
                  >
                    {isBg ? 'Отхвърли' : 'Discard'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={isSaving || !isDirty}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-xs transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? '…' : isBg ? 'Запази промените' : 'Save changes'}</span>
                </button>
              </div>
            </div>

            {isDirty && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-[11px] font-semibold text-amber-800">
                <Info className="w-3.5 h-3.5" />
                {isBg
                  ? 'Има незапазени промени. Натиснете „Запази промените“, за да ги публикувате.'
                  : 'You have unsaved changes. Save to publish them live.'}
              </div>
            )}

            {/* Tabs */}
            <div className="mt-5 flex flex-wrap gap-2 border-b border-slate-100 -mb-1 pb-2">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
                    tab === item.id
                      ? 'border-cyan-600 text-cyan-700 bg-cyan-50/50'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* ── BRAND & ANNOUNCEMENT ────────────────────────────────────────── */}
          {tab === 'brand' && (
            <div className="space-y-6">
              <Card
                title={isBg ? 'Лого и бранд' : 'Logo & Brand'}
                icon={<Sparkles className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Логото в хедъра и футъра се сглобява от две части + градиентен акцент.'
                    : 'The header and footer logo is composed of two parts plus a gradient accent.'
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field
                    label={isBg ? 'Основна част' : 'Primary part'}
                    value={content.brand.primary}
                    onChange={(value) => patchBrand({ primary: value })}
                    hint="Event"
                  />
                  <Field
                    label={isBg ? 'Акцент (градиент)' : 'Accent (gradient)'}
                    value={content.brand.accent}
                    onChange={(value) => patchBrand({ accent: value })}
                    hint="or"
                  />
                  <Field
                    label={isBg ? 'Слоган (BG)' : 'Tagline (BG)'}
                    value={content.brand.taglineBg}
                    onChange={(value) => patchBrand({ taglineBg: value })}
                  />
                  <Field
                    label={isBg ? 'Слоган (EN)' : 'Tagline (EN)'}
                    value={content.brand.taglineEn}
                    onChange={(value) => patchBrand({ taglineEn: value })}
                  />
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 flex items-center gap-2">
                  <span className="text-xs text-slate-400">{isBg ? 'Преглед:' : 'Preview:'}</span>
                  <span className="text-xl font-black text-slate-900 tracking-tight">
                    {content.brand.primary}
                    <span className="bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500 bg-clip-text text-transparent">
                      {content.brand.accent}
                    </span>
                  </span>
                </div>
              </Card>

              <Card
                title={isBg ? 'Лента с обяви' : 'Announcement Bar'}
                icon={<Megaphone className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Тънката лента над менюто. Може да бъде изключена или скрита от посетителя.'
                    : 'The slim bar above the navbar. Can be disabled or dismissed by visitors.'
                }
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Toggle
                      checked={content.announcement.enabled}
                      onChange={(value) => patchAnnouncement({ enabled: value })}
                      label={isBg ? 'Показвай лентата' : 'Show the bar'}
                    />
                    <Toggle
                      checked={content.announcement.dismissible}
                      onChange={(value) => patchAnnouncement({ dismissible: value })}
                      label={isBg ? 'Може да се затваря' : 'Dismissible'}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block">
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">Стил</span>
                      <select
                        value={content.announcement.variant}
                        onChange={(e) =>
                          patchAnnouncement({
                            variant: e.target.value as SiteContent['announcement']['variant'],
                          })
                        }
                        className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                      >
                        <option value="gradient">Gradient (тъмен)</option>
                        <option value="dark">Dark</option>
                        <option value="light">Light</option>
                      </select>
                    </label>
                    <Field
                      label="Линк текст (BG)"
                      value={content.announcement.linkLabelBg}
                      onChange={(value) => patchAnnouncement({ linkLabelBg: value })}
                    />
                    <Field
                      label="Link label (EN)"
                      value={content.announcement.linkLabelEn}
                      onChange={(value) => patchAnnouncement({ linkLabelEn: value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field
                      label="Текст (BG)"
                      value={content.announcement.textBg}
                      onChange={(value) => patchAnnouncement({ textBg: value })}
                    />
                    <Field
                      label="Text (EN)"
                      value={content.announcement.textEn}
                      onChange={(value) => patchAnnouncement({ textEn: value })}
                    />
                  </div>

                  <Field
                    label={isBg ? 'URL на линка' : 'Link URL'}
                    value={content.announcement.linkUrl}
                    onChange={(value) => patchAnnouncement({ linkUrl: value })}
                    placeholder="/verified-partner"
                  />
                </div>
              </Card>
            </div>
          )}

          {/* ── NAVIGATION ─────────────────────────────────────────────────── */}
          {tab === 'navigation' && (
            <div className="space-y-6">
              <Card
                title={isBg ? 'Заглавия на менютата' : 'Menu Group Labels'}
                icon={<MenuIcon className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Текстовете на трите основни падащи менюта в хедъра.'
                    : 'Labels for the three main dropdown groups in the header.'
                }
              >
                <div className="space-y-3">
                  {content.navigation.groups.map((group, index) => (
                    <div
                      key={group.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end rounded-2xl border border-slate-200 bg-slate-50/60 p-3"
                    >
                      <Field
                        label={`BG · ${group.id}`}
                        value={group.labelBg}
                        onChange={(value) =>
                          patchNavigation({
                            groups: content.navigation.groups.map((g, i) =>
                              i === index ? { ...g, labelBg: value } : g
                            ),
                          })
                        }
                      />
                      <Field
                        label="EN"
                        value={group.labelEn}
                        onChange={(value) =>
                          patchNavigation({
                            groups: content.navigation.groups.map((g, i) =>
                              i === index ? { ...g, labelEn: value } : g
                            ),
                          })
                        }
                      />
                      <label className="inline-flex items-center gap-1.5 pb-2 text-[11px] font-semibold text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={group.isActive}
                          onChange={(e) =>
                            patchNavigation({
                              groups: content.navigation.groups.map((g, i) =>
                                i === index ? { ...g, isActive: e.target.checked } : g
                              ),
                            })
                          }
                          className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500/30"
                        />
                        {isBg ? 'Активно' : 'Active'}
                      </label>
                    </div>
                  ))}
                </div>
              </Card>

              <Card
                title={isBg ? 'Популярни градове' : 'Popular Cities'}
                icon={<MapPin className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Показват се в мега менюто „Открий“ и в мобилното меню.'
                    : 'Shown inside the Explore mega menu and the mobile drawer.'
                }
              >
                <div className="space-y-2">
                  {content.navigation.popularCities.map((city, index) => (
                    <div
                      key={city.id}
                      className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end rounded-2xl border border-slate-200 bg-slate-50/60 p-2.5"
                    >
                      <Field
                        label="Име (BG)"
                        value={city.nameBg}
                        onChange={(value) => updateCity(city.id, { nameBg: value })}
                      />
                      <Field
                        label="Name (EN)"
                        value={city.nameEn}
                        onChange={(value) => updateCity(city.id, { nameEn: value })}
                      />
                      <Field
                        label="Филтър (param)"
                        value={city.param}
                        onChange={(value) => updateCity(city.id, { param: value })}
                      />
                      <div className="flex items-center gap-1 pb-1">
                        <label className="inline-flex items-center gap-1.5 mr-1 text-[11px] font-semibold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={city.isActive}
                            onChange={(e) => updateCity(city.id, { isActive: e.target.checked })}
                            className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500/30"
                          />
                          {isBg ? 'Активен' : 'Active'}
                        </label>
                        <IconButton
                          title="Нагоре"
                          disabled={index === 0}
                          onClick={() =>
                            patchNavigation({
                              popularCities: moveItem(content.navigation.popularCities, index, 'up'),
                            })
                          }
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </IconButton>
                        <IconButton
                          title="Надолу"
                          disabled={index === content.navigation.popularCities.length - 1}
                          onClick={() =>
                            patchNavigation({
                              popularCities: moveItem(content.navigation.popularCities, index, 'down'),
                            })
                          }
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </IconButton>
                        <IconButton
                          title="Изтрий"
                          danger
                          onClick={() =>
                            patchNavigation({
                              popularCities: content.navigation.popularCities.filter(
                                (c) => c.id !== city.id
                              ),
                            })
                          }
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </IconButton>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      patchNavigation({
                        popularCities: [
                          ...content.navigation.popularCities,
                          {
                            id: genId('city'),
                            nameBg: 'Нов град',
                            nameEn: 'New city',
                            param: 'New city',
                            isActive: true,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 px-3 py-2 text-[11px] font-bold text-cyan-700 hover:bg-cyan-50 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Добави град
                  </button>
                </div>
              </Card>

              <Card
                title={isBg ? 'CTA блок в мега менюто' : 'Mega Menu CTA'}
                icon={<Globe2 className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Малкият промо блок „Организирате събитие?“ в менюто „Открий“.'
                    : 'The small “Planning an Event?” promo card inside the Explore menu.'
                }
              >
                <div className="space-y-4">
                  <Toggle
                    checked={content.navigation.exploreCta.isActive}
                    onChange={(value) =>
                      patchNavigation({
                        exploreCta: { ...content.navigation.exploreCta, isActive: value },
                      })
                    }
                    label={isBg ? 'Показвай CTA блока' : 'Show the CTA card'}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field
                      label="Бадж (BG)"
                      value={content.navigation.exploreCta.badgeBg}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, badgeBg: value },
                        })
                      }
                    />
                    <Field
                      label="Badge (EN)"
                      value={content.navigation.exploreCta.badgeEn}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, badgeEn: value },
                        })
                      }
                    />
                    <Field
                      label="Заглавие (BG)"
                      value={content.navigation.exploreCta.titleBg}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, titleBg: value },
                        })
                      }
                    />
                    <Field
                      label="Title (EN)"
                      value={content.navigation.exploreCta.titleEn}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, titleEn: value },
                        })
                      }
                    />
                    <Field
                      label="Текст (BG)"
                      value={content.navigation.exploreCta.textBg}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, textBg: value },
                        })
                      }
                    />
                    <Field
                      label="Text (EN)"
                      value={content.navigation.exploreCta.textEn}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, textEn: value },
                        })
                      }
                    />
                    <Field
                      label="Бутон (BG)"
                      value={content.navigation.exploreCta.buttonBg}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, buttonBg: value },
                        })
                      }
                    />
                    <Field
                      label="Button (EN)"
                      value={content.navigation.exploreCta.buttonEn}
                      onChange={(value) =>
                        patchNavigation({
                          exploreCta: { ...content.navigation.exploreCta, buttonEn: value },
                        })
                      }
                    />
                  </div>
                  <Field
                    label="URL на бутона"
                    value={content.navigation.exploreCta.buttonUrl}
                    onChange={(value) =>
                      patchNavigation({
                        exploreCta: { ...content.navigation.exploreCta, buttonUrl: value },
                      })
                    }
                    placeholder="/events/new"
                  />
                </div>
              </Card>
            </div>
          )}

          {/* ── NEWSLETTER ─────────────────────────────────────────────────── */}
          {tab === 'newsletter' && (
            <Card
              title={isBg ? 'Блок „Бюлетин“' : 'Newsletter Block'}
              icon={<Mail className="w-4 h-4" />}
              description={
                isBg
                  ? 'Големият имейл блок в началото на футъра.'
                  : 'The large email capture card at the top of the footer.'
              }
            >
              <div className="space-y-4">
                <Toggle
                  checked={content.newsletter.enabled}
                  onChange={(value) => patchNewsletter({ enabled: value })}
                  label={isBg ? 'Показвай бюлетина' : 'Show newsletter block'}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    label="Бадж (BG)"
                    value={content.newsletter.badgeBg}
                    onChange={(value) => patchNewsletter({ badgeBg: value })}
                  />
                  <Field
                    label="Badge (EN)"
                    value={content.newsletter.badgeEn}
                    onChange={(value) => patchNewsletter({ badgeEn: value })}
                  />
                  <Field
                    label="Заглавие (BG)"
                    value={content.newsletter.titleBg}
                    onChange={(value) => patchNewsletter({ titleBg: value })}
                  />
                  <Field
                    label="Title (EN)"
                    value={content.newsletter.titleEn}
                    onChange={(value) => patchNewsletter({ titleEn: value })}
                  />
                  <Field
                    label="Описание (BG)"
                    value={content.newsletter.descriptionBg}
                    onChange={(value) => patchNewsletter({ descriptionBg: value })}
                    textarea
                  />
                  <Field
                    label="Description (EN)"
                    value={content.newsletter.descriptionEn}
                    onChange={(value) => patchNewsletter({ descriptionEn: value })}
                    textarea
                  />
                  <Field
                    label="Placeholder (BG)"
                    value={content.newsletter.placeholderBg}
                    onChange={(value) => patchNewsletter({ placeholderBg: value })}
                  />
                  <Field
                    label="Placeholder (EN)"
                    value={content.newsletter.placeholderEn}
                    onChange={(value) => patchNewsletter({ placeholderEn: value })}
                  />
                  <Field
                    label="Бутон (BG)"
                    value={content.newsletter.buttonBg}
                    onChange={(value) => patchNewsletter({ buttonBg: value })}
                  />
                  <Field
                    label="Button (EN)"
                    value={content.newsletter.buttonEn}
                    onChange={(value) => patchNewsletter({ buttonEn: value })}
                  />
                  <Field
                    label="Успех (BG)"
                    value={content.newsletter.successBg}
                    onChange={(value) => patchNewsletter({ successBg: value })}
                    textarea
                  />
                  <Field
                    label="Success (EN)"
                    value={content.newsletter.successEn}
                    onChange={(value) => patchNewsletter({ successEn: value })}
                    textarea
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Field
                    label="Trust 1 (BG)"
                    value={content.newsletter.trustLine1Bg}
                    onChange={(value) => patchNewsletter({ trustLine1Bg: value })}
                  />
                  <Field
                    label="Trust 1 (EN)"
                    value={content.newsletter.trustLine1En}
                    onChange={(value) => patchNewsletter({ trustLine1En: value })}
                  />
                  <Field
                    label="Trust 2 (BG)"
                    value={content.newsletter.trustLine2Bg}
                    onChange={(value) => patchNewsletter({ trustLine2Bg: value })}
                  />
                  <Field
                    label="Trust 2 (EN)"
                    value={content.newsletter.trustLine2En}
                    onChange={(value) => patchNewsletter({ trustLine2En: value })}
                  />
                  <Field
                    label="Trust 3 (BG)"
                    value={content.newsletter.trustLine3Bg}
                    onChange={(value) => patchNewsletter({ trustLine3Bg: value })}
                  />
                  <Field
                    label="Trust 3 (EN)"
                    value={content.newsletter.trustLine3En}
                    onChange={(value) => patchNewsletter({ trustLine3En: value })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field
                    label="Правен текст (BG)"
                    value={content.newsletter.legalBg}
                    onChange={(value) => patchNewsletter({ legalBg: value })}
                  />
                  <Field
                    label="Legal (EN)"
                    value={content.newsletter.legalEn}
                    onChange={(value) => patchNewsletter({ legalEn: value })}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* ── FOOTER ─────────────────────────────────────────────────────── */}
          {tab === 'footer' && (
            <div className="space-y-6">
              <Card
                title={isBg ? 'Основна информация' : 'Footer Identity'}
                icon={<PanelBottom className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Бранд описание, статус, контакти и кредит за разработчика.'
                    : 'Brand description, status, contact details and developer credit.'
                }
              >
                <div className="space-y-4">
                  <Toggle
                    checked={content.footer.enabled}
                    onChange={(value) => patchFooter({ enabled: value })}
                    label={isBg ? 'Показвай футъра' : 'Show the footer'}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field
                      label="Описание (BG)"
                      value={content.footer.brandDescriptionBg}
                      onChange={(value) => patchFooter({ brandDescriptionBg: value })}
                      textarea
                    />
                    <Field
                      label="Description (EN)"
                      value={content.footer.brandDescriptionEn}
                      onChange={(value) => patchFooter({ brandDescriptionEn: value })}
                      textarea
                    />
                    <Field
                      label="Статус (BG)"
                      value={content.footer.statusBg}
                      onChange={(value) => patchFooter({ statusBg: value })}
                    />
                    <Field
                      label="Status (EN)"
                      value={content.footer.statusEn}
                      onChange={(value) => patchFooter({ statusEn: value })}
                    />
                    <Field
                      label="Имейл за контакт"
                      value={content.footer.contactEmail}
                      onChange={(value) => patchFooter({ contactEmail: value })}
                      type="email"
                    />
                    <Field
                      label="Телефон за контакт"
                      value={content.footer.contactPhone}
                      onChange={(value) => patchFooter({ contactPhone: value })}
                    />
                    <Field
                      label="Работно време (BG)"
                      value={content.footer.contactHoursBg}
                      onChange={(value) => patchFooter({ contactHoursBg: value })}
                    />
                    <Field
                      label="Hours (EN)"
                      value={content.footer.contactHoursEn}
                      onChange={(value) => patchFooter({ contactHoursEn: value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Field
                      label="Developer label (BG)"
                      value={content.footer.developerLabelBg}
                      onChange={(value) => patchFooter({ developerLabelBg: value })}
                    />
                    <Field
                      label="Developer label (EN)"
                      value={content.footer.developerLabelEn}
                      onChange={(value) => patchFooter({ developerLabelEn: value })}
                    />
                    <Field
                      label="Developer име"
                      value={content.footer.developerName}
                      onChange={(value) => patchFooter({ developerName: value })}
                    />
                    <Field
                      label="Developer URL"
                      value={content.footer.developerUrl}
                      onChange={(value) => patchFooter({ developerUrl: value })}
                      className="sm:col-span-2"
                    />
                    <Field
                      label="Copyright (BG)"
                      value={content.footer.copyrightBg}
                      onChange={(value) => patchFooter({ copyrightBg: value })}
                      hint="Използвайте {year} за текущата година."
                    />
                    <Field
                      label="Copyright (EN)"
                      value={content.footer.copyrightEn}
                      onChange={(value) => patchFooter({ copyrightEn: value })}
                      className="sm:col-span-2"
                      hint="Use {year} for the current year."
                    />
                  </div>

                  <Toggle
                    checked={content.footer.languageSwitcherEnabled}
                    onChange={(value) => patchFooter({ languageSwitcherEnabled: value })}
                    label={isBg ? 'Показвай избор на език във футъра' : 'Show language switcher in footer'}
                  />
                </div>
              </Card>

              {/* Footer columns */}
              <Card
                title={isBg ? 'Колони с линкове' : 'Footer Columns'}
                icon={<LinkIcon className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Подреждайте колоните и редактирайте всеки линк, икона и URL.'
                    : 'Reorder columns and edit every link, icon and URL.'
                }
              >
                <div className="space-y-4">
                  {[...content.footer.columns]
                    .sort((a, b) => a.order - b.order)
                    .map((column, index, sorted) => (
                      <div key={column.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3.5">
                        <div className="flex flex-wrap items-end gap-2 mb-3">
                          <Field
                            label="Заглавие (BG)"
                            value={column.titleBg}
                            onChange={(value) => updateColumn(column.id, { titleBg: value })}
                            className="flex-1 min-w-[140px]"
                          />
                          <Field
                            label="Title (EN)"
                            value={column.titleEn}
                            onChange={(value) => updateColumn(column.id, { titleEn: value })}
                            className="flex-1 min-w-[140px]"
                          />
                          <label className="block">
                            <span className="block text-[11px] font-bold text-slate-600 mb-1">Тип</span>
                            <select
                              value={column.kind}
                              onChange={(e) =>
                                updateColumn(column.id, {
                                  kind: e.target.value as FooterColumn['kind'],
                                })
                              }
                              className="px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                            >
                              <option value="links">Линкове</option>
                              <option value="categories">Категории</option>
                            </select>
                          </label>
                          <div className="flex items-center gap-1 pb-0.5">
                            <IconButton
                              title="Нагоре"
                              disabled={index === 0}
                              onClick={() => moveColumn(index, 'up')}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </IconButton>
                            <IconButton
                              title="Надолу"
                              disabled={index === sorted.length - 1}
                              onClick={() => moveColumn(index, 'down')}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </IconButton>
                            <IconButton
                              title="Изтрий колоната"
                              danger
                              onClick={() => removeColumn(column.id)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </IconButton>
                          </div>
                        </div>

                        {column.kind === 'categories' ? (
                          <p className="rounded-xl border border-dashed border-slate-200 bg-white/70 px-3 py-2 text-[11px] text-slate-500">
                            {isBg
                              ? 'Тази колона автоматично показва първите 6 категории от CMS.'
                              : 'This column automatically renders the first 6 CMS categories.'}
                          </p>
                        ) : (
                          <LinkListEditor
                            links={column.links}
                            onChange={(links) => updateColumn(column.id, { links })}
                            emptyLabel={isBg ? 'Няма линкове в тази колона.' : 'No links in this column yet.'}
                          />
                        )}
                      </div>
                    ))}

                  <button
                    type="button"
                    onClick={addColumn}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 px-3 py-2 text-[11px] font-bold text-cyan-700 hover:bg-cyan-50 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Добави колона
                  </button>
                </div>
              </Card>

              {/* Social links */}
              <Card
                title={isBg ? 'Социални мрежи' : 'Social Links'}
                icon={<Globe2 className="w-4 h-4" />}
              >
                <div className="space-y-2">
                  {content.footer.socialLinks.map((social) => (
                    <div
                      key={social.id}
                      className="grid grid-cols-1 sm:grid-cols-[150px_1fr_auto_auto] gap-2 items-end rounded-2xl border border-slate-200 bg-slate-50/60 p-2.5"
                    >
                      <label className="block">
                        <span className="block text-[11px] font-bold text-slate-600 mb-1">Мрежа</span>
                        <select
                          value={social.platform}
                          onChange={(e) =>
                            updateSocial(social.id, {
                              platform: e.target.value as SocialPlatform,
                            })
                          }
                          className="w-full px-2.5 py-2 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                        >
                          <option value="instagram">Instagram</option>
                          <option value="facebook">Facebook</option>
                          <option value="linkedin">LinkedIn</option>
                          <option value="youtube">YouTube</option>
                          <option value="twitter">X / Twitter</option>
                          <option value="tiktok">TikTok</option>
                        </select>
                      </label>
                      <Field
                        label="URL"
                        value={social.url}
                        onChange={(value) => updateSocial(social.id, { url: value })}
                        placeholder="https://..."
                      />
                      <label className="inline-flex items-center gap-1.5 pb-2 text-[11px] font-semibold text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={social.isActive}
                          onChange={(e) => updateSocial(social.id, { isActive: e.target.checked })}
                          className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500/30"
                        />
                        {isBg ? 'Активен' : 'Active'}
                      </label>
                      <div className="pb-0.5">
                        <IconButton
                          title="Изтрий"
                          danger
                          onClick={() =>
                            patchFooter({
                              socialLinks: content.footer.socialLinks.filter(
                                (s) => s.id !== social.id
                              ),
                            })
                          }
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </IconButton>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      patchFooter({
                        socialLinks: [
                          ...content.footer.socialLinks,
                          {
                            id: genId('social'),
                            platform: 'instagram',
                            url: 'https://instagram.com',
                            isActive: true,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 px-3 py-2 text-[11px] font-bold text-cyan-700 hover:bg-cyan-50 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Добави мрежа
                  </button>
                </div>
              </Card>

              {/* Trust pillars */}
              <Card
                title={isBg ? 'Доверие & сигурност' : 'Trust Pillars'}
                icon={<ShieldCheck className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Плочките с икони под колоните във футъра.'
                    : 'The icon cards below the footer columns.'
                }
              >
                <div className="space-y-3">
                  <Toggle
                    checked={content.footer.trustPillarsEnabled}
                    onChange={(value) => patchFooter({ trustPillarsEnabled: value })}
                    label={isBg ? 'Показвай плочките' : 'Show trust pillars'}
                  />

                  {content.footer.trustPillars.map((pillar, index) => (
                    <div
                      key={pillar.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50/60 p-3 space-y-2"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[150px_1fr_1fr] gap-2">
                        <IconSelect
                          label="Икона"
                          value={pillar.icon}
                          onChange={(value) => updatePillar(pillar.id, { icon: value })}
                        />
                        <Field
                          label="Заглавие (BG)"
                          value={pillar.titleBg}
                          onChange={(value) => updatePillar(pillar.id, { titleBg: value })}
                        />
                        <Field
                          label="Title (EN)"
                          value={pillar.titleEn}
                          onChange={(value) => updatePillar(pillar.id, { titleEn: value })}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <Field
                          label="Подтекст (BG)"
                          value={pillar.subtitleBg}
                          onChange={(value) => updatePillar(pillar.id, { subtitleBg: value })}
                        />
                        <Field
                          label="Subtitle (EN)"
                          value={pillar.subtitleEn}
                          onChange={(value) => updatePillar(pillar.id, { subtitleEn: value })}
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={pillar.isActive}
                            onChange={(e) =>
                              updatePillar(pillar.id, { isActive: e.target.checked })
                            }
                            className="rounded border-slate-300 text-cyan-600 focus:ring-cyan-500/30"
                          />
                          {isBg ? 'Активна' : 'Active'}
                        </label>
                        <div className="flex items-center gap-1">
                          <IconButton
                            title="Нагоре"
                            disabled={index === 0}
                            onClick={() =>
                              patchFooter({
                                trustPillars: moveItem(content.footer.trustPillars, index, 'up'),
                              })
                            }
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </IconButton>
                          <IconButton
                            title="Надолу"
                            disabled={index === content.footer.trustPillars.length - 1}
                            onClick={() =>
                              patchFooter({
                                trustPillars: moveItem(content.footer.trustPillars, index, 'down'),
                              })
                            }
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </IconButton>
                          <IconButton
                            title="Изтрий"
                            danger
                            onClick={() =>
                              patchFooter({
                                trustPillars: content.footer.trustPillars.filter(
                                  (p) => p.id !== pillar.id
                                ),
                              })
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </IconButton>
                        </div>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      patchFooter({
                        trustPillars: [
                          ...content.footer.trustPillars,
                          {
                            id: genId('trust'),
                            icon: 'shield-check',
                            titleBg: 'Нова плочка',
                            titleEn: 'New pillar',
                            subtitleBg: 'Подтекст',
                            subtitleEn: 'Subtitle',
                            isActive: true,
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 px-3 py-2 text-[11px] font-bold text-cyan-700 hover:bg-cyan-50 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Добави плочка
                  </button>
                </div>
              </Card>

              {/* Legal links */}
              <Card
                title={isBg ? 'Правни линкове' : 'Legal Links'}
                icon={<Check className="w-4 h-4" />}
                description={
                  isBg
                    ? 'Линковете в най-долния ред на футъра.'
                    : 'The links in the very bottom row of the footer.'
                }
              >
                <LinkListEditor
                  links={content.footer.legalLinks}
                  onChange={(links) => patchFooter({ legalLinks: links })}
                  emptyLabel={isBg ? 'Няма правни линкове.' : 'No legal links yet.'}
                />
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
