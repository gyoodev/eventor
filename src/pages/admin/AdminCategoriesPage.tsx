import React, { useState } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { CATEGORIES } from '../../services/mockData';
import { Category } from '../../types';
import { useToast } from '../../components/common/ToastContext';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [icon, setIcon] = useState('bi-stars');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80');
  const { showToast } = useToast();

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: name.trim(),
      slug: slug.trim() || name.toLowerCase().replace(/\s+/g, '-'),
      icon,
      image,
      description: description.trim() || 'Professional event services',
      itemCount: 1,
    };

    setCategories([...categories, newCat]);
    showToast(`Category "${name}" created successfully!`, 'success');
    setIsAdding(false);
    setName('');
    setSlug('');
    setDescription('');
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
                <h2 className="fw-extrabold text-dark mb-1">Categories CMS</h2>
                <p className="text-muted small mb-0">Manage marketplace taxonomies, service types, and featured cover assets.</p>
              </div>

              <button className="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-sm" onClick={() => setIsAdding(true)}>
                <i className="bi bi-plus-lg me-1"></i> Add Category
              </button>
            </div>

            {isAdding && (
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
                <h5 className="fw-bold text-dark mb-3">Add Category</h5>
                <form onSubmit={handleAddCategory}>
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold text-muted">Category Title</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Drone Light Shows"
                        required
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small fw-bold text-muted">Slug</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="drone-light-shows"
                      />
                    </div>
                    <div className="col-md-3">
                      <label className="form-label small fw-bold text-muted">Bootstrap Icon</label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={icon}
                        onChange={(e) => setIcon(e.target.value)}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-bold text-muted">Cover Photo URL</label>
                      <input
                        type="url"
                        className="form-control rounded-3"
                        value={image}
                        onChange={(e) => setImage(e.target.value)}
                        required
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-bold text-muted">Editorial Description</label>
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
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                      Publish Category
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className="row g-3">
              {categories.map((c) => (
                <div className="col-md-4 col-sm-6 col-12" key={c.id}>
                  <div className="card border-0 rounded-4 shadow-sm bg-white overflow-hidden h-100">
                    <img src={c.image} alt={c.name} style={{ height: 130, objectFit: 'cover' }} />
                    <div className="p-3">
                      <div className="d-flex align-items-center gap-2 mb-1">
                        <i className={`bi ${c.icon} text-primary fs-5`}></i>
                        <h6 className="fw-bold text-dark mb-0">{c.name}</h6>
                      </div>
                      <p className="text-secondary small mb-2 line-clamp-2" style={{ fontSize: '0.8rem' }}>
                        {c.description}
                      </p>
                      <div className="d-flex justify-content-between align-items-center text-muted small border-top pt-2">
                        <span>{c.itemCount || 10}+ providers</span>
                        <span className="font-monospace text-primary small">/{c.slug}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
