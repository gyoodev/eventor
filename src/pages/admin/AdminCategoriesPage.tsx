import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { Category, NavMenuItem } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { 
  Layers, 
  Menu as MenuIcon, 
  Search, 
  Plus, 
  RotateCcw, 
  Pencil, 
  Trash2, 
  Check, 
  X, 
  Info, 
  Tag, 
  Sparkles, 
  Upload, 
  Globe, 
  Link as LinkIcon, 
  Hash, 
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon
} from 'lucide-react';

export const AdminCategoriesPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'categories' | 'navigation'>('categories');
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [navMenu, setNavMenu] = useState<NavMenuItem[]>(() => storage.getNavigationMenu());

  // Category State
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catNameBg, setCatNameBg] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catIcon, setCatIcon] = useState('bi-stars');
  const [catImage, setCatImage] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80');
  const [catDescBg, setCatDescBg] = useState('');
  const [catDescEn, setCatDescEn] = useState('');
  const [catCount, setCatCount] = useState(10);
  const [categorySearch, setCategorySearch] = useState('');

  // Nav Menu State
  const [isAddingNav, setIsAddingNav] = useState(false);
  const [editingNav, setEditingNav] = useState<NavMenuItem | null>(null);
  const [navGroup, setNavGroup] = useState<'planning' | 'business' | 'explore'>('planning');
  const [navLabelBg, setNavLabelBg] = useState('');
  const [navLabelEn, setNavLabelEn] = useState('');
  const [navSubtextBg, setNavSubtextBg] = useState('');
  const [navSubtextEn, setNavSubtextEn] = useState('');
  const [navPath, setNavPath] = useState('');
  const [navIcon, setNavIcon] = useState('bi-link-45deg');
  const [navBadge, setNavBadge] = useState('');
  const [navOrder, setNavOrder] = useState(1);
  const [navIsActive, setNavIsActive] = useState(true);

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setCategories(storage.getCategories());
      setNavMenu(storage.getNavigationMenu());
    });
    return unsub;
  }, []);

  // --- Category Handlers ---
  const handleOpenAddCategory = () => {
    setCatNameBg('');
    setCatNameEn('');
    setCatSlug('');
    setCatIcon('bi-stars');
    setCatImage('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80');
    setCatDescBg('');
    setCatDescEn('');
    setCatCount(10);
    setIsAddingCategory(true);
  };

  const handleSaveAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catNameBg.trim() && !catNameEn.trim()) {
      showToast(isBg ? 'Въведете заглавие на категорията' : 'Enter category name', 'danger');
      return;
    }

    const titleEn = catNameEn.trim() || catNameBg.trim();
    const titleBg = catNameBg.trim() || catNameEn.trim();
    const slug = (catSlug.trim() || titleEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')) || `cat-${Date.now()}`;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: titleEn,
      nameBg: titleBg,
      nameEn: titleEn,
      slug,
      icon: catIcon.trim() || 'bi-stars',
      image: catImage.trim(),
      description: catDescEn.trim() || catDescBg.trim() || 'Professional event services',
      descriptionBg: catDescBg.trim() || catDescEn.trim() || 'Професионални събитийни услуги',
      descriptionEn: catDescEn.trim() || catDescBg.trim() || 'Professional event services',
      itemCount: Number(catCount) || 1,
    };

    storage.saveCategory(newCat);
    showToast(
      isBg
        ? `Категорията "${titleBg}" беше създадена и синхронизирана!`
        : `Category "${titleEn}" created and synced!`,
      'success'
    );
    setIsAddingCategory(false);
  };

  const handleSaveCategoryEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (!editingCategory.name.trim() && !editingCategory.nameBg?.trim()) {
      showToast(isBg ? 'Заглавието не може да бъде празно' : 'Title cannot be empty', 'danger');
      return;
    }

    const updated: Category = {
      ...editingCategory,
      nameBg: editingCategory.nameBg?.trim() || editingCategory.name,
      nameEn: editingCategory.nameEn?.trim() || editingCategory.name,
      descriptionBg: editingCategory.descriptionBg?.trim() || editingCategory.description,
      descriptionEn: editingCategory.descriptionEn?.trim() || editingCategory.description,
    };

    storage.saveCategory(updated);
    showToast(
      isBg
        ? `Категорията "${updated.nameBg || updated.name}" беше успешно обновена!`
        : `Category "${updated.nameEn || updated.name}" was updated successfully!`,
      'success'
    );
    setEditingCategory(null);
  };

  const handleDeleteCategory = (cat: Category) => {
    const displayName = isBg ? (cat.nameBg || cat.name) : (cat.nameEn || cat.name);
    if (
      window.confirm(
        isBg
          ? `Сигурни ли сте, че искате да изтриете категорията "${displayName}"?`
          : `Are you sure you want to delete category "${displayName}"?`
      )
    ) {
      storage.deleteCategory(cat.id);
      showToast(
        isBg ? `Категорията "${displayName}" беше изтрита.` : `Category "${displayName}" deleted.`,
        'info'
      );
    }
  };

  const handleResetCategories = () => {
    if (
      window.confirm(
        isBg
          ? 'Сигурни ли сте, че искате да възстановите всички фабрични категории?'
          : 'Are you sure you want to reset all categories to defaults?'
      )
    ) {
      storage.resetCategories();
      showToast(
        isBg ? 'Категориите са възстановени по подразбиране.' : 'Categories reset to defaults.',
        'success'
      );
    }
  };

  // --- Navigation Menu Handlers ---
  const handleOpenAddNav = () => {
    setNavGroup('planning');
    setNavLabelBg('');
    setNavLabelEn('');
    setNavSubtextBg('');
    setNavSubtextEn('');
    setNavPath('/tools');
    setNavIcon('bi-calculator-fill');
    setNavBadge('');
    setNavOrder(navMenu.length + 1);
    setNavIsActive(true);
    setIsAddingNav(true);
  };

  const handleSaveAddNav = (e: React.FormEvent) => {
    e.preventDefault();
    if (!navLabelBg.trim() && !navLabelEn.trim()) {
      showToast(isBg ? 'Въведете заглавие на бутона' : 'Enter button title', 'danger');
      return;
    }
    if (!navPath.trim()) {
      showToast(isBg ? 'Въведете целеви URL път' : 'Enter target URL path', 'danger');
      return;
    }

    const newItem: NavMenuItem = {
      id: `nav-${Date.now()}`,
      group: navGroup,
      labelBg: navLabelBg.trim() || navLabelEn.trim(),
      labelEn: navLabelEn.trim() || navLabelBg.trim(),
      subtextBg: navSubtextBg.trim(),
      subtextEn: navSubtextEn.trim(),
      path: navPath.trim(),
      icon: navIcon.trim() || 'bi-link-45deg',
      badge: navBadge.trim() || undefined,
      order: Number(navOrder) || 1,
      isActive: navIsActive,
    };

    storage.saveNavMenuItem(newItem);
    showToast(
      isBg
        ? `Бутонът "${newItem.labelBg}" беше добавен в навигацията!`
        : `Navigation button "${newItem.labelEn}" added!`,
      'success'
    );
    setIsAddingNav(false);
  };

  const handleSaveNavEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNav) return;
    if (!editingNav.labelBg.trim() && !editingNav.labelEn.trim()) {
      showToast(isBg ? 'Заглавието е задължително' : 'Label is required', 'danger');
      return;
    }

    storage.saveNavMenuItem(editingNav);
    showToast(
      isBg
        ? `Бутонът "${editingNav.labelBg}" беше обновен!`
        : `Menu item "${editingNav.labelEn}" updated!`,
      'success'
    );
    setEditingNav(null);
  };

  const handleDeleteNav = (item: NavMenuItem) => {
    const name = isBg ? item.labelBg : item.labelEn;
    if (
      window.confirm(
        isBg
          ? `Сигурни ли сте, че искате да изтриете "${name}" от навигационното меню?`
          : `Are you sure you want to delete "${name}" from navigation?`
      )
    ) {
      storage.deleteNavMenuItem(item.id);
      showToast(
        isBg ? `Елементът "${name}" беше изтрит.` : `Menu item "${name}" deleted.`,
        'info'
      );
    }
  };

  const handleToggleNavActive = (item: NavMenuItem) => {
    const updated = { ...item, isActive: !item.isActive };
    storage.saveNavMenuItem(updated);
  };

  const handleResetNavMenu = () => {
    if (
      window.confirm(
        isBg
          ? 'Сигурни ли сте, че искате да възстановите фабричното навигационно меню?'
          : 'Are you sure you want to restore the default navigation menu?'
      )
    ) {
      storage.resetNavigationMenu();
      showToast(
        isBg ? 'Навигационното меню беше възстановено.' : 'Navigation menu reset to defaults.',
        'success'
      );
    }
  };

  const filteredCategories = categories.filter((c) => {
    const q = categorySearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      (c.nameBg && c.nameBg.toLowerCase().includes(q)) ||
      (c.slug && c.slug.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          {/* Header Card */}
          <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    {isBg ? 'Категории & Меню CMS' : 'Categories & Navigation CMS'}
                  </h1>
                  <p className="text-sm text-slate-500">
                    {isBg
                      ? 'Пълен контрол над събитийните категории, преводите и всички падащи бутони в главното меню.'
                      : 'Full editorial control over marketplace categories, bilingual labels, and dynamic navbar links.'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {activeTab === 'categories' ? (
                  <>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 transition-all"
                      onClick={handleResetCategories}
                      title={isBg ? 'Възстанови фабрични категории' : 'Reset default categories'}
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>{isBg ? 'Фабрични категории' : 'Reset Defaults'}</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 shadow-xs transition-all active:scale-95"
                      onClick={handleOpenAddCategory}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isBg ? 'Добави категория' : 'Add Category'}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 transition-all"
                      onClick={handleResetNavMenu}
                      title={isBg ? 'Възстанови фабрично меню' : 'Reset default menu'}
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                      <span>{isBg ? 'Фабрично меню' : 'Reset Menu'}</span>
                    </button>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 shadow-xs transition-all active:scale-95"
                      onClick={handleOpenAddNav}
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isBg ? 'Нов бутон в менюто' : 'Add Nav Item'}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-2 border-b border-slate-100 -mb-6 pb-2">
              <button
                type="button"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
                  activeTab === 'categories'
                    ? 'border-cyan-600 text-cyan-700 bg-cyan-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
                onClick={() => setActiveTab('categories')}
              >
                <Tag className="w-4 h-4" />
                <span>{isBg ? 'Категории на услугите' : 'Service Categories'}</span>
                <span className="ml-1 px-2 py-0.5 rounded-full text-2xs bg-cyan-100 text-cyan-800 font-semibold">
                  {categories.length}
                </span>
              </button>

              <button
                type="button"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-t-xl text-xs font-bold transition-all border-b-2 ${
                  activeTab === 'navigation'
                    ? 'border-teal-600 text-teal-700 bg-teal-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'
                }`}
                onClick={() => setActiveTab('navigation')}
              >
                <MenuIcon className="w-4 h-4" />
                <span>{isBg ? 'Навигационно меню CMS' : 'Navigation Menu CMS'}</span>
                <span className="ml-1 px-2 py-0.5 rounded-full text-2xs bg-teal-100 text-teal-800 font-semibold">
                  {navMenu.length}
                </span>
              </button>
            </div>
          </div>

          {/* TAB 1: CATEGORIES CMS */}
          {activeTab === 'categories' && (
            <>
              {/* Search Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <div className="relative max-w-sm w-full">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 shadow-2xs placeholder:text-slate-400 transition-all"
                    placeholder={isBg ? 'Търсене на категория по име или слуг...' : 'Search categories...'}
                    value={categorySearch}
                    onChange={(e) => setCategorySearch(e.target.value)}
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {isBg ? `Намерени: ${filteredCategories.length} категории` : `Showing ${filteredCategories.length} categories`}
                </span>
              </div>

              {/* Add Category Form Card */}
              {isAddingCategory && (
                <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-cyan-500/30 mb-8 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center">
                        <Plus className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {isBg ? 'Създаване на нова категория' : 'Create New Category'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                      onClick={() => setIsAddingCategory(false)}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveAddCategory}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Заглавие (Български) *' : 'Title (Bulgarian) *'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catNameBg}
                          onChange={(e) => setCatNameBg(e.target.value)}
                          placeholder={isBg ? 'напр. Дрон шоу & Пиротехника' : 'e.g. Drone Light Shows'}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Заглавие (English)' : 'Title (English)'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catNameEn}
                          onChange={(e) => setCatNameEn(e.target.value)}
                          placeholder="e.g. Drone Shows & Pyrotechnics"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'URL слуг (slug)' : 'URL Slug'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catSlug}
                          onChange={(e) => setCatSlug(e.target.value)}
                          placeholder="drone-shows"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Брой изпълнители' : 'Listed Providers'}
                        </label>
                        <input
                          type="number"
                          min="1"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catCount}
                          onChange={(e) => setCatCount(parseInt(e.target.value, 10) || 1)}
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'URL на снимка за корица *' : 'Cover Photo URL *'}
                        </label>
                        <input
                          type="url"
                          className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catImage}
                          onChange={(e) => setCatImage(e.target.value)}
                          required
                        />
                        {catImage && (
                          <img
                            src={catImage}
                            alt="Preview"
                            className="mt-2.5 h-28 w-full object-cover rounded-xl border border-slate-200"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Описание (Български)' : 'Description (Bulgarian)'}
                        </label>
                        <textarea
                          rows={3}
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catDescBg}
                          onChange={(e) => setCatDescBg(e.target.value)}
                          placeholder={isBg ? 'Кратко привлекателно описание...' : 'Short description...'}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Описание (English)' : 'Description (English)'}
                        </label>
                        <textarea
                          rows={3}
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={catDescEn}
                          onChange={(e) => setCatDescEn(e.target.value)}
                          placeholder="Short summary in English..."
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 mt-5 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                        onClick={() => setIsAddingCategory(false)}
                      >
                        {isBg ? 'Отказ' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 rounded-xl shadow-xs transition-all active:scale-95"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isBg ? 'Запази и публикувай' : 'Save & Publish'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Categories Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCategories.map((c) => {
                  const title = isBg ? (c.nameBg || c.name) : (c.nameEn || c.name);
                  const desc = isBg ? (c.descriptionBg || c.description) : (c.descriptionEn || c.description);

                  return (
                    <div
                      key={c.id}
                      className="group bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden flex flex-col hover:shadow-md hover:border-slate-300 transition-all"
                    >
                      <div className="relative h-36 w-full overflow-hidden bg-slate-100">
                        <img
                          src={c.image}
                          alt={title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
                        
                        {/* Overlay Action Buttons */}
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            className="p-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-700 hover:text-cyan-600 shadow-sm backdrop-blur-xs transition-all"
                            title={isBg ? 'Редактирай' : 'Edit'}
                            onClick={() => setEditingCategory({ ...c })}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            className="p-1.5 rounded-xl bg-white/90 hover:bg-white text-slate-700 hover:text-rose-600 shadow-sm backdrop-blur-xs transition-all"
                            title={isBg ? 'Изтрий' : 'Delete'}
                            onClick={() => handleDeleteCategory(c)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Category Badge */}
                        <div className="absolute bottom-2.5 left-3">
                          <span className="px-2.5 py-0.5 rounded-full text-2xs font-mono font-medium bg-white/90 text-slate-800 backdrop-blur-xs shadow-2xs">
                            /{c.slug}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-bold text-slate-900 text-base mb-1 truncate">{title}</h3>
                          {c.nameEn && c.nameBg && (
                            <p className="text-2xs font-mono text-slate-400 mb-2">EN: {c.nameEn}</p>
                          )}
                          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                            {desc}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-500">
                          <span className="font-medium text-slate-600">
                            {c.itemCount || 10}+ {isBg ? 'изпълнители' : 'vendors'}
                          </span>
                          <button
                            type="button"
                            className="text-xs font-semibold text-cyan-600 hover:text-cyan-700 transition-colors"
                            onClick={() => setEditingCategory({ ...c })}
                          >
                            {isBg ? 'Редакция' : 'Edit'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* TAB 2: NAVIGATION MENU CMS */}
          {activeTab === 'navigation' && (
            <>
              {/* Notice Banner */}
              <div className="rounded-2xl bg-cyan-50/60 border border-cyan-200/80 p-4 mb-6 flex items-start gap-3">
                <Info className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-cyan-950">
                    {isBg ? 'Динамично меню в реално време:' : 'Real-time dynamic menu:'}
                  </span>{' '}
                  {isBg
                    ? 'Всички промени тук се отразяват директно в падащите менюта на навигатора (Планиране, За бизнеса, Открий). Можете да добавяте нови страници, баджове (напр. "Ново", "PRO") и да управлявате видимостта.'
                    : 'Changes made here directly control navbar dropdown groups (Planning, Business, Explore). You can add new links, badges, reorder items, and toggle visibility.'}
                </div>
              </div>

              {/* Add Nav Item Card */}
              {isAddingNav && (
                <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-teal-500/30 mb-8 animate-in fade-in zoom-in-95 duration-150">
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                        <Plus className="w-4 h-4" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base">
                        {isBg ? 'Добавяне на нов елемент в навигацията' : 'Add New Navigation Menu Item'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                      onClick={() => setIsAddingNav(false)}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveAddNav}>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Група в менюто *' : 'Menu Group *'}
                        </label>
                        <select
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navGroup}
                          onChange={(e) => setNavGroup(e.target.value as any)}
                        >
                          <option value="planning">{isBg ? 'Планиране (Planning)' : 'Planning'}</option>
                          <option value="business">{isBg ? 'За бизнеса (Business)' : 'Business'}</option>
                          <option value="explore">{isBg ? 'Открий (Explore)' : 'Explore'}</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Заглавие (Български) *' : 'Label (Bulgarian) *'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navLabelBg}
                          onChange={(e) => setNavLabelBg(e.target.value)}
                          placeholder={isBg ? 'напр. Инструменти и Бюджети' : 'e.g. Planning Tools'}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Заглавие (English)' : 'Label (English)'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navLabelEn}
                          onChange={(e) => setNavLabelEn(e.target.value)}
                          placeholder="e.g. Tools & Budgets"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Подтекст (Български)' : 'Subtext (Bulgarian)'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navSubtextBg}
                          onChange={(e) => setNavSubtextBg(e.target.value)}
                          placeholder={isBg ? 'Калкулатор за бюджет и график' : 'Budget tracker & timeline guide'}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Подтекст (English)' : 'Subtext (English)'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navSubtextEn}
                          onChange={(e) => setNavSubtextEn(e.target.value)}
                          placeholder="Interactive planning checklists"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Път на линка (Path) *' : 'Route Path *'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navPath}
                          onChange={(e) => setNavPath(e.target.value)}
                          placeholder="/tools"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Бадж (Badge)' : 'Badge (Optional)'}
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navBadge}
                          onChange={(e) => setNavBadge(e.target.value)}
                          placeholder="Ново / PRO"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {isBg ? 'Позиция / Ред' : 'Sort Order'}
                        </label>
                        <input
                          type="number"
                          min="1"
                          className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                          value={navOrder}
                          onChange={(e) => setNavOrder(parseInt(e.target.value, 10) || 1)}
                        />
                      </div>

                      <div className="flex items-center pt-6">
                        <label className="relative inline-flex items-center cursor-pointer gap-2.5">
                          <input
                            type="checkbox"
                            checked={navIsActive}
                            onChange={(e) => setNavIsActive(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-500"></div>
                          <span className="text-xs font-semibold text-slate-700">
                            {isBg ? 'Активен статус' : 'Active'}
                          </span>
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2.5 mt-5 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                        onClick={() => setIsAddingNav(false)}
                      >
                        {isBg ? 'Отказ' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 rounded-xl shadow-xs transition-all active:scale-95"
                      >
                        <Check className="w-4 h-4" />
                        <span>{isBg ? 'Добави в менюто' : 'Add to Navigation'}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Grouped Nav Lists */}
              <div className="space-y-6">
                {(['planning', 'business', 'explore'] as const).map((groupKey) => {
                  const groupItems = navMenu.filter((i) => i.group === groupKey);
                  const groupTitle =
                    groupKey === 'planning'
                      ? isBg ? 'Падащо меню: Планиране' : 'Dropdown: Planning'
                      : groupKey === 'business'
                      ? isBg ? 'Падащо меню: За бизнеса' : 'Dropdown: Business'
                      : isBg ? 'Падащо меню: Открий' : 'Dropdown: Explore';

                  const badgeColor =
                    groupKey === 'planning'
                      ? 'bg-cyan-50 text-cyan-700 border-cyan-200/70'
                      : groupKey === 'business'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                      : 'bg-indigo-50 text-indigo-700 border-indigo-200/70';

                  return (
                    <div
                      key={groupKey}
                      className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 overflow-hidden"
                    >
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-2xs font-bold uppercase tracking-wider border ${badgeColor}`}>
                            {groupKey}
                          </span>
                          <h3 className="font-bold text-slate-900 text-sm">{groupTitle}</h3>
                        </div>
                        <span className="text-xs text-slate-400">
                          {groupItems.length} {isBg ? 'елемента' : 'items'}
                        </span>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="text-slate-400 uppercase font-semibold text-2xs border-b border-slate-100 pb-2">
                              <th className="py-2 px-3 w-10">#</th>
                              <th className="py-2 px-3">{isBg ? 'Елемент' : 'Item'}</th>
                              <th className="py-2 px-3">{isBg ? 'Подтекст' : 'Subtext'}</th>
                              <th className="py-2 px-3">{isBg ? 'Маршрут' : 'Route'}</th>
                              <th className="py-2 px-3">{isBg ? 'Бадж' : 'Badge'}</th>
                              <th className="py-2 px-3 text-center">{isBg ? 'Статус' : 'Status'}</th>
                              <th className="py-2 px-3 text-right">{isBg ? 'Действия' : 'Actions'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {groupItems.map((item) => (
                              <tr
                                key={item.id}
                                className={`hover:bg-slate-50/70 transition-colors ${
                                  !item.isActive ? 'opacity-50' : ''
                                }`}
                              >
                                <td className="py-3 px-3 font-mono text-slate-400 font-medium">
                                  {item.order}
                                </td>
                                <td className="py-3 px-3">
                                  <div>
                                    <span className="font-semibold text-slate-900 block">{item.labelBg}</span>
                                    {item.labelEn && item.labelEn !== item.labelBg && (
                                      <span className="text-2xs text-slate-400 font-mono">EN: {item.labelEn}</span>
                                    )}
                                  </div>
                                </td>
                                <td className="py-3 px-3 max-w-[200px] truncate text-slate-500">
                                  {isBg ? item.subtextBg : item.subtextEn || item.subtextBg}
                                </td>
                                <td className="py-3 px-3">
                                  <span className="px-2 py-0.5 font-mono text-2xs bg-slate-100 text-slate-700 rounded-md border border-slate-200">
                                    {item.path}
                                  </span>
                                </td>
                                <td className="py-3 px-3 whitespace-nowrap">
                                  {item.badge ? (
                                    <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-rose-50 text-rose-700 border border-rose-200/70">
                                      {item.badge}
                                    </span>
                                  ) : (
                                    <span className="text-slate-300">—</span>
                                  )}
                                </td>
                                <td className="py-3 px-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleNavActive(item)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-2xs font-semibold transition-all ${
                                      item.isActive
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                        : 'bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200'
                                    }`}
                                  >
                                    {item.isActive ? (
                                      <>
                                        <Eye className="w-3 h-3" />
                                        <span>{isBg ? 'Активен' : 'Active'}</span>
                                      </>
                                    ) : (
                                      <>
                                        <EyeOff className="w-3 h-3" />
                                        <span>{isBg ? 'Скрит' : 'Hidden'}</span>
                                      </>
                                    )}
                                  </button>
                                </td>
                                <td className="py-3 px-3 text-right">
                                  <div className="flex items-center justify-end gap-1.5">
                                    <div className="inline-flex items-center rounded-lg border border-slate-200 overflow-hidden">
                                      <button
                                        type="button"
                                        className="p-1 text-slate-500 hover:text-cyan-600 hover:bg-cyan-50/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                        onClick={() => storage.moveNavMenuItem(item.id, 'up')}
                                        disabled={item.order <= 1}
                                        title={isBg ? 'Премести нагоре' : 'Move up'}
                                      >
                                        <ArrowUp className="w-3.5 h-3.5" />
                                      </button>
                                      <span className="w-px h-4 bg-slate-200" />
                                      <button
                                        type="button"
                                        className="p-1 text-slate-500 hover:text-cyan-600 hover:bg-cyan-50/50 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                                        onClick={() => storage.moveNavMenuItem(item.id, 'down')}
                                        disabled={item.order >= groupItems.length}
                                        title={isBg ? 'Премести надолу' : 'Move down'}
                                      >
                                        <ArrowDown className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                    <button
                                      type="button"
                                      className="p-1 rounded-lg border border-slate-200 hover:border-cyan-500 text-slate-500 hover:text-cyan-600 hover:bg-cyan-50/50 transition-all"
                                      onClick={() => setEditingNav({ ...item })}
                                      title={isBg ? 'Редактирай' : 'Edit'}
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      className="p-1 rounded-lg border border-slate-200 hover:border-rose-500 text-slate-500 hover:text-rose-600 hover:bg-rose-50/50 transition-all"
                                      onClick={() => handleDeleteNav(item)}
                                      title={isBg ? 'Изтрий' : 'Delete'}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Edit Category Modal */}
      {editingCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setEditingCategory(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-100 text-cyan-700 flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  {isBg ? 'Редактиране на категория' : 'Edit Category CMS'}
                </h3>
              </div>
              <button
                type="button"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                onClick={() => setEditingCategory(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategoryEdit}>
              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Заглавие (Български) *' : 'Title (Bulgarian) *'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.nameBg || editingCategory.name}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          nameBg: e.target.value,
                          name: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Заглавие (English)' : 'Title (English)'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.nameEn || ''}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          nameEn: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'URL слуг (slug) *' : 'URL Slug *'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.slug}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, slug: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Брой изпълнители' : 'Listed Providers'}
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.itemCount || 10}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          itemCount: parseInt(e.target.value, 10) || 0,
                        })
                      }
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'URL на снимка за корица *' : 'Cover Photo URL *'}
                    </label>
                    <input
                      type="url"
                      className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.image}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, image: e.target.value })
                      }
                      required
                    />
                    {editingCategory.image && (
                      <img
                        src={editingCategory.image}
                        alt="Preview"
                        className="mt-2.5 h-28 w-full object-cover rounded-xl border border-slate-200"
                      />
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Описание (Български)' : 'Description (Bulgarian)'}
                    </label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.descriptionBg || editingCategory.description}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          descriptionBg: e.target.value,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Описание (English)' : 'Description (English)'}
                    </label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                      value={editingCategory.descriptionEn || ''}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          descriptionEn: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                <button
                  type="button"
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                  onClick={() => setEditingCategory(null)}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 rounded-xl shadow-xs transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>{isBg ? 'Запази промените' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Nav Item Modal */}
      {editingNav && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setEditingNav(null)}
        >
          <div
            className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-700 flex items-center justify-center">
                  <Pencil className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-base">
                  {isBg ? 'Редактиране на навигационен бутон' : 'Edit Navigation Menu Item'}
                </h3>
              </div>
              <button
                type="button"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                onClick={() => setEditingNav(null)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNavEdit}>
              <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Група в менюто *' : 'Menu Group *'}
                    </label>
                    <select
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.group}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, group: e.target.value as any })
                      }
                    >
                      <option value="planning">{isBg ? 'Планиране (Planning)' : 'Planning'}</option>
                      <option value="business">{isBg ? 'За бизнеса (Business)' : 'Business'}</option>
                      <option value="explore">{isBg ? 'Открий (Explore)' : 'Explore'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Заглавие (Български) *' : 'Label (Bulgarian) *'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.labelBg}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, labelBg: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Заглавие (English)' : 'Label (English)'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.labelEn || ''}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, labelEn: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Подтекст (Български)' : 'Subtext (Bulgarian)'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.subtextBg || ''}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, subtextBg: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Подтекст (English)' : 'Subtext (English)'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.subtextEn || ''}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, subtextEn: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Път на линка (Path) *' : 'Route Path *'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.path}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, path: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Бадж (Badge)' : 'Badge'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.badge || ''}
                      onChange={(e) =>
                        setEditingNav({ ...editingNav, badge: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {isBg ? 'Позиция / Ред' : 'Sort Order'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                      value={editingNav.order}
                      onChange={(e) =>
                        setEditingNav({
                          ...editingNav,
                          order: parseInt(e.target.value, 10) || 1,
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center pt-6">
                    <label className="relative inline-flex items-center cursor-pointer gap-2.5">
                      <input
                        type="checkbox"
                        checked={editingNav.isActive}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, isActive: e.target.checked })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-teal-500"></div>
                      <span className="text-xs font-semibold text-slate-700">
                        {isBg ? 'Активен статус' : 'Active'}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 px-6 py-4 border-t border-slate-100 bg-slate-50/50">
                <button
                  type="button"
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                  onClick={() => setEditingNav(null)}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 rounded-xl shadow-xs transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  <span>{isBg ? 'Запази промените' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
