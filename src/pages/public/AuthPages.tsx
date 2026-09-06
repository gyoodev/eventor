import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { Role } from '../../types';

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
        } else if (result.user.role === 'BUSINESS_OWNER') {
          navigate('/business/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        const err = result.error || (language === 'bg' ? 'Неуспешен вход с Google.' : 'Google sign-in failed.');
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
        } else if (result.user.role === 'BUSINESS_OWNER') {
          navigate('/business/dashboard');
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
    <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-5 col-md-8 col-12">
            <div className="bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
              <div className="text-center mb-4">
                <div
                  className="rounded-3 d-inline-flex align-items-center justify-content-center shadow-sm mb-3"
                  style={{
                    width: 48,
                    height: 48,
                    background: 'linear-gradient(135deg, #134576 0%, #0D8DB8 55%, #5CEADB 100%)',
                    color: 'white',
                  }}
                >
                  <i className="bi bi-stars fs-4"></i>
                </div>
                <h3 className="fw-extrabold text-dark mb-1">
                  {language === 'bg' ? 'Вход в профила' : 'Welcome back'}
                </h3>
                <p className="text-muted small">
                  {language === 'bg'
                    ? 'Влезте за управление на събития или бизнес профил.'
                    : 'Log in to manage your events, offers, and bookings.'}
                </p>
              </div>

              {errorMessage && (
                <div className="alert alert-danger py-2.5 px-3 rounded-3 small d-flex align-items-center gap-2 mb-4" role="alert">
                  <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                  <div>{errorMessage}</div>
                </div>
              )}

              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading || loading}
                className="btn btn-google w-100 mb-3"
              >
                {googleLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm text-primary" role="status"></span>
                    <span className="small">{language === 'bg' ? 'Свързване с Google...' : 'Connecting to Google...'}</span>
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    <span>{language === 'bg' ? 'Продължи с Google' : 'Continue with Google'}</span>
                  </>
                )}
              </button>

              <div className="auth-divider">
                <span>{language === 'bg' ? 'или с имейл' : 'or with email'}</span>
              </div>

              {/* Standard Form */}
              <form onSubmit={handleLogin}>
                <div className="mb-3">
                  <label className="form-label fw-semibold small text-muted">
                    {language === 'bg' ? 'Имейл адрес' : 'Email address'}
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted border-end-0">
                      <i className="bi bi-envelope"></i>
                    </span>
                    <input
                      type="email"
                      className="form-control rounded-end-3 border-start-0 ps-0"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={language === 'bg' ? 'name@example.com' : 'you@example.com'}
                      required
                    />
                  </div>
                </div>

                <div className="mb-4">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <label className="form-label fw-semibold small text-muted mb-0">
                      {language === 'bg' ? 'Парола' : 'Password'}
                    </label>
                    <a href="#" className="small text-decoration-none text-primary" onClick={(e) => { e.preventDefault(); showToast(language === 'bg' ? 'Изпратен е линк за възстановяване на паролата на вашия имейл.' : 'Password reset link sent to your email.', 'info'); }}>
                      {language === 'bg' ? 'Забравена?' : 'Forgot?'}
                    </a>
                  </div>
                  <div className="input-group">
                    <span className="input-group-text bg-white text-muted border-end-0">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control rounded-end-3 border-start-0 ps-0"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold shadow-sm mb-3 d-flex align-items-center justify-content-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm" role="status"></span>
                      <span>{language === 'bg' ? 'Влизане...' : 'Signing In...'}</span>
                    </>
                  ) : (
                    <span>{language === 'bg' ? 'Вход в профила' : 'Sign In'}</span>
                  )}
                </button>

                <div className="text-center small text-muted">
                  {language === 'bg' ? 'Нямате акаунт?' : "Don't have an account?"}{' '}
                  <Link to="/register" className="text-primary fw-semibold text-decoration-none">
                    {language === 'bg' ? 'Създайте профил' : 'Create account'}
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { language } = useTranslation();

  const [step, setStep] = useState<'creds' | 'onboarding'>('creds');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('CUSTOMER');
  const [city, setCity] = useState('Sofia');
  const [phone, setPhone] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  // Onboarding answers for customer
  const [planningType, setPlanningType] = useState('Wedding');
  const [date, setDate] = useState('2027-06-18');
  const [guestCount, setGuestCount] = useState(100);
  const [budget, setBudget] = useState(8000);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    setErrorMessage(null);
    try {
      const result = await storage.authenticateWithGoogle(role);
      setGoogleLoading(false);

      if (result.success && result.user) {
        showToast(
          language === 'bg'
            ? `Добре дошли в Eventor, ${result.user.name}!`
            : `Welcome to Eventor, ${result.user.name}!`,
          'success'
        );

        if (role === 'BUSINESS_OWNER') {
          navigate('/business/dashboard');
        } else if (result.isNewUser) {
          setName(result.user.name);
          setStep('onboarding');
        } else {
          navigate('/dashboard');
        }
      } else {
        const err = result.error || (language === 'bg' ? 'Неуспешна регистрация с Google.' : 'Google sign-up failed.');
        setErrorMessage(err);
        showToast(err, 'danger');
      }
    } catch (err: any) {
      setGoogleLoading(false);
      const errText = err?.message || (language === 'bg' ? 'Възникна грешка при регистрация с Google.' : 'Error during Google sign-up.');
      setErrorMessage(errText);
      showToast(errText, 'danger');
    }
  };

  const handleCredsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage(language === 'bg' ? 'Моля въведете вашите имена.' : 'Please enter your full name.');
      return;
    }

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage(language === 'bg' ? 'Моля въведете валиден имейл адрес.' : 'Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage(language === 'bg' ? 'Паролата трябва да бъде поне 6 символа.' : 'Password must be at least 6 characters.');
      return;
    }

    try {
      const regResult = await storage.register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        city,
        phone,
      });

      if (!regResult.success) {
        setErrorMessage(regResult.error || 'Registration failed.');
        showToast(regResult.error || 'Registration failed.', 'danger');
        return;
      }

      showToast(
        language === 'bg'
          ? `Добре дошли в Eventor, ${name}!`
          : `Welcome to Eventor, ${name}!`,
        'success'
      );

      if (role === 'BUSINESS_OWNER') {
        navigate('/business/dashboard');
      } else {
        setStep('onboarding');
      }
    } catch (err: any) {
      const errText = err?.message || 'Registration failed.';
      setErrorMessage(errText);
      showToast(errText, 'danger');
    }
  };

  const handleCompleteRegistration = (skipOnboarding = false) => {
    if (!skipOnboarding) {
      const isBg = language === 'bg';
      storage.saveEvent({
        id: `event-${Date.now()}`,
        customerId: storage.getCurrentUser()?.id || 'user-customer',
        title: isBg ? `${planningType} на ${name || 'Мен'}` : `${name || 'My'}'s ${planningType}`,
        eventType: planningType as any,
        date,
        city,
        guestCount,
        budget,
        progressPercent: 20,
        tasks: isBg ? [
          { id: 't1', title: 'Намери и капарирай подходяща локация / зала', category: 'Локация', completed: false },
          { id: 't2', title: 'Резервирай професионален фотограф и видеограф', category: 'Фото и Видео', completed: false },
        ] : [
          { id: 't1', title: 'Find & confirm venue', category: 'Venue', completed: false },
          { id: 't2', title: 'Book professional photographer', category: 'Photo', completed: false },
        ],
        budgets: isBg ? [
          { id: 'b1', category: 'Локация и зала', allocated: Math.round(budget * 0.4), spent: 0 },
          { id: 'b2', category: 'Фотография и Видеозаснемане', allocated: Math.round(budget * 0.2), spent: 0 },
        ] : [
          { id: 'b1', category: 'Venue', allocated: Math.round(budget * 0.4), spent: 0 },
          { id: 'b2', category: 'Photo & Video', allocated: Math.round(budget * 0.2), spent: 0 },
        ],
        timeline: isBg ? [
          { id: 'tl1', time: '16:00', title: 'Начало на церемонията / посрещане' }
        ] : [
          { id: 'tl1', time: '16:00', title: 'Ceremony Start' }
        ],
      });
    }

    navigate('/dashboard');
  };

  return (
    <div className="py-5 bg-light d-flex align-items-center" style={{ minHeight: '80vh' }}>
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-6 col-md-8 col-12">
            <div className="bg-white rounded-4 p-4 p-md-5 border border-light shadow-sm">
              {step === 'creds' ? (
                <>
                  <div className="text-center mb-4">
                    <div
                      className="rounded-3 d-inline-flex align-items-center justify-content-center shadow-sm mb-3"
                      style={{
                        width: 48,
                        height: 48,
                        background: 'linear-gradient(135deg, #134576 0%, #0D8DB8 55%, #5CEADB 100%)',
                        color: 'white',
                      }}
                    >
                      <i className="bi bi-person-plus-fill fs-4"></i>
                    </div>
                    <h3 className="fw-extrabold text-dark mb-1">
                      {language === 'bg' ? 'Създайте нов профил' : 'Create your Account'}
                    </h3>
                    <p className="text-muted small">
                      {language === 'bg'
                        ? 'Присъединете се към хиляди организатори и проверени професионалисти.'
                        : 'Join thousands of event hosts and top verified service providers.'}
                    </p>
                  </div>

                  {errorMessage && (
                    <div className="alert alert-danger py-2.5 px-3 rounded-3 small d-flex align-items-center gap-2 mb-4" role="alert">
                      <i className="bi bi-exclamation-triangle-fill flex-shrink-0"></i>
                      <div>{errorMessage}</div>
                    </div>
                  )}

                  <form onSubmit={handleCredsSubmit}>
                    {/* Role Selection Tabs */}
                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-muted d-block">
                        {language === 'bg' ? 'Тип профил' : 'I want to:'}
                      </label>
                      <div className="row g-2">
                        <div className="col-6">
                          <button
                            type="button"
                            className={`btn w-100 p-2.5 rounded-3 text-start border transition-all ${
                              role === 'CUSTOMER' ? 'btn-primary text-white shadow-xs' : 'btn-light'
                            }`}
                            onClick={() => setRole('CUSTOMER')}
                          >
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-calendar-heart fs-5"></i>
                              <div>
                                <span className="fw-bold small d-block">
                                  {language === 'bg' ? 'Организатор' : 'Event Host'}
                                </span>
                                <span className="small opacity-75" style={{ fontSize: '0.7rem' }}>
                                  {language === 'bg' ? 'Търся услуги' : 'Book vendors'}
                                </span>
                              </div>
                            </div>
                          </button>
                        </div>
                        <div className="col-6">
                          <button
                            type="button"
                            className={`btn w-100 p-2.5 rounded-3 text-start border transition-all ${
                              role === 'BUSINESS_OWNER' ? 'btn-primary text-white shadow-xs' : 'btn-light'
                            }`}
                            onClick={() => setRole('BUSINESS_OWNER')}
                          >
                            <div className="d-flex align-items-center gap-2">
                              <i className="bi bi-briefcase-fill fs-5"></i>
                              <div>
                                <span className="fw-bold small d-block">
                                  {language === 'bg' ? 'Изпълнител' : 'Service Pro'}
                                </span>
                                <span className="small opacity-75" style={{ fontSize: '0.7rem' }}>
                                  {language === 'bg' ? 'Предлагам услуги' : 'Grow business'}
                                </span>
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Google Registration Button */}
                    <button
                      type="button"
                      onClick={handleGoogleSignUp}
                      disabled={googleLoading}
                      className="btn btn-google w-100 mb-3"
                    >
                      {googleLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm text-primary" role="status"></span>
                          <span className="small">{language === 'bg' ? 'Свързване с Google...' : 'Connecting to Google...'}</span>
                        </>
                      ) : (
                        <>
                          <GoogleIcon />
                          <span>
                            {language === 'bg'
                              ? (role === 'BUSINESS_OWNER'
                                  ? 'Регистрация с Google като Изпълнител'
                                  : 'Регистрация с Google като Организатор')
                              : (role === 'BUSINESS_OWNER'
                                  ? 'Sign up with Google as Pro'
                                  : 'Sign up with Google as Host')}
                          </span>
                        </>
                      )}
                    </button>

                    <div className="auth-divider">
                      <span>{language === 'bg' ? 'или попълнете данните' : 'or enter details manually'}</span>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-muted">
                        {language === 'bg' ? 'Име и фамилия / Име на фирма' : 'Full Name or Business Name'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={language === 'bg' ? 'напр. Георги Иванов' : 'e.g. Alex Johnson'}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold small text-muted">
                        {language === 'bg' ? 'Имейл адрес' : 'Email address'}
                      </label>
                      <input
                        type="email"
                        className="form-control rounded-3"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@domain.com"
                        required
                      />
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <label className="form-label fw-semibold small text-muted">
                          {language === 'bg' ? 'Град' : 'City'}
                        </label>
                        <select className="form-select rounded-3" value={city} onChange={(e) => setCity(e.target.value)}>
                          <option value="Sofia">София / Sofia</option>
                          <option value="Plovdiv">Пловдив / Plovdiv</option>
                          <option value="Varna">Варна / Varna</option>
                          <option value="Burgas">Бургас / Burgas</option>
                          <option value="Ruse">Русе / Ruse</option>
                          <option value="Veliko Tarnovo">Велико Търново</option>
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="form-label fw-semibold small text-muted">
                          {language === 'bg' ? 'Телефон' : 'Phone'}
                        </label>
                        <input
                          type="tel"
                          className="form-control rounded-3"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+359 ..."
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label className="form-label fw-semibold small text-muted">
                        {language === 'bg' ? 'Парола' : 'Password'}
                      </label>
                      <input
                        type="password"
                        className="form-control rounded-3"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={language === 'bg' ? 'Поне 6 символа' : 'At least 6 characters'}
                        required
                      />
                    </div>

                    <button type="submit" className="btn btn-primary w-100 rounded-pill py-2.5 fw-bold shadow-sm mb-3">
                      {role === 'BUSINESS_OWNER'
                        ? language === 'bg' ? 'Регистрирай се като Изпълнител' : 'Complete Business Registration'
                        : language === 'bg' ? 'Продължи напред' : 'Continue'}
                    </button>

                    <div className="text-center small text-muted">
                      {language === 'bg' ? 'Вече имате профил?' : 'Already have an account?'}{' '}
                      <Link to="/login" className="text-primary fw-semibold text-decoration-none">
                        {language === 'bg' ? 'Вход' : 'Sign In'}
                      </Link>
                    </div>
                  </form>
                </>
              ) : (
                /* Customer Onboarding Step */
                <>
                  <div className="text-center mb-4">
                    <span className="badge bg-primary rounded-pill px-3 py-1 mb-2">
                      {language === 'bg' ? 'Бърза настройка' : 'Quick Setup'}
                    </span>
                    <h3 className="fw-extrabold text-dark mb-1">
                      {language === 'bg' ? 'Какво събитие планирате?' : 'What are you planning?'}
                    </h3>
                    <p className="text-muted small">
                      {language === 'bg'
                        ? 'Ще подготвим първоначален график и калкулатор за бюджета.'
                        : "We'll set up your initial event workspace and checklist."}
                    </p>
                  </div>

                  <div className="row g-2 mb-3">
                    {[
                      { key: 'Wedding', label: language === 'bg' ? 'Сватба' : 'Wedding' },
                      { key: 'Birthday', label: language === 'bg' ? 'Рожден ден' : 'Birthday' },
                      { key: 'Corporate Event', label: language === 'bg' ? 'Корпоративно' : 'Corporate Event' },
                      { key: 'Party', label: language === 'bg' ? 'Парти' : 'Party' },
                      { key: 'Baptism', label: language === 'bg' ? 'Кръщене' : 'Baptism' },
                      { key: 'Anniversary', label: language === 'bg' ? 'Юбилей' : 'Anniversary' },
                    ].map((item) => (
                      <div className="col-4" key={item.key}>
                        <button
                          type="button"
                          className={`btn btn-sm w-100 py-2 rounded-3 text-truncate ${
                            planningType === item.key ? 'btn-primary' : 'btn-light border'
                          }`}
                          onClick={() => setPlanningType(item.key)}
                        >
                          {item.label}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="row g-3 mb-4">
                    <div className="col-6">
                      <label className="form-label small text-muted fw-bold">
                        {language === 'bg' ? 'Целева дата' : 'Target Date'}
                      </label>
                      <input
                        type="date"
                        className="form-control rounded-3"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </div>
                    <div className="col-6">
                      <label className="form-label small text-muted fw-bold">
                        {language === 'bg' ? 'Брой гости' : 'Estimated Guests'}
                      </label>
                      <input
                        type="number"
                        className="form-control rounded-3"
                        value={guestCount}
                        onChange={(e) => setGuestCount(Number(e.target.value))}
                      />
                    </div>
                  </div>

                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-pill w-50 py-2"
                      onClick={() => handleCompleteRegistration(true)}
                    >
                      {language === 'bg' ? 'Пропусни' : 'Skip for Now'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary rounded-pill w-50 py-2 fw-bold"
                      onClick={() => handleCompleteRegistration(false)}
                    >
                      {language === 'bg' ? 'Към Таблото' : 'Go to Dashboard'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
