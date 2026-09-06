import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';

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
          ? 'Кандидатурата беше изпратена успешно! Наш администратор ще я прегледа до 24 часа.'
          : 'Application submitted successfully! Our team will review your profile within 24 hours.',
        'success'
      );
    } catch (err: any) {
      showToast(err?.message || 'Error submitting application', 'danger');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        {/* Hero Section */}
        <div
          className="rounded-4 p-4 p-md-5 mb-5 text-white text-center position-relative overflow-hidden shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #134576 50%, #0D8DB8 100%)',
          }}
        >
          <div className="position-relative mx-auto" style={{ zIndex: 2, maxWidth: 820 }}>
            <span className="badge bg-warning text-dark fw-bold rounded-pill px-3 py-1 mb-3 text-uppercase shadow-xs">
              <i className="bi bi-patch-check-fill me-1"></i>
              {isBg ? 'Официална Програма за Партньори' : 'Official Partner Verification Program'}
            </span>
            <h1 className="fw-extrabold display-5 mb-3 text-white">
              {isBg ? 'Станете Верифициран Партньор на Eventor' : 'Become a Verified Eventor Partner'}
            </h1>
            <p className="text-white-75 lead mb-4" style={{ fontSize: '1.1rem' }}>
              {isBg
                ? 'Отличете се в каталога със зелена значка за надеждност. Проверените бизнеси получават 3.8 пъти повече запитвания и печелят доверието на най-взискателните клиенти.'
                : 'Stand out with our verified trust badge. Certified vendors receive 3.8x more booking leads and direct access to high-budget events.'}
            </p>

            <div className="d-flex justify-content-center gap-3">
              <a href="#apply-form" className="btn btn-warning rounded-pill px-4 py-2.5 fw-bold text-dark shadow-sm">
                <i className="bi bi-pencil-square me-1"></i> {isBg ? 'Подай кандидатура сега' : 'Apply for Verification'}
              </a>
              <Link to="/pricing" className="btn btn-outline-light rounded-pill px-4 py-2.5 fw-semibold">
                {isBg ? 'Виж абонаментните планове' : 'View Pricing Plans'}
              </Link>
            </div>
          </div>
        </div>

        {/* 4 Value Pillars */}
        <div className="row g-4 mb-5">
          <div className="col-md-3 col-sm-6 col-12">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 text-center">
              <div
                className="p-3 rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3 mx-auto"
                style={{ width: 64, height: 64 }}
              >
                <i className="bi bi-patch-check-fill fs-3"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">
                {isBg ? 'Зелена значка за доверие' : 'Verified Trust Badge'}
              </h5>
              <p className="text-muted small mb-0">
                {isBg
                  ? 'Потвърждава вашата легитимност, проверен ЕИК и професионална репутация пред младоженци и корпоративни организатори.'
                  : 'Validates your legal business credentials, registered tax ID, and reputation for organizers.'}
              </p>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 col-12">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 text-center">
              <div
                className="p-3 rounded-circle bg-primary bg-opacity-10 text-primary d-inline-flex align-items-center justify-content-center mb-3 mx-auto"
                style={{ width: 64, height: 64 }}
              >
                <i className="bi bi-graph-up-arrow fs-3"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">
                {isBg ? 'Приоритет в търсенето' : 'Priority Ranking'}
              </h5>
              <p className="text-muted small mb-0">
                {isBg
                  ? 'Вашият профил излиза на предни позиции в каталога при филтриране по град, категория и отзиви.'
                  : 'Your showcase profile appears at the top of category searches in your city.'}
              </p>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 col-12">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 text-center">
              <div
                className="p-3 rounded-circle bg-warning bg-opacity-10 text-warning d-inline-flex align-items-center justify-content-center mb-3 mx-auto"
                style={{ width: 64, height: 64 }}
              >
                <i className="bi bi-lightning-charge-fill fs-3"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">
                {isBg ? 'Директни запитвания' : 'Priority RFQ Leads'}
              </h5>
              <p className="text-muted small mb-0">
                {isBg
                  ? 'Получавате незабавни известия за нови публикувани клиентски запитвания преди останалите.'
                  : 'Receive instant notifications for high-value customer requests before unverified listings.'}
              </p>
            </div>
          </div>

          <div className="col-md-3 col-sm-6 col-12">
            <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 text-center">
              <div
                className="p-3 rounded-circle bg-info bg-opacity-10 text-info d-inline-flex align-items-center justify-content-center mb-3 mx-auto"
                style={{ width: 64, height: 64 }}
              >
                <i className="bi bi-shield-lock-fill fs-3"></i>
              </div>
              <h5 className="fw-bold text-dark mb-2">
                {isBg ? 'PayPal Ескроу защита' : 'PayPal Escrow Security'}
              </h5>
              <p className="text-muted small mb-0">
                {isBg
                  ? 'Сигурни плащания на капаро чрез международен ескроу, гарантиращ липса на загуби при късни отмени.'
                  : 'Guaranteed 20% deposit holds via PayPal escrow, ensuring protection against last-minute cancellations.'}
              </p>
            </div>
          </div>
        </div>

        {/* Verification Comparison Table */}
        <div className="card border-0 rounded-4 shadow-sm bg-white p-4 p-md-5 mb-5">
          <div className="text-center mb-4">
            <h3 className="fw-extrabold text-dark mb-1">
              {isBg ? 'Сравнение на плановете за партньори' : 'Partner Tier Comparison'}
            </h3>
            <p className="text-muted small">
              {isBg ? 'Как верификацията увеличава вашите резервации' : 'See how verification supercharges your business growth'}
            </p>
          </div>

          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light small text-muted">
                <tr>
                  <th style={{ width: '40%' }}>{isBg ? 'Функционалност' : 'Feature'}</th>
                  <th className="text-center" style={{ width: '30%' }}>{isBg ? 'Стандартен Профил' : 'Standard'}</th>
                  <th className="text-center bg-primary bg-opacity-10 text-primary" style={{ width: '30%' }}>
                    {isBg ? 'Верифициран Партньор' : 'Verified Partner'}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="fw-semibold text-dark">{isBg ? 'Публикуване в каталога' : 'Directory Listing'}</td>
                  <td className="text-center text-success">✓</td>
                  <td className="text-center text-success fw-bold bg-primary bg-opacity-10">✓</td>
                </tr>
                <tr>
                  <td className="fw-semibold text-dark">{isBg ? 'Зелена значка за проверен бизнес' : 'Verified Badge'}</td>
                  <td className="text-center text-muted">—</td>
                  <td className="text-center text-success fw-bold bg-primary bg-opacity-10">✓ {isBg ? 'Включено' : 'Included'}</td>
                </tr>
                <tr>
                  <td className="fw-semibold text-dark">{isBg ? 'Позициониране в търсачката' : 'Search Placement'}</td>
                  <td className="text-center text-muted">{isBg ? 'Стандартно' : 'Standard'}</td>
                  <td className="text-center text-primary fw-bold bg-primary bg-opacity-10">★ {isBg ? 'Топ Резултати' : 'Top Tier'}</td>
                </tr>
                <tr>
                  <td className="fw-semibold text-dark">{isBg ? 'Достъп до Клиентски запитвания (Leads)' : 'Access to Live Leads'}</td>
                  <td className="text-center text-muted">{isBg ? 'Ограничен' : 'Limited'}</td>
                  <td className="text-center text-success fw-bold bg-primary bg-opacity-10">✓ {isBg ? 'Пълен достъп' : 'Unlimited'}</td>
                </tr>
                <tr>
                  <td className="fw-semibold text-dark">{isBg ? 'Директно изпращане на оферти' : 'Direct Proposal Submissions'}</td>
                  <td className="text-center text-muted">3 / {isBg ? 'месец' : 'month'}</td>
                  <td className="text-center text-success fw-bold bg-primary bg-opacity-10">{isBg ? 'Неограничено' : 'Unlimited'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Application Form */}
        <div id="apply-form" className="row justify-content-center">
          <div className="col-lg-9 col-12">
            <div className="card border-0 rounded-4 shadow-lg bg-white p-4 p-md-5 border-top border-4 border-success">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div className="p-3 rounded-circle bg-success bg-opacity-10 text-success fs-3">
                  <i className="bi bi-clipboard2-check-fill"></i>
                </div>
                <div>
                  <h3 className="fw-extrabold text-dark mb-0">
                    {isBg ? 'Формуляр за кандидатстване' : 'Verification Application Form'}
                  </h3>
                  <p className="text-muted small mb-0">
                    {isBg
                      ? 'Попълнете данните на фирмата или дейността си. Прегледът отнема до 24 часа в работни дни.'
                      : 'Provide your business details. Verification reviews take up to 24 hours on business days.'}
                  </p>
                </div>
              </div>

              {isSubmitted ? (
                <div className="p-5 text-center bg-light rounded-4">
                  <div className="p-3 rounded-circle bg-success text-white d-inline-flex align-items-center justify-content-center mb-3 shadow-sm" style={{ width: 72, height: 72 }}>
                    <i className="bi bi-check2 fs-1"></i>
                  </div>
                  <h4 className="fw-extrabold text-dark mb-2">
                    {isBg ? 'Благодарим за кандидатурата!' : 'Thank You for Applying!'}
                  </h4>
                  <p className="text-muted small mb-4" style={{ maxWidth: 520, margin: '0 auto' }}>
                    {isBg
                      ? `Кандидатурата за фирма "${businessName}" (ЕИК: ${bulstat}) беше успешно регистрирана. Наш администратор ще прегледа предоставените данни и ще активира значката ви.`
                      : `The application for "${businessName}" (Bulstat: ${bulstat}) was logged. Our team is processing the verification.`}
                  </p>
                  <div className="d-flex justify-content-center gap-2">
                    <Link to="/business/dashboard" className="btn btn-primary rounded-pill px-4 py-2 fw-bold">
                      {isBg ? 'Към Бизнес таблото' : 'Go to Vendor Dashboard'}
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-pill px-4 py-2"
                      onClick={() => setIsSubmitted(false)}
                    >
                      {isBg ? 'Подай нова заявка' : 'Submit Another'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="row g-3">
                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Име на фирмата / Търговско наименование *' : 'Company / Brand Name *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder={isBg ? 'напр. Арт Студио Фокус ЕООД' : 'e.g. Art Studio Focus Ltd.'}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'ЕИК / БУЛСТАТ / Данъчен номер *' : 'Bulstat / EIK / Tax ID *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3 font-monospace"
                        value={bulstat}
                        onChange={(e) => setBulstat(e.target.value)}
                        placeholder="205412984"
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Лице за контакт / Управител *' : 'Contact Person / Manager *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        placeholder={isBg ? 'Иван Иванов' : 'John Doe'}
                        required
                      />
                    </div>

                    <div className="col-md-6 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Основна категория на услугите *' : 'Primary Service Category *'}
                      </label>
                      <select
                        className="form-select rounded-3"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                      >
                        {categories.map((c) => (
                          <option key={c.id} value={c.name}>
                            {isBg ? (c.nameBg || c.name) : (c.nameEn || c.name)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Град / Регион *' : 'City / Region *'}
                      </label>
                      <input
                        type="text"
                        className="form-control rounded-3"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder={isBg ? 'София, Пловдив, Варна...' : 'Sofia, Plovdiv...'}
                        required
                      />
                    </div>

                    <div className="col-md-4 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Имейл за контакт *' : 'Business Email *'}
                      </label>
                      <input
                        type="email"
                        className="form-control rounded-3"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="office@example.bg"
                        required
                      />
                    </div>

                    <div className="col-md-4 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Телефон за контакт *' : 'Phone Number *'}
                      </label>
                      <input
                        type="tel"
                        className="form-control rounded-3"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+359 888 123 456"
                        required
                      />
                    </div>

                    <div className="col-md-4 col-6">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Години опит' : 'Years in Business'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50"
                        className="form-control rounded-3"
                        value={experienceYears}
                        onChange={(e) => setExperienceYears(parseInt(e.target.value, 10) || 1)}
                      />
                    </div>

                    <div className="col-md-4 col-6">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Реализирани събития' : 'Events Completed'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className="form-control rounded-3"
                        value={eventsCompleted}
                        onChange={(e) => setEventsCompleted(parseInt(e.target.value, 10) || 1)}
                      />
                    </div>

                    <div className="col-md-4 col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Уебсайт / Портфолио линк' : 'Website / Portfolio URL'}
                      </label>
                      <input
                        type="url"
                        className="form-control rounded-3"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder="https://myevents.bg"
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label small fw-bold text-dark">
                        {isBg ? 'Кратко представяне и опит (по избор)' : 'Experience & Client References'}
                      </label>
                      <textarea
                        className="form-control rounded-3"
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder={isBg ? 'Опишете накратко вашия опит, екип, използвана техника...' : 'Brief summary of your background, equipment, references...'}
                      ></textarea>
                    </div>
                  </div>

                  <div className="d-flex justify-content-end gap-2 mt-4 pt-3 border-top">
                    <button
                      type="submit"
                      className="btn btn-success rounded-pill px-5 py-2.5 fw-bold shadow-sm"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          {isBg ? 'Изпращане...' : 'Submitting...'}
                        </>
                      ) : (
                        <>
                          <i className="bi bi-shield-check me-1"></i>
                          {isBg ? 'Изпрати кандидатура за верификация' : 'Submit Verification Application'}
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
