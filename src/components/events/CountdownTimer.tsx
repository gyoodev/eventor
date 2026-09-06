import React, { useState, useEffect } from 'react';
import { useTranslation } from '../../i18n/LanguageContext';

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
          minutes: Math.floor((difference / 1000 / 60) % 60),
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

  // Format the target date nicely in Bulgarian/English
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

  return (
    <div className="countdown-luxury-card text-center">
      {/* Top Header Strip */}
      <div className="d-flex align-items-center justify-content-between mb-3 px-1">
        <div className="d-flex align-items-center gap-2">
          <span
            className="rounded-circle d-inline-flex align-items-center justify-content-center"
            style={{
              width: 32,
              height: 32,
              background: 'rgba(255, 255, 255, 0.15)',
              color: '#38BDF8',
              boxShadow: '0 0 12px rgba(56, 189, 248, 0.35)',
            }}
          >
            <i className="bi bi-clock-history fs-6"></i>
          </span>
          <span
            className="fw-extrabold text-white text-uppercase"
            style={{ fontSize: '0.78rem', letterSpacing: '0.08em' }}
          >
            {displayTitle}
          </span>
        </div>

        <div
          className="d-inline-flex align-items-center gap-1.5 px-2.5 py-1 rounded-pill"
          style={{
            background: 'rgba(34, 197, 94, 0.15)',
            border: '1px solid rgba(34, 197, 94, 0.3)',
            color: '#4ADE80',
            fontSize: '0.68rem',
            fontWeight: 700,
          }}
        >
          <span className="countdown-pulse-dot"></span>
          <span>{isBg ? 'НА ЖИВО' : 'LIVE'}</span>
        </div>
      </div>

      {/* Countdown Digits Grid */}
      {timeLeft.isExpired ? (
        <div className="p-4 rounded-4 my-2" style={{ background: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
          <div className="fs-1 mb-2">🎉🥂</div>
          <h4 className="fw-extrabold text-white mb-1">
            {isBg ? 'Честит Празник!' : 'Celebration Day!'}
          </h4>
          <p className="text-white-75 small mb-0">
            {isBg ? 'Големият ден е тук! Желаем ви незабравими моменти!' : 'The big day has arrived! Wishing you unforgettable memories!'}
          </p>
        </div>
      ) : (
        <div className="d-flex align-items-center justify-content-between gap-2 my-2">
          {/* Days */}
          <div className="countdown-flip-tile">
            <div className="countdown-split-line"></div>
            <div className="countdown-num">{String(timeLeft.days).padStart(2, '0')}</div>
            <div className="countdown-lbl">{isBg ? 'Дни' : 'Days'}</div>
          </div>

          <div className="countdown-colon">:</div>

          {/* Hours */}
          <div className="countdown-flip-tile">
            <div className="countdown-split-line"></div>
            <div className="countdown-num">{String(timeLeft.hours).padStart(2, '0')}</div>
            <div className="countdown-lbl">{isBg ? 'Часа' : 'Hours'}</div>
          </div>

          <div className="countdown-colon">:</div>

          {/* Minutes */}
          <div className="countdown-flip-tile">
            <div className="countdown-split-line"></div>
            <div className="countdown-num">{String(timeLeft.minutes).padStart(2, '0')}</div>
            <div className="countdown-lbl">{isBg ? 'Минути' : 'Minutes'}</div>
          </div>

          <div className="countdown-colon">:</div>

          {/* Seconds */}
          <div className="countdown-flip-tile">
            <div className="countdown-split-line"></div>
            <div className="countdown-num" style={{ color: '#38BDF8' }}>
              {String(timeLeft.seconds).padStart(2, '0')}
            </div>
            <div className="countdown-lbl">{isBg ? 'Секунди' : 'Seconds'}</div>
          </div>
        </div>
      )}

      {/* Target Milestone Date Strip */}
      <div
        className="mt-3 pt-2.5 d-flex align-items-center justify-content-between text-white-75 small px-1"
        style={{ borderTop: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.74rem' }}
      >
        <span className="d-inline-flex align-items-center gap-1.5 text-truncate" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>
          <i className="bi bi-calendar3 text-info"></i>
          <span className="fw-semibold">{formatEventDate()}</span>
          {time && <span className="opacity-75">· {time}</span>}
        </span>

        <span
          className="badge rounded-pill px-2.5 py-1 fw-semibold text-truncate"
          style={{
            background: 'rgba(13, 141, 184, 0.25)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            color: '#E0F2FE',
            fontSize: '0.68rem',
          }}
        >
          {isBg ? `след ${timeLeft.days} дни` : `in ${timeLeft.days} days`}
        </span>
      </div>
    </div>
  );
};
