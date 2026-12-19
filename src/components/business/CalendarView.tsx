import React, { useState } from 'react';
import { useAvailability } from '../events/Availability';
import { ChevronLeft, ChevronRight, CalendarCheck, Ban } from 'lucide-react';
import { Booking } from '../../types';
import { storage } from '../../services/storageService';
import { useToast } from '../common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

interface CalendarViewProps {
  businessId: string;
  bookings: Booking[];
}

export const CalendarView: React.FC<CalendarViewProps> = ({ businessId, bookings }) => {
  const { isBg } = useTranslation();
  const { showToast } = useToast();
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const {busy} = useAvailability(businessId,'businessId');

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
    <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-3 sm:p-6">
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row justify-between xl:items-center mb-5 gap-4">
        <div>
          <h4 aria-live="polite" className="text-xl font-black text-slate-900 mb-1">
            {monthNames[currentMonth]} {currentYear}
          </h4>
          <p className="text-slate-600 text-sm">
            {isBg
              ? 'Кликнете върху свободна дата, за да я блокирате или освободите. Потвърдените резервации са маркирани.'
              : 'Click any open date to toggle Blocked / Available status. Confirmed bookings are highlighted.'}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 shrink-0">
          <button aria-label={isBg ? 'Предишен месец' : 'Previous month'} className="rounded-xl bg-slate-100 hover:bg-cyan-100 p-2" onClick={handlePrevMonth}>
            <ChevronLeft size={18} />
          </button>
          <button
            className="ep-pill-tab ep-pill-tab-idle"
            onClick={() => {
              setCurrentYear(2027);
              setCurrentMonth(5); // June 2027 (Maria's wedding)
            }}
          >
            {isBg ? 'Целева дата (Юни 2027)' : 'Target (June 2027)'}
          </button>
          <button aria-label={isBg ? 'Следващ месец' : 'Next month'} className="rounded-xl bg-slate-100 hover:bg-cyan-100 p-2" onClick={handleNextMonth}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 mb-4 p-3 bg-slate-50 rounded-2xl text-xs font-semibold">
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-emerald-500" />
          <span className="text-dark">{isBg ? 'Потвърдена резервация' : 'Confirmed Booking'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-rose-500" />
          <span className="text-dark">{isBg ? 'Блокирана дата (Недостъпна)' : 'Blocked Date (Unavailable)'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full border border-slate-400" />
          <span className="text-muted">{isBg ? 'Свободна дата' : 'Available Date'}</span>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 text-center font-bold text-slate-500 text-[11px] uppercase mb-2">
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
      <div key={`${currentYear}-${currentMonth}`} className="grid grid-cols-7 gap-1 sm:gap-2">
        {/* Leading blanks */}
        {[...Array(startOffset)].map((_, i) => (
          <div key={`blank-${i}`} className="bg-slate-50 rounded-xl" />
        ))}

        {/* Days */}
        {[...Array(daysInMonth)].map((_, i) => {
          const day = i + 1;
          const dateStr = formatDateString(day);
          const bookingOnDate = bookings.find((b) => b.eventDate === dateStr && b.status !== 'CANCELLED');
          const isBlocked = blockedDates.includes(dateStr) || busy.has(dateStr);

          return (
            <button
              key={day}
              type="button"
              aria-label={`${dateStr} ${bookingOnDate?.eventTitle || ''}`}
              disabled={!!bookingOnDate || busy.has(dateStr)}
              aria-pressed={isBlocked}
              title={bookingOnDate?.eventTitle || dateStr}
              className={`min-w-0 min-h-12 sm:min-h-20 p-1 sm:p-2 rounded-xl border flex flex-col items-center justify-between text-xs font-bold transition-colors ${
                  bookingOnDate
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : isBlocked
                    ? 'border-rose-200 bg-rose-50 text-rose-800'
                    : 'border-slate-200 bg-white hover:bg-cyan-50 hover:border-cyan-400'
                }`}
                onClick={() => !bookingOnDate && toggleBlockDate(dateStr)}
            >
              {day}
              {bookingOnDate ? <CalendarCheck size={15} /> : isBlocked && <Ban size={15} className="ep-icon-pop" />}
              {(bookingOnDate || isBlocked) && (
                <span className="hidden sm:block w-full truncate text-[10px]">
                  {bookingOnDate?.eventTitle || (busy.has(dateStr) ? (isBg?'Запазено':'Reserved') : (isBg ? 'Заето' : 'Blocked'))}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
