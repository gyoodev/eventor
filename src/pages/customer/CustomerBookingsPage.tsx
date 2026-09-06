import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../../services/storageService';
import { Booking } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const CustomerBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [activeReceiptBooking, setActiveReceiptBooking] = useState<Booking | null>(null);
  const { showToast } = useToast();
  const { language } = useTranslation();

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
    });
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadReceipt = (booking: Booking) => {
    setActiveReceiptBooking(booking);
    showToast(
      language === 'bg'
        ? `Разписка за транзакция #${booking.paypalTransactionId || booking.id} отворена!`
        : `Transaction receipt #${booking.paypalTransactionId || booking.id} loaded!`,
      'success'
    );
  };

  return (
    <div className="py-5 bg-light" style={{ minHeight: '85vh' }}>
      {/* PayPal Official Receipt Modal */}
      {activeReceiptBooking && (
        <div
          className="modal show d-block"
          tabIndex={-1}
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1060 }}
          onClick={() => setActiveReceiptBooking(null)}
        >
          <div
            className="modal-dialog modal-dialog-centered modal-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 rounded-4 shadow-2xl overflow-hidden">
              {/* Header */}
              <div
                className="p-3.5 px-4 text-white d-flex justify-content-between align-items-center"
                style={{ background: 'linear-gradient(135deg, #001C64 0%, #003087 60%, #0079C1 100%)' }}
              >
                <div className="d-flex align-items-center gap-3">
                  <div
                    className="d-flex align-items-center justify-content-center bg-white rounded-circle shadow-xs"
                    style={{ width: 40, height: 40 }}
                  >
                    <svg width="22" height="26" viewBox="0 0 24 28" fill="none">
                      <path
                        d="M20.2 6.5C19.5 3.3 17 1 13.1 1H4.5C3.8 1 3.2 1.5 3.1 2.2L0.1 21.2C0 21.7 0.4 22.1 0.9 22.1H6.1L7.5 13.3L7.4 13.9C7.5 13.2 8.1 12.7 8.8 12.7H11.2C15.6 12.7 19 10.9 20 5.8C20.1 5.4 20.2 5 20.2 4.6C20.3 5.3 20.3 5.9 20.2 6.5Z"
                        fill="#0079C1"
                      />
                      <path
                        d="M8.8 12.7L7.4 21.5L6.6 26.6C6.5 27.1 6.9 27.5 7.4 27.5H12C12.6 27.5 13.2 27 13.3 26.4L14.4 19.4L14.7 17.6C14.8 17 15.4 16.5 16 16.5H16.8C20.6 16.5 23.6 14.9 24.5 10.4C24.8 8.6 24.4 7.2 23.5 6.1C22.7 10.3 19.6 12.7 14.8 12.7H11.2C9.9 12.7 8.9 12.7 8.8 12.7Z"
                        fill="#00457C"
                      />
                    </svg>
                  </div>
                  <div>
                    <h5 className="fw-extrabold mb-0 text-white">
                      {language === 'bg' ? 'Официална PayPal Ескроу Разписка' : 'PayPal Official Escrow Receipt'}
                    </h5>
                    <span className="small text-white-50">
                      {language === 'bg'
                        ? 'Транзакцията е потвърдена и депозирана в PayPal Ескроу'
                        : 'Transaction Confirmed & Held in Escrow'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setActiveReceiptBooking(null)}
                ></button>
              </div>

              {/* Receipt Content */}
              <div className="p-4 bg-white">
                <div className="p-4 rounded-3 border bg-light font-monospace mb-4" style={{ fontSize: '0.85rem' }}>
                  <div className="d-flex justify-content-between align-items-start pb-3 mb-3 border-bottom">
                    <div>
                      <span className="text-muted small d-block">
                        {language === 'bg' ? 'ИДЕНТИФИКАТОР НА ТРАНЗАКЦИЯТА' : 'TRANSACTION IDENTIFIER'}
                      </span>
                      <strong className="text-dark fs-5">{activeReceiptBooking.paypalTransactionId || `PAYID-EVT-${activeReceiptBooking.id}`}</strong>
                    </div>
                    <span className="badge bg-success text-white px-3 py-1.5 fs-6">
                      {language === 'bg' ? 'ПЛАТЕНО И ЗАЩИТЕНО' : 'PAID & SECURED'}
                    </span>
                  </div>

                  <div className="row g-3 mb-3">
                    <div className="col-sm-6 col-12">
                      <span className="text-muted small d-block">{language === 'bg' ? 'Начин на плащане:' : 'Payment Method:'}</span>
                      <strong className="text-dark">
                        {language === 'bg' ? 'PayPal Ескроу Услуги (Защитено)' : 'PayPal Escrow Services'}
                      </strong>
                    </div>
                    <div className="col-sm-6 col-12">
                      <span className="text-muted small d-block">{language === 'bg' ? 'Клиент / Платец:' : 'Customer / Payer:'}</span>
                      <strong className="text-dark">{activeReceiptBooking.customerName} ({activeReceiptBooking.customerEmail})</strong>
                    </div>
                    <div className="col-sm-6 col-12">
                      <span className="text-muted small d-block">{language === 'bg' ? 'Изпълнител / Получател:' : 'Vendor / Payee:'}</span>
                      <strong className="text-dark">{activeReceiptBooking.businessName} ({activeReceiptBooking.businessCategory})</strong>
                    </div>
                    <div className="col-sm-6 col-12">
                      <span className="text-muted small d-block">{language === 'bg' ? 'Дата на транзакцията:' : 'Date of Transaction:'}</span>
                      <span className="text-dark">{activeReceiptBooking.paidAt || activeReceiptBooking.createdAt}</span>
                    </div>
                  </div>

                  {/* Purchase Description */}
                  <div className="p-3 bg-white rounded-3 border mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="text-muted text-uppercase fw-bold small" style={{ fontSize: '0.7rem' }}>
                        {language === 'bg'
                          ? 'Описание на покупката в PayPal (Потвърдена услуга)'
                          : 'PayPal Purchase Description (Verified Product Deliverable)'}
                      </span>
                      <span className="badge bg-primary bg-opacity-10 text-primary small">
                        {language === 'bg' ? 'Детайлизирано' : 'Itemized'}
                      </span>
                    </div>
                    <div className="text-dark fw-bold font-sans-serif" style={{ fontSize: '0.88rem', lineHeight: 1.45 }}>
                      {activeReceiptBooking.purchaseDescription ||
                        `20% Escrow Reservation Deposit: ${activeReceiptBooking.businessName} — ${activeReceiptBooking.serviceSummary} for "${activeReceiptBooking.eventTitle}" on ${activeReceiptBooking.eventDate}`}
                    </div>
                  </div>

                  {/* Price Breakdown */}
                  <div className="d-flex flex-column gap-1.5 border-top pt-2">
                    <div className="d-flex justify-content-between text-muted">
                      <span>{language === 'bg' ? 'Обща стойност на договора:' : 'Total Agreed Service Contract:'}</span>
                      <span>€{activeReceiptBooking.totalAmount.toFixed(2)}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>{language === 'bg' ? 'Платено първоначално капаро (20%):' : 'Initial Escrow Deposit Paid (20%):'}</span>
                      <span className="text-success fw-bold">€{activeReceiptBooking.depositAmount.toFixed(2)}</span>
                    </div>
                    <div className="d-flex justify-content-between text-muted">
                      <span>{language === 'bg' ? 'Такса гаранция и ескроу:' : 'Platform Guarantee & Escrow Fee:'}</span>
                      <span>€{activeReceiptBooking.platformFee.toFixed(2)}</span>
                    </div>
                    <div className="d-flex justify-content-between text-dark fw-extrabold fs-5 border-top pt-2 mt-1">
                      <span>{language === 'bg' ? 'Общо платено през PayPal:' : 'Total Charged via PayPal:'}</span>
                      <span className="text-primary">€{(activeReceiptBooking.depositAmount + activeReceiptBooking.platformFee).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary rounded-pill px-4 fw-semibold"
                    onClick={handlePrint}
                  >
                    <i className="bi bi-printer me-1.5"></i>
                    {language === 'bg' ? 'Принтирай' : 'Print Receipt'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary rounded-pill px-4 fw-bold"
                    onClick={() => setActiveReceiptBooking(null)}
                  >
                    {language === 'bg' ? 'Затвори' : 'Close'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="fw-extrabold text-dark fs-2 mb-1">
              {language === 'bg' ? 'Моите Резервации и Плащания' : 'My Bookings & Payments'}
            </h1>
            <p className="text-muted small mb-0">
              {language === 'bg'
                ? 'Управлявайте вашите потвърдени договори, PayPal ескроу капаро и официални платежни разписки.'
                : 'Manage your confirmed vendor contracts, PayPal escrow deposits, and official transaction receipts.'}
            </p>
          </div>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-4 p-5 text-center border shadow-sm mx-auto" style={{ maxWidth: 520 }}>
            <div
              className="rounded-circle d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary mb-3"
              style={{ width: 64, height: 64 }}
            >
              <i className="bi bi-calendar-check fs-2"></i>
            </div>
            <h4 className="fw-extrabold text-dark mb-2">
              {language === 'bg' ? 'Нямате потвърдени резервации' : 'No Confirmed Bookings Yet'}
            </h4>
            <p className="text-muted small mb-4">
              {language === 'bg'
                ? 'Когато приемете оферта и осигурите ескроу капаро през PayPal, вашите резервации и официални разписки ще се появят тук.'
                : 'When you accept an offer and secure an escrow deposit via PayPal, your confirmed bookings and receipts will appear here.'}
            </p>
            <Link to="/businesses" className="btn btn-primary rounded-pill px-4 py-2.5 fw-bold shadow-xs">
              {language === 'bg' ? 'Разгледай Професионалисти' : 'Browse Event Services'}
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {bookings.map((b) => (
            <div className="col-lg-6 col-12" key={b.id}>
              <div className="card border-0 rounded-4 shadow-sm bg-white p-4 h-100 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={b.businessLogo}
                      alt={b.businessName}
                      className="rounded-circle object-fit-cover shadow-xs border"
                      style={{ width: 56, height: 56 }}
                    />
                    <div>
                      <h5 className="fw-bold text-dark mb-0">{b.businessName}</h5>
                      <span className="text-muted small d-block">{b.businessCategory} · {b.eventDate}</span>
                      <div className="d-flex align-items-center gap-2 mt-1">
                        <span className="badge bg-success rounded-pill px-2.5 py-0.5 small">
                          {b.status === 'CONFIRMED' ? (language === 'bg' ? 'ПОТВЪРДЕНА' : 'CONFIRMED') : b.status}
                        </span>
                        <span className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-25 rounded-pill px-2.5 py-0.5 small">
                          <i className="bi bi-shield-check me-1"></i>PayPal Escrow
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="fs-4 fw-extrabold text-primary">€{b.totalAmount}</span>
                </div>

                {/* Purchase Description Highlight Box */}
                {b.purchaseDescription && (
                  <div className="p-2.5 bg-light rounded-3 border mb-3" style={{ fontSize: '0.78rem' }}>
                    <span className="text-muted text-uppercase fw-bold small d-block mb-1" style={{ fontSize: '0.66rem' }}>
                      <i className="bi bi-receipt me-1 text-primary"></i>
                      {language === 'bg' ? 'Описание на поръчката:' : 'Purchase Description:'}
                    </span>
                    <span className="text-dark fw-medium d-block" style={{ lineHeight: 1.35 }}>
                      {b.purchaseDescription}
                    </span>
                    {b.paypalTransactionId && (
                      <span className="text-muted small font-monospace d-block mt-1" style={{ fontSize: '0.7rem' }}>
                        Ref: {b.paypalTransactionId}
                      </span>
                    )}
                  </div>
                )}

                <div className="p-3 bg-light rounded-3 mb-3 border small">
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>{language === 'bg' ? 'Събитие' : 'Event Workspace'}</span>
                    <span className="fw-semibold text-dark">{b.eventTitle}</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>{language === 'bg' ? 'Платено капаро (PayPal Ескроу)' : 'Deposit Paid (PayPal Escrow)'}</span>
                    <span className="fw-bold text-success">€{b.depositAmount}.00 (20%)</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted mb-1">
                    <span>{language === 'bg' ? 'Такса сигурност' : 'Platform Guarantee Fee'}</span>
                    <span>€{b.platformFee}.00</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted pt-2 border-top">
                    <span>{language === 'bg' ? 'Остатък за плащане в седмицата на събитието' : 'Balance Due on Event Week'}</span>
                    <span className="fw-bold text-dark">€{b.totalAmount - b.depositAmount}.00</span>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-center pt-2 border-top mt-auto">
                  <button
                    className="btn btn-sm btn-link text-decoration-none text-primary fw-semibold p-0 d-flex align-items-center gap-1"
                    onClick={() => handleDownloadReceipt(b)}
                  >
                    <i className="bi bi-file-earmark-text-fill text-primary"></i>
                    <span>{language === 'bg' ? 'Виж PayPal Разписка' : 'View PayPal Receipt'}</span>
                  </button>

                  <div className="d-flex gap-2">
                    <Link to="/messages" className="btn btn-outline-primary btn-sm rounded-pill px-3">
                      <i className="bi bi-chat-dots me-1"></i> {language === 'bg' ? 'Чат' : 'Chat'}
                    </Link>
                    <Link to="/reviews" className="btn btn-primary btn-sm rounded-pill px-3 fw-semibold">
                      {language === 'bg' ? 'Остави отзив' : 'Review Service'}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
    </div>
  );
};
