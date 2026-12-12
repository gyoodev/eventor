import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Briefcase,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  ArrowRight,
  Camera,
  Music,
  Building2,
  Utensils,
  Flower2,
  Users,
  MapPin,
  Phone,
  Mail,
  Globe,
  DollarSign,
  Clock,
  Plus,
  Trash2,
  ShieldCheck,
  Star,
  Layers,
  Image as ImageIcon,
  Rocket,
  Info,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { CitySelect } from '../../components/common/CitySelect';
import { Business, PackageItem, Category } from '../../types';

// Preset cover images by service type
const PRESET_COVERS = [
  {
    title: 'Сватбена елегантност',
    url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=1200&auto=format&fit=crop&q=80',
  },
  {
    title: 'Парти & DJ сцена',
    url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&auto=format&fit=crop&q=80',
  },
  {
    title: 'Изискан ресторант & Зала',
    url: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1200&auto=format&fit=crop&q=80',
  },
  {
    title: 'Кетъринг & Гурме',
    url: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=1200&auto=format&fit=crop&q=80',
  },
  {
    title: 'Декорация & Цветя',
    url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=1200&auto=format&fit=crop&q=80',
  },
  {
    title: 'Кинематографичен стил',
    url: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=1200&auto=format&fit=crop&q=80',
  },
];

// Preset logo / avatar styles
const PRESET_LOGOS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
];

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
};

