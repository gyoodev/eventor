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
  Eye,
  EyeOff,
  Copy,
  CreditCard,
  HelpCircle,
  Laptop,
  CheckCheck,
  ChevronRight,
  BadgeCheck,
  MessageSquare,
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
  const { t, language, setLanguage } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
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

  const handleTabChange = (tab: 'personal' | 'events' | 'activity' | 'security' | 'preferences') => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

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
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Preferences
  const [notifyQuotes, setNotifyQuotes] = useState(true);
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [notifyBookings, setNotifyBookings] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(false);
  const [notifySms, setNotifySms] = useState(true);
  const [preferredCurrency, setPreferredCurrency] = useState('EUR');
  const [preferredLanguage, setPreferredLanguage] = useState<'bg' | 'en'>(language);

  // Activity Data
  const [events, setEvents] = useState<CustomerEvent[]>(storage.getEvents());
  const [requests, setRequests] = useState<CustomerRequest[]>(storage.getRequests());
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [favorites, setFavorites] = useState<string[]>(storage.getFavorites());

  // Show Avatar Picker Modal
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [customAvatarInput, setCustomAvatarInput] = useState('');
  const [copiedId, setCopiedId] = useState(false);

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
    setLanguage(preferredLanguage);
    showToast(
      isBg
        ? 'Предпочитанията за известия и език са запазени!'
        : 'Notification and regional preferences saved!',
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

  const handleApplyCustomAvatar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customAvatarInput.trim()) return;
    setAvatar(customAvatarInput.trim());
    setCustomAvatarInput('');
    setShowAvatarPicker(false);
    showToast(
      isBg
        ? 'Снимката е заредена! Натиснете "Запази промените", за да приложите.'
        : 'Custom photo applied! Click "Save Changes" to apply.',
      'info'
    );
  };

  const getPasswordStrength = () => {
    if (!newPassword) return null;
    if (newPassword.length < 6) {
      return { label: isBg ? 'Твърде слаба' : 'Too weak', color: 'bg-rose-500', text: 'text-rose-600', width: '25%' };
    }
    if (newPassword.length < 9 || !/[0-9]/.test(newPassword)) {
      return { label: isBg ? 'Средна' : 'Fair', color: 'bg-amber-500', text: 'text-amber-600', width: '55%' };
    }
    if (/[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword)) {
      return { label: isBg ? 'Отлична и сигурна' : 'Strong & Secure', color: 'bg-emerald-500', text: 'text-emerald-600', width: '100%' };
    }
    return { label: isBg ? 'Добра' : 'Good', color: 'bg-cyan-500', text: 'text-cyan-600', width: '80%' };
  };

  // Calculate totals
  const totalSpend = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const pwStrength = getPasswordStrength();

  // Avatar initials helper
  const getInitials = (n: string) => {
    if (!n) return 'EV';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return n.slice(0, 2).toUpperCase();
  };

  return (
    <div className="min-h-[90vh] bg-slate-50/70 py-8 pb-16">
      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />

      <div className="container mx-auto px-4 max-w-7xl">
        {/* =========================================================================
            1. HERO COVER & PROFILE HEADER CARD
            ========================================================================= */}
        <div className="bg-white border border-slate-200/90 rounded-3xl shadow-sm overflow-hidden mb-8">
          {/* Decorative Gradient Cover */}
          <div
            className="relative h-48 sm:h-56 overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #071324 0%, #0A2540 35%, #0D4E73 70%, #082845 100%)',
            }}
          >
            {/* Ambient glows */}
            <div className="absolute -top-10 -left-10 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
            <div className="absolute top-1/2 right-1/4 w-80 h-80 rounded-full bg-teal-400/15 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-10 right-10 w-64 h-64 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

            {/* Geometric Mesh Overlay */}
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(rgba(92,234,219,0.4) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
              }}
            />

            {/* Top Bar: Brand Watermark & Interactive Copyable User ID */}
            <div className="absolute top-4 left-6 right-6 flex items-center justify-between z-10">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-white/80 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                <span>Eventor Member Hub</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(currentUser.id);
                  setCopiedId(true);
                  showToast(isBg ? 'Потребителското ID е копирано!' : 'User ID copied to clipboard!', 'info');
                  setTimeout(() => setCopiedId(false), 2500);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-medium bg-black/40 hover:bg-black/60 backdrop-blur-md text-cyan-200 border border-white/20 shadow-sm transition-all cursor-pointer group"
                title={isBg ? 'Кликнете за копиране на ID' : 'Click to copy user ID'}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>ID: {currentUser.id.slice(0, 8)}...</span>
                {copiedId ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : (
                  <Copy className="w-3 h-3 text-white/50 group-hover:text-white transition-colors" />
                )}
              </button>
            </div>

            {/* Stats strip at bottom right of cover - CLEAR OF THE AVATAR */}
            <div className="absolute bottom-4 right-6 hidden sm:flex items-center gap-2.5 z-10">
              <button
                type="button"
                onClick={() => handleTabChange('events')}
                className="px-3.5 py-1.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/15 flex items-center gap-2 text-xs text-white/90 transition-all cursor-pointer"
              >
                <CalendarCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-extrabold text-white">{events.length}</span>
                <span className="text-white/60">{isBg ? 'събития' : 'events'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('activity')}
                className="px-3.5 py-1.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/15 flex items-center gap-2 text-xs text-white/90 transition-all cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-teal-400" />
                <span className="font-extrabold text-white">{requests.length}</span>
                <span className="text-white/60">{isBg ? 'запитвания' : 'requests'}</span>
              </button>

              <Link
                to="/favorites"
                className="px-3.5 py-1.5 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/15 flex items-center gap-2 text-xs text-white/90 transition-all"
              >
                <Heart className="w-3.5 h-3.5 text-rose-400" />
                <span className="font-extrabold text-white">{favorites.length}</span>
                <span className="text-white/60">{isBg ? 'запазени' : 'saved'}</span>
              </Link>
            </div>
          </div>

          {/* Profile Identity Bar */}
          <div className="ep-mesh px-6 sm:px-8 pb-6 pt-2 relative">
            <div className="ep-flow-line absolute inset-x-0 top-0" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Avatar + Info Block (Avatar floats up, text stays crisp on white) */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                {/* Avatar with Gradient Ring Protruding into Cover */}
                <div className="relative shrink-0 -mt-16 sm:-mt-20 group z-10">
                  <div className="ep-lift w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-1 bg-gradient-to-tr from-cyan-500 via-teal-400 to-sky-300 shadow-2xl ring-4 ring-white">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={name}
                        className="w-full h-full rounded-[22px] object-cover bg-slate-100"
                      />
                    ) : (
                      <div className="w-full h-full rounded-[22px] bg-gradient-to-br from-cyan-600 to-slate-900 flex items-center justify-center text-white text-2xl font-black tracking-wider">
                        {getInitials(name)}
                      </div>
                    )}
                  </div>

                  {/* Camera change button */}
                  <button
                    type="button"
                    className="absolute -bottom-1 -right-1 w-9 h-9 rounded-2xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110 cursor-pointer ring-3 ring-white"
                    title={isBg ? 'Промени профилната снимка' : 'Change profile photo'}
                    onClick={() => setShowAvatarPicker(true)}
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                </div>

                {/* User Info Details (Crisp on Pure White Background) */}
                <div className="pt-6 sm:pt-8 pb-1">
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      {currentUser.name}
                    </h1>

                    {/* Role Pill */}
                    {currentUser.role === 'ADMIN' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-xs">
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                        <span>{isBg ? 'Администратор' : 'Platform Admin'}</span>
                      </span>
                    ) : currentUser.role === 'BUSINESS_OWNER' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-xs">
                        <BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{isBg ? 'Проверен партньор' : 'Verified Pro'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200 shadow-xs">
                        <CheckCircle2 className="w-3.5 h-3.5 text-cyan-600" />
                        <span>{isBg ? 'Проверен организатор' : 'Verified Event Host'}</span>
                      </span>
                    )}
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-500 font-medium">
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

              {/* Top Header Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
                {currentUser.role === 'CUSTOMER' && (
                  <button
                    type="button"
                    onClick={() => setIsWizardOpen(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-md shadow-cyan-600/20 hover:shadow-lg hover:shadow-cyan-600/30 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4 mr-0.5" />
                    <span>{isBg ? 'Планирай ново събитие' : 'Plan New Event'}</span>
                  </button>
                )}
                {currentUser.role === 'BUSINESS_OWNER' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/business/dashboard"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Бизнес табло' : 'Business Dashboard'}</span>
                    </Link>
                    <Link
                      to="/business/settings"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 shadow-sm transition-colors"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Настройки' : 'Settings'}</span>
                    </Link>
                  </div>
                )}
                {currentUser.role === 'ADMIN' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to="/business/dashboard"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Бизнес панел' : 'Business Panel'}</span>
                    </Link>
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors"
                    >
                      <Sliders className="w-3.5 h-3.5" />
                      <span>{isBg ? 'Админ панел' : 'Admin Dashboard'}</span>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Segmented Navigation Tabs Strip */}
          <div className="border-t border-slate-100 bg-slate-50/90 px-4 sm:px-6 py-2.5 overflow-x-auto">
            <div className="flex items-center gap-2 min-w-max">
              <button
                type="button"
                onClick={() => handleTabChange('personal')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'personal'
                    ? 'bg-white text-cyan-800 shadow-sm border border-slate-200/80 ring-2 ring-cyan-500/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <UserIcon className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Лични данни' : 'Personal Details'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('events')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'events'
                    ? 'bg-white text-cyan-800 shadow-sm border border-slate-200/80 ring-2 ring-cyan-500/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <CalendarCheck className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Моите събития' : 'My Events'}</span>
                {events.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-100 text-cyan-800">
                    {events.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('activity')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'activity'
                    ? 'bg-white text-cyan-800 shadow-sm border border-slate-200/80 ring-2 ring-cyan-500/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Activity className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Активност & Оферти' : 'Activity & Quotes'}</span>
                {(requests.length > 0 || bookings.length > 0) && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-teal-100 text-teal-800">
                    {requests.length + bookings.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('security')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'security'
                    ? 'bg-white text-cyan-800 shadow-sm border border-slate-200/80 ring-2 ring-cyan-500/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Lock className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Сигурност & Парола' : 'Security & Password'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('preferences')}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'preferences'
                    ? 'bg-white text-cyan-800 shadow-sm border border-slate-200/80 ring-2 ring-cyan-500/15'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Sliders className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Настройки & Регион' : 'Notification & Region'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
            2. MAIN CONTENT GRID (TABS + SIDEBAR)
            ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Tab Panel */}
          <div className="lg:col-span-8 space-y-6">
            {/* TAB 1: PERSONAL INFORMATION */}
            {activeTab === 'personal' && (
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-5 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                      <UserIcon className="w-5 h-5 text-cyan-600" />
                      <span>{isBg ? 'Лични данни за акаунта' : 'Personal Account Details'}</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {isBg
                        ? 'Управлявайте вашето публично име, имейл за връзка, телефон и регион на събитията.'
                        : 'Update your display name, contact email, phone, and target event city.'}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 self-start sm:self-auto">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isBg ? 'Профилът е завършен' : 'Profile Complete'}</span>
                  </span>
                </div>

                <form onSubmit={handleSavePersonalInfo} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Пълно име за показване' : 'Full Display Name'}
                      </label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={isBg ? 'напр. Мария Петрова' : 'e.g. Maria Petrova'}
                          required
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Имейл адрес' : 'Email Address'}
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="maria@example.com"
                          required
                        />
                      </div>
                      <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mt-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isBg ? 'Потвърден основен имейл' : 'Verified primary email'}</span>
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Телефонен номер' : 'Phone Number'}
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+359 88 123 4567"
                        />
                      </div>
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                        {isBg ? 'Град / Основен регион' : 'Home City / Primary Region'}
                      </label>
                      <CitySelect
                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                        value={city}
                        onChange={(val) => setCity(val)}
                        language={language}
                      />
                    </div>

                    {/* Avatar Preset Showcase & Direct Selection */}
                    <div className="sm:col-span-2 p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                      <div className="flex items-center justify-between mb-3">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          {isBg ? 'Изберете профилна снимка' : 'Profile Avatar Selection'}
                        </label>
                        <button
                          type="button"
                          onClick={() => setShowAvatarPicker(true)}
                          className="text-xs font-bold text-cyan-600 hover:underline flex items-center gap-1"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>{isBg ? 'Въведи линк' : 'Custom URL'}</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-6 gap-3">
                        {AVATAR_PRESETS.map((preset, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setAvatar(preset);
                              showToast(isBg ? 'Аватарът е избран!' : 'Avatar selected!', 'info');
                            }}
                            className={`relative aspect-square rounded-2xl overflow-hidden ring-2 transition-all cursor-pointer ${
                              avatar === preset
                                ? 'ring-cyan-600 ring-offset-2 scale-105 shadow-md'
                                : 'ring-transparent hover:ring-cyan-300 hover:scale-102'
                            }`}
                          >
                            <img src={preset} alt={`Avatar ${idx}`} className="w-full h-full object-cover" />
                            {avatar === preset && (
                              <div className="absolute inset-0 bg-cyan-600/30 flex items-center justify-center text-white">
                                <Check className="w-5 h-5 drop-shadow" />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Bio */}
                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                          {isBg ? 'Лично представяне / За събитието' : 'Personal / Event Bio'}
                        </label>
                        <span className="text-[11px] font-mono text-slate-400">
                          {bio.length}/500
                        </span>
                      </div>
                      <textarea
                        className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs leading-relaxed"
                        rows={3}
                        maxLength={500}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder={
                          isBg
                            ? 'Разкажете на изпълнителите за вашите идеи, предпочитания или визия...'
                            : 'Tell vendors about your event vision, dates, or style preferences...'
                        }
                      />
                      <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1.5">
                        <HelpCircle className="w-3.5 h-3.5 shrink-0 text-cyan-600" />
                        <span>
                          {isBg
                            ? 'Видимо за проверените изпълнители, когато изпращате запитвания за ценови оферти.'
                            : 'Visible to verified vendors when you send quote inquiries.'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-5 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      className="px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      onClick={() => {
                        setName(currentUser.name);
                        setEmail(currentUser.email);
                        setPhone(currentUser.phone || '');
                        setCity(currentUser.city || '');
                        setAvatar(currentUser.avatar);
                      }}
                    >
                      {isBg ? 'Възстанови' : 'Reset'}
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-md shadow-cyan-600/25 cursor-pointer transition-all"
                    >
                      <Check className="w-4 h-4 mr-0.5" />
                      <span>{isBg ? 'Запази промените' : 'Save Changes'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 2: MY EVENTS */}
            {activeTab === 'events' && (
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-100">
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                      <CalendarCheck className="w-5 h-5 text-cyan-600" />
                      <span>{isBg ? 'Управление на моите събития' : 'Manage My Events'}</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      {isBg
                        ? 'Преглеждайте, редактирайте и управлявайте вашите лични и корпоративни тържества.'
                        : 'Plan, customize, and track vendors for your milestone celebrations.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      to="/my-events"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-cyan-600" />
                      <span>{isBg ? 'Пълен списък' : 'Full Workspace'}</span>
                    </Link>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-sm cursor-pointer"
                      onClick={() => setIsWizardOpen(true)}
                    >
                      <Plus className="w-3.5 h-3.5 mr-0.5" />
                      <span>{isBg ? 'Ново събитие' : 'New Event'}</span>
                    </button>
                  </div>
                </div>

                {events.length === 0 ? (
                  <div className="text-center py-12 px-6 rounded-3xl bg-slate-50/80 border border-slate-200/70">
                    <div className="w-16 h-16 rounded-3xl bg-cyan-100 text-cyan-700 flex items-center justify-center mx-auto mb-4 shadow-xs">
                      <Calendar className="w-8 h-8" />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base mb-1">
                      {isBg ? 'Все още нямате създадени събития' : 'No Events Planned Yet'}
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
                      {isBg
                        ? 'Създайте вашето събитие, за да изпращате лесно запитвания до фотографи, зали, DJ и декоратори.'
                        : 'Create your event to streamline quotes and bookings with verified vendors.'}
                    </p>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-md shadow-cyan-600/25 cursor-pointer"
                      onClick={() => setIsWizardOpen(true)}
                    >
                      <Sparkles className="w-4 h-4 mr-0.5" />
                      <span>{isBg ? 'Създай първото си събитие' : 'Create Your First Event'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {events.map((ev) => (
                      <div
                        key={ev.id}
                        className="p-5 rounded-2xl border border-slate-200/80 bg-white hover:border-cyan-400 hover:shadow-md transition-all group"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-50 text-cyan-700 border border-cyan-200/60">
                                {ev.eventType || 'Event'}
                              </span>
                              <h3 className="font-bold text-slate-900 text-base">{ev.title}</h3>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                              <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                                <Calendar className="w-3.5 h-3.5 text-cyan-600" />
                                <span>{ev.date}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-rose-500" />
                                <span>{ev.city || ev.venueName || (isBg ? 'България' : 'Bulgaria')}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                                <span>{ev.guestCount} {isBg ? 'гости' : 'guests'}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5 font-bold text-slate-800">
                                <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                                <span>€{ev.budget?.toLocaleString()}</span>
                              </span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 self-start md:self-auto">
                            <Link
                              to={`/event/${ev.id}`}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 transition-colors shadow-xs"
                            >
                              <Kanban className="w-3.5 h-3.5" />
                              <span>{isBg ? 'Табло' : 'Workspace'}</span>
                            </Link>
                            <button
                              type="button"
                              className="p-2 rounded-2xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors cursor-pointer"
                              title={isBg ? 'Изтрий събитието' : 'Delete event'}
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
            )}

            {/* TAB 3: ACTIVITY & QUOTES */}
            {activeTab === 'activity' && (
              <div className="space-y-6">
                {/* Trust Guarantee Strip */}
                <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-cyan-500/10 border border-emerald-500/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <span>{isBg ? 'Плащания през PayPal' : 'PayPal payments'}</span>
                        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {isBg
                          ? 'При онлайн резервация плащате веднага през PayPal 20% капаро и 2% такса върху общата цена. Останалите 80% се плащат директно на изпълнителя.'
                          : 'Online checkout charges a 20% deposit plus a 2% fee on the total price via PayPal immediately. Pay the remaining 80% directly to the vendor.'}
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-emerald-100 text-emerald-800 text-xs font-bold shrink-0 shadow-xs">
                    {isBg ? `Общо капаро: €${totalSpend}` : `Total deposits: €${totalSpend}`}
                  </div>
                </div>

                {/* Sent Requests Feed */}
                <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                        <Send className="w-4 h-4 text-cyan-600" />
                        <span>{isBg ? 'Моите изпратени запитвания' : 'My Service Inquiries'}</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isBg
                          ? 'Преглеждайте получените ценови оферти от водещи проверени изпълнители.'
                          : 'Review vendor quote proposals and compare price packages.'}
                      </p>
                    </div>
                    <Link
                      to="/requests"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
                    >
                      <span>{isBg ? `Пълен списък (${requests.length})` : `Full List (${requests.length})`}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-cyan-600" />
                    </Link>
                  </div>

                  {requests.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      {isBg ? 'Все още нямате изпратени запитвания за услуги.' : 'No service requests submitted yet.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {requests.map((req) => (
                        <div
                          key={req.id}
                          className="p-4 sm:p-5 bg-slate-50/80 rounded-2xl border border-slate-200/70 hover:border-cyan-300 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800">
                                {req.categoryName}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white text-slate-700 border border-slate-200">
                                {req.status === 'Published'
                                  ? (isBg ? 'Публикувано' : 'Published')
                                  : req.status === 'Offers Received'
                                  ? (isBg ? 'Получени оферти' : 'Offers Received')
                                  : req.status}
                              </span>
                              <span className="text-xs text-slate-400">{req.date}</span>
                            </div>
                            <div className="font-bold text-slate-900 text-sm">{req.eventTitle}</div>
                            <div className="text-xs text-slate-500 mt-1">
                              📍 {req.city} • {req.guestCount} {isBg ? 'гости' : 'guests'} • <strong className="text-slate-700 font-bold">€{req.budgetMin} – €{req.budgetMax}</strong>
                            </div>
                          </div>
                          <Link
                            to="/requests"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-cyan-700 bg-white hover:bg-cyan-50 border border-cyan-200 transition-all self-start sm:self-auto shrink-0 shadow-xs"
                          >
                            <span>{isBg ? `Оферти (${req.offersCount})` : `Offers (${req.offersCount})`}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirmed Bookings Feed */}
                <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                  <div className="flex items-center justify-between gap-2 mb-4 pb-4 border-b border-slate-100">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{isBg ? 'Потвърдени резервации & Договори' : 'Confirmed Bookings & Contracts'}</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {isBg
                          ? 'Управлявайте капарото, датите и директните съобщения с наетите специалисти.'
                          : 'Track scheduled vendors, paid deposits, and chat directly.'}
                      </p>
                    </div>
                    <Link
                      to="/bookings"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors"
                    >
                      <span>{isBg ? `Всички (${bookings.length})` : `All (${bookings.length})`}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-cyan-600" />
                    </Link>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">
                      {isBg ? 'Все още нямате потвърдени резервации.' : 'No confirmed bookings yet.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {bookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="p-4 sm:p-5 bg-slate-50/80 rounded-2xl border border-slate-200/70 hover:border-emerald-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <img
                              src={bk.businessLogo}
                              alt={bk.businessName}
                              className="w-12 h-12 rounded-2xl object-cover ring-1 ring-slate-200 shrink-0"
                            />
                            <div>
                              <div className="font-bold text-slate-900 text-sm">{bk.businessName}</div>
                              <div className="text-xs text-slate-500">
                                {bk.serviceSummary} • {isBg ? `Дата: ${bk.eventDate}` : `Event Date: ${bk.eventDate}`}
                              </div>
                              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                {isBg ? `Платено капаро (€${bk.depositAmount})` : `Deposit Paid (€${bk.depositAmount})`}
                              </span>
                            </div>
                          </div>
                          <div className="sm:text-right self-start sm:self-auto shrink-0">
                            <div className="text-base font-extrabold text-slate-900">€{bk.totalAmount}</div>
                            <Link
                              to="/messages"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:underline mt-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              <span>{isBg ? 'Чат с изпълнител' : 'Chat Vendor'}</span>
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
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="mb-6 pb-5 border-b border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Lock className="w-5 h-5 text-cyan-600" />
                    <span>{isBg ? 'Сигурност на акаунта & Парола' : 'Account Security & Credentials'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {isBg
                      ? 'Управлявайте своята парола, сесии и активирайте двуфакторна автентикация.'
                      : 'Update password credentials and activate two-factor authentication.'}
                  </p>
                </div>

                <form onSubmit={handleUpdatePassword} className="max-w-lg space-y-4">
                  {/* Current Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Текуща парола' : 'Current Password'}
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* New Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Нова парола' : 'New Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder={isBg ? 'Минимум 6 символа' : 'Minimum 6 characters'}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Password Strength Meter */}
                    {pwStrength && (
                      <div className="mt-2 space-y-1">
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${pwStrength.color} transition-all duration-300 rounded-full`}
                            style={{ width: pwStrength.width }}
                          />
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-slate-400">{isBg ? 'Сила на паролата:' : 'Password strength:'}</span>
                          <span className={`font-bold ${pwStrength.text}`}>{pwStrength.label}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirm New Password */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                      {isBg ? 'Потвърди новата парола' : 'Confirm New Password'}
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        className="w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder={isBg ? 'Повторете новата парола' : 'Repeat new password'}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-md shadow-cyan-600/25 cursor-pointer transition-all"
                    >
                      <Check className="w-4 h-4 mr-0.5" />
                      <span>{isBg ? 'Обнови паролата' : 'Update Password'}</span>
                    </button>
                  </div>
                </form>

                <div className="border-t border-slate-100 my-8"></div>

                {/* 2FA Card */}
                <div className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-100 text-cyan-700 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm mb-0.5">
                        {isBg ? 'Двуфакторна автентикация (2FA)' : 'Two-Factor Authentication (2FA)'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {isBg
                          ? 'Защитете входа с код за сигурност от SMS или приложение (Google Authenticator).'
                          : 'Secure your login sessions with SMS or Google Authenticator OTP verification.'}
                      </p>
                    </div>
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
                      twoFactorEnabled ? 'bg-cyan-600' : 'bg-slate-300'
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

            {/* TAB 5: PREFERENCES & REGIONAL */}
            {activeTab === 'preferences' && (
              <div className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm">
                <div className="mb-6 pb-5 border-b border-slate-100">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-cyan-600" />
                    <span>{isBg ? 'Известия & Регионални настройки' : 'Notification & Regional Preferences'}</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    {isBg
                      ? 'Определете как и кога Eventor да се свързва с вас относно запитвания, оферти и резервации.'
                      : 'Control communication channels, default currency, and interface language.'}
                  </p>
                </div>

                <form onSubmit={handleSavePreferences} className="space-y-6">
                  {/* Email Notifications */}
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-cyan-600" />
                      <span>{isBg ? 'Имейл известия' : 'Email Notifications'}</span>
                    </h3>
                    <div className="space-y-2.5">
                      {[
                        {
                          id: 'notifyQuotes',
                          checked: notifyQuotes,
                          setter: setNotifyQuotes,
                          label: isBg ? 'Получени ценови оферти и предложения от изпълнители' : 'Vendor quote proposals & price offers received',
                        },
                        {
                          id: 'notifyMessages',
                          checked: notifyMessages,
                          setter: setNotifyMessages,
                          label: isBg ? 'Нови чат съобщения и файлови приложения' : 'New chat messages & file attachments from service providers',
                        },
                        {
                          id: 'notifyBookings',
                          checked: notifyBookings,
                          setter: setNotifyBookings,
                          label: isBg ? 'Потвърждения за капаро и етапи по резервации' : 'deposit confirmation & booking milestone alerts',
                        },
                        {
                          id: 'notifyDigest',
                          checked: notifyDigest,
                          setter: setNotifyDigest,
                          label: isBg ? 'Месечен бюлетин с идеи за събития и топ изпълнители' : 'Monthly event planning inspiration & top provider spotlight',
                        },
                      ].map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:bg-slate-50 transition-colors"
                        >
                          <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                          <button
                            type="button"
                            onClick={() => item.setter(!item.checked)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              item.checked ? 'bg-cyan-600' : 'bg-slate-300'
                            }`}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                item.checked ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* SMS Alerts */}
                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-cyan-600" />
                      <span>{isBg ? 'SMS и спешни известия' : 'SMS & Urgent Alerts'}</span>
                    </h3>
                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/70 hover:bg-slate-50 transition-colors">
                      <span className="text-xs font-semibold text-slate-700">
                        {isBg ? 'Изпращане на SMS при потвърдена резервация или наближаващо събитие' : 'Send instant SMS text messages upon booking confirmation or event reminders'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifySms(!notifySms)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          notifySms ? 'bg-cyan-600' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            notifySms ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Regional Preferences (Currency & Language) */}
                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center gap-2">
                      <Globe className="w-4 h-4 text-cyan-600" />
                      <span>{isBg ? 'Регионални настройки' : 'Regional Settings'}</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                          {isBg ? 'Основна валута' : 'Preferred Currency'}
                        </label>
                        <select
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all font-medium shadow-xs"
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
                          {isBg ? 'Език на платформата' : 'Platform Language'}
                        </label>
                        <select
                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all font-medium shadow-xs"
                          value={preferredLanguage}
                          onChange={(e) => setPreferredLanguage(e.target.value as 'bg' | 'en')}
                        >
                          <option value="bg">🇧🇬 Български (BG)</option>
                          <option value="en">🇬🇧 English (UK / EU)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 shadow-md shadow-cyan-600/25 cursor-pointer transition-all"
                    >
                      <Check className="w-4 h-4 mr-0.5" />
                      <span>{isBg ? 'Запази настройките' : 'Save Preferences'}</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Right Sidebar: Profile Snapshot & Quick Shortcuts */}
          <div className="lg:col-span-4 space-y-5">
            {/* Admin & Business Management Suite (Admins Only) */}
            {currentUser.role === 'ADMIN' && (
              <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-950 text-white border border-slate-700/80 rounded-3xl p-5 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-36 h-36 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />
                <div className="flex items-center justify-between mb-3.5 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-teal-400 flex items-center justify-center text-slate-950 shadow-sm">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white text-sm">
                        {isBg ? 'Бизнес & Админ Център' : 'Business & Admin Suite'}
                      </h3>
                      <p className="text-[11px] text-cyan-200/70">
                        {isBg ? 'Пълен достъп до панелите' : 'Full executive system access'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-rose-500/30 text-rose-300 border border-rose-400/30">
                    Admin
                  </span>
                </div>

                <div className="space-y-2 mt-4 relative z-10">
                  <Link
                    to="/business/dashboard"
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors truncate">
                          {isBg ? 'Бизнес панел' : 'Business Panel'}
                        </div>
                        <div className="text-[10px] text-slate-300 truncate">
                          {isBg ? 'Управление на оферти, цени и календар' : 'Manage offers, calendar & quotes'}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2" />
                  </Link>

                  <Link
                    to="/admin"
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
                        <ShieldAlert className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white group-hover:text-rose-300 transition-colors truncate">
                          {isBg ? 'Административен панел' : 'Admin Control Panel'}
                        </div>
                        <div className="text-[10px] text-slate-300 truncate">
                          {isBg ? 'Потребители, верификации и логове' : 'Users, verifications & CMS'}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-rose-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0 ml-2" />
                  </Link>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      to="/business/leads"
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-center transition-all group"
                    >
                      <div className="text-xs font-bold text-cyan-200 group-hover:text-white">
                        {isBg ? 'Клиентски лийдове' : 'Market Leads'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isBg ? 'В реално време' : 'Real-time CRM'}
                      </div>
                    </Link>
                    <Link
                      to="/admin/businesses"
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-center transition-all group"
                    >
                      <div className="text-xs font-bold text-cyan-200 group-hover:text-white">
                        {isBg ? 'Всички фирми' : 'All Businesses'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isBg ? 'Каталог & Партньори' : 'Directory'}
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Business Pro Suite (Business Owners Only) */}
            {currentUser.role === 'BUSINESS_OWNER' && (
              <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white border border-emerald-800/60 rounded-3xl p-5 shadow-lg relative overflow-hidden">
                <div className="flex items-center justify-between mb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center shadow-sm">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white text-sm">
                        {isBg ? 'Бизнес профил & Пакет' : 'Business Pro Suite'}
                      </h3>
                      <p className="text-[11px] text-emerald-200/70">
                        {isBg ? 'Активен проверен партньор' : 'Active verified vendor'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-500/30 text-emerald-300 border border-emerald-400/30">
                    Pro
                  </span>
                </div>

                <div className="space-y-2 mt-3">
                  <Link
                    to="/business/dashboard"
                    className="flex items-center justify-between p-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 transition-all group"
                  >
                    <div className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {isBg ? 'Към бизнес таблото' : 'Open Business Dashboard'}
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-emerald-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </Link>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      to="/business/leads"
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-center transition-all"
                    >
                      <div className="text-xs font-bold text-emerald-200">
                        {isBg ? 'Лийдове' : 'Leads'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isBg ? 'Нови запитвания' : 'New inquiries'}
                      </div>
                    </Link>
                    <Link
                      to="/business/settings"
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 text-center transition-all"
                    >
                      <div className="text-xs font-bold text-emerald-200">
                        {isBg ? 'Настройки' : 'Settings'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isBg ? 'Профил & Пакет' : 'Profile & Plan'}
                      </div>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Account Trust & Verification Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-emerald-400/5 -translate-y-1/2 translate-x-1/2 pointer-events-none" />
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" />
                  <span>{isBg ? 'Доверие & Верификация' : 'Trust & Verification'}</span>
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                  100% OK
                </span>
              </div>
              <div className="space-y-2 text-xs">
                {[
                  { label: isBg ? 'Потвърден имейл' : 'Email Verified', status: true },
                  { label: isBg ? 'Потвърден телефон' : 'Phone Verified', status: true },
                  { label: isBg ? 'Плащания през PayPal' : 'PayPal checkout', status: true },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between items-center p-3 bg-emerald-50/60 rounded-2xl border border-emerald-200/70 transition-all hover:bg-emerald-50"
                  >
                    <span className="text-slate-700 font-semibold">{item.label}</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500 text-white shadow-xs">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                      <span>{isBg ? 'Потвърден' : 'Verified'}</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Stats Bento Grid with Hover Lift */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleTabChange('events')}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm text-center hover:border-cyan-400 hover:shadow-md transition-all cursor-pointer group hover:-translate-y-0.5"
              >
                <div className="text-2xl font-black text-cyan-600 group-hover:scale-105 transition-transform">{events.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{isBg ? 'Събития' : 'Events'}</div>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('activity')}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm text-center hover:border-cyan-400 hover:shadow-md transition-all cursor-pointer group hover:-translate-y-0.5"
              >
                <div className="text-2xl font-black text-slate-900 group-hover:text-cyan-600 group-hover:scale-105 transition-all">{requests.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{isBg ? 'Запитвания' : 'Requests'}</div>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('activity')}
                className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm text-center hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer group hover:-translate-y-0.5"
              >
                <div className="text-2xl font-black text-emerald-600 group-hover:scale-105 transition-transform">{bookings.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{isBg ? 'Резервации' : 'Bookings'}</div>
              </button>

              <Link
                to="/favorites"
                className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm text-center hover:border-rose-300 hover:shadow-md transition-all block group hover:-translate-y-0.5"
              >
                <div className="text-2xl font-black text-rose-500 group-hover:scale-105 transition-transform">{favorites.length}</div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mt-0.5">{isBg ? 'Запазени' : 'Saved'}</div>
              </Link>
            </div>

            {/* Saved Favorites Shortcut */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-bold text-slate-900 text-sm">{isBg ? 'Любими специалисти' : 'Saved Favorites'}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-rose-600 border border-rose-200/60">
                  {favorites.length}
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-3">
                {isBg
                  ? 'Бърз достъп до специалистите и локациите, които сте харесали.'
                  : 'Quick access to vendors, photographers, and venues you bookmarked.'}
              </p>
              <Link
                to="/favorites"
                className="w-full py-2.5 px-4 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                <span>{isBg ? 'Виж запазените изпълнители' : 'View Saved Vendors'}</span>
              </Link>
            </div>

            {/* Active Session & Device Security Card */}
            <div className="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-slate-500" />
                  <span>{isBg ? 'Активна сесия' : 'Active Session'}</span>
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>{isBg ? 'Онлайн' : 'Online'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                {isBg ? 'Последен вход от настолно устройство в България.' : 'Logged in from desktop browser in Bulgaria.'}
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
          </div>
        </div>
      </div>

      {/* 3. Avatar Presets & Custom URL Modal */}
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
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Camera className="w-4 h-4 text-cyan-600" />
                <span>{isBg ? 'Изберете профилна снимка' : 'Choose Profile Photo'}</span>
              </h3>
              <button
                type="button"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                onClick={() => setShowAvatarPicker(false)}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  {isBg ? 'Курирани студийни аватари:' : 'Curated Studio Presets:'}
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
                          <Check className="w-6 h-6 drop-shadow" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  {isBg ? 'Или въведете линк към ваша снимка:' : 'Or enter custom image URL:'}
                </p>
                <form onSubmit={handleApplyCustomAvatar} className="flex gap-2">
                  <input
                    type="url"
                    value={customAvatarInput}
                    onChange={(e) => setCustomAvatarInput(e.target.value)}
                    placeholder="https://..."
                    className="flex-1 rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 hover:border-slate-300 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/10 outline-none transition-all shadow-xs"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-2xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold transition-colors shadow-sm cursor-pointer shrink-0"
                  >
                    {isBg ? 'Приложи' : 'Apply'}
                  </button>
                </form>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
                onClick={() => setShowAvatarPicker(false)}
              >
                {isBg ? 'Затвори' : 'Close'}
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
