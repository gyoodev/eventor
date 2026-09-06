import React, { useState } from 'react';
import { Booking } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

interface CalendarViewProps {
  businessId: string;
  bookings: Booking[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ businessId, bookings }) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();
  const [currentYear, setCurrentYear] = useState(2027);
  const [currentMonth, setCurrentMonth] = useState(5); // June (0-indexed)

  const business = storage.getBusinesses().find((b) => b.id === businessId);
  const [blockedDates, setBlockedDates] = useState<string[]>(business?.blockedDates || []);

  const monthNames = isBg
    ? [
        'Януари', 'Февруари', 'Март', 'Април', 'Май', 'Юни',
        'Юли', 'Август', 'Септември', 'Октомври', 'Ноември', 'Декември',
      ]
    : [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December',
      ];

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay(); // 0 is Sunday

  // Convert Sunday (0) to European Monday-first (0=Mon ... 6=Sun)
  const startOffset = (firstDayIndex + 6) % 7;

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const formatDateString = (day: number) => {
    const m = String(currentMonth + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${currentYear}-${m}-${d}`;
  };

  const toggleBlockDate = (dateStr: string) => {
    const isBlocked = blockedDates.includes(dateStr);
    const updated = isBlocked
      ? blockedDates.filter((d) => d !== dateStr)
      : [...blockedDates, dateStr];

    setBlockedDates(updated);
    if (business) {
      storage.updateBusiness({ ...business, blockedDates: updated });
    }
    showToast(
      isBlocked
        ? (isBg ? `Датата ${dateStr} вече е свободна` : `Date ${dateStr} is now Available`)
        : (isBg ? `Блокирахте дата ${dateStr}` : `Blocked date ${dateStr}`),
      'info'
    );
  };

  return (
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm">
      {/* Header & Controls */}
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center mb-4 gap-3">
        <div>
          <h4 className="fw-bold text-dark mb-1">
            {monthNames[currentMonth]} {currentYear}
          </h4>
          <p className="text-muted small mb-0">
            {isBg
              ? 'Кликнете върху свободна дата, за да я блокирате или освободите. Потвърдените резервации са маркирани.'
              : 'Click any open date to toggle Blocked / Available status. Confirmed bookings are highlighted.'}
          </p>
        </div>

        <div className="d-flex align-items-center gap-2">
          <button className="btn btn-outline-secondary btn-sm rounded-circle p-2" onClick={handlePrevMonth}>
            <i className="bi bi-chevron-left"></i>
          </button>
          <button
            className="btn btn-light btn-sm rounded-pill px-3 fw-semibold"
            onClick={() => {
              setCurrentYear(2027);
              setCurrentMonth(5); // June 2027 (Maria's wedding)
            }}
          >
            {isBg ? 'Целева дата (Юни 2027)' : 'Target (June 2027)'}
          </button>
          <button className="btn btn-outline-secondary btn-sm rounded-circle p-2" onClick={handleNextMonth}>
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="d-flex flex-wrap gap-3 mb-3 p-2 bg-light rounded-3 small">
        <div className="d-flex align-items-center gap-1.5">
          <span className="rounded-circle bg-success d-inline-block" style={{ width: 10, height: 10 }}></span>
          <span className="text-dark">{isBg ? 'Потвърдена резервация' : 'Confirmed Booking'}</span>
        </div>
        <div className="d-flex align-items-center gap-1.5">
          <span className="rounded-circle bg-danger d-inline-block" style={{ width: 10, height: 10 }}></span>
          <span className="text-dark">{isBg ? 'Блокирана дата (Недостъпна)' : 'Blocked Date (Unavailable)'}</span>
        </div>
        <div className="d-flex align-items-center gap-1.5">
          <span className="rounded-circle bg-light border border-secondary d-inline-block" style={{ width: 10, height: 10 }}></span>
          <span className="text-muted">{isBg ? 'Свободна дата' : 'Available Date'}</span>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="row g-1 text-center fw-bold text-muted small text-uppercase mb-2">
        {(isBg
          ? ['Пон', 'Вто', 'Сря', 'Чет', 'Пет', 'Съб', 'Нед']
          : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        ).map((day) => (
          <div key={day} className="col">
            {day}
          </div>
        ))}
      </div>

      {/* Days grid */}
      <div className="row g-1">
        {/* Leading blanks */}
        {[...Array(startOffset)].map((_, i) => (
          <div key={`blank-${i}`} className="col p-2 bg-light rounded-2 opacity-25" style={{ minHeight: '80px' }}></div>
        ))}

        {/* Days */}
        {[...Array(daysInMonth)].map((_, i) => {
          const day = i + 1;
          const dateStr = formatDateString(day);
          const bookingOnDate = bookings.find((b) => b.eventDate === dateStr);
          const isBlocked = blockedDates.includes(dateStr);

          return (
            <div
              key={day}
              className="col p-1"
              style={{ minHeight: '80px', flex: '0 0 14.2857%' }}
            >
              <div
                className={`h-100 p-2 rounded-3 border d-flex flex-column justify-content-between transition-all cursor-pointer ${
                  bookingOnDate
                    ? 'border-success bg-success bg-opacity-10 shadow-xs'
                    : isBlocked
                    ? 'border-danger bg-danger bg-opacity-10'
                    : 'border-light-subtle bg-white hover-shadow'
                }`}
                style={{ cursor: 'pointer' }}
                onClick={() => !bookingOnDate && toggleBlockDate(dateStr)}
              >
                <div className="d-flex justify-content-between align-items-center">
                  <span className={`fw-bold small ${bookingOnDate ? 'text-success' : isBlocked ? 'text-danger' : 'text-dark'}`}>
                    {day}
                  </span>
                  {bookingOnDate && (
                    <i className="bi bi-check-circle-fill text-success fs-7" title={isBg ? 'Потвърдено събитие' : 'Confirmed Event'}></i>
                  )}
                  {isBlocked && (
                    <i className="bi bi-slash-circle-fill text-danger fs-7" title={isBg ? 'Блокирано от изпълнителя' : 'Blocked by Business'}></i>
                  )}
                </div>

                {bookingOnDate && (
                  <div className="mt-1">
                    <span className="badge bg-success text-white w-100 text-truncate small" style={{ fontSize: '0.65rem' }}>
                      {bookingOnDate.eventTitle}
                    </span>
                  </div>
                )}

                {isBlocked && !bookingOnDate && (
                  <div className="mt-1">
                    <span className="badge bg-danger text-white w-100 text-truncate small" style={{ fontSize: '0.65rem' }}>
                      {isBg ? 'Заето' : 'Blocked'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