export const BusinessOnboardingPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const currentUser = storage.getCurrentUser();
  const categories: Category[] = storage.getCategories();

  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Identity & Category
  const [name, setName] = useState(currentUser?.name ? currentUser.name.replace(/\s*\(.*?\)\s*/g, '') : '');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || 'cat-photography');
  const [categoryName, setCategoryName] = useState(categories[0]?.name || 'Фотография');
  const [tagline, setTagline] = useState('');
  const [city, setCity] = useState(currentUser?.city || 'София');
  const [serviceRadiusKm, setServiceRadiusKm] = useState(50);
  const [slug, setSlug] = useState(() => slugify(currentUser?.name || 'my-business'));

  // Step 2: About & Contacts
  const [description, setDescription] = useState('');
  const [yearsExperience, setYearsExperience] = useState(3);
  const [phone, setPhone] = useState(currentUser?.phone || '+359 ');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [website, setWebsite] = useState('');

  // Step 3: Visuals & Branding
  const [logoImage, setLogoImage] = useState(currentUser?.avatar || PRESET_LOGOS[0]);
  const [coverImage, setCoverImage] = useState(PRESET_COVERS[0].url);

  // Step 4: First Service Package
  const [packageName, setPackageName] = useState('Стандартен празничен пакет');
  const [packagePrice, setPackagePrice] = useState(550);
  const [packageDurationHours, setPackageDurationHours] = useState(6);
  const [packageDesc, setPackageDesc] = useState('Цялостно първокласно обслужване с включени всички основни материали и консултация.');
  const [features, setFeatures] = useState<string[]>([
    'Професионално оборудване и асистент',
    'Предварителна консултация и планиране',
    'Предаване на материалите в дигитален формат',
    'Гарантирана точност и ангажираност',
  ]);
  const [newFeatureInput, setNewFeatureInput] = useState('');

  // Step 5: Terms agreement
  const [agreedToTerms, setAgreedToTerms] = useState(true);

  // Sync category selection
  const handleCategoryChange = (catId: string) => {
    setCategoryId(catId);
    const cat = categories.find((c) => c.id === catId);
    if (cat) {
      setCategoryName(cat.name);
    }
  };

  // Add / Remove feature bullet
  const handleAddFeature = () => {
    if (!newFeatureInput.trim()) return;
    setFeatures([...features, newFeatureInput.trim()]);
    setNewFeatureInput('');
  };

  const handleRemoveFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  // Step validations
  const validateStep = (step: number) => {
    if (step === 1) {
      if (!name.trim()) {
        showToast(isBg ? 'Моля въведете име на бизнеса.' : 'Please enter business name.', 'warning');
        return false;
      }
      if (!slug.trim()) {
        setSlug(slugify(name));
      }
      return true;
    }
    if (step === 2) {
      if (!description.trim() || description.length < 15) {
        showToast(
          isBg
            ? 'Моля въведете кратко представяне (поне 15 символа).'
            : 'Please enter a description (at least 15 chars).',
          'warning'
        );
        return false;
      }
      if (!phone.trim()) {
        showToast(isBg ? 'Моля въведете телефон за контакт.' : 'Please enter phone number.', 'warning');
        return false;
      }
      return true;
    }
    if (step === 3) {
      if (!logoImage.trim() || !coverImage.trim()) {
        showToast(isBg ? 'Моля изберете лого и корица.' : 'Please select logo and cover.', 'warning');
        return false;
      }
      return true;
    }
    if (step === 4) {
      if (!packageName.trim() || packagePrice <= 0) {
        showToast(isBg ? 'Моля въведете валиден ценови пакет.' : 'Please enter valid package details.', 'warning');
        return false;
      }
      return true;
    }
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 5) as any);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1) as any);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Complete Onboarding and Create Business Entity
  const handleCompleteOnboarding = () => {
    if (!agreedToTerms) {
      showToast(
        isBg
          ? 'Моля потвърдете съгласието си с условията за партньори.'
          : 'Please accept partner terms to proceed.',
        'warning'
      );
      return;
    }

    setIsSubmitting(true);

    const bizId = `biz-${currentUser?.id || Date.now()}`;
    const initialPackage: PackageItem = {
      id: `pkg-${Date.now()}`,
      name: packageName.trim(),
      price: packagePrice,
      durationHours: packageDurationHours,
      description: packageDesc.trim(),
      features: features.length > 0 ? features : ['Цялостно професионално обслужване'],
      isPopular: true,
    };

    const newBusiness: Business = {
      id: bizId,
      organizationId: currentUser?.id || bizId,
      name: name.trim(),
      slug: slugify(slug || name),
      tagline: tagline.trim() || (isBg ? 'Професионални празнични и сватбени услуги' : 'Professional event services'),
      description: description.trim(),
      about: description.trim(),
      categoryId,
      categoryName,
      city,
      serviceRadiusKm,
      coverImage,
      logoImage,
      rating: 0,
      reviewCount: 0,
      startingPrice: packagePrice,
      yearsExperience,
      // New vendors must earn trust: no self-verification and no self-rating.
      verified: false,
      subscriptionTier: 'Free',
      responseTimeMin: 15,
      languages: ['Български', 'English'],
      packages: [initialPackage],
      portfolio: [
        {
          id: `port-${Date.now()}-1`,
          url: coverImage,
          caption: name.trim(),
          category: 'Wedding',
        },
      ],
      services: [categoryName, 'Консултация', 'Индивидуални оферти'],
      faqs: [
        {
          question: isBg ? 'Колко време предварително е нужно да резервираме?' : 'How far in advance should we book?',
          answer: isBg
            ? 'Препоръчваме резервация поне 2 до 6 месеца преди събитието, за да гарантирате желаната дата.'
            : 'We recommend booking 2 to 6 months prior to your celebration.',
        },
        {
          question: isBg ? 'Как се заплаща капарото?' : 'How is deposit paid?',
          answer: isBg
            ? 'Капарото може да бъде платено сигурно през PayPal/карта с ескроу гаранция или в брой при лична среща.'
            : 'Deposit can be settled via secure PayPal escrow or in cash during consultation.',
        },
      ],
      blockedDates: [],
    };

    // Save business profile
    storage.createBusiness(newBusiness);

    // Update user role if needed. Only the CUSTOMER -> BUSINESS_OWNER
    // transition is permitted by Firestore rules.
    if (currentUser && currentUser.role === 'CUSTOMER') {
      storage.updateUser({
        ...currentUser,
        role: 'BUSINESS_OWNER',
      });
    }

    showToast(
      isBg
        ? `Поздравления! Вашият бизнес "${name}" беше създаден успешно!`
        : `Congratulations! Your business "${name}" is now live!`,
      'success'
    );

    setIsSubmitting(false);
    navigate('/business/dashboard');
  };

  const stepsList = [
    { num: 1, title: isBg ? 'Идентичност' : 'Identity', desc: isBg ? 'Име & Категория' : 'Name & Category' },
    { num: 2, title: isBg ? 'За бизнеса' : 'About', desc: isBg ? 'Описание & Контакти' : 'Profile & Contacts' },
    { num: 3, title: isBg ? 'Брандинг' : 'Branding', desc: isBg ? 'Лого & Корица' : 'Visual Identity' },
    { num: 4, title: isBg ? 'Първи пакет' : 'Package', desc: isBg ? 'Услуга & Цена' : 'First Pricing Plan' },
    { num: 5, title: isBg ? 'Публикуване' : 'Launch', desc: isBg ? 'Преглед & Старт' : 'Review & Confirm' },
  ];

  return (
    <div className="min-h-screen bg-slate-50/70 py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Top Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500" />
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold mb-3">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Бизнес Настройка & Онбординг' : 'Vendor Setup Wizard'}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
            {isBg ? 'Създайте вашата публична витрина в Eventor' : 'Launch Your Event Storefront on Eventor'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
            {isBg
              ? 'Само за няколко минути ще конфигурирате профила си, за да получавате реални клиентски запитвания и резервации.'
              : 'Complete these quick steps to start receiving qualified client requests and direct bookings.'}
          </p>

          {/* Step Progress Indicators */}
          <div className="mt-8 grid grid-cols-5 gap-2 sm:gap-4 border-t border-slate-100 pt-6">
            {stepsList.map((st) => {
              const isDone = currentStep > st.num;
              const isCurrent = currentStep === st.num;

              return (
                <div key={st.num} className="text-center">
                  <div
                    className={`w-8 h-8 sm:w-10 sm:h-10 mx-auto rounded-2xl flex items-center justify-center font-bold text-xs sm:text-sm transition-all mb-1.5 shadow-2xs ${
                      isDone
                        ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                        : isCurrent
                        ? 'bg-gradient-to-r from-cyan-600 to-teal-500 text-white shadow-cyan-600/30 ring-4 ring-cyan-100'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> : st.num}
                  </div>
                  <div
                    className={`text-[11px] sm:text-xs font-bold truncate ${
                      isCurrent ? 'text-cyan-800' : isDone ? 'text-slate-800' : 'text-slate-400'
                    }`}
                  >
                    {st.title}
                  </div>
                  <div className="hidden sm:block text-[10px] text-slate-400 truncate">
                    {st.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dynamic Form Step Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-md">
          {/* STEP 1: IDENTITY & CATEGORY */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-cyan-600" />
                  <span>{isBg ? 'Стъпка 1: Идентичност на вашия бранд' : 'Step 1: Brand & Category'}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isBg ? 'Как искате клиентите да ви откриват в каталога на платформата?' : 'How should clients find you in search results?'}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isBg ? 'Име на бизнеса / Студиото / Бранда *' : 'Business / Brand Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="напр. Studio Lumina, DJ Alex, Villa Grand"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Основна категория *' : 'Primary Category *'}
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => handleCategoryChange(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Основен град *' : 'Primary City *'}
                    </label>
                    <CitySelect
                      value={city}
                      onChange={(c) => setCity(c)}
                      language={language}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isBg ? 'Кратък слоган / мото (Tagline)' : 'Catchy Tagline'}
                  </label>
                  <input
                    type="text"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="напр. Улавяме незабравимите мигове с кинематографичен почерк"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Радиус на обслужване' : 'Service Travel Radius'}
                    </label>
                    <select
                      value={serviceRadiusKm}
                      onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      <option value={25}>Само в града (до 25 км)</option>
                      <option value={50}>Регионално (до 50 км)</option>
                      <option value={100}>Областно (до 100 км)</option>
                      <option value={300}>Цялата страна (до 300+ км)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Персонализиран адрес на витрината (URL slug)' : 'Storefront URL Slug'}
                    </label>
                    <div className="flex items-center bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs">
                      <span className="text-slate-400 font-mono">eventor.bg/business/</span>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => setSlug(slugify(e.target.value))}
                        className="font-bold text-cyan-700 bg-transparent outline-none flex-1 ml-1"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ABOUT & CONTACTS */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <Users className="w-5 h-5 text-cyan-600" />
                  <span>{isBg ? 'Стъпка 2: За вашия бизнес и контакти' : 'Step 2: About & Direct Contacts'}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isBg ? 'Споделете с клиентите какво ви отличава и как могат да се свържат с вас.' : 'Tell clients about your experience and how to reach you.'}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      {isBg ? 'Представяне на бизнеса / За нас *' : 'About Business / Bio *'}
                    </label>
                    <span className="text-[11px] text-slate-400">{description.length} символа</span>
                  </div>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Разкажете за вашия стил, ценности, какво включва работата ви и защо клиентите ви се доверяват..."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Телефон за клиенти *' : 'Contact Phone *'}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+359 88 123 4567"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Официален имейл' : 'Business Email'}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="contact@studio.bg"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Години професионален опит' : 'Years of Experience'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={40}
                      value={yearsExperience}
                      onChange={(e) => setYearsExperience(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Уебсайт / Instagram / Facebook' : 'Website or Social Link'}
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://instagram.com/mybrand"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: BRANDING & VISUALS */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-cyan-600" />
                  <span>{isBg ? 'Стъпка 3: Визуална идентичност (Лого & Корица)' : 'Step 3: Logo & Cover Banner'}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isBg ? 'Изберете висококачествена корица и аватар/лого, които ще грабнат вниманието на клиентите.' : 'Select compelling imagery for your public profile.'}
                </p>
              </div>

              {/* Cover Banner Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {isBg ? 'Изберете стилна корица или въведете собствен линк' : 'Choose Cover Photo'}
                </label>
                
                {/* Live Banner Preview */}
                <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200 mb-3 shadow-inner group">
                  <img src={coverImage} alt="Cover preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4">
                    <span className="text-white text-xs font-bold bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-lg">
                      {isBg ? 'Преглед на корицата' : 'Cover Preview'}
                    </span>
                  </div>
                </div>

                {/* Preset Cover Grid */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                  {PRESET_COVERS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCoverImage(preset.url)}
                      className={`relative rounded-xl overflow-hidden aspect-video border-2 transition-all cursor-pointer ${
                        coverImage === preset.url
                          ? 'border-cyan-500 ring-2 ring-cyan-200 scale-95 shadow-md'
                          : 'border-transparent opacity-75 hover:opacity-100 hover:scale-105'
                      }`}
                    >
                      <img src={preset.url} alt={preset.title} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>

                <input
                  type="url"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://images.unsplash.com/... (линк към корица)"
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-700"
                />
              </div>

              {/* Logo / Profile Picture Selector */}
              <div className="pt-3 border-t border-slate-100">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  {isBg ? 'Лого или снимка на изпълнителя' : 'Business Logo / Profile Photo'}
                </label>

                <div className="flex items-center gap-4">
                  <img
                    src={logoImage}
                    alt="Logo preview"
                    className="w-16 h-16 rounded-2xl object-cover ring-2 ring-cyan-500/30 shadow-md shrink-0"
                  />

                  <div className="space-y-2 flex-1">
                    <div className="flex gap-2">
                      {PRESET_LOGOS.map((pUrl, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setLogoImage(pUrl)}
                          className={`w-9 h-9 rounded-xl overflow-hidden border-2 cursor-pointer transition ${
                            logoImage === pUrl ? 'border-cyan-500 scale-110 shadow-sm' : 'border-slate-200 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={pUrl} alt="preset" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                    <input
                      type="url"
                      value={logoImage}
                      onChange={(e) => setLogoImage(e.target.value)}
                      placeholder="Линк към вашето лого/снимка"
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: FIRST SERVICE PACKAGE */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-600" />
                  <span>{isBg ? 'Стъпка 4: Добавете вашия първи ценови пакет' : 'Step 4: Create Your First Pricing Package'}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isBg
                    ? 'Пакетите позволяват на клиентите веднага да видят какво предлагате и да направят резервация с капаро.'
                    : 'Packages allow customers to see clear pricing and book with a deposit.'}
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-50/40 via-teal-50/20 to-slate-50 border border-cyan-100 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isBg ? 'Име на пакета *' : 'Package Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={packageName}
                      onChange={(e) => setPackageName(e.target.value)}
                      placeholder="напр. Пълен сватбен ден (8 часа)"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isBg ? 'Цена (€ евро) *' : 'Price (€) *'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">€</span>
                      <input
                        type="number"
                        min={10}
                        required
                        value={packagePrice}
                        onChange={(e) => setPackagePrice(Number(e.target.value))}
                        className="w-full pl-8 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-black text-cyan-800"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isBg ? 'Времетраене (часове)' : 'Duration (Hours)'}
                    </label>
                    <div className="relative">
                      <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="number"
                        min={1}
                        max={48}
                        value={packageDurationHours}
                        onChange={(e) => setPackageDurationHours(Number(e.target.value))}
                        className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                      {isBg ? 'Кратко описание на пакета' : 'Package Summary'}
                    </label>
                    <input
                      type="text"
                      value={packageDesc}
                      onChange={(e) => setPackageDesc(e.target.value)}
                      placeholder="Кратко обобщение на услугата"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                  </div>
                </div>

                {/* Features list */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isBg ? 'Какво включва пакетът (Основни точки)' : 'Included Features'}
                  </label>
                  
                  <div className="space-y-1.5 mb-2.5">
                    {features.map((feat, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                        <span className="flex items-center gap-2 font-medium text-slate-800">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          <span>{feat}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveFeature(idx)}
                          className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newFeatureInput}
                      onChange={(e) => setNewFeatureInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddFeature();
                        }
                      }}
                      placeholder="Добавете услуга (напр. Включен транспорт, Обработка до 14 дни...)"
                      className="flex-1 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddFeature}
                      className="px-3 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Добави' : 'Add'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW & LAUNCH */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <Rocket className="w-5 h-5 text-cyan-600" />
                  <span>{isBg ? 'Стъпка 5: Преглед на витрината и стартиране' : 'Step 5: Review & Launch Profile'}</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {isBg ? 'Ето как ще изглежда вашият профил за клиентите в Eventor.' : 'Review your storefront before publishing.'}
                </p>
              </div>

              {/* Interactive Public Profile Card Preview */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg hover:shadow-xl transition-all">
                {/* Cover Banner */}
                <div className="relative h-40 w-full overflow-hidden">
                  <img src={coverImage} alt={name} className="w-full h-full object-cover" />
                  <div className="absolute top-3 right-3 bg-black/40 backdrop-blur-md px-3 py-1 rounded-full text-white text-[11px] font-extrabold flex items-center gap-1 border border-white/20">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>5.0 (Нов)</span>
                  </div>
                  <div className="absolute bottom-3 left-4">
                    <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-cyan-600 text-white shadow-sm">
                      {categoryName}
                    </span>
                  </div>
                </div>

                {/* Profile Body */}
                <div className="p-5">
                  <div className="flex items-start gap-3.5">
                    <img
                      src={logoImage}
                      alt={name}
                      className="w-14 h-14 rounded-2xl object-cover ring-4 ring-white shadow-md -mt-10 bg-white shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="text-lg font-black text-slate-900 truncate">{name}</h3>
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Проверен</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{tagline || 'Професионални празнични услуги'}</p>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1 text-slate-500 font-medium">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{city} (до {serviceRadiusKm} км)</span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Начална цена</span>
                      <span className="text-sm font-black text-cyan-800">€{packagePrice}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary Checklist */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs">
                <div className="font-extrabold text-slate-800 mb-2">Обобщение на данните за витрината:</div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>URL адрес на витрината:</span>
                  <span className="font-mono font-bold text-cyan-700">/business/{slugify(slug || name)}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Телефон за директни запитвания:</span>
                  <span className="font-bold text-slate-800">{phone}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Стартов ценови пакет:</span>
                  <span className="font-bold text-emerald-700">{packageName} (€{packagePrice} / {packageDurationHours}ч)</span>
                </div>
              </div>

              {/* Terms Agreement Checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500 mt-0.5"
                />
                <span className="text-xs text-slate-600 leading-relaxed">
                  Потвърждавам, че данните за моя бизнес са точни и се съгласявам с правилата за верифицирани партньори и политиките за ескроу сигурност на Eventor.
                </span>
              </label>
            </div>
          )}

          {/* Navigation Controls Bottom Bar */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between gap-4">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={prevStep}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{isBg ? 'Назад' : 'Back'}</span>
              </button>
            ) : (
              <Link
                to="/business/dashboard"
                className="text-xs text-slate-400 hover:text-slate-600 font-bold"
              >
                {isBg ? 'Пропусни засега' : 'Skip for now'}
              </Link>
            )}

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={nextStep}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 text-white text-xs sm:text-sm font-bold shadow-md shadow-cyan-600/20 active:scale-95 transition cursor-pointer"
              >
                <span>{isBg ? 'Продължи напред' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleCompleteOnboarding}
                className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-black shadow-lg shadow-emerald-600/25 active:scale-95 transition cursor-pointer disabled:opacity-50"
              >
                <Rocket className="w-4 h-4" />
                <span>{isSubmitting ? (isBg ? 'Публикуване...' : 'Publishing...') : (isBg ? 'Публикувай витрината и отвори таблото 🚀' : 'Launch My Storefront & Dashboard 🚀')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
