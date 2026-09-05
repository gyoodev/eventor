import React, { useState, useEffect } from 'react';
import { storage } from '../../services/storageService';
import { CalendarView } from '../../components/business/CalendarView';
import { Booking } from '../../types';

export const BusinessCalendarPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const businesses = storage.getBusinesses();
  const currentBiz = businesses.find((b) => b.id === 'biz-1') || businesses[0];

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
    });
  }, []);

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="mb-4">
          <h1 className="fw-extrabold text-dark fs-2 mb-1">Availability & Bookings Calendar</h1>
          <p className="text-muted small mb-0">
            Block personal vacation or booked dates. Customers can check real-time availability on your profile.
          </p>
        </div>

        <CalendarView businessId={currentBiz.id} bookings={bookings} />
      </div>
    </div>
  );
};
