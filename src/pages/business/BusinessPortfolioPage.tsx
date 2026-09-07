import React, { useState } from 'react';
import {
  UploadCloud,
  Maximize2,
  Trash2,
  Image as ImageIcon,
  X,
  Plus,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { PortfolioMedia, Business } from '../../types';
import { LightboxModal } from '../../components/common/LightboxModal';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessPortfolioPage: React.FC = () => {
  const { language } = useTranslation();
  const businesses = storage.getBusinesses();
  const currentBiz: Business = businesses.find((b) => b.id === 'biz-1') || businesses[0] || {
    id: 'biz-1',
    name: 'My Business',
    portfolio: [],
  } as any;

  const [portfolio, setPortfolio] = useState<PortfolioMedia[]>(currentBiz.portfolio || []);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [lightboxCaption, setLightboxCaption] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const { showToast } = useToast();

  const [newUrl, setNewUrl] = useState('https://images.unsplash.com/photo-1519741497674-611481863552?w=800&auto=format&fit=crop&q=80');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<'Wedding' | 'Birthday' | 'Corporate' | 'Party' | 'Other'>('Wedding');

  const isBg = language === 'bg';

  const handleAddMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;

    const newItem: PortfolioMedia = {
      id: `pf-${Date.now()}`,
      url: newUrl.trim(),
      caption: caption.trim() || (isBg ? `Кадър от ${category}` : `${category} Showcase`),
      category,
    };

    const updated = [newItem, ...portfolio];
    setPortfolio(updated);
    if (currentBiz.id) {
      storage.updateBusiness({ ...currentBiz, portfolio: updated });
    }
    showToast(isBg ? 'Нова снимка беше добавена в портфолиото!' : 'New portfolio photo added!', 'success');
    setIsAdding(false);
    setCaption('');
  };

  const handleDelete = (id: string) => {
    const updated = portfolio.filter((p) => p.id !== id);
    setPortfolio(updated);
    if (currentBiz.id) {
      storage.updateBusiness({ ...currentBiz, portfolio: updated });
    }
    showToast(isBg ? 'Кадърът е премахнат от портфолиото' : 'Item removed from portfolio', 'info');
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <LightboxModal
        isOpen={!!lightboxImg}
        imageUrl={lightboxImg || ''}
        caption={lightboxCaption}
        onClose={() => setLightboxImg(null)}
      />

      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-bold tracking-wide uppercase mb-3">
              <ImageIcon className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Медийна галерия' : 'Visual Gallery'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              {isBg ? 'Портфолио и медийна галерия' : 'Portfolio & Media Gallery'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              {isBg
                ? 'Демонстрирайте своите най-добри фотографии и кадри пред бъдещи клиенти.'
                : 'Showcase high-resolution photography and video captures to prospective clients.'}
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/20 cursor-pointer"
            onClick={() => setIsAdding(true)}
          >
            <UploadCloud className="w-4 h-4" />
            <span>{isBg ? 'Качи снимка' : 'Upload Photo'}</span>
          </button>
        </div>

        {/* Add Media Form */}
        {isAdding && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-cyan-500/30 ring-2 ring-cyan-500/10 shadow-xl space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-900">
                {isBg ? 'Добави нов кадър' : 'Add Media Item'}
              </h3>
              <button
                type="button"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                onClick={() => setIsAdding(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMedia} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'URL адрес на изображение' : 'Image URL'}
                  </label>
                  <input
                    type="url"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={newUrl}
                    onChange={(e) => setNewUrl(e.target.value)}
                    required
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Категория събитие' : 'Event Category'}
                  </label>
                  <select
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition cursor-pointer"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                  >
                    <option value="Wedding">{isBg ? 'Сватба' : 'Wedding'}</option>
                    <option value="Birthday">{isBg ? 'Рожден ден' : 'Birthday'}</option>
                    <option value="Corporate">{isBg ? 'Корпоративно' : 'Corporate'}</option>
                    <option value="Party">{isBg ? 'Парти' : 'Party'}</option>
                    <option value="Other">{isBg ? 'Друго' : 'Other'}</option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    {isBg ? 'Описание / Локация' : 'Caption / Venue'}
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    placeholder={isBg ? 'напр. Залез и клетви в Бояна' : 'e.g. Sunset vows at Boyana'}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                  onClick={() => setIsAdding(false)}
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-sm cursor-pointer"
                >
                  {isBg ? 'Добави към портфолиото' : 'Add to Portfolio'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Portfolio Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {portfolio.map((item) => (
            <div
              key={item.id}
              className="group relative h-64 rounded-3xl overflow-hidden shadow-sm bg-slate-900 border border-slate-200/80"
            >
              <img
                src={item.url}
                alt={item.caption}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-5 flex flex-col justify-end">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500 text-white w-fit mb-1.5">
                  {item.category}
                </span>
                <span className="text-white font-bold text-xs line-clamp-1 mb-3">{item.caption}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm transition cursor-pointer"
                    onClick={() => {
                      setLightboxImg(item.url);
                      setLightboxCaption(item.caption);
                    }}
                    title={isBg ? 'Отвори в пълен размер' : 'View full size'}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    className="p-2 rounded-xl bg-rose-600/80 hover:bg-rose-600 text-white backdrop-blur-sm transition cursor-pointer"
                    onClick={() => handleDelete(item.id)}
                    title={isBg ? 'Изтрий снимка' : 'Delete photo'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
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
