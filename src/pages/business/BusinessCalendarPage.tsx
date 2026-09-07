import React, { useState, useEffect } from 'react';
import { CalendarCheck } from 'lucide-react';
import { storage } from '../../services/storageService';
import { CalendarView } from '../../components/business/CalendarView';
import { Booking } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessCalendarPage: React.FC = () => {
  const { language } = useTranslation();
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const businesses = storage.getBusinesses();
  const currentBiz = businesses.find((b) => b.id === 'biz-1') || businesses[0] || { id: 'biz-1' };

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
    });
  }, []);

  const isBg = language === 'bg';

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-bold tracking-wide uppercase mb-3">
            <CalendarCheck className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'График и натовареност' : 'Availability Calendar'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
            {isBg ? 'Календар на заетостта и резервациите' : 'Availability & Bookings Calendar'}
          </h1>
          <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
            {isBg
              ? 'Блокирайте дати за почивка или частни събития. Клиентите проверяват свободната ви заетост в реално време.'
              : 'Block personal vacation or booked dates. Customers can check real-time availability on your profile.'}
          </p>
        </div>

        <CalendarView businessId={currentBiz.id} bookings={bookings} />
      </div>
    </div>
  );
};
