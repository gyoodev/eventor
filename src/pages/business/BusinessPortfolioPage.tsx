import React, { useState } from 'react';
import { storage } from '../../services/storageService';
import { PortfolioMedia, Business } from '../../types';
import { LightboxModal } from '../../components/common/LightboxModal';
import { useToast } from '../../components/common/ToastContext';

export const BusinessPortfolioPage: React.FC = () => {
  const businesses = storage.getBusinesses();
  const currentBiz: Business = businesses.find((b) => b.id === 'biz-1') || businesses[0];
  const [portfolio, setPortfolio] = useState<PortfolioMedia[]>(currentBiz.portfolio || []);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [lightboxCaption, setLightboxCaption] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const { showToast } = useToast();

  const [newUrl, setNewUrl] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<'Wedding' | 'Birthday' | 'Corporate' | 'Party' | 'Other'>('Wedding');

  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;

    const newItem: PortfolioMedia = {
      id: `pf-${Date.now()}`,
      url: newUrl.trim(),
      caption: caption.trim() || `${category} Showcase`,
      category,
    };

    const updated = [newItem, ...portfolio];
    setPortfolio(updated);
    storage.updateBusiness({ ...currentBiz, portfolio: updated });
    showToast('New portfolio photo added!', 'success');
    setIsAdding(false);
    setCaption('');
  };

  const handleDelete = (id: string) => {
    const updated = portfolio.filter((p) => p.id !== id);
    setPortfolio(updated);
    storage.updateBusiness({ ...currentBiz, portfolio: updated });
    showToast('Item removed from portfolio', 'info');
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <LightboxModal
        isOpen={!!lightboxImg}
        imageUrl={lightboxImg || ''}
        caption={lightboxCaption}
        onClose={() => setLightboxImg(null)}
      />

      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">Portfolio & Media Gallery</h1>
            <p className="text-muted small mb-0">Showcase high-resolution photography and video captures to prospective clients.</p>
          </div>

          <button className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm" onClick={() => setIsAdding(true)}>
            <i className="bi bi-cloud-arrow-up-fill me-1"></i> Upload Photo
          </button>
        </div>

        {isAdding && (
          <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
            <h5 className="fw-bold text-dark mb-3">Add Media Item</h5>
            <form onSubmit={handleAddMedia}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">Image URL</label>
                  <input
                    type="url"
                    className="form-control rounded-3"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted">Event Category</label>
                  <select
                    className="form-select rounded-3"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                  >
                    <option value="Wedding">Wedding</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Party">Party</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted">Caption / Venue</label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder="e.g. Sunset vows at Boyana"
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setIsAdding(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                  Add to Portfolio
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Portfolio Masonry Grid */}
        <div className="portfolio-grid">
          {portfolio.map((item) => (
            <div key={item.id} className="portfolio-item shadow-sm">
              <img src={item.url} alt={item.caption} />
              <div className="portfolio-hover p-3 flex-column">
                <span className="badge bg-primary rounded-pill px-2.5 py-1 mb-2">{item.category}</span>
                <span className="small text-white fw-bold mb-3">{item.caption}</span>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-light btn-sm rounded-circle p-2"
                    onClick={() => {
                      setLightboxImg(item.url);
                      setLightboxCaption(item.caption);
                    }}
                  >
                    <i className="bi bi-arrows-fullscreen"></i>
                  </button>
                  <button
                    className="btn btn-danger btn-sm rounded-circle p-2"
                    onClick={() => handleDelete(item.id)}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
