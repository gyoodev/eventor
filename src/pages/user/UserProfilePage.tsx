import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { User, Booking, CustomerEvent, CustomerRequest } from '../../types';
import { EventWizardModal } from '../../components/events/EventWizardModal';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { CitySelect } from '../../components/common/CitySelect';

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
    <div className="py-5 bg-light" style={{ minHeight: '90vh' }}>
      <EventWizardModal isOpen={isWizardOpen} onClose={() => setIsWizardOpen(false)} />
      <div className="container">
        {/* 1. Hero Cover & Profile Header Card */}
        <div className="card border-0 rounded-4 shadow-sm overflow-hidden mb-4 bg-white">
          {/* Decorative Gradient Cover */}
          <div
            className="position-relative"
            style={{
              height: 160,
              background: 'linear-gradient(135deg, #09223B 0%, #134576 50%, #0D8DB8 100%)',
            }}
          >
            <div
              className="position-absolute"
              style={{
                top: 0,
                right: 0,
                bottom: 0,
                left: 0,
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            ></div>

            {/* Quick Badge overlay */}
            <div className="position-absolute top-0 end-0 p-3">
              <span className="badge bg-dark bg-opacity-50 text-white border border-white border-opacity-25 rounded-pill px-3 py-1.5 small">
                <i className="bi bi-shield-check text-success me-1"></i> ID: {currentUser.id}
              </span>
            </div>
          </div>

          {/* Profile Details Bar */}
          <div className="px-4 pb-4 position-relative">
            <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
              {/* Avatar + Info */}
              <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-3" style={{ marginTop: -50 }}>
                {/* Avatar with Change Overlay */}
                <div className="position-relative flex-shrink-0">
                  <img
                    src={avatar}
                    alt={name}
                    className="rounded-circle border border-4 border-white shadow-md object-fit-cover"
                    style={{ width: 105, height: 105, backgroundColor: '#FFFFFF' }}
                  />
                  <button
                    className="btn btn-dark btn-sm rounded-circle position-absolute bottom-0 end-0 shadow-sm p-1.5 text-white"
                    title="Change profile avatar"
                    onClick={() => setShowAvatarPicker(true)}
                    style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <i className="bi bi-camera-fill" style={{ fontSize: '0.85rem' }}></i>
                  </button>
                </div>

                <div className="pt-2">
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <h2 className="fw-extrabold text-dark fs-3 mb-0">{currentUser.name}</h2>
                    {currentUser.role === 'ADMIN' ? (
                      <span className="badge bg-danger rounded-pill px-2.5 py-1 small">
                        <i className="bi bi-shield-lock-fill me-1"></i>{' '}
                        {isBg ? 'Администратор на платформата' : 'Platform Admin'}
                      </span>
                    ) : currentUser.role === 'BUSINESS_OWNER' ? (
                      <span className="badge bg-success rounded-pill px-2.5 py-1 small">
                        <i className="bi bi-patch-check-fill me-1"></i>{' '}
                        {isBg ? 'Проверен партньор' : 'Verified Pro Provider'}
                      </span>
                    ) : (
                      <span className="badge bg-primary rounded-pill px-2.5 py-1 small">
                        <i className="bi bi-person-check-fill me-1"></i>{' '}
                        {isBg ? 'Проверен организатор' : 'Verified Event Host'}
                      </span>
                    )}
                  </div>

                  <div className="d-flex flex-wrap align-items-center gap-3 text-secondary small">
                    <span>
                      <i className="bi bi-envelope text-primary me-1"></i> {currentUser.email}
                    </span>
                    <span>
                      <i className="bi bi-geo-alt text-danger me-1"></i> {currentUser.city || (isBg ? 'София, България' : 'Sofia, Bulgaria')}
                    </span>
                    <span>
                      <i className="bi bi-calendar-event text-secondary me-1"></i>{' '}
                      {isBg ? 'Член от 2026 г.' : 'Member since 2026'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="d-flex align-items-center gap-2">
                {currentUser.role === 'CUSTOMER' && (
                  <Link to="/events/new" className="btn btn-primary btn-sm rounded-pill px-3 py-1.5 fw-semibold shadow-xs">
                    <i className="bi bi-plus-circle-fill me-1.5"></i> {isBg ? 'Планирай събитие' : 'Plan Event'}
                  </Link>
                )}
                {currentUser.role === 'BUSINESS_OWNER' && (
                  <Link to="/business/settings" className="btn btn-success btn-sm rounded-pill px-3 py-1.5 fw-semibold text-white shadow-xs">
                    <i className="bi bi-building me-1.5"></i> {isBg ? 'Бизнес профил' : 'Business Profile'}
                  </Link>
                )}
                {currentUser.role === 'ADMIN' && (
                  <Link to="/admin" className="btn btn-danger btn-sm rounded-pill px-3 py-1.5 fw-semibold text-white shadow-xs">
                    <i className="bi bi-speedometer2 me-1.5"></i> {isBg ? 'Админ панел' : 'Admin Dashboard'}
                  </Link>
                )}
                <button
                  className="btn btn-outline-danger btn-sm rounded-pill px-3 py-1.5 fw-semibold"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-1"></i> {isBg ? 'Изход' : 'Sign Out'}
                </button>
              </div>
            </div>
          </div>

          {/* Tab Navigation Navigation Strip */}
          <div className="border-top px-4 bg-light bg-opacity-50">
            <ul className="nav nav-pills gap-1 py-2">
              <li className="nav-item">
                <button
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                    activeTab === 'personal' ? 'btn-primary shadow-xs' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setActiveTab('personal')}
                >
                  <i className="bi bi-person-lines-fill me-1.5"></i> {language === 'bg' ? 'Лични данни' : 'Personal Details'}
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                    activeTab === 'events' ? 'btn-primary shadow-xs' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setActiveTab('events')}
                >
                  <i className="bi bi-calendar-event me-1.5"></i> {language === 'bg' ? 'Моите събития' : 'My Events'}
                  {events.length > 0 && (
                    <span className="badge bg-white text-primary ms-1.5 rounded-pill px-2">{events.length}</span>
                  )}
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                    activeTab === 'activity' ? 'btn-primary shadow-xs' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setActiveTab('activity')}
                >
                  <i className="bi bi-activity me-1.5"></i> {language === 'bg' ? 'Активност & Резервации' : 'My Activity & Bookings'}
                </button>
              </li>
              <li className="nav-item">
                <Link
                  to="/requests"
                  className="btn btn-sm rounded-pill px-3 fw-semibold btn-light text-secondary text-decoration-none hover-primary"
                >
                  <i className="bi bi-send-check me-1.5 text-primary"></i> {language === 'bg' ? 'Моите запитвания' : 'My Requests'}
                  {requests.length > 0 && (
                    <span className="badge bg-secondary bg-opacity-15 text-secondary ms-1.5 rounded-pill px-2">{requests.length}</span>
                  )}
                </Link>
              </li>
              <li className="nav-item">
                <button
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                    activeTab === 'security' ? 'btn-primary shadow-xs' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setActiveTab('security')}
                >
                  <i className="bi bi-shield-lock me-1.5"></i> {language === 'bg' ? 'Сигурност & Парола' : 'Security & Password'}
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`btn btn-sm rounded-pill px-3 fw-semibold ${
                    activeTab === 'preferences' ? 'btn-primary shadow-xs' : 'btn-light text-secondary'
                  }`}
                  onClick={() => setActiveTab('preferences')}
                >
                  <i className="bi bi-sliders me-1.5"></i> {language === 'bg' ? 'Настройки & Известия' : 'Notification Preferences'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* 2. Tab Content Areas */}
        <div className="row g-4">
          {/* Main Tab Panel */}
          <div className="col-lg-8 col-12">
            {/* TAB 1: PERSONAL INFORMATION */}
            {activeTab === 'personal' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div>
                    <h5 className="fw-bold text-dark mb-1">
                      {isBg ? 'Лични данни за акаунта' : 'Personal Account Details'}
                    </h5>
                    <p className="text-muted small mb-0">
                      {isBg
                        ? 'Актуализирайте вашето публично име, имейл за връзка, телефон и град.'
                        : 'Update your public name, contact email, phone, and location.'}
                    </p>
                  </div>
                  <span className="badge bg-light text-secondary border rounded-pill">
                    {isBg ? 'Завършен профил' : 'Profile Complete'}
                  </span>
                </div>

                <form onSubmit={handleSavePersonalInfo}>
                  <div className="row g-3">
                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Пълно име за показване' : 'Full Display Name'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 text-muted">
                          <i className="bi bi-person"></i>
                        </span>
                        <input
                          type="text"
                          className="form-control border-start-0"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={isBg ? 'напр. Мария Петрова' : 'e.g. Maria Petrova'}
                          required
                        />
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Имейл адрес' : 'Email Address'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 text-muted">
                          <i className="bi bi-envelope"></i>
                        </span>
                        <input
                          type="email"
                          className="form-control border-start-0"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="maria@example.com"
                          required
                        />
                      </div>
                      <div className="form-text text-success small">
                        <i className="bi bi-check-circle-fill me-1"></i>{' '}
                        {isBg ? 'Потвърден основен контакт' : 'Verified primary contact'}
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Телефонен номер' : 'Phone Number'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 text-muted">
                          <i className="bi bi-telephone"></i>
                        </span>
                        <input
                          type="tel"
                          className="form-control border-start-0"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+359 88 123 4567"
                        />
                      </div>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Град / Основен регион' : 'Home City / Primary Region'}
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0 text-muted">
                          <i className="bi bi-geo-alt"></i>
                        </span>
                        <CitySelect
                          className="form-select border-start-0"
                          value={city}
                          onChange={(val) => setCity(val)}
                          language={language}
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'URL адрес на аватар' : 'Avatar Image URL'}
                      </label>
                      <div className="input-group mb-2">
                        <span className="input-group-text bg-light border-end-0 text-muted">
                          <i className="bi bi-image"></i>
                        </span>
                        <input
                          type="url"
                          className="form-control border-start-0 font-monospace small"
                          value={avatar}
                          onChange={(e) => setAvatar(e.target.value)}
                          placeholder="https://..."
                        />
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={() => setShowAvatarPicker(true)}
                        >
                          {isBg ? 'Избери от галерия' : 'Choose Preset'}
                        </button>
                      </div>
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Лично представяне / За събитието' : 'Personal / Event Bio'}
                      </label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder={
                          isBg
                            ? 'Разкажете на изпълнителите за вашите идеи, визия или организация...'
                            : 'Tell vendors about your vision or organization...'
                        }
                      ></textarea>
                      <div className="form-text small">
                        {isBg
                          ? 'Видимо за проверените професионалисти, когато изпращате запитвания за оферти.'
                          : 'Visible to verified professionals when you submit quote requests.'}
                      </div>
                    </div>
                  </div>

                  <div className="border-top pt-4 mt-4 d-flex justify-content-end gap-2">
                    <button type="button" className="btn btn-light rounded-pill px-4" onClick={() => setName(currentUser.name)}>
                      {isBg ? 'Възстанови' : 'Reset'}
                    </button>
                    <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold shadow-xs">
                      <i className="bi bi-check2-circle me-1"></i> {isBg ? 'Запази промените' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB: MY EVENTS */}
            {activeTab === 'events' && (
              <div className="d-flex flex-column gap-4">
                <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
                    <div>
                      <h5 className="fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                        <i className="bi bi-calendar-check text-primary"></i>
                        {isBg ? 'Управление на моите събития' : 'Manage My Events'}
                      </h5>
                      <p className="text-muted small mb-0">
                        {isBg
                          ? 'Преглеждайте, управлявайте и организирайте вашите лични и корпоративни тържества.'
                          : 'Plan, organize, and manage your upcoming celebrations and milestones.'}
                      </p>
                    </div>
                    <div className="d-flex gap-2">
                      <Link to="/my-events" className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold">
                        <i className="bi bi-box-arrow-up-right me-1"></i> {isBg ? 'Пълен изглед' : 'Full Workspace'}
                      </Link>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold shadow-xs"
                        onClick={() => setIsWizardOpen(true)}
                      >
                        <i className="bi bi-plus-lg me-1"></i> {isBg ? 'Ново събитие' : 'New Event'}
                      </button>
                    </div>
                  </div>

                  {events.length === 0 ? (
                    <div className="text-center py-5 border rounded-4 bg-light bg-opacity-50">
                      <div className="rounded-circle bg-primary bg-opacity-10 text-primary d-inline-flex align-items-center justify-content-center p-3 mb-3" style={{ width: '64px', height: '64px' }}>
                        <i className="bi bi-calendar-plus fs-2"></i>
                      </div>
                      <h6 className="fw-bold text-dark mb-1">
                        {isBg ? 'Все още нямате планирани събития' : 'No Events Planned Yet'}
                      </h6>
                      <p className="text-muted small mb-3 max-w-md mx-auto" style={{ maxWidth: '420px' }}>
                        {isBg
                          ? 'Създайте вашето събитие, за да изпращате лесно запитвания до фотографи, зали, DJ и декоратори.'
                          : 'Create your event to streamline quotes and bookings with verified vendors.'}
                      </p>
                      <button
                        type="button"
                        className="btn btn-primary rounded-pill px-4 py-2 fw-semibold shadow-xs"
                        onClick={() => setIsWizardOpen(true)}
                      >
                        <i className="bi bi-stars me-1.5"></i>
                        {isBg ? 'Създай първото си събитие' : 'Create Your First Event'}
                      </button>
                    </div>
                  ) : (
                    <div className="row g-3">
                      {events.map((ev) => (
                        <div className="col-12" key={ev.id}>
                          <div className="card border rounded-4 p-3 hover-shadow transition-all bg-white">
                            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                              <div>
                                <div className="d-flex align-items-center gap-2 mb-1">
                                  <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2.5 py-1 fw-semibold small">
                                    {ev.type}
                                  </span>
                                  <h6 className="fw-bold text-dark mb-0">{ev.title}</h6>
                                </div>
                                <div className="d-flex flex-wrap gap-3 text-muted small mt-2">
                                  <span><i className="bi bi-calendar3 me-1 text-primary"></i> {ev.date}</span>
                                  <span><i className="bi bi-geo-alt me-1 text-danger"></i> {ev.location}</span>
                                  <span><i className="bi bi-people me-1 text-info"></i> {ev.guestCount} {isBg ? 'гости' : 'guests'}</span>
                                  <span><i className="bi bi-wallet2 me-1 text-success"></i> {ev.budget.toLocaleString()} {ev.currency}</span>
                                </div>
                              </div>
                              <div className="d-flex align-items-center gap-2">
                                <Link
                                  to={`/events/${ev.id}`}
                                  className="btn btn-outline-primary btn-sm rounded-pill px-3 fw-semibold"
                                >
                                  <i className="bi bi-kanban me-1"></i> {isBg ? 'Табло' : 'Workspace'}
                                </Link>
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm rounded-pill px-2.5"
                                  title={isBg ? 'Изтрий' : 'Delete'}
                                  onClick={() => {
                                    if (window.confirm(isBg ? 'Сигурни ли сте, че искате да изтриете това събитие?' : 'Are you sure you want to delete this event?')) {
                                      storage.deleteEvent(ev.id);
                                      setEvents(storage.getEvents());
                                      showToast(isBg ? 'Събитието е изтрито.' : 'Event deleted.', 'info');
                                    }
                                  }}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: ACTIVITY & BOOKINGS */}
            {activeTab === 'activity' && (
              <div className="d-flex flex-column gap-4">
                {/* 4 Stat KPI Cards */}
                <div className="row g-3">
                  <div className="col-sm-6 col-xl-3 col-6">
                    <div className="p-3 bg-white rounded-4 border shadow-xs text-center">
                      <div className="display-6 fw-extrabold text-primary mb-1">{events.length}</div>
                      <div className="text-muted small fw-semibold">
                        {isBg ? 'Активни събития' : 'Active Events'}
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-6 col-xl-3 col-6">
                    <Link
                      to="/requests"
                      className="p-3 bg-white rounded-4 border shadow-xs text-center d-block text-decoration-none transition-all hover-shadow"
                      title={isBg ? 'Преглед на всички изпратени запитвания' : 'View all service requests'}
                    >
                      <div className="display-6 fw-extrabold text-secondary mb-1 d-flex align-items-center justify-content-center gap-1">
                        <span>{requests.length}</span>
                        <i className="bi bi-arrow-up-right fs-6 text-muted"></i>
                      </div>
                      <div className="text-muted small fw-semibold">
                        {isBg ? 'Изпратени запитвания' : 'Service Requests'}
                      </div>
                    </Link>
                  </div>
                  <div className="col-sm-6 col-xl-3 col-6">
                    <div className="p-3 bg-white rounded-4 border shadow-xs text-center">
                      <div className="display-6 fw-extrabold text-success mb-1">{bookings.length}</div>
                      <div className="text-muted small fw-semibold">
                        {isBg ? 'Резервации' : 'Bookings'}
                      </div>
                    </div>
                  </div>
                  <div className="col-sm-6 col-xl-3 col-6">
                    <div className="p-3 bg-white rounded-4 border shadow-xs text-center">
                      <div className="display-6 fw-extrabold text-warning mb-1">€{totalSpend}</div>
                      <div className="text-muted small fw-semibold">
                        {isBg ? 'Общо ескроу' : 'Total Escrow'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sent Requests Feed */}
                <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <div>
                      <h5 className="fw-bold text-dark mb-0 d-flex align-items-center gap-2">
                        <i className="bi bi-send-check text-primary"></i>
                        <span>{isBg ? 'Моите изпратени запитвания' : 'My Service Requests'}</span>
                      </h5>
                    </div>
                    <Link to="/requests" className="text-primary small text-decoration-none fw-semibold">
                      {isBg ? `Виж всички (${requests.length}) →` : `View All (${requests.length}) →`}
                    </Link>
                  </div>

                  {requests.length === 0 ? (
                    <div className="p-4 text-center text-muted small">
                      {isBg ? 'Все още нямате изпратени запитвания за услуги.' : 'No service requests submitted yet.'}
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {requests.slice(0, 3).map((req) => (
                        <div key={req.id} className="p-3 bg-light rounded-4 border d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                          <div>
                            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                              <span className="badge bg-primary rounded-pill px-2.5 py-0.5 small">
                                {req.categoryName}
                              </span>
                              <span className="badge bg-white text-secondary border rounded-pill px-2.5 py-0.5 small">
                                {req.status === 'Published'
                                  ? (isBg ? 'Публикувано' : 'Published')
                                  : req.status === 'Offers Received'
                                  ? (isBg ? 'Получени оферти' : 'Offers Received')
                                  : req.status}
                              </span>
                              <span className="text-muted small">
                                <i className="bi bi-calendar3 me-1"></i>{req.date}
                              </span>
                            </div>
                            <div className="fw-bold text-dark">{req.eventTitle}</div>
                            <div className="text-muted small">
                              📍 {req.city} • {req.guestCount} {isBg ? 'гости' : 'guests'} • {isBg ? 'Бюджет' : 'Budget'}: €{req.budgetMin} – €{req.budgetMax}
                            </div>
                          </div>
                          <div className="text-md-end flex-shrink-0">
                            <Link to="/requests" className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1.5 fw-semibold d-inline-flex align-items-center gap-1.5">
                              <i className="bi bi-tag-fill text-warning"></i>
                              <span>{isBg ? `Оферти (${req.offersCount}) →` : `Offers (${req.offersCount}) →`}</span>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Confirmed Bookings Feed */}
                <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-dark mb-0">
                      {isBg ? 'Потвърдени резервации' : 'Confirmed Bookings'}
                    </h5>
                    <Link to="/bookings" className="text-primary small text-decoration-none fw-semibold">
                      {isBg ? `Виж всички (${bookings.length}) →` : `View All (${bookings.length}) →`}
                    </Link>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="p-4 text-center text-muted small">
                      {isBg ? 'Все още нямате потвърдени резервации.' : 'No confirmed bookings yet.'}
                    </div>
                  ) : (
                    <div className="d-flex flex-column gap-3">
                      {bookings.map((bk) => (
                        <div key={bk.id} className="p-3 bg-light rounded-4 border d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                          <div className="d-flex align-items-center gap-3">
                            <img
                              src={bk.businessLogo}
                              alt={bk.businessName}
                              className="rounded-circle object-fit-cover shadow-xs"
                              style={{ width: 44, height: 44 }}
                            />
                            <div>
                              <div className="fw-bold text-dark small">{bk.businessName}</div>
                              <div className="text-secondary small">
                                {bk.serviceSummary} • {isBg ? `Дата: ${bk.eventDate}` : `Event Date: ${bk.eventDate}`}
                              </div>
                              <span className="badge bg-success bg-opacity-10 text-success rounded-pill mt-1" style={{ fontSize: '0.68rem' }}>
                                {isBg ? `Платено ескроу капаро (€${bk.depositAmount})` : `Escrow Deposit Paid (€${bk.depositAmount})`}
                              </span>
                            </div>
                          </div>
                          <div className="text-md-end">
                            <div className="fw-extrabold text-dark fs-5">€{bk.totalAmount}</div>
                            <Link to="/messages" className="btn btn-outline-primary btn-sm rounded-pill px-3 py-1 mt-1">
                              <i className="bi bi-chat-dots me-1"></i> {isBg ? 'Чат' : 'Chat'}
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Events */}
                <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                  <div className="d-flex justify-content-between align-items-center mb-3">
                    <h5 className="fw-bold text-dark mb-0">
                      {isBg ? 'Работни пространства за събития' : 'Active Event Workspaces'}
                    </h5>
                    <Link to="/events/new" className="text-primary small text-decoration-none fw-semibold">
                      {isBg ? '+ Планирай ново събитие' : '+ Plan New Event'}
                    </Link>
                  </div>
                  {events.map((ev) => (
                    <div key={ev.id} className="p-3 bg-light rounded-4 border mb-2 d-flex justify-content-between align-items-center">
                      <div>
                        <div className="fw-bold text-dark">{ev.title}</div>
                        <div className="text-muted small">
                          {ev.eventType} • {ev.date} ({ev.city}) • {ev.guestCount} {isBg ? 'гости' : 'guests'}
                        </div>
                      </div>
                      <Link to={`/events/${ev.id}`} className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold">
                        {isBg ? 'Отвори събитие →' : 'Open Workspace →'}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: SECURITY & PASSWORD */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <h5 className="fw-bold text-dark mb-1">
                  {isBg ? 'Сигурност на акаунта & Парола' : 'Account Security & Credentials'}
                </h5>
                <p className="text-muted small mb-4">
                  {isBg
                    ? 'Управлявайте своята парола, сесии и ниво на защита на достъпа.'
                    : 'Manage your password, login sessions, and authentication security.'}
                </p>

                <form onSubmit={handleUpdatePassword} className="max-w-md">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">
                      {isBg ? 'Текуща парола' : 'Current Password'}
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-dark">
                      {isBg ? 'Нова парола' : 'New Password'}
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={isBg ? 'Минимум 6 символа' : 'Minimum 6 characters'}
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label className="form-label small fw-semibold text-dark">
                      {isBg ? 'Потвърди новата парола' : 'Confirm New Password'}
                    </label>
                    <input
                      type="password"
                      className="form-control"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={isBg ? 'Повторете новата парола' : 'Repeat new password'}
                      required
                    />
                  </div>

                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold shadow-xs">
                    <i className="bi bi-key-fill me-1"></i> {isBg ? 'Обнови паролата' : 'Update Password'}
                  </button>
                </form>

                <hr className="my-4" />

                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <h6 className="fw-bold text-dark mb-1">
                      {isBg ? 'Двуфакторна автентикация (2FA)' : 'Two-Factor Authentication (2FA)'}
                    </h6>
                    <p className="text-muted small mb-0">
                      {isBg
                        ? 'Защитете входа с код от SMS или приложение за автентикация.'
                        : 'Secure login with SMS or authenticator app verification codes.'}
                    </p>
                  </div>
                  <div className="form-check form-switch">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      checked={twoFactorEnabled}
                      onChange={() => {
                        setTwoFactorEnabled(!twoFactorEnabled);
                        showToast(
                          isBg
                            ? `Двуфакторната автентикация е ${!twoFactorEnabled ? 'активирана' : 'деактивирана'}`
                            : `Two-factor authentication ${!twoFactorEnabled ? 'enabled' : 'disabled'}`,
                          'info'
                        );
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PREFERENCES */}
            {activeTab === 'preferences' && (
              <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
                <h5 className="fw-bold text-dark mb-1">
                  {isBg ? 'Известия & Регионални настройки' : 'Notification & Regional Preferences'}
                </h5>
                <p className="text-muted small mb-4">
                  {isBg
                    ? 'Определете как и кога Eventor да се свързва с вас относно запитвания и резервации.'
                    : 'Control how and when Eventor contacts you regarding bookings and quotes.'}
                </p>

                <form onSubmit={handleSavePreferences}>
                  <div className="mb-4">
                    <h6 className="fw-bold text-dark mb-3">
                      {isBg ? 'Имейл известия' : 'Email Notifications'}
                    </h6>
                    <div className="d-flex flex-column gap-3">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={notifyQuotes}
                          onChange={(e) => setNotifyQuotes(e.target.checked)}
                          id="notifyQuotes"
                        />
                        <label className="form-check-label small fw-medium text-dark" htmlFor="notifyQuotes">
                          {isBg
                            ? 'Получени оферти и предложения от изпълнители'
                            : 'Vendor quote proposals & price offers received'}
                        </label>
                      </div>

                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={notifyMessages}
                          onChange={(e) => setNotifyMessages(e.target.checked)}
                          id="notifyMessages"
                        />
                        <label className="form-check-label small fw-medium text-dark" htmlFor="notifyMessages">
                          {isBg
                            ? 'Нови чат съобщения и файлове от изпълнители'
                            : 'New chat messages & file attachments from service providers'}
                        </label>
                      </div>

                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={notifyBookings}
                          onChange={(e) => setNotifyBookings(e.target.checked)}
                          id="notifyBookings"
                        />
                        <label className="form-check-label small fw-medium text-dark" htmlFor="notifyBookings">
                          {isBg
                            ? 'PayPal потвърждения за капаро и етапи по резервации'
                            : 'PayPal deposit confirmation & booking milestone alerts'}
                        </label>
                      </div>

                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={notifyDigest}
                          onChange={(e) => setNotifyDigest(e.target.checked)}
                          id="notifyDigest"
                        />
                        <label className="form-check-label small fw-medium text-dark" htmlFor="notifyDigest">
                          {isBg
                            ? 'Месечен бюлетин с идеи за събития и топ изпълнители'
                            : 'Monthly event planning inspiration & top provider spotlight'}
                        </label>
                      </div>
                    </div>
                  </div>

                  <hr className="my-4" />

                  <div className="mb-4">
                    <h6 className="fw-bold text-dark mb-3">
                      {isBg ? 'SMS и мобилни известия' : 'SMS & Mobile Alerts'}
                    </h6>
                    <div className="form-check form-switch">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        checked={notifySms}
                        onChange={(e) => setNotifySms(e.target.checked)}
                        id="notifySms"
                      />
                      <label className="form-check-label small fw-medium text-dark" htmlFor="notifySms">
                        {isBg
                          ? 'Изпращане на спешни SMS известия при потвърждение на резервация'
                          : 'Send urgent SMS text messages when a vendor accepts a booking'}
                      </label>
                    </div>
                  </div>

                  <hr className="my-4" />

                  <div className="row g-3 mb-4">
                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Предпочитана валута' : 'Preferred Currency'}
                      </label>
                      <select
                        className="form-select"
                        value={preferredCurrency}
                        onChange={(e) => setPreferredCurrency(e.target.value)}
                      >
                        <option value="EUR">EUR (€) - European Euro</option>
                        <option value="BGN">BGN (лв) - Български лев</option>
                        <option value="USD">USD ($) - US Dollar</option>
                      </select>
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-semibold text-dark">
                        {isBg ? 'Предпочитан език' : 'Preferred Language'}
                      </label>
                      <select
                        className="form-select"
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value)}
                      >
                        <option value="bg">Български (BG)</option>
                        <option value="en">English (UK / EU)</option>
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary rounded-pill px-4 fw-semibold shadow-xs">
                    <i className="bi bi-check2 me-1"></i> {isBg ? 'Запази настройките' : 'Save Preferences'}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Right Sidebar: Profile Snapshot & Quick Switcher */}
          <div className="col-lg-4 col-12">
            {/* Account Status Card */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm mb-4">
              <h6 className="fw-bold text-dark mb-3 d-flex align-items-center gap-2">
                <i className="bi bi-shield-check text-success fs-5"></i>
                {isBg ? 'Доверие & Верификация' : 'Account Trust & Verification'}
              </h6>

              <div className="d-flex flex-column gap-2.5 small">
                <div className="d-flex justify-content-between align-items-center p-2 bg-light rounded-3">
                  <span className="text-secondary">{isBg ? 'Потвърден имейл' : 'Email Verification'}</span>
                  <span className="badge bg-success bg-opacity-10 text-success">{isBg ? '✓ Потвърден' : '✓ Verified'}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center p-2 bg-light rounded-3">
                  <span className="text-secondary">{isBg ? 'Потвърден телефон' : 'Phone Authenticated'}</span>
                  <span className="badge bg-success bg-opacity-10 text-success">{isBg ? '✓ Потвърден' : '✓ Verified'}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center p-2 bg-light rounded-3">
                  <span className="text-secondary">{isBg ? 'Сигурна ескроу защита' : 'Secure Escrow Protection'}</span>
                  <span className="badge bg-success bg-opacity-10 text-success">{isBg ? '✓ Защитено' : '✓ Protected'}</span>
                </div>
              </div>
            </div>

            {/* Account Quick Actions */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm mb-4">
              <h6 className="fw-bold text-dark mb-2">{isBg ? 'Действия с акаунта' : 'Account Actions'}</h6>
              <p className="text-muted small mb-3">
                {isBg
                  ? 'Управлявайте вашия достъп или излезте от системата.'
                  : 'Manage your active session or log out of your account.'}
              </p>

              <button
                type="button"
                className="btn btn-outline-danger w-100 rounded-pill py-2.5 fw-semibold d-flex align-items-center justify-content-center gap-2"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right"></i>
                <span>{isBg ? 'Изход от профила' : 'Log Out'}</span>
              </button>
            </div>

            {/* Saved Favorites Shortcut */}
            <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="fw-bold text-dark mb-0">{isBg ? 'Запазени изпълнители' : 'Saved Favorites'}</h6>
                <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill">
                  {favorites.length} {isBg ? 'запазени' : 'saved'}
                </span>
              </div>
              <p className="text-muted small mb-3">
                {isBg
                  ? 'Бърз достъп до специалистите и локациите, които сте харесали.'
                  : 'Quickly access vendors and venues you bookmarked.'}
              </p>
              <Link to="/favorites" className="btn btn-outline-secondary btn-sm rounded-pill w-100 fw-semibold">
                <i className="bi bi-heart-fill text-danger me-1"></i> {isBg ? 'Виж запазените' : 'View Saved Vendors'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Avatar Presets Picker Modal */}
      {showAvatarPicker && (
        <div
          className="modal fade show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)', backdropFilter: 'blur(6px)', zIndex: 1080 }}
          onClick={() => setShowAvatarPicker(false)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content rounded-4 border-0 shadow-xl overflow-hidden">
              <div className="modal-header border-bottom bg-light">
                <h6 className="modal-title fw-bold text-dark">
                  {isBg ? 'Изберете профилна снимка' : 'Choose Profile Photo'}
                </h6>
                <button type="button" className="btn-close" onClick={() => setShowAvatarPicker(false)}></button>
              </div>
              <div className="modal-body p-4">
                <p className="text-muted small mb-3">
                  {isBg
                    ? 'Изберете един от готовите висококачествени аватари:'
                    : 'Select one of our curated high-resolution profile avatars:'}
                </p>
                <div className="row g-3">
                  {AVATAR_PRESETS.map((preset, idx) => (
                    <div className="col-4" key={idx}>
                      <img
                        src={preset}
                        alt={`Preset ${idx}`}
                        className={`rounded-circle object-fit-cover w-100 cursor-pointer border border-3 transition-all ${
                          avatar === preset ? 'border-primary shadow-sm' : 'border-light hover-opacity'
                        }`}
                        style={{ aspectRatio: '1/1', cursor: 'pointer' }}
                        onClick={() => handleSelectPresetAvatar(preset)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer border-top bg-light">
                <button type="button" className="btn btn-secondary btn-sm rounded-pill px-3" onClick={() => setShowAvatarPicker(false)}>
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
              </div>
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
          showToast(isBg ? `Събитието "${newEvent.title}" е създадено успешно!` : `Event "${newEvent.title}" created successfully!`, 'success');
        }}
      />
    </div>
  );
};
