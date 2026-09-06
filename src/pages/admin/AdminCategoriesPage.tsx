import React, { useState, useEffect } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { storage } from '../../services/storageService';
import { Category } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const AdminCategoriesPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';

  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [isAdding, setIsAdding] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('bi-stars');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80');
  const { showToast } = useToast();

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setCategories(storage.getCategories());
    });
    return unsub;
  }, []);

  const getCategoryDisplayName = (catName: string) => {
    if (!isBg) return catName;
    const map: Record<string, string> = {
      Venues: 'Локации и зали',
      Photography: 'Фотография',
      Videography: 'Видеозаснемане',
      'DJs & Music': 'DJ и Музика',
      Catering: 'Кетъринг',
      'Decor & Flowers': 'Декорация и Цветя',
      'Event Planning': 'Организация и Агенции',
      'Hair & Makeup': 'Прическа и Грим',
      'Cakes & Desserts': 'Торти и Сладкарство',
      'Hosts & Animators': 'Водещи и Аниматори',
      'Lighting & Effects': 'Осветление и Ефекти',
      'Transport & Cars': 'Транспорт и Автомобили',
    };
    return map[catName] || catName;
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      slug: slug.trim() || name.toLowerCase().replace(/\s+/g, '-'),
      icon,
      image,
      description: description.trim() || (isBg ? 'Професионални събитийни услуги' : 'Professional event services'),
      itemCount: 1,
    };

    storage.saveCategory(newCat);
    storage.logAdminAction('CATEGORY_CREATE', newCat.name, 'SUCCESS', { slug: newCat.slug, id: newCat.id });
    showToast(
      isBg
        ? `Категорията "${name}" беше създадена и синхронизирана с Firestore!`
        : `Category "${name}" created and synced to Firestore!`,
      'success'
    );
    setIsAdding(false);
    setName('');
    setSlug('');
    setDescription('');
  };

  const handleSaveCategoryEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (!editingCategory.name.trim()) {
      showToast(isBg ? 'Заглавието не може да бъде празно' : 'Title cannot be empty', 'danger');
      return;
    }

    storage.saveCategory(editingCategory);
    storage.logAdminAction('CATEGORY_UPDATE', editingCategory.name, 'SUCCESS', {
      id: editingCategory.id,
      slug: editingCategory.slug,
      itemCount: editingCategory.itemCount,
    });
    showToast(
      isBg
        ? `Категорията "${editingCategory.name}" беше успешно обновена!`
        : `Category "${editingCategory.name}" was updated successfully!`,
      'success'
    );
    setEditingCategory(null);
  };

  const handleDeleteCategory = (cat: Category) => {
    if (
      window.confirm(
        isBg
          ? `Сигурни ли сте, че искате да изтриете категорията "${cat.name}"?`
          : `Are you sure you want to delete category "${cat.name}"?`
      )
    ) {
      storage.deleteCategory(cat.id);
      storage.logAdminAction('CATEGORY_DELETE', cat.name, 'SUCCESS', { categoryId: cat.id, slug: cat.slug });
      showToast(isBg ? `Категорията "${cat.name}" беше изтрита.` : `Category "${cat.name}" was deleted.`, 'info');
    }
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="row g-4">
          <div className="col-lg-3 col-12">
            <AdminSidebar />
          </div>

          <div className="col-lg-9 col-12">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <div>
                <h2 className="fw-extrabold text-dark mb-1">
                  {isBg ? 'Категории CMS' : 'Categories CMS'}
                </h2>
                <p className="text-muted small mb-0">
                  {isBg
                    ? 'Управление на категориите, типовете услуги и визуалните корици на платформата.'
                    : 'Manage marketplace taxonomies, service types, and featured cover assets.'}
                </p>
              </div>

              <button className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm" onClick={() => setIsAdding(true)}>
                <i className="bi bi-plus-lg me-1"></i> {isBg ? 'Добави категория' : 'Add Category'}
              </button>
            </div>

            {isAdding && (
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
                <h5 className="fw-bold text-dark mb-3">
                  {isBg ? 'Нова категория' : 'Add Category'}
                </h5>
                <form onSubmit={handleAddCategory}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Заглавие на категорията' : 'Category Title'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isBg ? 'напр. Дрон шоу & светлини' : 'e.g. Drone Light Shows'}
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'URL слуг' : 'Slug'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="drone-light-shows"
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Икона (Bootstrap)' : 'Bootstrap Icon'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={icon}
                        onChange={(e) => setIcon(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'URL на корица' : 'Cover Photo URL'}
                      </label>
                      <input
                        type="url"
                        className="form-control rounded-3"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-bold text-muted">
                        {isBg ? 'Описание на категорията' : 'Editorial Description'}
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      ></textarea>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                    <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setIsAdding(false)}>
                      {isBg ? 'Отказ' : 'Cancel'}
                    </button>
                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                      {isBg ? 'Публикувай категория' : 'Publish Category'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="row g-3">
              {categories.map((c) => (
                <div className="col-md-4 col-sm-6 col-12" key={c.id}>
                  <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden h-100 d-flex flex-column">
                    <div className="position-relative">
                      <img src={c.image} alt={c.name} style={{ height: 130, width: '100%', objectFit: 'cover' }} />
                      <div className="position-absolute top-0 end-0 p-2 d-flex gap-1">
                        <button
                          type="button"
                          className="btn btn-sm btn-light rounded-circle p-1.5 shadow-sm d-flex align-items-center justify-content-center"
                          style={{ width: 32, height: 32 }}
                          title={isBg ? 'Редактирай категория' : 'Edit Category'}
                          onClick={() => setEditingCategory({ ...c })}
                        >
                          <i className="bi bi-pencil text-primary"></i>
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-light rounded-circle p-1.5 shadow-sm d-flex align-items-center justify-content-center"
                          style={{ width: 32, height: 32 }}
                          title={isBg ? 'Изтрий категория' : 'Delete Category'}
                          onClick={() => handleDeleteCategory(c)}
                        >
                          <i className="bi bi-trash text-danger"></i>
                        </button>
                      </div>
                    </div>

                    <div className="p-3 d-flex flex-column flex-grow-1">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <i className={`bi ${c.icon} text-primary fs-5`}></i>
                        <h6 className="fw-bold text-dark mb-0">{getCategoryDisplayName(c.name)}</h6>
                      </div>
                      <p className="text-secondary small mb-3 line-clamp-2 flex-grow-1" style={{ fontSize: '0.8rem' }}>
                        {c.description}
                      </p>
                      <div className="d-flex justify-content-between align-items-center text-muted small border-top pt-2">
                        <span>{c.itemCount || 10}+ {isBg ? 'изпълнители' : 'providers'}</span>
                        <div className="d-flex align-items-center gap-2">
                          <span className="font-monospace text-primary small">/{c.slug}</span>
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
              ))}
            </div>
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
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow-xl overflow-hidden">
              <div className="modal-header border-bottom bg-light px-4 py-3">
                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2">
                  <i className="bi bi-tags text-primary"></i>
                  {isBg ? 'Редактиране на категория' : 'Edit Category CMS'}
                </h5>
                <button type="button" className="btn-close" onClick={() => setEditingCategory(null)}></button>
              </div>

              <form onSubmit={handleSaveCategoryEdit}>
                <div className="modal-body p-4">
                  <div className="row g-3">
                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Заглавие на категорията' : 'Category Title'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={editingCategory.name}
                        onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'URL слуг' : 'URL Slug'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3 font-monospace small"
                        value={editingCategory.slug}
                        onChange={(e) => setEditingCategory({ ...editingCategory, slug: e.target.value })}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Икона (Bootstrap Icon)' : 'Bootstrap Icon Class'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light">
                          <i className={`bi ${editingCategory.icon}`}></i>
                        </span>
                        <input
                          type="text"
                          className="form-control rounded-end-3 font-monospace small"
                          value={editingCategory.icon}
                          onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Брой изпълнители' : 'Listed Providers Count'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="form-control rounded-3"
                        value={editingCategory.itemCount || 10}
                        onChange={(e) => setEditingCategory({ ...editingCategory, itemCount: parseInt(e.target.value, 10) || 0 })}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'URL на корица (Cover Photo)' : 'Cover Image URL'}
                      </label>
                      <input
                        type="url"
                        className="form-control rounded-3 font-monospace small"
                        value={editingCategory.image}
                        onChange={(e) => setEditingCategory({ ...editingCategory, image: e.target.value })}
                        required
                      />
                      {editingCategory.image && (
                        <img
                          src={editingCategory.image}
                          alt="Cover preview"
                          className="mt-2 rounded-3 object-fit-cover w-100"
                          style={{ height: '90px' }}
                        />
                      )}
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Описание на категорията' : 'Editorial Description'}
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        rows={3}
                        value={editingCategory.description}
                        onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                        required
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
    </div>
  );
};
