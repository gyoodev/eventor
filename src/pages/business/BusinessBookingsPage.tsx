import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { Booking } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessBookingsPage: React.FC = () => {
  const { language } = useTranslation();
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
    });
  }, []);

  const isBg = language === 'bg';

  const handleUpdateStatus = (id: string, status: Booking['status']) => {
    storage.updateBookingStatus(id, status);
    const statusLabel = isBg
      ? status === 'CONFIRMED'
        ? 'Потвърдена'
        : status === 'COMPLETED'
        ? 'Завършена'
        : status === 'IN_PROGRESS'
        ? 'В процес'
        : 'Анулирана'
      : status;
    showToast(isBg ? `Резервацията е маркирана като "${statusLabel}"` : `Booking marked as ${status}`, 'success');
  };

  const getStatusBadgeLabel = (status: Booking['status']) => {
    if (!isBg) return status;
    switch (status) {
      case 'CONFIRMED':
        return 'Потвърдена';
      case 'COMPLETED':
        return 'Завършена';
      case 'IN_PROGRESS':
        return 'В процес';
      case 'CANCELLED':
        return 'Анулирана';
      default:
        return status;
    }
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {isBg ? 'Потвърдени резервации' : 'Confirmed Bookings'}
            </h1>
            <p className="text-muted small mb-0">
              {isBg
                ? 'Резервации от клиенти, капаро в ескроу и статуси на изпълнение.'
                : 'Client event bookings, deposit settlements, and service statuses.'}
            </p>
          </div>
        </div>

        <div className="row g-4">
          {bookings.map((b) => (
            <div className="col-lg-6 col-12" key={b.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <span className="badge bg-primary text-white rounded-pill px-2.5 py-0.5 small mb-1">
                      {b.eventDate}
                    </span>
                    <h5 className="fw-bold text-dark mb-0">{b.eventTitle}</h5>
                    <span className="text-muted small">
                      {isBg ? 'Клиент:' : 'Client:'} {b.customerName} ({b.customerEmail})
                    </span>
                  </div>

                  <span className={`badge rounded-pill px-3 py-1.5 fw-bold ${
                    b.status === 'CONFIRMED' ? 'bg-success' : b.status === 'COMPLETED' ? 'bg-primary' : 'bg-secondary'
                  }`}>
                    {getStatusBadgeLabel(b.status)}
                  </span>
                </div>

                <div className="p-3 bg-light rounded-3 mb-3 border small">
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>{isBg ? 'Обща стойност' : 'Total Value'}</span>
                    <span className="fw-bold text-dark">€{b.totalAmount}.00</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>{isBg ? 'Събрано капаро (Ескроу защита)' : 'Deposit Collected (Platform Escrow)'}</span>
                    <span className="fw-bold text-success">€{b.depositAmount}.00</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted">
                    <span>{isBg ? 'Платформена такса' : 'Platform Service Fee'}</span>
                    <span>€{b.platformFee}.00</span>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                  <Link to="/messages" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                    <i className="bi bi-chat-dots me-1"></i> {isBg ? 'Съобщение до клиента' : 'Message Client'}
                  </Link>

                  <div className="dropdown">
                    <button
                      className="btn btn-light btn-sm border rounded-pill px-3 dropdown-toggle"
                      type="button"
                      data-bs-toggle="dropdown"
                    >
                      {isBg ? 'Промени статус' : 'Update Status'}
                    </button>
                    <ul className="dropdown-menu border-0 shadow-lg rounded-3 p-1">
                      <li>
                        <button className="dropdown-item small py-1.5" onClick={() => handleUpdateStatus(b.id, 'IN_PROGRESS')}>
                          {isBg ? 'В процес на изпълнение' : 'Mark In Progress'}
                        </button>
                      </li>
                      <li>
                        <button className="dropdown-item small py-1.5 text-success" onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}>
                          {isBg ? 'Отбележи като завършено' : 'Mark Completed'}
                        </button>
                      </li>
                      <li>
                        <button className="dropdown-item small py-1.5 text-danger" onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}>
                          {isBg ? 'Анулирай резервация' : 'Cancel Booking'}
                        </button>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
