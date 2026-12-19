import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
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
  ShieldCheck,
  Star,
  Quote,
  BadgeCheck,
} from 'lucide-react';
import { PageHero, SectionHeading } from '../../components/ui/PageHero';
import { AnimatedIcon, IconOrb, type OrbTone } from '../../components/ui/AnimatedIcon';
import { Reveal } from '../../components/ui/Reveal';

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

const getCategoryTone = (slug?: string): OrbTone => {
  switch (slug) {
    case 'photography':
      return 'cyan';
    case 'videography':
      return 'indigo';
    case 'music-djs':
    case 'djs-music':
      return 'violet';
    case 'catering':
      return 'amber';
    case 'venues':
      return 'teal';
    case 'decor-flowers':
    case 'decoration':
      return 'rose';
    default:
      return 'teal';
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
  const tone = getCategoryTone(category?.slug);

  const categoryFAQs = isBg ? [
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

  const avgRating =
    filteredBusinesses.length > 0
      ? (filteredBusinesses.reduce((sum, b) => sum + b.rating, 0) / filteredBusinesses.length).toFixed(2)
      : '—';

  return (
    <div className="min-h-screen bg-slate-50/60 pb-16">
      <RequestQuoteModal
        isOpen={isQuoteOpen}
        onClose={() => setIsQuoteOpen(false)}
        defaultCategory={category ? category.name : undefined}
      />

      {/* Category Hero */}
      <PageHero
        variant="dark"
        size="lg"
        image={category?.image}
        icon={CategoryIcon}
        tone={tone}
        eyebrow={isBg ? 'Категория услуги' : 'Service Category'}
        eyebrowIcon={Sparkles}
        breadcrumbs={[
          { label: isBg ? 'Начало' : 'Home', to: '/' },
          { label: isBg ? 'Категории' : 'Categories', to: '/businesses' },
          { label: categoryNameDisplay },
        ]}
        title={categoryNameDisplay}
        description={category?.description}
        actions={
          <>
            <button
              type="button"
              className="btn-primary-modern inline-flex items-center gap-2 text-xs sm:text-sm py-3.5 px-6 rounded-2xl font-extrabold cursor-pointer"
              onClick={() => setIsQuoteOpen(true)}
            >
              <AnimatedIcon icon={Send} size="sm" animation="hover" />
              <span>
                {isBg
                  ? `Запитване за оферта в ${categoryNameDisplay}`
                  : `Request Quotes in ${category?.name || 'Category'}`}
              </span>
            </button>

            <div className="w-full sm:w-64">
              <CitySelect
                className="w-full rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md text-white px-4 py-3 text-xs sm:text-sm font-semibold focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/25 outline-none transition-all"
                value={selectedCity}
                onChange={(val) => setSelectedCity(val)}
                language={language}
                includeAllOption={true}
                allOptionLabel={isBg ? 'Всички градове' : 'All Locations'}
              />
            </div>
          </>
        }
        aside={
          <div className="ep-glass-dark rounded-3xl p-5 w-full lg:w-64 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {isBg ? 'Изпълнители' : 'Providers'}
              </span>
              <AnimatedIcon icon={BadgeCheck} size="sm" animation="glow" className="text-cyan-300" />
            </div>
            <div className="text-3xl font-black text-white font-mono">
              {filteredBusinesses.length}
            </div>
            <div className="ep-flow-line opacity-80" />
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {isBg ? 'Среден рейтинг' : 'Avg. rating'}
              </span>
              <span className="text-white font-mono">{avgRating}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {isBg ? 'Ескроу защита' : 'Escrow protection'}
              </span>
              <span className="text-emerald-300">100%</span>
            </div>
          </div>
        }
      />

      {/* Providers Section */}
      <section className="py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <Reveal>
            <SectionHeading
              eyebrow={isBg ? 'Топ избор' : 'Top Picks'}
              icon={Star}
              tone="amber"
              title={
                <>
                  {isBg ? 'Най-високо оценени в' : 'Top Rated'} {categoryNameDisplay}{' '}
                  {selectedCity && (
                    <span className="ep-text-gradient">
                      {isBg ? 'в' : 'in'} {getCityDisplayName(selectedCity, language)}
                    </span>
                  )}
                </>
              }
              description={
                isBg
                  ? `Намерени профили: ${filteredBusinesses.length}`
                  : `Matching providers: ${filteredBusinesses.length}`
              }
              className="mb-8"
            />
          </Reveal>

          {filteredBusinesses.length === 0 ? (
            <div className="relative text-center py-16 px-4 bg-white rounded-[2rem] border border-slate-200/80 shadow-sm max-w-2xl mx-auto mb-12 overflow-hidden">
              <div className="ep-mesh absolute inset-0 opacity-60" aria-hidden="true" />
              <div className="relative">
                <div className="flex justify-center mb-5">
                  <IconOrb icon={MapPin} tone="rose" size="xl" animation="float" pulse />
                </div>
                <h3 className="font-black text-slate-900 text-lg mb-2">
                  {isBg ? 'Няма намерени изпълнители за този град' : 'No providers found for this specific city'}
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
                  {isBg
                    ? 'Опитайте да превключите към "Всички градове" или изпратете отворено запитване към всички проверени агенции.'
                    : 'Try switching back to "All Locations" or submit a custom quote request.'}
                </p>
                <button
                  type="button"
                  className="btn-primary-modern text-xs py-3 px-6 rounded-2xl font-extrabold cursor-pointer"
                  onClick={() => setSelectedCity('')}
                >
                  {isBg ? 'Виж всички градове' : 'View All Locations'}
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6 mb-14">
              {filteredBusinesses.map((biz, idx) => (
                <Reveal key={biz.id} delay={Math.min(idx, 5) * 60} className="h-full">
                  <BusinessCard business={biz} />
                </Reveal>
              ))}
            </div>
          )}

          {/* Verified Customer Reviews */}
          <Reveal>
            <div className="ep-card p-6 sm:p-8 mb-10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7">
                <h3 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-3">
                  <IconOrb icon={Star} tone="amber" size="md" animation="pop" />
                  <span>{isBg ? 'Скорошни проверени клиентски отзиви' : 'Recent Verified Customer Reviews'}</span>
                </h3>
                <span className="ep-chip text-emerald-700 self-start sm:self-auto">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {isBg ? 'Реални резервации' : 'Verified bookings'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {reviews.slice(0, 2).map((rev) => (
                  <div
                    key={rev.id}
                    className="relative p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-slate-50 to-cyan-50/40 border border-slate-200/70 flex flex-col justify-between hover:border-cyan-200 hover:shadow-lg hover:shadow-cyan-900/5 transition-all"
                  >
                    <Quote className="absolute top-5 right-5 w-8 h-8 text-cyan-100" aria-hidden="true" />
                    <div>
                      <div className="flex justify-between items-center mb-4 gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={rev.customerAvatar}
                            alt={rev.customerName}
                            className="w-10 h-10 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0"
                          />
                          <div className="min-w-0">
                            <span className="font-bold text-slate-900 text-xs block truncate">{rev.customerName}</span>
                            <span className="text-[11px] text-slate-500 block truncate">{rev.eventTitle}</span>
                          </div>
                        </div>
                        <div className="shrink-0">
                          <RatingStars rating={rev.rating.overall} size="sm" />
                        </div>
                      </div>
                      <p className="text-slate-600 text-sm italic leading-relaxed mb-4 relative">"{rev.comment}"</p>
                    </div>

                    {rev.businessReply && (
                      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/70 text-xs">
                        <span className="font-bold text-cyan-700 block mb-0.5">
                          {isBg ? 'Отговор от изпълнителя:' : 'Business Response:'}
                        </span>
                        <span className="text-slate-500">{rev.businessReply.comment}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* FAQs Accordion */}
          <Reveal>
            <div className="ep-card p-6 sm:p-8">
              <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-7 flex items-center gap-3">
                <IconOrb icon={HelpCircle} tone="cyan" size="md" animation="float" />
                <span>
                  {isBg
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
                      className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                        isOpen
                          ? 'border-cyan-300/80 shadow-md shadow-cyan-900/5 bg-white'
                          : 'border-slate-200/70 hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        className="w-full p-4 sm:p-5 text-left font-bold text-slate-900 text-sm flex items-center justify-between gap-3 bg-white hover:bg-slate-50/70 transition-colors cursor-pointer"
                        onClick={() => setOpenFaq(isOpen ? null : index)}
                      >
                        <span className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black shrink-0 transition-colors ${
                            isOpen ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span>{faq.q}</span>
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-300 shrink-0 ${
                            isOpen ? 'rotate-180 text-cyan-600' : 'text-slate-400'
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-4 sm:px-5 pb-5 pt-1 bg-gradient-to-b from-slate-50/80 to-white border-t border-slate-100 text-sm text-slate-600 leading-relaxed pl-[3.75rem]">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
