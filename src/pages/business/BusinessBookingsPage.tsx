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
  FileText,
  Banknote,
  CreditCard,
  Eye,
  Download,
  X,
  Receipt,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { VendorCancellation } from '../../components/events/Cancellations';
import { getFunctions,httpsCallable } from 'firebase/functions';
import { app,db } from '../../services/firebase';
import { doc,updateDoc } from 'firebase/firestore';
import { Booking, Business } from '../../types';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { InvoiceModal } from '../../components/business/InvoiceModal';
import { downloadInvoicePdf, downloadVoucherPdf } from '../../utils/pdfExport';

export const BusinessBookingsPage: React.FC = () => {
  const { language } = useTranslation();
  const [allBookings, setBookings] = useState<Booking[]>(storage.getBookings());
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState<Booking | null>(null);
  const [activePreviewReceiptUrl, setActivePreviewReceiptUrl] = useState<string | null>(null);
  const { showToast } = useToast();

  const currentBiz: Business = storage.getActiveBusiness();
  const bookings=allBookings.filter(b=>b.businessId===currentBiz.id);

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
    });
  }, []);

  const isBg = language === 'bg';

  const handleUpdateStatus = async (id: string, status: Booking['status']) => {
    setOpenDropdownId(null);
    try { await updateDoc(doc(db,'bookings',id),{status}); }
    catch { showToast(isBg?'Статусът не е запазен.':'Status update failed.','danger');return; }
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

  const handleDirectDownloadPdf = (b: Booking) => {
    const bank = storage.getBankDetails(b.businessId);
    downloadInvoicePdf({
      invoiceNumber: `INV-2026-${b.id.replace(/\D/g, '').slice(-4) || '8412'}`,
      issueDate: b.createdAt || new Date().toISOString().split('T')[0],
      vendorName: currentBiz.name,
      vendorCity: currentBiz.city,
      vendorIban: bank.iban,
      vendorBic: bank.bic,
      vendorBankName: bank.bankName,
      clientName: b.customerName,
      clientEmail: b.customerEmail,
      eventTitle: b.eventTitle,
      eventDate: b.eventDate,
      serviceSummary: b.serviceSummary,
      totalAmount: b.totalAmount,
      depositAmount: b.depositAmount,
      platformFee: b.platformFee,
      remainingDue: Math.max(0, b.totalAmount - b.depositAmount),
      paymentMethod: b.paymentMethod || 'PAYPAL',
      depositStatus: b.depositStatus,
      transactionRef: b.paypalTransactionId,
    });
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
    <BusinessLayout
      activeTitle={isBg ? 'Потвърдени резервации' : 'Confirmed Bookings'}
      activeSubtitle={
        isBg
          ? 'Резервации от клиенти, капаро/в брой и статуси на изпълнение.'
          : 'Client event bookings, deposit settlements, and service statuses.'
      }
      actions={
        <span className="px-3.5 py-1.5 rounded-2xl bg-slate-100 text-slate-700 font-bold text-xs border border-slate-200/60">
          {bookings.length} {isBg ? 'резервации' : 'bookings'}
        </span>
      }
    >
      {/* Receipt Proof Photo Modal */}
      {activePreviewReceiptUrl && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 border border-slate-200 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
              <span className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-emerald-600" />
                <span>{isBg ? 'Касова бележка за капаро (Прикачена от клиента)' : 'Cash Deposit Receipt Proof (From Client)'}</span>
              </span>
              <button
                type="button"
                onClick={() => setActivePreviewReceiptUrl(null)}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center max-h-[70vh]">
              <img src={activePreviewReceiptUrl} alt="Receipt proof" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      )}

      <InvoiceModal
        isOpen={!!selectedInvoiceBooking}
        onClose={() => setSelectedInvoiceBooking(null)}
        booking={selectedInvoiceBooking}
      />

      <div className="space-y-6">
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
                ? 'Когато клиенти приемат вашите оферти и платят капаро през PayPal или в брой, техните резервации ще се появят тук.'
                : 'When clients accept your offers and submit deposits via PayPal or cash, their confirmed bookings will appear here.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-5">
            {bookings.map((b) => {
              const isCash = b.paymentMethod === 'CASH';
              const isDepositPaid = b.depositStatus === 'PAID';
              const remainingAmount = Math.max(0, b.totalAmount - (isDepositPaid?b.depositAmount:0));

              return (
                <div
                  key={b.id}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-sm hover:border-cyan-500/30 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-cyan-50 text-cyan-800 border border-cyan-100">
                            <Calendar className="w-3 h-3 text-cyan-600" />
                            <span>{b.eventDate}</span>
                          </span>

                          {isCash ? (
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              isDepositPaid
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}>
                              <Banknote className="w-3 h-3" />
                              <span>
                                {isDepositPaid
                                  ? (isBg ? 'В брой (Платено)' : 'Cash Paid')
                                  : (isBg ? 'В брой (Очаква)' : 'Cash Pending')}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              <CreditCard className="w-3 h-3 text-blue-600" />
                              <span>PayPal · {b.depositStatus ?? 'PENDING'}</span>
                            </span>
                          )}
                        </div>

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

                    {/* Pricing Breakdown Box with Explicit Deposit Deduction */}
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-2 text-xs mb-4">
                      {b.paypalTransactionId && (
                        <div className="flex justify-between text-slate-600 pb-1 border-b border-slate-200/60">
                          <span>{isBg ? 'Транзакция Ref:' : 'Transaction Ref:'}</span>
                          <span className="font-mono font-bold text-cyan-700">{b.paypalTransactionId}</span>
                        </div>
                      )}

                      <div className="flex justify-between text-slate-500">
                        <span>{isBg ? 'Обща стойност на договора' : 'Total Contract Value'}</span>
                        <span className="font-black text-slate-900 font-mono">€{b.totalAmount}.00</span>
                      </div>

                      <div className="flex justify-between items-center text-slate-600">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="font-bold text-emerald-700">
                          {isBg ? 'Капаро (20%)' : 'Deposit (20%)'}
                          </span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-emerald-600 font-mono">€{b.depositAmount.toFixed(2)}</span>
                          {b.depositReceiptUrl && (
                            <button
                              type="button"
                              onClick={() => setActivePreviewReceiptUrl(b.depositReceiptUrl || null)}
                              title={isBg ? 'Прегледай качена касова бележка от клиента' : 'View receipt proof from client'}
                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-[10px] transition cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>{isBg ? 'Бележка' : 'Receipt'}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-200/60 text-[11px]">
                        <span>{isBg ? 'Платформена такса' : 'Platform Service Fee'}</span>
                        <span className="font-mono">€{(b.platformFee ?? 0).toFixed(2)}</span>
                      </div>

                      {/* Remaining Balance Due Row */}
                      <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                        <div>
                          <span className="font-extrabold text-slate-900 block text-xs">
                            {isBg ? 'Остатък за получаване на събитието:' : 'Balance Due on Event Day:'}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {isBg ? 'Получава се директно от клиента в деня' : 'Direct collection on event day'}
                          </span>
                        </div>
                        <span className="text-sm font-black text-cyan-800 font-mono">
                          {b.depositStatus?.endsWith('REFUNDED')?'—':`€${remainingAmount.toFixed(2)}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bottom Actions */}
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Link
                        to="/business/messages"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/60 transition cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Чат' : 'Chat'}</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceBooking(b)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 transition cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isBg ? 'Фактура' : 'Invoice'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDirectDownloadPdf(b)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 transition cursor-pointer"
                        title={isBg ? 'Свали официална PDF фактура' : 'Download PDF invoice'}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isBg ? 'PDF' : 'PDF'}</span>
                      </button>
                    </div>

                    {isCash && b.status==='CONFIRMED' && !isDepositPaid && b.depositConfirmedByCustomer &&
                      <button className="text-sm text-teal-700 font-bold" onClick={async()=>{
                        if(!confirm(isBg?'Получихте ли капарото в брой?':'Have you received the cash deposit?'))return;
                        try{await httpsCallable(getFunctions(app,'europe-west1'),'cashHandover')({action:'CONFIRM',bookingId:b.id})}
                        catch{showToast(isBg?'Неуспешно потвърждение.':'Confirmation failed.','danger')}
                      }}>{isBg?'Потвърди получено капаро':'Confirm cash received'}</button>}
                    <div className="relative">
                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer border border-slate-200/60"
                        onClick={() => setOpenDropdownId(openDropdownId === b.id ? null : b.id)}
                        disabled={b.status==='CANCELLED'||b.status==='COMPLETED'}
                      >
                        <span>{isBg ? 'Статус' : 'Status'}</span>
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
                          {['PENDING','CONFIRMED'].includes(b.status)&&<VendorCancellation id={b.id}/>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </BusinessLayout>
  );
};

