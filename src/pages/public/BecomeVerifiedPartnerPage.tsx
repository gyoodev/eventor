import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  TrendingUp,
  Zap,
  Lock,
  CheckCircle2,
  Building2,
  Sparkles,
  ArrowRight,
  Check,
  Award,
  Phone,
  Mail,
  Globe,
  FileCheck,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { CitySelect } from '../../components/common/CitySelect';

export const BecomeVerifiedPartnerPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const currentUser = storage.getCurrentUser();
  const categories = storage.getCategories();

  const [businessName, setBusinessName] = useState('');
  const [bulstat, setBulstat] = useState('');
  const [contactPerson, setContactPerson] = useState(currentUser?.name || '');
  const [category, setCategory] = useState(categories[0]?.name || 'Photography');
  const [city, setCity] = useState(currentUser?.city || 'София');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [experienceYears, setExperienceYears] = useState(3);
  const [eventsCompleted, setEventsCompleted] = useState(25);
  const [website, setWebsite] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName.trim() || !bulstat.trim() || !contactPerson.trim()) {
      showToast(
        isBg
          ? 'Моля, попълнете наименованието на фирмата, ЕИК/БУЛСТАТ и лице за контакт.'
          : 'Please fill in Company Name, Bulstat/EIK, and Contact Person.',
        'danger'
      );
      return;
    }

    setIsSubmitting(true);

    try {
      storage.submitVerificationApplication({
        businessId: currentUser?.id || `biz-${Date.now()}`,
        businessName: businessName.trim(),
        bulstat: bulstat.trim(),
        contactPerson: contactPerson.trim(),
        category,
        city,
        email: email.trim(),
        phone: phone.trim(),
        experienceYears: Number(experienceYears) || 1,
        eventsCompleted: Number(eventsCompleted) || 1,
        website: website.trim(),
        notes: notes.trim(),
      });

      setIsSubmitted(true);
      showToast(
        isBg
          ? 'Кандидатурата ви за верификация е приета успешно!'
          : 'Your partner verification application has been submitted!',
        'success'
      );
    } catch (err) {
      showToast(
        isBg ? 'Възникна грешка при подаване на кандидатурата.' : 'Error submitting application.',
        'danger'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* ========================================================================= */}
        {/* 1. HERO BANNER                                                            */}
        {/* ========================================================================= */}
        <div className="rounded-3xl p-8 sm:p-14 text-white text-center relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#0A192F] to-cyan-950 border border-slate-800 shadow-2xl">
          <div className="ep-hero-grid ep-hero-grid-dark" />
          <div className="ep-aurora bg-teal-400/25 w-96 h-72 -left-20 -top-20" />
          <div className="ep-flow-line absolute bottom-0 inset-x-0" />
          {/* Ambient Glow */}
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-cyan-500/20 blur-[100px] rounded-full pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-teal-500/15 blur-[100px] rounded-full pointer-events-none" />

          <div className="relative z-10 max-w-3xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-bold border border-cyan-500/30 mb-4">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isBg ? 'Официална Програма за Партньори' : 'Partner Verification Program'}</span>
            </span>

            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4 leading-tight">
              {isBg ? 'Станете Верифициран Партньор на Eventor' : 'Become a Verified Eventor Partner'}
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-8 max-w-2xl mx-auto">
              {isBg
                ? 'Отличете се в каталога със зелена значка за надеждност. Проверените бизнеси получават до 3.8 пъти повече запитвания и печелят доверието на организаторите.'
                : 'Stand out with our verified trust badge. Certified vendors receive 3.8x more booking leads and direct access to high-budget events.'}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#apply-form"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-black text-sm text-slate-950 bg-gradient-to-r from-cyan-400 to-teal-300 hover:from-cyan-300 hover:to-teal-200 active:scale-[0.98] transition shadow-lg shadow-cyan-500/20 cursor-pointer"
              >
                <FileCheck className="w-4 h-4" />
                <span>{isBg ? 'Подай кандидатура сега' : 'Apply for Verification'}</span>
              </a>

              <Link
                to="/pricing"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-bold text-sm text-white bg-white/10 hover:bg-white/20 active:scale-[0.98] transition border border-white/20"
              >
                <span>{isBg ? 'Виж абонаментните планове' : 'View Pricing Plans'}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. 4 VALUE PILLARS                                                        */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: ShieldCheck,
              color: 'from-emerald-500 to-teal-400',
              title: isBg ? 'Зелена значка за доверие' : 'Verified Trust Badge',
              desc: isBg
                ? 'Потвърждава вашата легитимност, проверен ЕИК и професионална репутация пред младоженци и фирми.'
                : 'Validates your legal business credentials, registered tax ID, and track record.',
            },
            {
              icon: TrendingUp,
              color: 'from-cyan-500 to-blue-500',
              title: isBg ? 'Приоритет в търсенето' : 'Priority Ranking',
              desc: isBg
                ? 'Вашият профил излиза на челни позиции в каталога при търсене по град, категория и рейтинг.'
                : 'Your profile appears at the top of category searches and recommendations.',
            },
            {
              icon: Zap,
              color: 'from-amber-500 to-orange-400',
              title: isBg ? 'Директни запитвания' : 'Instant Leads',
              desc: isBg
                ? 'Получавате незабавни известия за нови клиентски запитвания преди останалите в платформата.'
                : 'Receive instant notifications for high-value requests before unverified listings.',
            },
            {
              icon: Lock,
              color: 'from-indigo-500 to-violet-500',
              title: isBg ? 'PayPal Ескроу защита' : 'Escrow Security',
              desc: isBg
                ? 'Гарантирано получаване на капаро за всяка резервация без риск от фалшиви запитвания.'
                : 'Guaranteed customer deposits held securely until successful event delivery.',
            },
          ].map((item, idx) => (
            <div
              key={idx}
              className="ep-card ep-card-sheen p-6 sm:p-8 text-center flex flex-col items-center"
            >
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${item.color} flex items-center justify-center text-white mb-4 shadow-md`}
              >
                <item.icon className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900 mb-2">{item.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        {/* ========================================================================= */}
        {/* 3. APPLICATION FORM                                                       */}
        {/* ========================================================================= */}
        <div id="apply-form" className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm">
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 text-xs font-bold border border-cyan-200 mb-2">
                <FileCheck className="w-3.5 h-3.5 text-cyan-600" />
                <span>{isBg ? 'Формуляр за кандидатстване' : 'Application Form'}</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {isBg ? 'Подайте заявка за верификация' : 'Apply for Business Verification'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {isBg
                  ? 'Екипът ни ще прегледа данните ви и ще се свърже с вас в рамките на 24 часа.'
                  : 'Our compliance team will review your application within 24 hours.'}
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-emerald-900 mb-1">
                  {isBg ? 'Благодарим ви! Кандидатурата е приета.' : 'Thank you! Application Received.'}
                </h3>
                <p className="text-xs text-emerald-700 max-w-md mx-auto mb-6">
                  {isBg
                    ? 'Вашата заявка за верификация е записана. Ще прегледаме предоставената информация и ще активираме значката ви.'
                    : 'Your verification request has been logged. We will review your credentials and activate your verified badge.'}
                </p>
                <Link
                  to="/businesses"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-emerald-900 bg-white border border-emerald-300 hover:bg-emerald-100 transition shadow-xs"
                >
                  <span>{isBg ? 'Обратно към каталога' : 'Back to Directory'}</span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Наименование на фирмата' : 'Legal Company Name'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={isBg ? 'Студио Визия ЕООД' : 'Studio Vision Ltd'}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'ЕИК / БУЛСТАТ' : 'Company Tax ID / Bulstat'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={bulstat}
                      onChange={(e) => setBulstat(e.target.value)}
                      placeholder="205123456"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Лице за контакт' : 'Contact Person'} *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder={isBg ? 'Георги Иванов' : 'John Doe'}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Основна категория' : 'Primary Category'}
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500 cursor-pointer"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Град на дейност' : 'Home City'}
                    </label>
                    <CitySelect
                      value={city}
                      onChange={(val) => setCity(val)}
                      language={language}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Телефон' : 'Phone'}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+359 88 123 4567"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Опит в години' : 'Years of Experience'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                      {isBg ? 'Завършени събития' : 'Events Completed'}
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={eventsCompleted}
                      onChange={(e) => setEventsCompleted(Number(e.target.value))}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isBg ? 'Уебсайт или Instagram / Facebook портфолио' : 'Website or Social Portfolio Link'}
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://instagram.com/myweddingbrand"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    {isBg ? 'Допълнителни бележки или информация' : 'Additional Notes / Equipment'}
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder={
                      isBg
                        ? 'Опишете накратко техниката, екипа, сертификати или награди...'
                        : 'Describe equipment, team size, awards, or specializations...'
                    }
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl font-black text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 disabled:opacity-60 cursor-pointer pt-3"
                >
                  {isSubmitting ? (
                    <span>{isBg ? 'Изпращане...' : 'Submitting...'}</span>
                  ) : (
                    <>
                      <FileCheck className="w-4 h-4" />
                      <span>{isBg ? 'Изпрати кандидатура за верификация' : 'Submit Verification Request'}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
