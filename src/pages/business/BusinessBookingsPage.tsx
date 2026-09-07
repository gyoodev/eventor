import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  ShieldCheck,
  MessageSquare,
  ChevronDown,
  CheckCircle2,
  Clock,
  XCircle,
  CalendarCheck,
  Inbox,
  User,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { Booking } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';

export const BusinessBookingsPage: React.FC = () => {
  const { language } = useTranslation();
  const [bookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
    });
  }, []);

  const isBg = language === 'bg';

  const handleUpdateStatus = (id: string, status: Booking['status']) => {
    storage.updateBookingStatus(id, status);
    setOpenDropdownId(null);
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

  const getStatusBadge = (status: Booking['status']) => {
    switch (status) {
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{isBg ? 'Потвърдена' : 'Confirmed'}</span>
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-cyan-50 text-cyan-700 border border-cyan-200">
            <CalendarCheck className="w-3.5 h-3.5 text-cyan-600" />
            <span>{isBg ? 'Завършена' : 'Completed'}</span>
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            <span>{isBg ? 'В процес' : 'In Progress'}</span>
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            <span>{isBg ? 'Анулирана' : 'Cancelled'}</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 text-cyan-700 border border-cyan-200 text-xs font-bold tracking-wide uppercase mb-3">
              <CalendarCheck className="w-3.5 h-3.5 text-cyan-600" />
              <span>{isBg ? 'Управление на резервации' : 'Bookings Management'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
              {isBg ? 'Потвърдени резервации' : 'Confirmed Bookings'}
            </h1>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              {isBg
                ? 'Резервации от клиенти, капаро в ескроу и статуси на изпълнение.'
                : 'Client event bookings, deposit settlements, and service statuses.'}
            </p>
          </div>

          <span className="px-3.5 py-1.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200/60">
            {bookings.length} {isBg ? 'резервации' : 'bookings'}
          </span>
        </div>

        {/* Bookings Grid */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
              <Inbox className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {isBg ? 'Нямате потвърдени резервации' : 'No Bookings Yet'}
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              {isBg
                ? 'Когато клиенти приемат вашите оферти и платят капаро през PayPal, техните резервации ще се появят тук.'
                : 'When clients accept your offers and submit deposits via PayPal escrow, their confirmed bookings will appear here.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:border-cyan-500/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-4 mb-4">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-cyan-50 text-cyan-800 border border-cyan-100 mb-2">
                        <Calendar className="w-3 h-3 text-cyan-600" />
                        <span>{b.eventDate}</span>
                      </span>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">{b.eventTitle}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {isBg ? 'Клиент:' : 'Client:'} <strong className="text-slate-800">{b.customerName}</strong>
                        </span>
                        {b.customerEmail && <span className="text-slate-400">({b.customerEmail})</span>}
                      </div>
                    </div>

                    <div>{getStatusBadge(b.status)}</div>
                  </div>

                  {/* Pricing Breakdown Box */}
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-2 text-xs mb-4">
                    <div className="flex justify-between text-slate-500">
                      <span>{isBg ? 'Обща стойност' : 'Total Value'}</span>
                      <span className="font-black text-slate-900 font-mono">€{b.totalAmount}.00</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span className="flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{isBg ? 'Събрано капаро (Ескроу)' : 'Deposit (Escrow)'}</span>
                      </span>
                      <span className="font-black text-emerald-600 font-mono">€{b.depositAmount}.00</span>
                    </div>
                    <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-200/60 text-[11px]">
                      <span>{isBg ? 'Платформена такса' : 'Platform Service Fee'}</span>
                      <span className="font-mono">€{b.platformFee}.00</span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
                  <Link
                    to="/messages"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 transition cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{isBg ? 'Съобщение до клиента' : 'Message Client'}</span>
                  </Link>

                  <div className="relative">
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer border border-slate-200/60"
                      onClick={() => setOpenDropdownId(openDropdownId === b.id ? null : b.id)}
                    >
                      <span>{isBg ? 'Промени статус' : 'Update Status'}</span>
                      <ChevronDown className="w-3 h-3 text-slate-400" />
                    </button>

                    {openDropdownId === b.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 p-1.5 z-30 space-y-1">
                        <button
                          type="button"
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                          onClick={() => handleUpdateStatus(b.id, 'IN_PROGRESS')}
                        >
                          {isBg ? 'В процес на изпълнение' : 'Mark In Progress'}
                        </button>
                        <button
                          type="button"
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                          onClick={() => handleUpdateStatus(b.id, 'COMPLETED')}
                        >
                          {isBg ? 'Отбележи като завършено' : 'Mark Completed'}
                        </button>
                        <button
                          type="button"
                          className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          onClick={() => handleUpdateStatus(b.id, 'CANCELLED')}
                        >
                          {isBg ? 'Анулирай резервация' : 'Cancel Booking'}
                        </button>
                      </div>
                    )}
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
