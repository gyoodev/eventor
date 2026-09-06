import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { Category, NavMenuItem } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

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
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            {/* Header with Tab Navigation */}
            <div className="bg-white rounded-4 border border-light p-4 shadow-sm mb-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                <div>
                  <h2 className="fw-extrabold text-dark mb-1">
                    {isBg ? 'Категории & Меню CMS' : 'Categories & Navigation CMS'}
                  </h2>
                  <p className="text-muted small mb-0">
                    {isBg
                      ? 'Пълен контрол над събитийните категории, преводите и всички падащи бутони в главното меню.'
                      : 'Full editorial control over marketplace categories, Bulgarian/English labels, and dynamic navbar buttons.'}
                  </p>
                </div>

                <div className="d-flex align-items-center gap-2">
                  {activeTab === 'categories' ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-2 fw-semibold"
                        onClick={handleResetCategories}
                        title={isBg ? 'Възстанови фабрични категории' : 'Reset default categories'}
                      >
                        <i className="bi bi-arrow-counterclockwise me-1"></i>
                        {isBg ? 'Възстанови фабрични' : 'Reset Defaults'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm"
                        onClick={handleOpenAddCategory}
                      >
                        <i className="bi bi-plus-lg me-1"></i>
                        {isBg ? 'Добави категория' : 'Add Category'}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm rounded-pill px-3 py-2 fw-semibold"
                        onClick={handleResetNavMenu}
                        title={isBg ? 'Възстанови фабрично меню' : 'Reset default menu'}
                      >
                        <i className="bi bi-arrow-counterclockwise me-1"></i>
                        {isBg ? 'Фабрично меню' : 'Reset Menu'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm"
                        onClick={handleOpenAddNav}
                      >
                        <i className="bi bi-plus-lg me-1"></i>
                        {isBg ? 'Нов бутон в менюто' : 'Add Nav Item'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Tabs Switcher */}
              <div className="d-flex gap-2 border-bottom pt-2">
                <button
                  type="button"
                  className={`btn rounded-top-3 rounded-bottom-0 px-4 py-2.5 fw-bold border-bottom-0 transition-all ${
                    activeTab === 'categories'
                      ? 'btn-white text-primary border border-light border-bottom-white shadow-xs'
                      : 'btn-light text-muted'
                  }`}
                  onClick={() => setActiveTab('categories')}
                >
                  <i className="bi bi-tags-fill me-2"></i>
                  {isBg ? 'Категории на услугите' : 'Service Categories'}
                  <span className="badge bg-primary bg-opacity-10 text-primary ms-2 rounded-pill">
                    {categories.length}
                  </span>
                </button>

                <button
                  type="button"
                  className={`btn rounded-top-3 rounded-bottom-0 px-4 py-2.5 fw-bold border-bottom-0 transition-all ${
                    activeTab === 'navigation'
                      ? 'btn-white text-primary border border-light border-bottom-white shadow-xs'
                      : 'btn-light text-muted'
                  }`}
                  onClick={() => setActiveTab('navigation')}
                >
                  <i className="bi bi-menu-button-wide-fill me-2"></i>
                  {isBg ? 'Навигационно меню CMS' : 'Navigation Menu CMS'}
                  <span className="badge bg-success bg-opacity-10 text-success ms-2 rounded-pill">
                    {navMenu.length}
                  </span>
                </button>
              </div>
            </div>

            {/* TAB 1: CATEGORIES CMS */}
            {activeTab === 'categories' && (
              <>
                {/* Search Bar */}
                <div className="d-flex align-items-center justify-content-between mb-3 gap-3">
                  <div className="position-relative flex-grow-1" style={{ maxWidth: 360 }}>
                    <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
                    <input
                      type="text"
                      className="form-control rounded-pill ps-5 bg-white border-light"
                      placeholder={isBg ? 'Търсене на категория по име или слуг...' : 'Search categories...'}
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                    />
                  </div>
                  <span className="text-muted small">
                    {isBg ? `Намерени: ${filteredCategories.length} категории` : `Showing ${filteredCategories.length} categories`}
                  </span>
                </div>

                {/* Add Category Card */}
                {isAddingCategory && (
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4 border-start border-4 border-primary">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="fw-bold text-dark mb-0">
                        <i className="bi bi-plus-circle text-primary me-2"></i>
                        {isBg ? 'Създаване на нова категория' : 'Create New Category'}
                      </h5>
                      <button type="button" className="btn-close" onClick={() => setIsAddingCategory(false)}></button>
                    </div>

                    <form onSubmit={handleSaveAddCategory}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Заглавие (Български) *' : 'Title (Bulgarian) *'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3"
                            value={catNameBg}
                            onChange={(e) => setCatNameBg(e.target.value)}
                            placeholder={isBg ? 'напр. Дрон шоу & Пиротехника' : 'e.g. Drone Light Shows'}
                            required
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Заглавие (English)' : 'Title (English)'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3"
                            value={catNameEn}
                            onChange={(e) => setCatNameEn(e.target.value)}
                            placeholder="e.g. Drone Shows & Pyrotechnics"
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'URL слуг (slug)' : 'URL Slug'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3 font-monospace small"
                            value={catSlug}
                            onChange={(e) => setCatSlug(e.target.value)}
                            placeholder="drone-shows"
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Bootstrap икона' : 'Bootstrap Icon'}
                          </label>
                          <div className="input-group">
                            <span className="input-group-text bg-light">
                              <i className={`bi ${catIcon}`}></i>
                            </span>
                            <input
                              type="text"
                              className="form-control rounded-end-3 font-monospace small"
                              value={catIcon}
                              onChange={(e) => setCatIcon(e.target.value)}
                              placeholder="bi-stars"
                            />
                          </div>
                        </div>
                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Брой изпълнители' : 'Listed Providers'}
                          </label>
                          <input
                            type="number"
                            min="1"
                            className="form-control rounded-3"
                            value={catCount}
                            onChange={(e) => setCatCount(parseInt(e.target.value, 10) || 1)}
                          />
                        </div>

                        <div className="col-12">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'URL на снимка за корица *' : 'Cover Photo URL *'}
                          </label>
                          <input
                            type="url"
                            className="form-control rounded-3 font-monospace small"
                            value={catImage}
                            onChange={(e) => setCatImage(e.target.value)}
                            required
                          />
                          {catImage && (
                            <img
                              src={catImage}
                              alt="Cover preview"
                              className="mt-2 rounded-3 object-fit-cover w-100"
                              style={{ height: '110px' }}
                            />
                          )}
                        </div>

                        <div className="col-md-6">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Описание (Български)' : 'Description (Bulgarian)'}
                          </label>
                          <textarea
                            className="form-control rounded-3"
                            rows={3}
                            value={catDescBg}
                            onChange={(e) => setCatDescBg(e.target.value)}
                            placeholder={isBg ? 'Кратко привлекателно описание за менюто и каталога...' : 'Short description...'}
                          ></textarea>
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Описание (English)' : 'Description (English)'}
                          </label>
                          <textarea
                            className="form-control rounded-3"
                            rows={3}
                            value={catDescEn}
                            onChange={(e) => setCatDescEn(e.target.value)}
                            placeholder="Short editorial summary for cards & flyout menus..."
                          ></textarea>
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                        <button
                          type="button"
                          className="btn btn-light rounded-pill px-4"
                          onClick={() => setIsAddingCategory(false)}
                        >
                          {isBg ? 'Отказ' : 'Cancel'}
                        </button>
                        <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                          <i className="bi bi-cloud-upload me-1"></i>
                          {isBg ? 'Запази и публикувай' : 'Save & Publish'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Categories Grid */}
                <div className="row g-3">
                  {filteredCategories.map((c) => {
                    const title = isBg ? (c.nameBg || c.name) : (c.nameEn || c.name);
                    const desc = isBg ? (c.descriptionBg || c.description) : (c.descriptionEn || c.description);
                    return (
                      <div className="col-md-4 col-sm-6 col-12" key={c.id}>
                        <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden h-100 d-flex flex-column transition-all hover-shadow">
                          <div className="position-relative">
                            <img
                              src={c.image}
                              alt={title}
                              style={{ height: 130, width: '100%', objectFit: 'cover' }}
                            />
                            <div className="position-absolute top-0 end-0 p-2 d-flex gap-1">
                              <button
                                type="button"
                                className="btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center"
                                style={{ width: 32, height: 32 }}
                                title={isBg ? 'Редактирай' : 'Edit'}
                                onClick={() => setEditingCategory({ ...c })}
                              >
                                <i className="bi bi-pencil-fill text-primary small"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-light rounded-circle shadow-sm d-flex align-items-center justify-content-center"
                                style={{ width: 32, height: 32 }}
                                title={isBg ? 'Изтрий' : 'Delete'}
                                onClick={() => handleDeleteCategory(c)}
                              >
                                <i className="bi bi-trash-fill text-danger small"></i>
                              </button>
                            </div>
                          </div>

                          <div className="p-3 d-flex flex-column flex-grow-1">
                            <div className="d-flex align-items-center gap-2 mb-1">
                              <i className={`bi ${c.icon} text-primary fs-5`}></i>
                              <h6 className="fw-bold text-dark mb-0 text-truncate">{title}</h6>
                            </div>

                            {c.nameEn && c.nameBg && (
                              <div className="text-muted small mb-2 font-monospace" style={{ fontSize: '0.72rem' }}>
                                EN: {c.nameEn}
                              </div>
                            )}

                            <p
                              className="text-secondary small mb-3 flex-grow-1"
                              style={{
                                fontSize: '0.78rem',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {desc}
                            </p>

                            <div className="d-flex justify-content-between align-items-center text-muted small border-top pt-2 mt-auto">
                              <span style={{ fontSize: '0.75rem' }}>
                                <i className="bi bi-person-badge me-1"></i>
                                {c.itemCount || 10}+ {isBg ? 'изпълнители' : 'vendors'}
                              </span>
                              <div className="d-flex align-items-center gap-2">
                                <span className="font-monospace text-primary small" style={{ fontSize: '0.72rem' }}>
                                  /{c.slug}
                                </span>
                                <button
                                  type="button"
                                  className="btn btn-link p-0 text-decoration-none small text-primary fw-semibold"
                                  onClick={() => setEditingCategory({ ...c })}
                                >
                                  {isBg ? 'Редакция' : 'Edit'}
                                </button>
                              </div>
                            </div>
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
                <div className="alert alert-info rounded-4 border-0 shadow-xs mb-4 d-flex align-items-center gap-3">
                  <i className="bi bi-info-circle-fill fs-4 text-info"></i>
                  <div className="small">
                    <strong>{isBg ? 'Динамично меню в реално време:' : 'Real-time dynamic menu:'}</strong>{' '}
                    {isBg
                      ? 'Всички промени тук се отразяват директно в падащите менюта на навигатора (Планиране, За бизнеса, Открий). Можете да добавяте нови страници, баджове (напр. "Ново", "PRO") и да включвате/изключвате видимостта.'
                      : 'Changes made here directly control the navbar dropdown groups (Planning, Business, Explore). You can add new links, custom badges, reorder items, and toggle visibility.'}
                  </div>
                </div>

                {/* Add Nav Item Form */}
                {isAddingNav && (
                  <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4 border-start border-4 border-success">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="fw-bold text-dark mb-0">
                        <i className="bi bi-plus-circle text-success me-2"></i>
                        {isBg ? 'Добавяне на нов елемент в навигацията' : 'Add New Navigation Menu Item'}
                      </h5>
                      <button type="button" className="btn-close" onClick={() => setIsAddingNav(false)}></button>
                    </div>

                    <form onSubmit={handleSaveAddNav}>
                      <div className="row g-3">
                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Група в менюто *' : 'Menu Group *'}
                          </label>
                          <select
                            className="form-select rounded-3"
                            value={navGroup}
                            onChange={(e) => setNavGroup(e.target.value as any)}
                          >
                            <option value="planning">{isBg ? 'Планиране (Planning)' : 'Planning'}</option>
                            <option value="business">{isBg ? 'За бизнеса (Business)' : 'Business'}</option>
                            <option value="explore">{isBg ? 'Открий (Explore)' : 'Explore'}</option>
                          </select>
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Заглавие (Български) *' : 'Label (Bulgarian) *'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3"
                            value={navLabelBg}
                            onChange={(e) => setNavLabelBg(e.target.value)}
                            placeholder={isBg ? 'напр. Инструменти и Бюджети' : 'e.g. Planning Tools'}
                            required
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Заглавие (English)' : 'Label (English)'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3"
                            value={navLabelEn}
                            onChange={(e) => setNavLabelEn(e.target.value)}
                            placeholder="e.g. Tools & Budgets"
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Подтекст (Български)' : 'Subtext (Bulgarian)'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3"
                            value={navSubtextBg}
                            onChange={(e) => setNavSubtextBg(e.target.value)}
                            placeholder={isBg ? 'Калкулатор за бюджет и график' : 'Budget tracker & timeline guide'}
                          />
                        </div>

                        <div className="col-md-6">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Подтекст (English)' : 'Subtext (English)'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3"
                            value={navSubtextEn}
                            onChange={(e) => setNavSubtextEn(e.target.value)}
                            placeholder="Interactive planning checklists & budget tracker"
                          />
                        </div>

                        <div className="col-md-4">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Път на линка (Path) *' : 'Route Path *'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3 font-monospace small"
                            value={navPath}
                            onChange={(e) => setNavPath(e.target.value)}
                            placeholder="/tools"
                            required
                          />
                        </div>

                        <div className="col-md-3">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Икона (Bootstrap Icon)' : 'Bootstrap Icon'}
                          </label>
                          <div className="input-group">
                            <span className="input-group-text bg-light">
                              <i className={`bi ${navIcon}`}></i>
                            </span>
                            <input
                              type="text"
                              className="form-control rounded-end-3 font-monospace small"
                              value={navIcon}
                              onChange={(e) => setNavIcon(e.target.value)}
                              placeholder="bi-calculator-fill"
                            />
                          </div>
                        </div>

                        <div className="col-md-2">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Бадж (Badge)' : 'Badge (Optional)'}
                          </label>
                          <input
                            type="text"
                            className="form-control rounded-3 font-monospace small"
                            value={navBadge}
                            onChange={(e) => setNavBadge(e.target.value)}
                            placeholder="Ново / PRO"
                          />
                        </div>

                        <div className="col-md-1">
                          <label className="form-label small fw-bold text-dark">
                            {isBg ? 'Ред' : 'Order'}
                          </label>
                          <input
                            type="number"
                            min="1"
                            className="form-control rounded-3"
                            value={navOrder}
                            onChange={(e) => setNavOrder(parseInt(e.target.value, 10) || 1)}
                          />
                        </div>

                        <div className="col-md-2 d-flex align-items-end pb-2">
                          <div className="form-check form-switch">
                            <input
                              className="form-check-input"
                              type="checkbox"
                              id="navActiveSwitch"
                              checked={navIsActive}
                              onChange={(e) => setNavIsActive(e.target.checked)}
                            />
                            <label className="form-check-label small fw-semibold" htmlFor="navActiveSwitch">
                              {isBg ? 'Активен' : 'Active'}
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                        <button
                          type="button"
                          className="btn btn-light rounded-pill px-4"
                          onClick={() => setIsAddingNav(false)}
                        >
                          {isBg ? 'Отказ' : 'Cancel'}
                        </button>
                        <button type="submit" className="btn btn-success rounded-pill px-4 fw-bold shadow-sm">
                          <i className="bi bi-check2-circle me-1"></i>
                          {isBg ? 'Добави в менюто' : 'Add to Navigation'}
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Nav Menu Items List grouped */}
                {(['planning', 'business', 'explore'] as const).map((groupKey) => {
                  const groupItems = navMenu.filter((i) => i.group === groupKey);
                  const groupTitle =
                    groupKey === 'planning'
                      ? isBg ? 'Падащо меню: Планиране' : 'Dropdown: Planning'
                      : groupKey === 'business'
                      ? isBg ? 'Падащо меню: За бизнеса' : 'Dropdown: Business'
                      : isBg ? 'Падащо меню: Открий' : 'Dropdown: Explore';

                  return (
                    <div className="bg-white rounded-4 border border-light p-3 shadow-sm mb-3" key={groupKey}>
                      <div className="d-flex justify-content-between align-items-center mb-3 px-2">
                        <h6 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                          <span
                            className={`badge rounded-pill ${
                              groupKey === 'planning'
                                ? 'bg-primary'
                                : groupKey === 'business'
                                ? 'bg-success'
                                : 'bg-info'
                            }`}
                          >
                            {groupKey.toUpperCase()}
                          </span>
                          <span>{groupTitle}</span>
                        </h6>
                        <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
                          {groupItems.length} {isBg ? 'елемента' : 'items'}
                        </span>
                      </div>

                      <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                          <thead className="table-light small text-muted">
                            <tr>
                              <th style={{ width: 40 }}>#</th>
                              <th>{isBg ? 'Елемент & Икона' : 'Item & Icon'}</th>
                              <th>{isBg ? 'Подтекст' : 'Subtext'}</th>
                              <th>{isBg ? 'Път (Route)' : 'Route'}</th>
                              <th>{isBg ? 'Бадж' : 'Badge'}</th>
                              <th className="text-center">{isBg ? 'Статус' : 'Status'}</th>
                              <th className="text-end">{isBg ? 'Действия' : 'Actions'}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {groupItems.map((item) => (
                              <tr key={item.id} className={!item.isActive ? 'opacity-50' : ''}>
                                <td className="fw-bold text-muted small">{item.order}</td>
                                <td>
                                  <div className="d-flex align-items-center gap-2">
                                    <div
                                      className="p-2 rounded-3 bg-light d-flex align-items-center justify-content-center text-primary"
                                      style={{ width: 34, height: 34 }}
                                    >
                                      <i className={`bi ${item.icon} fs-6`}></i>
                                    </div>
                                    <div>
                                      <div className="fw-bold text-dark small">{item.labelBg}</div>
                                      {item.labelEn && item.labelEn !== item.labelBg && (
                                        <div className="text-muted" style={{ fontSize: '0.72rem' }}>
                                          EN: {item.labelEn}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </td>
                                <td className="text-muted small" style={{ maxWidth: 220 }}>
                                  <div className="text-truncate" style={{ fontSize: '0.75rem' }}>
                                    {isBg ? item.subtextBg : item.subtextEn || item.subtextBg}
                                  </div>
                                </td>
                                <td>
                                  <span className="badge bg-light text-dark font-monospace border">
                                    {item.path}
                                  </span>
                                </td>
                                <td>
                                  {item.badge ? (
                                    <span className="badge bg-danger rounded-pill px-2" style={{ fontSize: '0.65rem' }}>
                                      {item.badge}
                                    </span>
                                  ) : (
                                    <span className="text-muted small">—</span>
                                  )}
                                </td>
                                <td className="text-center">
                                  <button
                                    type="button"
                                    className={`btn btn-sm rounded-pill px-2.5 py-0.5 fw-semibold ${
                                      item.isActive
                                        ? 'btn-success bg-opacity-10 text-success border-success'
                                        : 'btn-secondary bg-opacity-10 text-muted border-secondary'
                                    }`}
                                    style={{ fontSize: '0.72rem' }}
                                    onClick={() => handleToggleNavActive(item)}
                                    title={isBg ? 'Превключи активност' : 'Toggle active'}
                                  >
                                    {item.isActive
                                      ? isBg ? 'Активен' : 'Active'
                                      : isBg ? 'Скрит' : 'Hidden'}
                                  </button>
                                </td>
                                <td className="text-end">
                                  <div className="d-flex justify-content-end gap-1">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-primary rounded-circle"
                                      style={{ width: 30, height: 30, padding: 0 }}
                                      onClick={() => setEditingNav({ ...item })}
                                      title={isBg ? 'Редактирай' : 'Edit'}
                                    >
                                      <i className="bi bi-pencil-fill small"></i>
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger rounded-circle"
                                      style={{ width: 30, height: 30, padding: 0 }}
                                      onClick={() => handleDeleteNav(item)}
                                      title={isBg ? 'Изтрий' : 'Delete'}
                                    >
                                      <i className="bi bi-trash-fill small"></i>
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
              </>
            )}
          </div>
        </div>
      </div>

      {/* Edit Category Modal */}
      {editingCategory && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(6px)', zIndex: 1080 }}
          onClick={() => setEditingCategory(null)}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow-xl overflow-hidden">
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                  <i className="bi bi-pencil-square text-primary"></i>
                  {isBg ? 'Редактиране на категория' : 'Edit Category CMS'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setEditingCategory(null)}></button>
              </div>

              <form onSubmit={handleSaveCategoryEdit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Заглавие (Български) *' : 'Title (Bulgarian) *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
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

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Заглавие (English)' : 'Title (English)'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingCategory.nameEn || ''}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            nameEn: e.target.value,
                          })
                        }
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'URL слуг (slug) *' : 'URL Slug *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3 font-monospace small"
                        value={editingCategory.slug}
                        onChange={(e) =>
                          setEditingCategory({ ...editingCategory, slug: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Bootstrap икона' : 'Bootstrap Icon'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <i className={`bi ${editingCategory.icon}`}></i>
                        </span>
                        <input
                          type="text"
                          className="form-control rounded-end-3 font-monospace small"
                          value={editingCategory.icon}
                          onChange={(e) =>
                            setEditingCategory({ ...editingCategory, icon: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Брой изпълнители' : 'Listed Providers'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="form-control rounded-3"
                        value={editingCategory.itemCount || 10}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            itemCount: parseInt(e.target.value, 10) || 0,
                          })
                        }
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'URL на снимка за корица *' : 'Cover Photo URL *'}
                      </label>
                      <input
                        type="url"
                        className="form-control rounded-3 font-monospace small"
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
                          className="mt-2 rounded-3 object-fit-cover w-100"
                          style={{ height: '110px' }}
                        />
                      )}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Описание (Български)' : 'Description (Bulgarian)'}
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        rows={3}
                        value={editingCategory.descriptionBg || editingCategory.description}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            descriptionBg: e.target.value,
                            description: e.target.value,
                          })
                        }
                      ></textarea>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Описание (English)' : 'Description (English)'}
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        rows={3}
                        value={editingCategory.descriptionEn || ''}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            descriptionEn: e.target.value,
                          })
                        }
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top bg-light px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setEditingCategory(null)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold shadow-xs">
                    <i className="bi bi-check2 me-1"></i>
                    {isBg ? 'Запази промените' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Edit Nav Item Modal */}
      {editingNav && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(6px)', zIndex: 1080 }}
          onClick={() => setEditingNav(null)}
        >
          <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow-xl overflow-hidden">
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                  <i className="bi bi-pencil-square text-success"></i>
                  {isBg ? 'Редактиране на навигационен бутон' : 'Edit Navigation Menu Item'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setEditingNav(null)}></button>
              </div>

              <form onSubmit={handleSaveNavEdit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Група в менюто *' : 'Menu Group *'}
                      </label>
                      <select
                        className="form-select rounded-3"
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

                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Заглавие (Български) *' : 'Label (Bulgarian) *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingNav.labelBg}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, labelBg: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Заглавие (English)' : 'Label (English)'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingNav.labelEn || ''}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, labelEn: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Подтекст (Български)' : 'Subtext (Bulgarian)'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingNav.subtextBg || ''}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, subtextBg: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Подтекст (English)' : 'Subtext (English)'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingNav.subtextEn || ''}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, subtextEn: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Път на линка (Path) *' : 'Route Path *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3 font-monospace small"
                        value={editingNav.path}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, path: e.target.value })
                        }
                        required
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Bootstrap икона' : 'Bootstrap Icon'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <i className={`bi ${editingNav.icon}`}></i>
                        </span>
                        <input
                          type="text"
                          className="form-control rounded-end-3 font-monospace small"
                          value={editingNav.icon}
                          onChange={(e) =>
                            setEditingNav({ ...editingNav, icon: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-2">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Бадж (Badge)' : 'Badge'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3 font-monospace small"
                        value={editingNav.badge || ''}
                        onChange={(e) =>
                          setEditingNav({ ...editingNav, badge: e.target.value })
                        }
                      />
                    </div>

                    <div className="col-md-1">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Ред' : 'Order'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className="form-control rounded-3"
                        value={editingNav.order}
                        onChange={(e) =>
                          setEditingNav({
                            ...editingNav,
                            order: parseInt(e.target.value, 10) || 1,
                          })
                        }
                      />
                    </div>

                    <div className="col-md-2 d-flex align-items-end pb-2">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="editNavActiveSwitch"
                          checked={editingNav.isActive}
                          onChange={(e) =>
                            setEditingNav({ ...editingNav, isActive: e.target.checked })
                          }
                        />
                        <label className="form-check-label small fw-semibold" htmlFor="editNavActiveSwitch">
                          {isBg ? 'Активен' : 'Active'}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="modal-footer border-top bg-light px-4 py-3">
                  <button
                    type="button"
                    className="btn btn-secondary rounded-pill px-4"
                    onClick={() => setEditingNav(null)}
                  >
                    {isBg ? 'Отказ' : 'Cancel'}
                  </button>
                  <button type="submit" className="btn btn-success rounded-pill px-4 fw-semibold shadow-xs">
                    <i className="bi bi-check2 me-1"></i>
                    {isBg ? 'Запази промените' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
