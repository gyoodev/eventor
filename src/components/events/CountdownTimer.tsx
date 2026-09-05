import React, { useState, useEffect } from 'react';

interface CountdownTimerProps {
  targetDate: string; // YYYY-MM-DD
  title?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ targetDate, title = 'EVENT COUNTDOWN' }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const target = new Date(`${targetDate}T12:00:00`).getTime();
      const now = new Date().getTime();
      const difference = target - now;

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <div className="bg-white rounded-4 p-4 border border-light shadow-sm text-center">
      <div className="d-flex align-items-center justify-content-center gap-2 mb-3">
        <i className="bi bi-clock-history text-primary fs-5"></i>
        <span className="fw-extrabold text-uppercase text-muted tracking-wider" style={{ fontSize: '0.8rem', letterSpacing: '0.1em' }}>
          {title}
        </span>
      </div>

      <div className="d-flex align-items-center justify-content-center gap-2 gap-sm-3">
        <div className="countdown-box shadow-xs">
          <div className="countdown-num">{String(timeLeft.days).padStart(2, '0')}</div>
          <div className="countdown-lbl">Days</div>
        </div>

        <span className="fs-3 fw-bold text-muted">:</span>

        <div className="countdown-box shadow-xs">
          <div className="countdown-num">{String(timeLeft.hours).padStart(2, '0')}</div>
          <div className="countdown-lbl">Hours</div>
        </div>

        <span className="fs-3 fw-bold text-muted">:</span>

        <div className="countdown-box shadow-xs">
          <div className="countdown-num">{String(timeLeft.minutes).padStart(2, '0')}</div>
          <div className="countdown-lbl">Minutes</div>
        </div>

        <span className="fs-3 fw-bold text-muted d-none d-sm-inline">:</span>

        <div className="countdown-box shadow-xs d-none d-sm-block">
          <div className="countdown-num">{String(timeLeft.seconds).padStart(2, '0')}</div>
          <div className="countdown-lbl">Seconds</div>
        </div>
      </div>
    </div>
  );
};
