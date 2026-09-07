import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  X,
  FileText,
  MessageSquare,
  Star,
  ArrowRight,
  Clock,
  Receipt,
  CalendarCheck,
} from 'lucide-react';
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
    <div className="min-h-screen bg-slate-50 py-8">
      {/* PayPal Official Receipt Modal */}
      {activeReceiptBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-6 bg-gradient-to-r from-blue-950 via-blue-900 to-cyan-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center">
                  <Receipt className="w-5 h-5 text-cyan-300" />
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight">
                    {language === 'bg' ? 'Официална Разписка за Капаро' : 'Official Escrow Receipt'}
                  </h3>
                  <span className="text-xs text-cyan-200">
                    PayPal Transaction ID: {activeReceiptBooking.paypalTransactionId || activeReceiptBooking.id}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveReceiptBooking(null)}
                className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Receipt Body */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-800 text-xs font-bold">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    {language === 'bg'
                      ? 'Капарото е платено и защитено в Eventor Escrow Trust.'
                      : 'Deposit is paid and protected in Eventor Escrow Trust.'}
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-black uppercase">
                  PAID
                </span>
              </div>

              {/* Booking Details Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    {language === 'bg' ? 'Изпълнител' : 'Service Provider'}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900 block">{activeReceiptBooking.businessName}</span>
                  <span className="text-slate-500">{activeReceiptBooking.businessCategory}</span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    {language === 'bg' ? 'Дата на събитието' : 'Event Date'}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900 block">{activeReceiptBooking.eventDate}</span>
                  <span className="text-slate-500">{activeReceiptBooking.eventTitle}</span>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{language === 'bg' ? 'Стойност на договора:' : 'Total Agreed Contract:'}</span>
                  <span className="font-bold text-slate-900">€{activeReceiptBooking.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{language === 'bg' ? 'Платено капаро (20%):' : 'Initial Escrow Deposit (20%):'}</span>
                  <span className="font-bold text-emerald-600">€{activeReceiptBooking.depositAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{language === 'bg' ? 'Такса сигурност и ескроу:' : 'Platform Escrow Fee:'}</span>
                  <span className="font-bold text-slate-900">€{activeReceiptBooking.platformFee.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                  <span>{language === 'bg' ? 'Общо платено през PayPal:' : 'Total Paid via PayPal:'}</span>
                  <span className="text-cyan-600">
                    €{(activeReceiptBooking.depositAmount + activeReceiptBooking.platformFee).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{language === 'bg' ? 'Принтирай' : 'Print Receipt'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReceiptBooking(null)}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition cursor-pointer"
                >
                  {language === 'bg' ? 'Затвори' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{language === 'bg' ? 'Ескроу Гаранция' : 'Escrow Protected'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {language === 'bg' ? 'Моите Резервации и Плащания' : 'My Bookings & Payments'}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              {language === 'bg'
                ? 'Управлявайте потвърдените резервации, ескроу капаро и официални PayPal разписки.'
                : 'Manage your confirmed vendor contracts, escrow deposits, and official transaction receipts.'}
            </p>
          </div>
        </div>

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto">
            <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              {language === 'bg' ? 'Нямате потвърдени резервации' : 'No Confirmed Bookings Yet'}
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              {language === 'bg'
                ? 'Когато приемете оферта и осигурите капаро през PayPal, вашите резервации и разписки ще се появят тук.'
                : 'When you accept an offer and secure an escrow deposit via PayPal, your confirmed bookings will appear here.'}
            </p>
            <Link
              to="/businesses"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-cyan-600 hover:bg-cyan-700 transition"
            >
              <span>{language === 'bg' ? 'Разгледай Професионалисти' : 'Browse Vendors'}</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm hover:border-slate-300 transition flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={b.businessLogo}
                        alt=""
                        className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white shadow-xs"
                      />
                      <div>
                        <h3 className="text-lg font-black text-slate-900">{b.businessName}</h3>
                        <span className="text-xs text-slate-500 font-medium">{b.businessCategory} · {b.eventDate}</span>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>{language === 'bg' ? 'ПОТВЪРДЕНА' : 'CONFIRMED'}</span>
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                            <ShieldCheck className="w-3 h-3 text-blue-600" />
                            <span>PayPal Escrow</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-black text-slate-900 block">€{b.totalAmount}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">{language === 'bg' ? 'общо' : 'total'}</span>
                    </div>
                  </div>

                  {/* Summary Box */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>{language === 'bg' ? 'Събитие:' : 'Event:'}</span>
                      <span className="font-bold text-slate-900">{b.eventTitle}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{language === 'bg' ? 'Платено капаро (20%):' : 'Deposit Paid (20%):'}</span>
                      <span className="font-bold text-emerald-600">€{b.depositAmount}.00</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>{language === 'bg' ? 'Остатък за плащане на събитието:' : 'Balance Due on Event Week:'}</span>
                      <span className="font-bold text-slate-900">€{b.totalAmount - b.depositAmount}.00</span>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(b)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
                  >
                    <FileText className="w-4 h-4" />
                    <span>{language === 'bg' ? 'Виж PayPal Разписка' : 'View PayPal Receipt'}</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <Link
                      to="/messages"
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                    >
                      {language === 'bg' ? 'Чат' : 'Chat'}
                    </Link>
                    <Link
                      to="/reviews"
                      className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-cyan-600 transition shadow-xs"
                    >
                      {language === 'bg' ? 'Остави отзив' : 'Review'}
                    </Link>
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
