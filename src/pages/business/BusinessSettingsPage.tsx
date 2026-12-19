import React, { useState } from 'react';
import {Link} from 'react-router-dom';
import {doc,updateDoc} from 'firebase/firestore';
import {db} from '../../services/firebase';
import {
  Building2,
  ShieldCheck,
  Save,
  UploadCloud,
  CreditCard,
  CheckCircle2,
  Clock,
  Sparkles,
  Phone,
  Globe,
  FileText,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { Business } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { BusinessLayout } from '../../components/business/BusinessLayout';

export const BusinessSettingsPage: React.FC = () => {
  const { language } = useTranslation();
  const currentBiz: Business = storage.getActiveBusiness();

  const { showToast } = useToast();

  const [name, setName] = useState(currentBiz.name);
  const [tagline, setTagline] = useState(currentBiz.tagline);
  const [description, setDescription] = useState(currentBiz.description);
  const [city, setCity] = useState(currentBiz.city);
  const [categoryId,setCategoryId]=useState(currentBiz.categoryId);
  const categories=storage.getCategories();
  const [radius, setRadius] = useState(currentBiz.serviceRadiusKm);
  const [startingPrice, setStartingPrice] = useState(currentBiz.startingPrice);

  // Verification Form
  const [companyName, setCompanyName] = useState(currentBiz.name);
  const [regNumber, setRegNumber] = useState('');
  const [phone, setPhone] = useState(storage.getCurrentUser()?.phone||'');
  const [website, setWebsite] = useState('');
  const [submitted,setSubmitted]=useState(false);

  const isBg = language === 'bg';

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await updateDoc(doc(db,'businesses',currentBiz.id),{
      categoryId,categoryName:categories.find(c=>c.id===categoryId)?.name || currentBiz.categoryName,
      name,
      tagline,
      description,
      city,
      serviceRadiusKm: radius,
      startingPrice,
    }); } catch {showToast(isBg?'Неуспешен запис.':'Save failed.','danger');return}
    showToast(isBg ? 'Бизнес профилът е обновен успешно!' : 'Business profile updated!', 'success');
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    try{
      await storage.submitVerificationApplication({businessId:currentBiz.id,businessName:currentBiz.name,
        companyName,bulstat:regNumber,registrationNumber:regNumber,phone,website,email:storage.getCurrentUser()?.email||'',
        category:currentBiz.categoryName,city:currentBiz.city});
      setSubmitted(true);
    }catch{showToast(isBg?'Заявката не е изпратена.':'Submission failed.','danger');return}
    showToast(
      isBg
        ? 'Документите за верификация са изпратени за преглед от администратор!'
        : 'Verification documentation submitted for admin review!',
      'success'
    );
  };

  return (
    <BusinessLayout
      activeTitle={isBg ? 'Бизнес профил и верификация' : 'Business Profile & Verification'}
      activeSubtitle={
        isBg
          ? 'Управлявайте фирмените данни, видимостта в каталога и статуса на верификация.'
          : 'Manage organization credentials, listing visibility, and trust status.'
      }
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Profile Editor */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
            <h3 className="text-lg font-black text-slate-900">
              {isBg ? 'Данни за представяне в каталога' : 'Directory Listing Details'}
              <span className="ep-flow-line mt-3 block w-24" />
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <label className="vp-label">{isBg?'Категория за подходящи събития':'Event matching category'}
                <select required className="vp-field" value={categoryId} onChange={e=>setCategoryId(e.target.value)}>
                  {categories.map(c=><option key={c.id} value={c.id}>{(isBg?c.nameBg:c.nameEn)||c.name}</option>)}
                </select>
              </label>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {isBg ? 'Търговско име / Бранд' : 'Business Brand Name'}
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {isBg ? 'Слоган / Кратко мото' : 'Tagline / Slogan'}
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    {isBg ? 'Основен град' : 'Primary City'}
                  </label>
                  <input
                    type="text"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    {isBg ? 'Радиус (км)' : 'Radius (km)'}
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={radius}
                    onChange={(e) => setRadius(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    {isBg ? 'Начална цена (€)' : 'From Price (€)'}
                  </label>
                  <input
                    type="number"
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  {isBg ? 'Пълно описание на дейността' : 'Comprehensive Description'}
                </label>
                <textarea
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-95 transition shadow-lg shadow-cyan-600/20 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isBg ? 'Запази промените' : 'Save Profile Changes'}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right: Verification & Subscription */}
          <div className="lg:col-span-5 space-y-6">
            {/* Verification Status Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-base font-extrabold text-slate-900">
                  {isBg ? 'Фирмена верификация' : 'Business Verification'}
                </h3>
                {currentBiz.verified ? (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isBg ? 'ВЕРИФИЦИРАН' : 'VERIFIED'}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>{submitted?(isBg?'Заявено':'Submitted'):(isBg?'Непотвърден':'Unverified')}</span>
                  </span>
                )}
              </div>

              <p className="text-slate-500 text-xs leading-relaxed">
                {isBg
                  ? 'За да могат клиентите да резервират през платформата, профилът трябва да е потвърден.'
                  : 'Your profile must be verified before clients can book through the platform.'}
              </p>

              <form hidden={submitted||currentBiz.verified} onSubmit={handleSubmitVerification} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    {isBg ? 'Наименование на фирмата' : 'Legal Entity Name'}
                  </label>
                  <input
                    type="text"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    {isBg ? 'ЕИК / Булстат номер' : 'Trade Registry Number (EIK / UIC)'}
                  </label>
                  <input
                    type="text"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      {isBg ? 'Официален телефон' : 'Official Phone'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                      {isBg ? 'Уебсайт' : 'Website'}
                    </label>
                    <input
                      type="text"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Изпрати за верификация' : 'Update Verification Documents'}</span>
                </button>
              </form>
            </div>

            {/* Current Plan Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-4">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-cyan-50 text-cyan-800 border border-cyan-100">
                {isBg ? 'Абонаментен план' : 'Membership Plan'}
              </span>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-black text-slate-900">
                  {currentBiz.subscriptionTier} {isBg ? 'План' : 'Plan'}
                </h3>
              </div>
              <Link to="/pricing" className="vp-action">{isBg?'Виж плановете':'View plans'}</Link>
            </div>
          </div>
        </div>
      </div>
    </BusinessLayout>
  );
};
