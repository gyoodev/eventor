import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User, Booking, CustomerEvent, CustomerRequest } from '../../types';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Camera,
  ShieldCheck,
  ShieldAlert,
  CheckCircle2,
  Lock,
  Sliders,
  Bell,
  Globe,
  Plus,
  LogOut,
  Heart,
  Send,
  Building2,
  Kanban,
  Trash2,
  ArrowUpRight,
  Check,
  X,
  Sparkles,
  CalendarCheck,
  Activity,
  KeyRound,
  ExternalLink,
} from 'lucide-react';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=250&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=250&auto=format&fit=crop&q=80',
];

export const UserProfilePage: React.FC = () => {
  const { t, language } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [currentUser, setCurrentUser] = useState<User>(() => storage.getCurrentUser() || {
    id: 'guest',
    name: 'Guest User',
    email: 'user@eventor.com',
    role: 'CUSTOMER',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    city: 'Sofia',
  });
  const { showToast } = useToast();
  const [isWizardOpen, setIsWizardOpen] = useState(false);

  useEffect(() => {
    if (!storage.isLoggedIn()) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    storage.logout();
    showToast(language === 'bg' ? 'Успешно излязохте от профила си.' : 'Logged out successfully.', 'info');
    navigate('/login');
  };

  const isBg = language === 'bg';

  // Active Tab: 'personal' | 'events' | 'activity' | 'security' | 'preferences'
  const initialTab = (searchParams.get('tab') as any) || 'personal';
  const [activeTab, setActiveTab] = useState<'personal' | 'events' | 'activity' | 'security' | 'preferences'>(initialTab);

  // Form Fields
  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone || '+359 88 123 4567');
  const [city, setCity] = useState(currentUser.city || 'Sofia');
  const [avatar, setAvatar] = useState(currentUser.avatar);
  const [bio, setBio] = useState(
    currentUser.role === 'CUSTOMER'
      ? isBg
        ? 'С вълнение планирам специални събития в София и България! Търся коректни, прозрачни и проверени професионалисти.'
        : 'Excitedly planning milestone celebrations in Sofia and across Bulgaria! Looking for authentic, transparent vendors.'
      : currentUser.role === 'BUSINESS_OWNER'
      ? isBg
        ? 'Отдаден специалист в сватбения и събитиен сектор, посветен на създаването на незабравими моменти с максимален професионализъм.'
        : 'Passionate wedding & event specialist dedicated to delivering unforgettable moments with utmost professionalism.'
      : isBg
      ? 'Администратор на платформата, следящ за сигурността, качеството и коректните взаимодействия в Eventor.'
      : 'Platform administrator overseeing marketplace compliance, verified registrations, and customer security.'
  );

  // Security Form Fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Preferences
  const [notifyQuotes, setNotifyQuotes] = useState(true);
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [notifyBookings, setNotifyBookings] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(false);
  const [notifySms, setNotifySms] = useState(true);
  const [preferredCurrency, setPreferredCurrency] = useState('EUR');
  const [preferredLanguage, setPreferredLanguage] = useState('bg');

  // Activity Data
  const [events, setEvents] = useState<CustomerEvent[]>(storage.getEvents());
  const [requests, setRequests] = useState<CustomerRequest[]>(storage.getRequests());
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [favorites, setFavorites] = useState<string[]>(storage.getFavorites());

  // Show Avatar Picker Modal
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      const u = storage.getCurrentUser();
      if (u) {
        setCurrentUser(u);
        setName(u.name);
        setEmail(u.email);
        setPhone(u.phone || '');
        setCity(u.city || '');
        setAvatar(u.avatar);
      }
      setEvents(storage.getEvents());
      setRequests(storage.getRequests());
      setBookings(storage.getBookings());
      setFavorites(storage.getFavorites());
    });
  }, []);

  const handleSavePersonalInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast(isBg ? 'Името не може да бъде празно' : 'Name cannot be empty', 'danger');
      return;
    }

    const updated: User = {
      ...currentUser,
      name,
      email,
      phone,
      city,
      avatar,
    };

    storage.updateUser(updated);
    showToast(
      isBg
        ? 'Информацията за профила беше запазена успешно!'
        : 'Personal profile information saved successfully!',
      'success'
    );
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      showToast(isBg ? 'Моля, въведете текущата си парола' : 'Please enter your current password', 'danger');
      return;
    }
    if (newPassword.length < 6) {
      showToast(
        isBg ? 'Новата парола трябва да съдържа поне 6 символа' : 'New password must be at least 6 characters long',
        'danger'
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast(isBg ? 'Новите пароли не съвпадат' : 'New passwords do not match', 'danger');
      return;
    }

    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    showToast(isBg ? 'Паролата на акаунта беше обновена успешно!' : 'Account password updated securely!', 'success');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(
      isBg
        ? 'Предпочитанията за известия и език са запазени!'
        : 'Notification and language preferences saved!',
      'success'
    );
  };

  const handleSelectPresetAvatar = (url: string) => {
    setAvatar(url);
    setShowAvatarPicker(false);
    showToast(
      isBg
        ? 'Снимката е избрана! Натиснете "Запази промените", за да приложите.'
        : 'Profile photo updated! Click "Save Changes" to apply.',
      'info'
    );
  };

  // Calculate totals
  const totalSpend = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="min-h-[90vh] bg-slate-50/60 py-8 pb-16">
      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />

      <div className="container mx-auto px-4 max-w-7xl">
        {/* 1. Hero Cover & Profile Header Card */}
        <div className="bg-white border border-slate-200/80 rounded-3xl shadow-sm overflow-hidden mb-8">
          {/* Decorative Gradient Cover */}
          <div className="relative h-44 sm:h-52 bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 overflow-hidden">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />
            {/* Quick Badge overlay */}
            <div className="absolute top-4 right-4 z-10">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono font-medium bg-black/40 backdrop-blur-md text-cyan-200 border border-white/15 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>ID: {currentUser.id.slice(0, 10)}...</span>
              </span>
            </div>
          </div>

          {/* Profile Details Bar */}
          <div className="px-6 sm:px-8 pb-6 relative">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              {/* Avatar + Info */}
              <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-16 sm:-mt-20">
                {/* Avatar with Change Overlay */}
                <div className="relative shrink-0 self-start sm:self-auto">
                  <img
                    src={avatar}
                    alt={name}
                    className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover ring-4 ring-white shadow-xl bg-slate-100"
                  />
                  <button
                    type="button"
                    className="absolute -bottom-1.5 -right-1.5 w-9 h-9 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-105 cursor-pointer ring-2 ring-white"
                    title="Change profile avatar"
                    onClick={() => setShowAvatarPicker(true)}
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                <div className="pt-2">
                  <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                      {currentUser.name}
                    </h1>
                    {currentUser.role === 'ADMIN' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Администратор на платформата' : 'Platform Admin'}</span>
                      </span>
                    ) : currentUser.role === 'BUSINESS_OWNER' ? (
                      <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Проверен партньор' : 'Verified Pro Provider'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Проверен организатор' : 'Verified Event Host'}</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-cyan-600" />
                      <span>{currentUser.email}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{currentUser.city || (isBg ? 'София, България' : 'Sofia, Bulgaria')}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{isBg ? 'Член от 2026 г.' : 'Member since 2026'}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 self-start md:self-end">
                {currentUser.role === 'CUSTOMER' && (
                  <Link
                    to="/events/new"
                    className="btn-primary-modern text-xs py-2 px-4 shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    <span>{isBg ? 'Планирай събитие' : 'Plan Event'}</span>
                  </Link>
                )}
                {currentUser.role === 'BUSINESS_OWNER' && (
                  <Link
                    to="/business/settings"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>{isBg ? 'Бизнес профил' : 'Business Profile'}</span>
                  </Link>
                )}
                {currentUser.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors"
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>{isBg ? 'Админ панел' : 'Admin Dashboard'}</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isBg ? 'Изход' : 'Sign Out'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Modern Horizontal Tabs Strip */}
          <div className="border-t border-slate-100 bg-slate-50/70 px-4 sm:px-6 py-2.5 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              <button
                type="button"
                onClick={() => setActiveTab('personal')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'personal'
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <UserIcon className="w-4 h-4" />
                <span>{isBg ? 'Лични данни' : 'Personal Details'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('events')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'events'
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{isBg ? 'Моите събития' : 'My Events'}</span>
                {events.length > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                      activeTab === 'events' ? 'bg-white text-cyan-800' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {events.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('activity')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'activity'
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>{isBg ? 'Активност & Резервации' : 'My Activity & Bookings'}</span>
              </button>

              <Link
                to="/requests"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-all"
              >
                <Send className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Моите запитвания' : 'My Requests'}</span>
                {requests.length > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-cyan-100 text-cyan-800">
                    {requests.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setActiveTab('security')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Lock className="w-4 h-4" />
                <span>{isBg ? 'Сигурност & Парола' : 'Security & Password'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('preferences')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'preferences'
                    ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-600/30'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Sliders className="w-4 h-4" />
                <span>{isBg ? 'Настройки & Известия' : 'Notification Preferences'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* 2. Tab Content Areas Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Tab Panel */}
          <div className="lg:col-span-8">
            {/* TAB 1: PERSONAL INFORMATION */}
            {activeTab === 'personal' && (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-5 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                      {isBg ? 'Лични данни за акаунта' : 'Personal Account Details'}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isBg
                        ? 'Актуализирайте вашето публично име, имейл за връзка, телефон и град.'
                        : 'Update your public name, contact email, phone, and location.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isBg ? 'Завършен профил' : 'Profile Complete'}</span>
                  </span>
                </div>

                <form onSubmit={handleSavePersonalInfo} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Пълно име за показване' : 'Full Display Name'}
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={isBg ? 'напр. Мария Петрова' : 'e.g. Maria Petrova'}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Имейл адрес' : 'Email Address'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="maria@example.com"
                          required
                        />
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mt-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isBg ? 'Потвърден основен контакт' : 'Verified primary contact'}</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Телефонен номер' : 'Phone Number'}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+359 88 123 4567"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Град / Основен регион' : 'Home City / Primary Region'}
                      </label>
                      <CitySelect
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                        value={city}
                        onChange={(val) => setCity(val)}
                        language={language}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'URL адрес на аватар' : 'Avatar Image URL'}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          className="flex-1 rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-mono text-xs"
                          value={avatar}
                          onChange={(e) => setAvatar(e.target.value)}
                          placeholder="https://..."
                        />
                        <button
                          type="button"
                          onClick={() => setShowAvatarPicker(true)}
                          className="px-4 py-2.5 rounded-2xl border border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0"
                        >
                          {isBg ? 'Избери от галерия' : 'Choose Preset'}
                        </button>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Лично представяне / За събитието' : 'Personal / Event Bio'}
                      </label>
                      <textarea
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder={
                          isBg
                            ? 'Разкажете на изпълнителите за вашите идеи, визия или организация...'
                            : 'Tell vendors about your vision or organization...'
                        }
                      />
                      <p className="text-xs text-slate-400 mt-1.5">
                        {isBg
                          ? 'Видимо за проверените професионалисти, когато изпращате запитвания за оферти.'
                          : 'Visible to verified professionals when you submit quote requests.'}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      onClick={() => setName(currentUser.name)}
                    >
                      {isBg ? 'Възстанови' : 'Reset'}
                    </button>
                    <button
                      type="submit"
                      className="btn-primary-modern text-xs py-2.5 px-6 shadow-md"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      <span>{isBg ? 'Запази промените' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB: MY EVENTS */}
            {activeTab === 'events' && (
              <div className="space-y-6">
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-100">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                        <CalendarCheck className="w-5 h-5 text-cyan-600" />
                        <span>{isBg ? 'Управление на моите събития' : 'Manage My Events'}</span>
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isBg
                          ? 'Преглеждайте, управлявайте и организирайте вашите лични и корпоративни тържества.'
                          : 'Plan, organize, and manage your upcoming celebrations and milestones.'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Link
                        to="/my-events"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-cyan-600" />
                        <span>{isBg ? 'Пълен изглед' : 'Full Workspace'}</span>
                      </Link>
                      <button
                        type="button"
                        className="btn-primary-modern text-xs py-2 px-4 shadow-sm"
                        onClick={() => setIsWizardOpen(true)}
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" />
                        <span>{isBg ? 'Ново събитие' : 'New Event'}</span>
                      </button>
                    </div>
                  </div>

                  {events.length === 0 ? (
                    <div className="text-center py-12 px-4 rounded-3xl bg-slate-50 border border-slate-200/60">
                      <div className="w-16 h-16 rounded-3xl bg-cyan-100 text-cyan-700 flex items-center justify-center mx-auto mb-4">
                        <Calendar className="w-8 h-8" />
                      </div>
                      <h3 className="font-bold text-slate-900 text-base mb-1">
                        {isBg ? 'Все още нямате планирани събития' : 'No Events Planned Yet'}
                      </h3>
                      <p className="text-xs text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
                        {isBg
                          ? 'Създайте вашето събитие, за да изпращате лесно запитвания до фотографи, зали, DJ и декоратори.'
                          : 'Create your event to streamline quotes and bookings with verified vendors.'}
                      </p>
                      <button
                        type="button"
                        className="btn-primary-modern text-xs py-2.5 px-5 shadow-sm"
                        onClick={() => setIsWizardOpen(true)}
                      >
                        <Sparkles className="w-4 h-4 mr-1.5" />
                        <span>{isBg ? 'Създай първото си събитие' : 'Create Your First Event'}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {events.map((ev) => (
                        <div
                          key={ev.id}
                          className="p-4 rounded-2xl border border-slate-200/80 bg-white hover:border-cyan-300 hover:shadow-sm transition-all"
                        >
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1.5">
                                <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200/60">
                                  {ev.type}
                                </span>
                                <h3 className="font-bold text-slate-900 text-sm">{ev.title}</h3>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                                <span className="inline-flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                                  <span>{ev.date}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                  <span>{ev.location}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                  <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{ev.guestCount} {isBg ? 'гости' : 'guests'}</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                                  <span>{ev.budget.toLocaleString()} {ev.currency}</span>
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 self-start md:self-auto">
                              <Link
                                to={`/events/${ev.id}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors"
                              >
                                <Kanban className="w-3.5 h-3.5" />
                                <span>{isBg ? 'Табло' : 'Workspace'}</span>
                              </Link>
                              <button
                                type="button"
                                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title={isBg ? 'Изтрий' : 'Delete'}
                                onClick={() => {
                                  if (window.confirm(isBg ? 'Сигурни ли сте, че искате да изтриете това събитие?' : 'Are you sure you want to delete this event?')) {
                                    storage.deleteEvent(ev.id);
                                    setEvents(storage.getEvents());
                                    showToast(isBg ? 'Събитието е изтрито.' : 'Event deleted.', 'info');
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: ACTIVITY & BOOKINGS */}
            {activeTab === 'activity' && (
              <div className="space-y-6">
                {/* 4 Stat KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm text-center">
                    <div className="text-2xl sm:text-3xl font-black text-cyan-600 mb-1">{events.length}</div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isBg ? 'Активни събития' : 'Active Events'}
                    </div>
                  </div>
                  <Link
                    to="/requests"
                    className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm text-center block hover:border-cyan-400 transition-all group"
                  >
                    <div className="text-2xl sm:text-3xl font-black text-slate-900 group-hover:text-cyan-600 mb-1 flex items-center justify-center gap-1">
                      <span>{requests.length}</span>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600" />
                    </div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isBg ? 'Запитвания' : 'Requests'}
                    </div>
                  </Link>
                  <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm text-center">
                    <div className="text-2xl sm:text-3xl font-black text-emerald-600 mb-1">{bookings.length}</div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isBg ? 'Резервации' : 'Bookings'}
                    </div>
                  </div>
                  <div className="p-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm text-center">
                    <div className="text-2xl sm:text-3xl font-black text-amber-500 mb-1">€{totalSpend}</div>
                    <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isBg ? 'Общо ескроу' : 'Total Escrow'}
                    </div>
                  </div>
                </div>

                {/* Sent Requests Feed */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <Send className="w-4 h-4 text-cyan-600" />
                      <span>{isBg ? 'Моите изпратени запитвания' : 'My Service Requests'}</span>
                    </h3>
                    <Link to="/requests" className="text-xs text-cyan-600 hover:underline font-bold">
                      {isBg ? `Виж всички (${requests.length}) →` : `View All (${requests.length}) →`}
                    </Link>
                  </div>

                  {requests.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      {isBg ? 'Все още нямате изпратени запитвания за услуги.' : 'No service requests submitted yet.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {requests.slice(0, 3).map((req) => (
                        <div
                          key={req.id}
                          className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-cyan-100 text-cyan-800">
                                {req.categoryName}
                              </span>
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-white text-slate-700 border border-slate-200">
                                {req.status === 'Published'
                                  ? (isBg ? 'Публикувано' : 'Published')
                                  : req.status === 'Offers Received'
                                  ? (isBg ? 'Получени оферти' : 'Offers Received')
                                  : req.status}
                              </span>
                              <span className="text-xs text-slate-400">{req.date}</span>
                            </div>
                            <div className="font-bold text-slate-900 text-sm">{req.eventTitle}</div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              📍 {req.city} • {req.guestCount} {isBg ? 'гости' : 'guests'} • {isBg ? 'Бюджет' : 'Budget'}: €{req.budgetMin} – €{req.budgetMax}
                            </div>
                          </div>
                          <Link
                            to="/requests"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-cyan-700 bg-white hover:bg-cyan-50 border border-cyan-200 transition-colors self-start sm:self-auto shrink-0"
                          >
                            <span>{isBg ? `Оферти (${req.offersCount}) →` : `Offers (${req.offersCount}) →`}</span>
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirmed Bookings Feed */}
                <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
                    <h3 className="font-bold text-slate-900 text-base">
                      {isBg ? 'Потвърдени резервации' : 'Confirmed Bookings'}
                    </h3>
                    <Link to="/bookings" className="text-xs text-cyan-600 hover:underline font-bold">
                      {isBg ? `Виж всички (${bookings.length}) →` : `View All (${bookings.length}) →`}
                    </Link>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      {isBg ? 'Все още нямате потвърдени резервации.' : 'No confirmed bookings yet.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <img
                              src={bk.businessLogo}
                              alt={bk.businessName}
                              className="w-11 h-11 rounded-2xl object-cover ring-1 ring-slate-200 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900 text-sm">{bk.businessName}</div>
                              <div className="text-xs text-slate-500">
                                {bk.serviceSummary} • {isBg ? `Дата: ${bk.eventDate}` : `Event Date: ${bk.eventDate}`}
                              </div>
                              <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {isBg ? `Платено ескроу капаро (€${bk.depositAmount})` : `Escrow Deposit Paid (€${bk.depositAmount})`}
                              </span>
                            </div>
                          </div>
                          <div className="sm:text-right self-start sm:self-auto shrink-0">
                            <div className="text-base font-extrabold text-slate-900">€{bk.totalAmount}</div>
                            <Link
                              to="/messages"
                              className="inline-flex items-center gap-1 text-xs font-bold text-cyan-600 hover:underline mt-1"
                            >
                              <span>{isBg ? 'Чат с изпълнител' : 'Chat Vendor'} →</span>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 4: SECURITY & PASSWORD */}
            {activeTab === 'security' && (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="mb-6 pb-5 border-b border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {isBg ? 'Сигурност на акаунта & Парола' : 'Account Security & Credentials'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isBg
                      ? 'Управлявайте своята парола, сесии и ниво на защита на достъпа.'
                      : 'Manage your password, login sessions, and authentication security.'}
                  </p>
                </div>

                <form onSubmit={handleUpdatePassword} className="max-w-lg space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Текуща парола' : 'Current Password'}
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Нова парола' : 'New Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={isBg ? 'Минимум 6 символа' : 'Minimum 6 characters'}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Потвърди новата парола' : 'Confirm New Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="password"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={isBg ? 'Повторете новата парола' : 'Repeat new password'}
                        required
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="btn-primary-modern text-xs py-2.5 px-6 shadow-md"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      <span>{isBg ? 'Обнови паролата' : 'Update Password'}</span>
                    </button>
                  </div>
                </form>

                <div className="border-t border-slate-100 my-8"></div>

                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-0.5">
                      {isBg ? 'Двуфакторна автентикация (2FA)' : 'Two-Factor Authentication (2FA)'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {isBg
                        ? 'Защитете входа с код от SMS или приложение за автентикация.'
                        : 'Secure login with SMS or authenticator app verification codes.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFactorEnabled(!twoFactorEnabled);
                      showToast(
                        isBg
                          ? `Двуфакторната автентикация е ${!twoFactorEnabled ? 'активирана' : 'деактивирана'}`
                          : `Two-factor authentication ${!twoFactorEnabled ? 'enabled' : 'disabled'}`,
                        'info'
                      );
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      twoFactorEnabled ? 'bg-cyan-600' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        twoFactorEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: PREFERENCES */}
            {activeTab === 'preferences' && (
              <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="mb-6 pb-5 border-b border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                    {isBg ? 'Известия & Регионални настройки' : 'Notification & Regional Preferences'}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isBg
                      ? 'Определете как и кога Eventor да се свързва с вас относно запитвания и резервации.'
                      : 'Control how and when Eventor contacts you regarding bookings and quotes.'}
                  </p>
                </div>

                <form onSubmit={handleSavePreferences} className="space-y-6">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-3">
                      {isBg ? 'Имейл известия' : 'Email Notifications'}
                    </h3>
                    <div className="space-y-3">
                      {[
                        {
                          id: 'notifyQuotes',
                          checked: notifyQuotes,
                          setter: setNotifyQuotes,
                          label: isBg ? 'Получени оферти и предложения от изпълнители' : 'Vendor quote proposals & price offers received',
                        },
                        {
                          id: 'notifyMessages',
                          checked: notifyMessages,
                          setter: setNotifyMessages,
                          label: isBg ? 'Нови чат съобщения и файлове от изпълнители' : 'New chat messages & file attachments from service providers',
                        },
                        {
                          id: 'notifyBookings',
                          checked: notifyBookings,
                          setter: setNotifyBookings,
                          label: isBg ? 'PayPal потвърждения за капаро и етапи по резервации' : 'PayPal deposit confirmation & booking milestone alerts',
                        },
                        {
                          id: 'notifyDigest',
                          checked: notifyDigest,
                          setter: setNotifyDigest,
                          label: isBg ? 'Месечен бюлетин с идеи за събития и топ изпълнители' : 'Monthly event planning inspiration & top provider spotlight',
                        },
                      ].map((item) => (
                        <label
                          key={item.id}
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-50 transition-colors cursor-pointer"
                        >
                          <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                          <button
                            type="button"
                            onClick={() => item.setter(!item.checked)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              item.checked ? 'bg-cyan-600' : 'bg-slate-200'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                item.checked ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="font-bold text-slate-900 text-sm mb-3">
                      {isBg ? 'SMS и спешни известия' : 'SMS & Urgent Alerts'}
                    </h3>
                    <label className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/70 border border-slate-200/60 hover:bg-slate-50 transition-colors cursor-pointer">
                      <span className="text-xs font-semibold text-slate-700">
                        {isBg ? 'Изпращане на спешни SMS известия при потвърждение на резервация' : 'Send urgent SMS text messages when a vendor accepts a booking'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifySms(!notifySms)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          notifySms ? 'bg-cyan-600' : 'bg-slate-200'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            notifySms ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </label>
                  </div>

                  <div className="border-t border-slate-100 pt-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          {isBg ? 'Предпочитана валута' : 'Preferred Currency'}
                        </label>
                        <select
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-medium"
                          value={preferredCurrency}
                          onChange={(e) => setPreferredCurrency(e.target.value)}
                        >
                          <option value="EUR">EUR (€) - European Euro</option>
                          <option value="BGN">BGN (лв) - Български лев</option>
                          <option value="USD">USD ($) - US Dollar</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          {isBg ? 'Предпочитан език' : 'Preferred Language'}
                        </label>
                        <select
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-medium"
                          value={preferredLanguage}
                          onChange={(e) => setPreferredLanguage(e.target.value)}
                        >
                          <option value="bg">Български (BG)</option>
                          <option value="en">English (UK / EU)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="btn-primary-modern text-xs py-2.5 px-6 shadow-md"
                    >
                      <Check className="w-4 h-4 mr-1" />
                      <span>{isBg ? 'Запази настройките' : 'Save Preferences'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Right Sidebar: Profile Snapshot & Quick Shortcuts */}
          <div className="lg:col-span-4 space-y-6">
            {/* Account Status Card */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-500" />
                <span>{isBg ? 'Доверие & Верификация' : 'Account Trust & Verification'}</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between items-center p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60">
                  <span className="text-slate-600 font-medium">{isBg ? 'Потвърден имейл' : 'Email Verification'}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    {isBg ? '✓ Потвърден' : '✓ Verified'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60">
                  <span className="text-slate-600 font-medium">{isBg ? 'Потвърден телефон' : 'Phone Authenticated'}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    {isBg ? '✓ Потвърден' : '✓ Verified'}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60">
                  <span className="text-slate-600 font-medium">{isBg ? 'Сигурна ескроу защита' : 'Secure Escrow Protection'}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                    {isBg ? '✓ Защитено' : '✓ Protected'}
                  </span>
                </div>
              </div>
            </div>

            {/* Account Quick Actions */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-900 text-sm mb-1">{isBg ? 'Действия с акаунта' : 'Account Actions'}</h3>
              <p className="text-xs text-slate-500 mb-4">
                {isBg
                  ? 'Управлявайте вашия достъп или излезте от системата.'
                  : 'Manage your active session or log out of your account.'}
              </p>

              <button
                type="button"
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors flex items-center justify-center gap-2 cursor-pointer"
                onClick={handleLogout}
              >
                <LogOut className="w-4 h-4" />
                <span>{isBg ? 'Изход от профила' : 'Log Out'}</span>
              </button>
            </div>

            {/* Saved Favorites Shortcut */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-slate-900 text-sm">{isBg ? 'Запазени изпълнители' : 'Saved Favorites'}</h3>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60">
                  {favorites.length} {isBg ? 'запазени' : 'saved'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                {isBg
                  ? 'Бърз достъп до специалистите и локациите, които сте харесали.'
                  : 'Quickly access vendors and venues you bookmarked.'}
              </p>
              <Link
                to="/favorites"
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span>{isBg ? 'Виж запазените' : 'View Saved Vendors'}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Avatar Presets Picker Modal */}
      {showAvatarPicker && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150"
          onClick={() => setShowAvatarPicker(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {isBg ? 'Изберете профилна снимка' : 'Choose Profile Photo'}
              </h3>
              <button
                type="button"
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                onClick={() => setShowAvatarPicker(false)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-xs text-slate-500 mb-4">
                {isBg
                  ? 'Изберете един от готовите висококачествени аватари:'
                  : 'Select one of our curated high-resolution profile avatars:'}
              </p>
              <div className="grid grid-cols-3 gap-3">
                {AVATAR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className={`relative rounded-2xl overflow-hidden aspect-square ring-2 transition-all cursor-pointer ${
                      avatar === preset
                        ? 'ring-cyan-600 ring-offset-2 scale-105 shadow-md'
                        : 'ring-transparent hover:ring-cyan-300'
                    }`}
                    onClick={() => handleSelectPresetAvatar(preset)}
                  >
                    <img
                      src={preset}
                      alt={`Preset ${idx}`}
                      className="w-full h-full object-cover"
                    />
                    {avatar === preset && (
                      <div className="absolute inset-0 bg-cyan-600/30 flex items-center justify-center text-white">
                        <Check className="w-5 h-5 drop-shadow" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                onClick={() => setShowAvatarPicker(false)}
              >
                {isBg ? 'Отказ' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Event Wizard Modal */}
      <EventWizardModal
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onCreated={(newEvent: CustomerEvent) => {
          setIsWizardOpen(false);
          setEvents(storage.getEvents());
          showToast(
            isBg ? `Събитието "${newEvent.title}" е създадено успешно!` : `Event "${newEvent.title}" created successfully!`,
            'success'
          );
        }}
      />
    </div>
  );
};
