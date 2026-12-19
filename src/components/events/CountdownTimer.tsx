import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../i18n/LanguageContext';
import { Clock3, CalendarDays, PartyPopper } from 'lucide-react';
import { AnimatedIcon, IconOrb } from '../ui/AnimatedIcon';

interface CountdownTimerProps {
  targetDate: string; // YYYY-MM-DD
  title?: string;
  time?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate, title, time = '16:00' }) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const defaultTitle = isBg ? 'Време до големия ден' : 'Countdown to Big Day';
  const displayTitle = title || defaultTitle;

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const timePart = time && time.includes(':') ? time : '12:00';
      const target = new Date(`${targetDate}T${timePart}:00`).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / (1000 * 60)) % 60),
          seconds: Math.floor((difference / 1000) % 60),
          isExpired: false,
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate, time]);

  const formatEventDate = () => {
    try {
      const [year, month, day] = targetDate.split('-').map(Number);
      if (!year || !month || !day) return targetDate;
      const dateObj = new Date(year, month - 1, day);
      return dateObj.toLocaleDateString(isBg ? 'bg-BG' : 'en-US', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return targetDate;
    }
  };

  const tiles = [
    { value: timeLeft.days, label: isBg ? 'Дни' : 'Days' },
    { value: timeLeft.hours, label: isBg ? 'Часа' : 'Hours' },
    { value: timeLeft.minutes, label: isBg ? 'Минути' : 'Minutes' },
    { value: timeLeft.seconds, label: isBg ? 'Секунди' : 'Seconds' },
  ];

  return (
    <div className="relative overflow-hidden rounded-[1.75rem] p-5 sm:p-6 text-white bg-gradient-to-br from-slate-950 via-[#0A192F] to-cyan-950 border border-white/10 shadow-xl shadow-slate-950/20">
      <div className="ep-hero-grid ep-hero-grid-dark" aria-hidden="true" />
      <div className="ep-aurora -top-24 -right-16 w-56 h-56 bg-cyan-500/25" aria-hidden="true" />
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <IconOrb icon={Clock3} tone="cyan" size="sm" animation="float" pulse className="ring-1 ring-white/15" />
            <span className="font-extrabold text-white text-xs uppercase tracking-[0.12em] truncate">
              {displayTitle}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-[10px] font-extrabold tracking-wider shrink-0">
            <span className="ep-live-dot !bg-emerald-400" />
            {isBg ? 'НА ЖИВО' : 'LIVE'}
          </span>
        </div>

        {/* Digits */}
        {timeLeft.isExpired ? (
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 text-center">
            <div className="flex justify-center mb-3">
              <IconOrb icon={PartyPopper} tone="amber" size="lg" animation="bounce" />
            </div>
            <h4 className="font-black text-white text-lg mb-1">
              {isBg ? 'Честит Празник!' : 'Celebration Day!'}
            </h4>
            <p className="text-slate-400 text-xs leading-relaxed">
              {isBg
                ? 'Големият ден е тук! Желаем ви незабравими моменти!'
                : 'The big day has arrived! Wishing you unforgettable memories!'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {tiles.map((tile, idx) => (
              <div
                key={tile.label}
                className={`relative rounded-2xl bg-white/[0.06] border border-white/10 px-1 py-3 text-center overflow-hidden ${
                  idx === 3 ? 'shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]' : ''
                }`}
              >
                <div className="absolute inset-x-0 top-1/2 h-px bg-white/5" aria-hidden="true" />
                <div
                  className={`text-2xl sm:text-3xl font-black font-mono tracking-tight leading-none ${
                    idx === 3 ? 'text-cyan-300' : 'text-white'
                  }`}
                >
                  {String(tile.value).padStart(2, '0')}
                </div>
                <div className="mt-1.5 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  {tile.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer strip */}
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-3 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-300 font-semibold min-w-0 truncate">
            <AnimatedIcon icon={CalendarDays} size="xs" animation="glow" className="text-cyan-300 shrink-0" />
            <span className="truncate">{formatEventDate()}</span>
            {time && <span className="text-slate-500 shrink-0">· {time}</span>}
          </span>
          <span className="shrink-0 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 font-bold text-[10px]">
            {isBg ? `след ${timeLeft.days} дни` : `in ${timeLeft.days} days`}
          </span>
        </div>
      </div>
    </div>
  );
};
