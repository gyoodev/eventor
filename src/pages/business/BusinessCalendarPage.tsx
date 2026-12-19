import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storageService';
import { CalendarView } from '../../components/business/CalendarView';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { Booking } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessCalendarPage: React.FC = () => {
  const { language } = useTranslation();
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [currentBiz, setCurrentBiz] = useState(() => storage.getActiveBusiness());

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
      setCurrentBiz(storage.getActiveBusiness());
    });
  }, []);

  const isBg = language === 'bg';

  return (
    <BusinessLayout
      activeTitle={isBg ? 'Календар на заетостта и резервациите' : 'Availability & Bookings Calendar'}
      activeSubtitle={
        isBg
          ? 'Блокирайте дати за почивка или частни събития. Клиентите проверяват свободната ви заетост в реално време.'
          : 'Block personal vacation or booked dates. Customers can check real-time availability on your profile.'
      }
    >
      <div className="space-y-6">
        <CalendarView businessId={currentBiz.id} bookings={bookings.filter(b=>b.businessId===currentBiz.id)} />
      </div>
    </BusinessLayout>
  );
};
