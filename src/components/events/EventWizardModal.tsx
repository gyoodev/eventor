import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { EventType, CustomerEvent } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

interface EventWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: (event: CustomerEvent) => void;
}

export const EventWizardModal: React.FC<EventWizardModalProps> = ({ isOpen, onClose, onCreated }) => {
  const { language } = useTranslation();
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const currentUser = storage.getCurrentUser();
  const categories = storage.getCategories();

  // Wizard state
  const [eventType, setEventType] = useState<EventType>('Wedding');
  const [title, setTitle] = useState(language === 'bg' ? 'Моето вълшебно събитие' : 'My Dream Celebration');
  const [date, setDate] = useState('2027-06-18');
  const [time, setTime] = useState('16:00');
  const [city, setCity] = useState('Sofia');
  const [venueName, setVenueName] = useState('');
  const [guestCount, setGuestCount] = useState(100);
  const [budget, setBudget] = useState(8000);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Photography',
    'Venues',
    'DJs & Music',
    'Catering',
  ]);
  const [requirements, setRequirements] = useState('');

  if (!isOpen) return null;

  const totalSteps = 7;
  const progressPercent = Math.round((step / totalSteps) * 100);

  const toggleService = (srv: string) => {
    setSelectedServices((prev) =>
      prev.includes(srv) ? prev.filter((s) => s !== srv) : [...prev, srv]
    );
  };

  const handleFinish = () => {
    const isBg = language === 'bg';
    const newEvent: CustomerEvent = {
      id: `event-${Date.now()}`,
      customerId: currentUser ? currentUser.id : 'user-guest',
      title: title || (isBg ? `${eventType} в ${city}` : `${eventType} in ${city}`),
      eventType,
      date,
      time,
      city,
      venueName: venueName || undefined,
      guestCount,
      budget,
      notes: requirements,
      progressPercent: 25,
      tasks: isBg
        ? [
            { id: `t1-${Date.now()}`, title: 'Потвърждаване на договор за локация', category: 'Локация', completed: false },
            { id: `t2-${Date.now()}`, title: 'Ангажиране на главен фотограф', category: 'Фото/Видео', completed: false },
            { id: `t3-${Date.now()}`, title: 'Избор на кетъринг меню и дегустация', category: 'Кетъринг', completed: false },
            { id: `t4-${Date.now()}`, title: 'Резервиране на DJ или бенд на живо', category: 'Музика/DJ', completed: false },
            { id: `t5-${Date.now()}`, title: 'Изпращане на покани до гостите', category: 'Гости', completed: false },
          ]
        : [
            { id: `t1-${Date.now()}`, title: 'Confirm event venue contract', category: 'Venue', completed: false },
            { id: `t2-${Date.now()}`, title: 'Hire lead photographer', category: 'Photography', completed: false },
            { id: `t3-${Date.now()}`, title: 'Choose catering menu & tastings', category: 'Catering', completed: false },
            { id: `t4-${Date.now()}`, title: 'Book DJ or live band', category: 'Music', completed: false },
            { id: `t5-${Date.now()}`, title: 'Send invitations to guests', category: 'Invitations', completed: false },
          ],
      budgets: isBg
        ? [
            { id: `b1-${Date.now()}`, category: 'Локация', allocated: Math.round(budget * 0.35), spent: 0 },
            { id: `b2-${Date.now()}`, category: 'Кетъринг', allocated: Math.round(budget * 0.25), spent: 0 },
            { id: `b3-${Date.now()}`, category: 'Фотография', allocated: Math.round(budget * 0.15), spent: 0 },
            { id: `b4-${Date.now()}`, category: 'DJ и Музика', allocated: Math.round(budget * 0.1), spent: 0 },
            { id: `b5-${Date.now()}`, category: 'Декорация и Торта', allocated: Math.round(budget * 0.15), spent: 0 },
          ]
        : [
            { id: `b1-${Date.now()}`, category: 'Venue', allocated: Math.round(budget * 0.35), spent: 0 },
            { id: `b2-${Date.now()}`, category: 'Catering', allocated: Math.round(budget * 0.25), spent: 0 },
            { id: `b3-${Date.now()}`, category: 'Photography', allocated: Math.round(budget * 0.15), spent: 0 },
            { id: `b4-${Date.now()}`, category: 'Music & DJ', allocated: Math.round(budget * 0.1), spent: 0 },
            { id: `b5-${Date.now()}`, category: 'Decoration & Cake', allocated: Math.round(budget * 0.15), spent: 0 },
          ],
      timeline: isBg
        ? [
            { id: `tl1-${Date.now()}`, time: '15:00', title: 'Посрещане на гостите', description: 'Коктейл за добре дошли и музика' },
            { id: `tl2-${Date.now()}`, time: '16:00', title: 'Официален старт на събитието', description: 'Тържествена част и церемония' },
            { id: `tl3-${Date.now()}`, time: '18:30', title: 'Вечеря и наздравици', description: 'Сервиране на празничното меню' },
            { id: `tl4-${Date.now()}`, time: '21:00', title: 'Парти и танци', description: 'Откриване на дансинга' },
          ]
        : [
            { id: `tl1-${Date.now()}`, time: '15:00', title: 'Guest Arrival', description: 'Welcome drinks & music' },
            { id: `tl2-${Date.now()}`, time: '16:00', title: 'Main Ceremony / Event Start', description: 'Official rituals' },
            { id: `tl3-${Date.now()}`, time: '18:30', title: 'Dinner & Toasts', description: 'Gourmet banquet served' },
            { id: `tl4-${Date.now()}`, time: '21:00', title: 'Party & Celebration', description: 'Dance floor open' },
          ],
    };

    storage.saveEvent(newEvent);
    showToast(
      isBg
        ? `Събитието "${newEvent.title}" беше създадено успешно!`
        : `Event "${newEvent.title}" created successfully!`,
      'success'
    );
    if (onCreated) {
      onCreated(newEvent);
    }
    onClose();
    navigate(`/events/${newEvent.id}`);
  };

  return (
    <AnimatePresence>
      <div
        className="modal show d-block"
        tabIndex={-1}
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1055 }}
        onClick={onClose}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="modal-content border-0 rounded-4 shadow-2xl overflow-hidden"
          >
            {/* Header with Progress Bar */}
            <div className="modal-header bg-light border-bottom p-4 d-flex flex-column align-items-stretch">
              <div className="d-flex justify-content-between align-items-center w-100 mb-2">
                <span className="badge bg-primary rounded-pill px-3 py-1 fw-bold">
                  {language === 'bg' ? `Стъпка ${step} от ${totalSteps}` : `Step ${step} of ${totalSteps}`}
                </span>
                <span className="small text-muted fw-semibold">
                  {progressPercent}% {language === 'bg' ? 'Завършено' : 'Completed'}
                </span>
                <button type="button" className="btn-close" onClick={onClose}></button>
              </div>

              {/* Progress bar */}
              <div className="progress" style={{ height: '6px' }}>
                <div
                  className="progress-bar bg-primary"
                  role="progressbar"
                  style={{ width: `${progressPercent}%`, transition: 'width 0.3s ease' }}
                ></div>
              </div>
            </div>

            {/* Step Body */}
            <div className="modal-body p-4 p-md-5" style={{ minHeight: '380px' }}>
              {/* Step 1: Event Type */}
              {step === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Какво събитие планирате?' : 'What kind of event are you planning?'}
                  </h3>
                  <p className="text-muted mb-4">
                    {language === 'bg'
                      ? 'Изберете тип събитие, за да получите персонализирани задачи и препоръки за услуги.'
                      : 'Choose an event category to receive customized tasks and service recommendations.'}
                  </p>

                  <div className="row g-3">
                    {[
                      {
                        type: 'Wedding',
                        label: language === 'bg' ? 'Сватба' : 'Wedding',
                        icon: 'bi-heart-fill',
                        desc: language === 'bg' ? 'Граждански брак, църковен ритуал и тържество' : 'Civil ritual, church ceremony & reception',
                      },
                      {
                        type: 'Birthday',
                        label: language === 'bg' ? 'Рожден ден' : 'Birthday',
                        icon: 'bi-balloon-heart-fill',
                        desc: language === 'bg' ? 'Юбилеи, детски рождени дни и празненства' : 'Milestones, kids parties & jubilees',
                      },
                      {
                        type: 'Corporate Event',
                        label: language === 'bg' ? 'Корпоративно събитие' : 'Corporate Event',
                        icon: 'bi-building-fill',
                        desc: language === 'bg' ? 'Гала вечери, тиймбилдинги и конференции' : 'Galas, product launches & conferences',
                      },
                      {
                        type: 'Party',
                        label: language === 'bg' ? 'Парти' : 'Party',
                        icon: 'bi-music-note-beamed',
                        desc: language === 'bg' ? 'Коктейли, частни събирания и фестивали' : 'Cocktails, private gigs & festivals',
                      },
                      {
                        type: 'Baptism',
                        label: language === 'bg' ? 'Кръщене' : 'Baptism',
                        icon: 'bi-droplet-half',
                        desc: language === 'bg' ? 'Семеен ритуал и празничен обяд' : 'Family celebration & christenings',
                      },
                      {
                        type: 'Anniversary',
                        label: language === 'bg' ? 'Годишнина' : 'Anniversary',
                        icon: 'bi-gem',
                        desc: language === 'bg' ? 'Златни и сребърни сватби и празници' : 'Golden jubilees & silver milestones',
                      },
                    ].map((item) => (
                      <div className="col-md-6 col-12" key={item.type}>
                        <div
                          className={`p-3 rounded-4 border text-start cursor-pointer transition-all ${
                            eventType === item.type
                              ? 'border-primary bg-primary bg-opacity-10 shadow-sm'
                              : 'border-light bg-light hover-shadow'
                          }`}
                          style={{ cursor: 'pointer' }}
                          onClick={() => {
                            setEventType(item.type as EventType);
                            setTitle(language === 'bg' ? `${item.label} тържество` : `${item.type} Celebration`);
                          }}
                        >
                          <div className="d-flex align-items-center gap-3">
                            <div
                              className={`rounded-circle p-3 d-flex align-items-center justify-content-center ${
                                eventType === item.type ? 'bg-primary text-white' : 'bg-white text-primary'
                              }`}
                              style={{ width: 44, height: 44 }}
                            >
                              <i className={`bi ${item.icon} fs-5`}></i>
                            </div>
                            <div>
                              <div className="fw-bold text-dark">{item.label}</div>
                              <div className="text-muted small" style={{ fontSize: '0.8rem' }}>{item.desc}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Step 2: Date & Time */}
              {step === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Кога ще се проведе събитието?' : 'When is your event taking place?'}
                  </h3>
                  <p className="text-muted mb-4">
                    {language === 'bg' ? 'Посочете очаквана дата и начален час.' : 'Set your expected target date and starting time.'}
                  </p>

                  <div className="row g-3">
                    <div className="col-md-12">
                      <label className="form-label fw-bold small text-muted">
                        {language === 'bg' ? 'Заглавие / Име на събитието' : 'Event Title / Nickname'}
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-3"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={language === 'bg' ? 'напр. Сватбата на Мария и Георги' : "e.g. Maria & Georgi's Wedding"}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">
                        {language === 'bg' ? 'Дата на събитието' : 'Event Date'}
                      </label>
                      <input
                        type="date"
                        className="form-control form-control-lg rounded-3"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        required
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">
                        {language === 'bg' ? 'Начален час' : 'Start Time'}
                      </label>
                      <input
                        type="time"
                        className="form-control form-control-lg rounded-3"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Location */}
              {step === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Къде ще се проведе тържеството?' : 'Where will the celebration be hosted?'}
                  </h3>
                  <p className="text-muted mb-4">
                    {language === 'bg'
                      ? 'Изберете град и локация/ресторант, ако вече имате избрани.'
                      : 'Select the primary city and optional venue if already known.'}
                  </p>

                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">
                        {language === 'bg' ? 'Град / Област' : 'City / Region'}
                      </label>
                      <select
                        className="form-select form-select-lg rounded-3"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                      >
                        <option value="Sofia">{language === 'bg' ? 'София' : 'Sofia'}</option>
                        <option value="Plovdiv">{language === 'bg' ? 'Пловдив' : 'Plovdiv'}</option>
                        <option value="Varna">{language === 'bg' ? 'Варна' : 'Varna'}</option>
                        <option value="Burgas">{language === 'bg' ? 'Бургас' : 'Burgas'}</option>
                        <option value="Ruse">{language === 'bg' ? 'Русе' : 'Ruse'}</option>
                        <option value="Veliko Tarnovo">{language === 'bg' ? 'Велико Търново' : 'Veliko Tarnovo'}</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-bold small text-muted">
                        {language === 'bg' ? 'Име на локация (по избор)' : 'Venue Name (Optional)'}
                      </label>
                      <input
                        type="text"
                        className="form-control form-control-lg rounded-3"
                        value={venueName}
                        onChange={(e) => setVenueName(e.target.value)}
                        placeholder={language === 'bg' ? 'напр. Ресторант Витоша или Все още търся' : 'e.g. Grand Vitosha Estate or Still searching'}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Guest Count */}
              {step === 4 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Колко гости очаквате?' : 'How many guests are you expecting?'}
                  </h3>
                  <p className="text-muted mb-4">
                    {language === 'bg'
                      ? 'Това помага на локациите и кетъринг компаниите да предложат точен капацитет.'
                      : 'This helps venues and caterers provide accurate capacity recommendations.'}
                  </p>

                  <div className="d-flex flex-column align-items-center py-4">
                    <div className="display-3 fw-extrabold text-primary mb-2">{guestCount}</div>
                    <span className="text-muted fw-semibold mb-4">
                      {language === 'bg' ? 'Поканени гости' : 'Invited Guests'}
                    </span>

                    <input
                      type="range"
                      className="form-range w-75"
                      min="10"
                      max="500"
                      step="5"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                    />

                    <div className="d-flex justify-content-between w-75 text-muted small mt-2">
                      <span>{language === 'bg' ? 'Камерно (10–30)' : 'Intimate (10–30)'}</span>
                      <span>{language === 'bg' ? 'Средно (50–150)' : 'Medium (50–150)'}</span>
                      <span>{language === 'bg' ? 'Голямо (200+)' : 'Grand (200+)'}</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 5: Budget */}
              {step === 5 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Какъв е прогнозният ви общ бюджет?' : 'What is your estimated total budget?'}
                  </h3>
                  <p className="text-muted mb-4">
                    {language === 'bg'
                      ? 'Ще генерираме автоматично разпределение по пера, за да следите разходите си.'
                      : 'We will generate an automated budget breakdown to keep spending on track.'}
                  </p>

                  <div className="d-flex flex-column align-items-center py-4">
                    <div className="display-4 fw-extrabold text-success mb-2">€{budget.toLocaleString()}</div>
                    <span className="text-muted fw-semibold mb-4">
                      {language === 'bg' ? 'Общ прогнозен бюджет' : 'Total Estimated Budget'}
                    </span>

                    <input
                      type="range"
                      className="form-range w-75"
                      min="1000"
                      max="30000"
                      step="500"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                    />

                    <div className="d-flex justify-content-between w-75 text-muted small mt-2">
                      <span>€1,000</span>
                      <span>€10,000</span>
                      <span>€30,000+</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 6: Services Needed */}
              {step === 6 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Какви услуги ще са ви необходими?' : 'Which services will you need?'}
                  </h3>
                  <p className="text-muted mb-3">
                    {language === 'bg'
                      ? 'Изберете категориите професионалисти, които искате да наемете.'
                      : 'Select the professional categories you wish to source.'}
                  </p>

                  <div className="row g-2" style={{ maxHeight: '280px', overflowY: 'auto' }}>
                    {categories.map((c) => {
                      const selected = selectedServices.includes(c.name);
                      const displayName =
                        language === 'bg'
                          ? {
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
                            }[c.name] || c.name
                          : c.name;

                      return (
                        <div className="col-md-4 col-6" key={c.id}>
                          <div
                            className={`p-2.5 rounded-3 border d-flex align-items-center gap-2 cursor-pointer transition-all ${
                              selected ? 'bg-primary text-white border-primary' : 'bg-light text-dark border-light'
                            }`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => toggleService(c.name)}
                          >
                            <i className={`bi ${c.icon}`}></i>
                            <span className="small fw-semibold text-truncate">{displayName}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* Step 7: Requirements */}
              {step === 7 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                  <h3 className="fw-extrabold text-dark mb-2">
                    {language === 'bg' ? 'Имате ли специални изисквания или визия?' : 'Any special vision or requirements?'}
                  </h3>
                  <p className="text-muted mb-3">
                    {language === 'bg'
                      ? 'Споделете бележки за тема, стил музика, цветове или специфични ритуали.'
                      : 'Share notes about theme, music style, color palette, or special traditions.'}
                  </p>

                  <textarea
                    className="form-control rounded-3"
                    rows={6}
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder={
                      language === 'bg'
                        ? 'напр. Модерен романтичен стил, церемония на открито с акустична цигулка, коктейл бар с авторски напитки...'
                        : 'e.g. Modern romantic style, outdoor ceremony with acoustic violin, cocktail bar with signature cocktails...'
                    }
                  ></textarea>
                </motion.div>
              )}
            </div>

            {/* Footer Navigation Buttons */}
            <div className="modal-footer bg-light border-top p-3 d-flex justify-content-between">
              {step > 1 ? (
                <button
                  type="button"
                  className="btn btn-outline-secondary rounded-pill px-4"
                  onClick={() => setStep(step - 1)}
                >
                  {language === 'bg' ? 'Назад' : 'Back'}
                </button>
              ) : (
                <div></div>
              )}

              {step < totalSteps ? (
                <button
                  type="button"
                  className="btn btn-primary rounded-pill px-4 shadow-sm"
                  onClick={() => setStep(step + 1)}
                >
                  {language === 'bg' ? 'Продължи' : 'Continue'}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-success rounded-pill px-4 shadow-sm fw-bold"
                  onClick={handleFinish}
                >
                  <i className="bi bi-check-lg me-1"></i> {language === 'bg' ? 'Създай събитието' : 'Create My Event Workspace'}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
