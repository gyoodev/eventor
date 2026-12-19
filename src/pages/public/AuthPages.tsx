import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Briefcase,
  Phone,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Eye,
  EyeOff,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { Role } from '../../types';
import { CitySelect } from '../../components/common/CitySelect';
import { EventorLogo } from '../../components/common/EventorLogo';
import { IconOrb } from '../../components/ui/AnimatedIcon';

function AuthVisual() {
  const { isBg } = useTranslation();
  return (
    <aside className="relative hidden lg:flex flex-col justify-end w-[26rem] min-h-[32rem] p-10 rounded-[2rem] overflow-hidden bg-slate-950 text-white shadow-xl">
      <img src="/celebration.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-85" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
      <div className="relative">
        <IconOrb icon={Sparkles} tone="teal" size="lg" />
        <p className="mt-5 text-4xl font-black tracking-tight leading-tight">
          {isBg ? 'От първата идея до последния танц.' : 'From the first idea to the last dance.'}
        </p>
        <div className="ep-flow-line my-6" />
        <p className="text-sm leading-relaxed text-slate-200">
          {isBg ? 'Вашите събития, оферти и резервации са на едно място.' : 'Your events, quotes and bookings, all in one place.'}
        </p>
      </div>
    </aside>
  );
}

const GoogleIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', flexShrink: 0 }}>
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.94 0 12s.45 3.84 1.24 5.42l4.04-3.15z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { language } = useTranslation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setErrorMessage(null);
    try {
      const result = await storage.authenticateWithGoogle('CUSTOMER');
      setGoogleLoading(false);

      if (result.success && result.user) {
        showToast(
          language === 'bg'
            ? `Добре дошли, ${result.user.name}!`
            : `Welcome, ${result.user.name}!`,
          'success'
        );

        if (result.user.role === 'ADMIN') {
          navigate('/admin');
        } else if (result.user.role === 'BUSINESS_OWNER' || result.user.role === 'BUSINESS') {
          if (!storage.hasBusiness(result.user.id)) {
            navigate('/business/onboarding');
          } else {
            navigate('/business/dashboard');
          }
        } else {
          navigate('/dashboard');
        }
      } else {
        const err = result.error || (language === 'bg' ? 'Грешка при вход с Google.' : 'Error during Google sign-in.');
        setErrorMessage(err);
        showToast(err, 'danger');
      }
    } catch (err: any) {
      setGoogleLoading(false);
      const errText = err?.message || (language === 'bg' ? 'Възникна грешка при вход с Google.' : 'Error during Google sign-in.');
      setErrorMessage(errText);
      showToast(errText, 'danger');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email || !email.includes('@')) {
      const msg = language === 'bg' ? 'Моля въведете валиден имейл адрес.' : 'Please enter a valid email address.';
      setErrorMessage(msg);
      showToast(msg, 'warning');
      return;
    }

    if (!password) {
      const msg = language === 'bg' ? 'Моля въведете вашата парола.' : 'Please enter your password.';
      setErrorMessage(msg);
      showToast(msg, 'warning');
      return;
    }

    setLoading(true);

    try {
      const result = await storage.login(email, password);
      setLoading(false);

      if (result.success && result.user) {
        showToast(
          language === 'bg'
            ? `Добре дошли отново, ${result.user.name}!`
            : `Welcome back, ${result.user.name}!`,
          'success'
        );

        if (result.user.role === 'ADMIN') {
          navigate('/admin');
        } else if (result.user.role === 'BUSINESS_OWNER' || result.user.role === 'BUSINESS') {
          if (!storage.hasBusiness(result.user.id)) {
            navigate('/business/onboarding');
          } else {
            navigate('/business/dashboard');
          }
        } else {
          navigate('/dashboard');
        }
      } else {
        const err = result.error || (language === 'bg' ? 'Грешен имейл или парола.' : 'Invalid email or password.');
        setErrorMessage(err);
        showToast(err, 'danger');
      }
    } catch (err: any) {
      setLoading(false);
      const errText = err?.message || (language === 'bg' ? 'Възникна грешка при вход.' : 'Login error occurred.');
      setErrorMessage(errText);
      showToast(errText, 'danger');
    }
  };

  return (
    <div className="ep-auth">
      <AuthVisual />
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-xl shadow-slate-200/40">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <EventorLogo size="lg" clickable={true} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {language === 'bg' ? 'Вход в профила' : 'Welcome Back'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bg'
              ? 'Влезте, за да управлявате събития и запитвания'
              : 'Sign in to manage your events and bookings'}
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        {/* Google Sign In Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-bold shadow-xs active:scale-[0.98] transition cursor-pointer mb-6"
        >
          <GoogleIcon size={18} />
          <span>
            {googleLoading
              ? language === 'bg' ? 'Свързване...' : 'Connecting...'
              : language === 'bg' ? 'Продължи с Google' : 'Continue with Google'}
          </span>
        </button>

        <div className="relative flex items-center justify-center mb-6">
          <div className="border-t border-slate-200 w-full" />
          <span className="bg-white px-3 text-[11px] font-bold text-slate-400 uppercase tracking-wider absolute">
            {language === 'bg' ? 'или с имейл' : 'or with email'}
          </span>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {language === 'bg' ? 'Имейл адрес' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                {language === 'bg' ? 'Парола' : 'Password'}
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-bold text-cyan-600 hover:underline"
              >
                {language === 'bg' ? 'Забравена парола?' : 'Forgot password?'}
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 disabled:opacity-60 cursor-pointer pt-2.5"
          >
            {loading ? (
              <span>{language === 'bg' ? 'Влизане...' : 'Signing in...'}</span>
            ) : (
              <>
                <span>{language === 'bg' ? 'Вход в профила' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-slate-500 font-medium">
          {language === 'bg' ? 'Нямате профил все още?' : "Don't have an account yet?"}{' '}
          <Link to="/register" className="font-bold text-cyan-600 hover:underline">
            {language === 'bg' ? 'Регистрирайте се безплатно' : 'Register for free'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { language } = useTranslation();

  const [role, setRole] = useState<Role>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [categoryName, setCategoryName] = useState('Photography');
  const [city, setCity] = useState('София');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const categories = storage.getCategories();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      const msg = language === 'bg' ? 'Моля въведете вашето име.' : 'Please enter your name.';
      setErrorMessage(msg);
      showToast(msg, 'warning');
      return;
    }

    if (!email || !email.includes('@')) {
      const msg = language === 'bg' ? 'Моля въведете валиден имейл адрес.' : 'Please enter a valid email.';
      setErrorMessage(msg);
      showToast(msg, 'warning');
      return;
    }

    if (password.length < 8) {
      const msg = language === 'bg' ? 'Паролата трябва да съдържа поне 8 символа.' : 'Password must be at least 8 characters.';
      setErrorMessage(msg);
      showToast(msg, 'warning');
      return;
    }

    setLoading(true);

    try {
      const result = await storage.register({
        email,
        password,
        name: role === 'BUSINESS_OWNER' && businessName ? `${businessName} (${name})` : name,
        role,
        city: role === 'BUSINESS_OWNER' ? city : undefined,
        phone: role === 'BUSINESS_OWNER' ? phone : undefined,
      });

      setLoading(false);

      if (result.success && result.user) {
        showToast(
          language === 'bg'
            ? 'Регистрацията е успешна! Добре дошли в Eventor.'
            : 'Registration successful! Welcome to Eventor.',
          'success'
        );

        if (result.user.role === 'BUSINESS_OWNER' || result.user.role === 'BUSINESS') {
          navigate('/business/onboarding');
        } else {
          navigate('/dashboard');
        }
      } else {
        const err = result.error || (language === 'bg' ? 'Възникна грешка при регистрация.' : 'Registration failed.');
        setErrorMessage(err);
        showToast(err, 'danger');
      }
    } catch (err: any) {
      setLoading(false);
      const errText = err?.message || 'Error occurred';
      setErrorMessage(errText);
      showToast(errText, 'danger');
    }
  };

  return (
    <div className="ep-auth">
      <AuthVisual />
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-xl shadow-slate-200/40">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <EventorLogo size="lg" clickable={true} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {language === 'bg' ? 'Създайте безплатен профил' : 'Create Your Account'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {language === 'bg'
              ? 'Присъединете се към най-голямата мрежа за събития в България'
              : 'Join the premier event network across Bulgaria'}
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 mb-6">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              role === 'CUSTOMER'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{language === 'bg' ? 'Организатор' : 'Event Host'}</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('BUSINESS_OWNER')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              role === 'BUSINESS_OWNER'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>{language === 'bg' ? 'Изпълнител / Фирма' : 'Service Provider'}</span>
          </button>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {language === 'bg' ? 'Вашето име и фамилия' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Иван Иванов"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {language === 'bg' ? 'Имейл адрес' : 'Email Address'}
            </label>
            <input
              type="email"
              required
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {language === 'bg' ? 'Парола (минимум 8 символа)' : 'Password (min. 8 characters)'}
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          {/* Business Provider specific fields */}
          {role === 'BUSINESS_OWNER' && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <div className="text-xs font-black text-slate-900 uppercase tracking-wider">
                {language === 'bg' ? 'Детайли за фирмата / бранда' : 'Business Information'}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  {language === 'bg' ? 'Име на фирмата или артистичен псевдоним' : 'Business / Stage Name'}
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Studio Vision"
                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    {language === 'bg' ? 'Категория' : 'Category'}
                  </label>
                  <select
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">
                    {language === 'bg' ? 'Град' : 'City'}
                  </label>
                  <CitySelect
                    value={city}
                    onChange={(val) => setCity(val)}
                    language={language}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  {language === 'bg' ? 'Телефон за връзка' : 'Phone'}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+359 88 123 4567"
                  className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 disabled:opacity-60 cursor-pointer pt-2.5"
          >
            {loading ? (
              <span>{language === 'bg' ? 'Регистриране...' : 'Registering...'}</span>
            ) : (
              <>
                <span>{language === 'bg' ? 'Създай профил' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <p className="text-[11px] text-slate-400 text-center leading-relaxed mt-3">
            {language === 'bg' ? (
              <>
                С регистрацията си приемате{' '}
                <Link to="/terms" className="text-cyan-600 hover:underline font-semibold">
                  Общите условия
                </Link>{' '}
                и{' '}
                <Link to="/privacy" className="text-cyan-600 hover:underline font-semibold">
                  Политиката за поверителност
                </Link>{' '}
                на Eventor.
              </>
            ) : (
              <>
                By creating an account, you agree to Eventor's{' '}
                <Link to="/terms" className="text-cyan-600 hover:underline font-semibold">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-cyan-600 hover:underline font-semibold">
                  Privacy Policy
                </Link>
                .
              </>
            )}
          </p>
        </form>

        <div className="text-center mt-6 text-xs text-slate-500 font-medium">
          {language === 'bg' ? 'Вече имате профил?' : 'Already have an account?'}{' '}
          <Link to="/login" className="font-bold text-cyan-600 hover:underline">
            {language === 'bg' ? 'Влезте тук' : 'Sign In'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { language } = useTranslation();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      const msg = language === 'bg' ? 'Моля въведете валиден имейл адрес.' : 'Please enter a valid email address.';
      setResetError(msg);
      showToast(msg, 'warning');
      return;
    }

    setResetLoading(true);
    const result = await storage.requestPasswordReset(email);
    setResetLoading(false);

    if (!result.success) {
      setResetError(result.error || null);
      showToast(result.error || 'Error', 'danger');
      return;
    }

    setSent(true);
    showToast(
      language === 'bg'
        ? 'Ако имате профил, изпратихме инструкции за възстановяване на паролата!'
        : 'If an account exists, we sent password reset instructions!',
      'success'
    );
  };

  return (
    <div className="ep-auth">
      <AuthVisual />
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-xl shadow-slate-200/40 text-center">
        <div className="flex justify-center mb-4">
          <EventorLogo size="lg" clickable={true} />
        </div>

        <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
          {language === 'bg' ? 'Забравена парола' : 'Reset Password'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mb-6">
          {language === 'bg'
            ? 'Въведете вашия имейл, за да получите инструкции за нова парола.'
            : 'Enter your email address and we will send you recovery instructions.'}
        </p>

        {sent ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold mb-6">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
            <span>
              {language === 'bg'
                ? `Ако ${email} има регистриран профил, ще получите имейл с инструкции.`
                : `If ${email} has an account, you will receive an email with instructions.`}
            </span>
          </div>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {resetError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-left">
                {resetError}
              </div>
            )}
            <div className="text-left">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                {language === 'bg' ? 'Имейл адрес' : 'Email Address'}
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <button
              type="submit"
              disabled={resetLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-cyan-600 to-teal-500 hover:from-cyan-500 hover:to-teal-400 active:scale-[0.98] transition shadow-md shadow-cyan-600/20 cursor-pointer disabled:opacity-60"
            >
              <span>
                {resetLoading
                  ? language === 'bg' ? 'Изпращане...' : 'Sending...'
                  : language === 'bg' ? 'Изпрати инструкции' : 'Send Instructions'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        <div className="mt-6">
          <Link to="/login" className="text-xs font-bold text-slate-500 hover:text-slate-800">
            ← {language === 'bg' ? 'Обратно към вход' : 'Back to Login'}
          </Link>
        </div>
      </div>
    </div>
  );
};
