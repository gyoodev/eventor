import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { BusinessCard } from '../../components/marketplace/BusinessCard';
import { RequestQuoteModal } from '../../components/marketplace/RequestQuoteModal';
import { RatingStars } from '../../components/common/RatingStars';
import { Category, Business } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';
import { getCityDisplayName } from '../../data/bulgariaLocations';
import {
  Sparkles,
  Send,
  MapPin,
  HelpCircle,
  ChevronDown,
  Building2,
  Camera,
  Video,
  Music,
  Utensils,
  Flower2,
  Layers,
  ChevronRight,
  ShieldCheck,
  Star,
} from 'lucide-react';

const getCategoryDisplayName = (name: string, lang: string) => {
  if (lang !== 'bg') return name;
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
    Decoration: 'Декорация и Цветя',
  };
  return map[name] || name;
};

const getCategoryIcon = (slug?: string) => {
  switch (slug) {
    case 'photography':
      return Camera;
    case 'videography':
      return Video;
    case 'music-djs':
    case 'djs-music':
      return Music;
    case 'catering':
      return Utensils;
    case 'venues':
      return Building2;
    case 'decor-flowers':
    case 'decoration':
      return Flower2;
    default:
      return Layers;
  }
};

export const CategoryDetailPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { slug } = useParams<{ slug: string }>();
  const [categories, setCategories] = useState<Category[]>(() => storage.getCategories());
  const [businesses, setBusinesses] = useState<Business[]>(() => storage.getBusinesses());
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    const unsub = storage.subscribe(() => {
      setCategories(storage.getCategories());
      setBusinesses(storage.getBusinesses());
    });
    return unsub;
  }, []);

  const category = categories.find((c) => c.slug === slug || c.id === slug || c.name.toLowerCase() === slug?.toLowerCase()) || categories[1] || categories[0];
  const reviews = storage.getReviews();

  const [selectedCity, setSelectedCity] = useState('');
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);

  const filteredBusinesses = (selectedCity
    ? businesses.filter((b) => {
        const targetCity = selectedCity.trim().toLowerCase();
        const bCity = (b.city || '').trim().toLowerCase();
        return (
          bCity === targetCity ||
          getCityDisplayName(b.city, 'bg').toLowerCase() === getCityDisplayName(selectedCity, 'bg').toLowerCase() ||
          getCityDisplayName(b.city, 'en').toLowerCase() === getCityDisplayName(selectedCity, 'en').toLowerCase() ||
          bCity.includes(targetCity) ||
          targetCity.includes(bCity)
        );
      })
    : businesses
  ).filter(
    (b) => !category || b.categoryId === category.id || b.categoryName.toLowerCase().includes(category.name.toLowerCase())
  );

  const categoryNameDisplay = category ? getCategoryDisplayName(category.name, language) : '';
  const CategoryIcon = getCategoryIcon(category?.slug);

  const categoryFAQs = language === 'bg' ? [
    {
      q: `Колко по-рано е препоръчително да резервирам ${categoryNameDisplay.toLowerCase()}?`,
      a: `За натоварения летен сватбен сезон (май – септември), повечето младоженци и организатори резервират 6 до 12 месеца предварително. Ранната резервация гарантира сигурност за вашата дата.`,
    },
    {
      q: `Обезпечени ли са услугите с договор и гаранция?`,
      a: 'Всички проверени изпълнители в Eventor работят с прозрачни договори, ясни анулационни условия и верифициран фирмен профил.',
    },
    {
      q: `Как се извършват плащанията?`,
      a: 'При приемане на оферта заплащате 20% капаро през PayPal, защитено в платформата до окончателно потвърждение на условията.',
    },
  ] : [
    {
      q: `How far in advance should I book ${category ? category.name.toLowerCase() : 'vendors'}?`,
      a: `For peak summer dates (May through September), most couples book top services 6 to 12 months in advance. Early booking guarantees availability.`,
    },
    {
      q: `Are services covered by contracts and insurance?`,
      a: 'All verified providers on Eventor operate with transparent service contracts, clear cancellation terms, and verified commercial registration.',
    },
    {
      q: `How do payments work?`,
      a: 'You pay a secure 20% deposit via PayPal when accepting an offer. The deposit is held securely until the booking terms are finalized.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <RequestQuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        defaultCategory={category ? category.name : undefined}
      />

      {/* Category Hero */}
      <section className="relative text-white py-12 sm:py-16 overflow-hidden bg-slate-900 border-b border-slate-800">
        {category?.image && (
          <img
            src={category.image}
            alt={categoryNameDisplay}
            className="absolute inset-0 w-full h-full object-cover opacity-25"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-900/60" />

        <div className="container mx-auto px-4 max-w-7xl relative z-10">
          <div className="max-w-3xl">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 mb-4 text-xs font-semibold text-cyan-400">
              <Link to="/businesses" className="hover:text-cyan-300 transition-colors">
                {language === 'bg' ? 'Категории' : 'Categories'}
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-white font-bold">{categoryNameDisplay}</span>
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-cyan-600/30 border border-cyan-500/40 text-cyan-300 flex items-center justify-center backdrop-blur-md shrink-0 shadow-lg">
                <CategoryIcon className="w-7 h-7" />
              </div>
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {categoryNameDisplay}
              </h1>
            </div>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-2xl">
              {category?.description}
            </p>

            {/* Quick Action Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="btn-primary-modern text-xs sm:text-sm py-2.5 px-6 shadow-md"
                onClick={() => setIsQuoteOpen(true)}
              >
                <Send className="w-4 h-4 mr-2" />
                <span>
                  {language === 'bg'
                    ? `Запитване за оферта в ${categoryNameDisplay}`
                    : `Request Quotes in ${category?.name || 'Category'}`}
                </span>
              </button>

              <div className="w-64">
                <CitySelect
                  className="w-full rounded-2xl border border-slate-700 bg-slate-900/90 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all shadow-inner"
                  value={selectedCity}
                  onChange={(val) => setSelectedCity(val)}
                  language={language}
                  includeAllOption={true}
                  allOptionLabel={language === 'bg' ? 'Всички градове' : 'All Locations'}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Providers Section */}
      <section className="py-10">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {language === 'bg' ? 'Най-високо оценени в' : 'Top Rated'} {categoryNameDisplay}{' '}
                {selectedCity && `${language === 'bg' ? 'в' : 'in'} ${getCityDisplayName(selectedCity, language)}`}
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'bg'
                  ? `${filteredBusinesses.length} проверени изпълнители с възможност за резервация`
                  : `${filteredBusinesses.length} verified businesses available for bookings`}
              </p>
            </div>
          </div>

          {filteredBusinesses.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm max-w-2xl mx-auto mb-12">
              <div className="w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-1">
                {language === 'bg' ? 'Няма намерени изпълнители за този град' : 'No providers found for this specific city'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
                {language === 'bg'
                  ? 'Опитайте да превключите към "Всички градове" или изпратете отворено запитване към всички проверени агенции.'
                  : 'Try switching back to "All Locations" or submit a custom quote request.'}
              </p>
              <button
                type="button"
                className="btn-primary-modern text-xs py-2 px-5 shadow-sm"
                onClick={() => setSelectedCity('')}
              >
                {language === 'bg' ? 'Виж всички градове' : 'View All Locations'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
              {filteredBusinesses.map((biz) => (
                <BusinessCard key={biz.id} business={biz} />
              ))}
            </div>
          )}

          {/* Verified Customer Reviews */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm mb-10">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
              <span>{language === 'bg' ? 'Скорошни проверени клиентски отзиви' : 'Recent Verified Customer Reviews'}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {reviews.slice(0, 2).map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl bg-slate-50/80 border border-slate-200/60 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={rev.customerAvatar}
                          alt={rev.customerName}
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-xs"
                        />
                        <div>
                          <span className="font-bold text-slate-900 text-xs block">{rev.customerName}</span>
                          <span className="text-[11px] text-slate-400">{rev.eventTitle}</span>
                        </div>
                      </div>
                      <RatingStars rating={rev.rating.overall} size="sm" />
                    </div>
                    <p className="text-slate-600 text-xs italic leading-relaxed mb-4">"{rev.comment}"</p>
                  </div>

                  {rev.businessReply && (
                    <div className="p-3 rounded-xl bg-white border border-slate-200/70 text-xs">
                      <span className="font-bold text-cyan-700 block mb-0.5">
                        {language === 'bg' ? 'Отговор от изпълнителя:' : 'Business Response:'}
                      </span>
                      <span className="text-slate-500">{rev.businessReply.comment}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* FAQs Accordion */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-cyan-600" />
              <span>
                {language === 'bg'
                  ? `Често задавани въпроси за ${categoryNameDisplay}`
                  : `Frequently Asked Questions about ${category?.name || 'Category'}`}
              </span>
            </h3>
            <div className="space-y-3">
              {categoryFAQs.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={index}
                    className="border border-slate-200/70 rounded-2xl overflow-hidden transition-colors"
                  >
                    <button
                      type="button"
                      className="w-full p-4 text-left font-bold text-slate-900 text-sm flex items-center justify-between gap-3 bg-white hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => setOpenFaq(isOpen ? null : index)}
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 transition-transform duration-200 shrink-0 ${
                          isOpen ? 'rotate-180 text-cyan-600' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="p-4 pt-1 bg-slate-50/60 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
