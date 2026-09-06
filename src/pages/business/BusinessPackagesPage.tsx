import React, { useState } from 'react';
import { storage } from '../../services/storageService';
import { PackageItem, Business } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessPackagesPage: React.FC = () => {
  const { language } = useTranslation();
  const businesses = storage.getBusinesses();
  const currentBiz: Business = businesses.find((b) => b.id === 'biz-1') || businesses[0];
  const [packages, setPackages] = useState<PackageItem[]>(currentBiz.packages || []);
  const { showToast } = useToast();

  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState(650);
  const [durationHours, setDurationHours] = useState(6);
  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState('');

  const isBg = language === 'bg';

  const handleSavePackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const featureList = features
      .split('\n')
      .map((f) => f.trim())
      .filter(Boolean);

    const newPkg: PackageItem = {
      id: `pkg-${Date.now()}`,
      name: name.trim(),
      price,
      durationHours,
      description: description.trim(),
      features: featureList.length > 0 ? featureList : (isBg ? ['Пълно непрекъснато покритие', 'Файлове с висока резолюция'] : ['Full continuous coverage', 'High resolution files']),
    };

    const updated = [...packages, newPkg];
    setPackages(updated);
    storage.updateBusiness({ ...currentBiz, packages: updated });
    showToast(isBg ? `Пакетът "${name}" беше създаден успешно!` : `Package "${name}" created successfully!`, 'success');
    setIsAdding(false);
    setName('');
    setDescription('');
    setFeatures('');
  };

  const handleDelete = (id: string) => {
    const updated = packages.filter((p) => p.id !== id);
    setPackages(updated);
    storage.updateBusiness({ ...currentBiz, packages: updated });
    showToast(isBg ? 'Пакетът е премахнат' : 'Package removed', 'info');
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {isBg ? 'Услуги и пакетни цени' : 'Services & Packages'}
            </h1>
            <p className="text-muted small mb-0">
              {isBg
                ? 'Създайте ясни пакетни нива с прозрачни цени, за да привлечете повече запитвания.'
                : 'Create transparent package tiers to attract high-intent customers.'}
            </p>
          </div>

          <button className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-sm" onClick={() => setIsAdding(true)}>
            <i className="bi bi-plus-lg me-1"></i> {isBg ? 'Добави пакет' : 'Add Package'}
          </button>
        </div>

        {isAdding && (
          <div className="card border-0 rounded-4 shadow-sm bg-white p-4 mb-4">
            <h5 className="fw-bold text-dark mb-3">
              {isBg ? 'Създай ново пакетно предложение' : 'Create New Package Tier'}
            </h5>
            <form onSubmit={handleSavePackage}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Име на пакета' : 'Package Name'}
                  </label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder={isBg ? 'напр. Граждански брак & Портретна сесия' : 'e.g. Civil Wedding & Portrait Session'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Цена (€)' : 'Price (€)'}
                  </label>
                  <input
                    type="number"
                    className="form-control rounded-3"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Времетраене (Часове)' : 'Duration (Hours)'}
                  </label>
                  <input
                    type="number"
                    className="form-control rounded-3"
                    value={durationHours}
                    onChange={(e) => setDurationHours(Number(e.target.value))}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Кратко описание' : 'Brief Description'}
                  </label>
                  <input
                    type="text"
                    className="form-control rounded-3"
                    placeholder={isBg ? 'Кратко описание на пакета...' : 'Short description for the package card...'}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label small fw-bold text-muted">
                    {isBg ? 'Включени услуги и резултати (по един на ред)' : 'Included Deliverables (One per line)'}
                  </label>
                  <textarea
                    className="form-control rounded-3"
                    rows={4}
                    placeholder={
                      isBg
                        ? 'напр.&#10;6 часа непрекъснато заснемане&#10;350 обработени снимки с висока резолюция&#10;Онлайн галерия за сваляне'
                        : 'e.g.&#10;6 hours continuous coverage&#10;350 high-res edited photos&#10;Private gallery download'
                    }
                    value={features}
                    onChange={(e) => setFeatures(e.target.value)}
                  ></textarea>
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setIsAdding(false)}>
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button type="submit" className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm">
                  {isBg ? 'Запази пакета' : 'Save Package'}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="row g-4">
          {packages.map((pkg) => (
            <div className="col-lg-4 col-md-6 col-12" key={pkg.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold text-dark mb-0">{pkg.name}</h5>
                  <span className="fs-4 fw-extrabold text-primary">€{pkg.price}</span>
                </div>
                <span className="text-muted small mb-2">
                  {pkg.durationHours} {isBg ? 'часа обслужване' : 'hours service'}
                </span>
                <p className="text-secondary small mb-3">{pkg.description}</p>

                <ul className="list-unstyled mb-4 small d-flex flex-column gap-1.5 flex-grow-1">
                  {pkg.features.map((f, i) => (
                    <li key={i} className="d-flex align-items-center gap-2 text-secondary">
                      <i className="bi bi-check2 text-success fw-bold"></i>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-top mt-auto text-end">
                  <button className="btn btn-outline-danger btn-sm rounded-pill px-3" onClick={() => handleDelete(pkg.id)}>
                    <i className="bi bi-trash me-1"></i> {isBg ? 'Премахни' : 'Remove'}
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
