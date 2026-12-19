import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  CheckCircle2,
  Printer,
  X,
  FileText,
  MessageSquare,
  CalendarCheck,
  Banknote,
  Download,
  Upload,
  Image as ImageIcon,
  Clock,
  Eye,
  CreditCard,
  Receipt,
  ExternalLink,
} from 'lucide-react';
import { storage } from '../../services/storageService';
import { Booking, Transaction } from '../../types';
import { CancellationPanel,useCases } from '../../components/events/Cancellations';
import { getFunctions,httpsCallable } from 'firebase/functions';
import { app } from '../../services/firebase';
import { useToast } from '../../components/common/ToastContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { downloadReceiptPdf, downloadVoucherPdf } from '../../utils/pdfExport';

export const CustomerBookingsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [bookings, setBookings] = useState<Booking[]>(() => storage.getBookings());
  const cases=useCases(storage.getCurrentUser()?.id || 'guest');
  const [transactions, setTransactions] = useState<Transaction[]>(() => storage.getTransactions());
  const [activeTab, setActiveTab] = useState<'bookings' | 'transactions'>('bookings');

  const [activeReceiptBooking, setActiveReceiptBooking] = useState<Booking | null>(null);
  const [activeCashProofBooking, setActiveCashProofBooking] = useState<Booking | null>(null);
  const [activePreviewReceiptUrl, setActivePreviewReceiptUrl] = useState<string | null>(null);

  // Cash proof form
  const [receiptUrl, setReceiptUrl] = useState('');
  const [proofDate, setProofDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [proofNote, setProofNote] = useState('');
  const [isSubmittingProof, setIsSubmittingProof] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
      setTransactions(storage.getTransactions());
    });
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = (booking: Booking) => {
    if (booking.paymentMethod === 'CASH') {
      downloadVoucherPdf({
        voucherCode: booking.paypalTransactionId || `CASH-EVT-${booking.id}`,
        paymentMethod: 'CASH',
        eventTitle: booking.eventTitle,
        eventDate: booking.eventDate,
        clientName: booking.customerName,
        clientEmail: booking.customerEmail,
        vendorName: booking.businessName,
        vendorCategory: booking.businessCategory,
        totalAmount: booking.totalAmount,
        depositAmount: booking.depositAmount,
        remainingBalance: Math.max(0, booking.totalAmount - booking.depositAmount),
        issuedAt: booking.createdAt,
      });
    } else {
      downloadReceiptPdf({
        receiptId: booking.id,
        orderId: booking.paypalOrderId,
        transactionRef: booking.paypalTransactionId || booking.id,
        paymentMethod: 'PAYPAL',
        payerName: booking.customerName,
        payerEmail: booking.customerEmail,
        vendorName: booking.businessName,
        serviceDescription: booking.serviceSummary,
        totalCharged: booking.depositAmount + booking.platformFee,
        depositAmount: booking.depositAmount,
        platformFee: booking.platformFee,
        paidAt: booking.paidAt || booking.createdAt,
      });
    }
  };

  const handleOpenCashProof = (booking: Booking) => {
    setActiveCashProofBooking(booking);
    setReceiptUrl(booking.depositReceiptUrl || '');
    setProofDate(new Date().toISOString().split('T')[0]);
    setProofNote(booking.depositProofNote || '');
  };

  const handleSampleReceipt = () => {
    setReceiptUrl('https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80');
    setProofNote('Капарото е предадено лично срещу официален фискален бон.');
  };

  const handleSubmitCashProof = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCashProofBooking) return;

    if (!receiptUrl.trim()) {
      showToast(isBg ? 'Моля, качете или въведете линк към снимка на касовата бележка.' : 'Please upload or provide receipt photo link.', 'danger');
      return;
    }

    setIsSubmittingProof(true);
    if(activeCashProofBooking.id.startsWith('cash-')){
      try{
        await httpsCallable(getFunctions(app,'europe-west1'),'cashHandover')({
          action:'SUBMIT',bookingId:activeCashProofBooking.id,receiptUrl:receiptUrl.trim(),note:proofNote.trim(),paidAt:proofDate,
        });
        setActiveCashProofBooking(null);
        showToast(isBg?'Бележката очаква потвърждение от изпълнителя.':'Receipt awaiting provider confirmation.','info');
      }catch{showToast(isBg?'Бележката не е приета. Проверете HTTPS адреса и резервацията.':'Receipt not accepted. Check the HTTPS URL and booking.','danger')}
      finally{setIsSubmittingProof(false)}
      return;
    }
    setTimeout(() => {
      storage.confirmCashDeposit(activeCashProofBooking.id, {
        receiptUrl: receiptUrl.trim(),
        note: proofNote.trim(),
        paidAt: proofDate,
      });
      setIsSubmittingProof(false);
      setActiveCashProofBooking(null);
      showToast(
        isBg
          ? 'Капарото беше успешно отбелязано като платено с приложена касова бележка!'
          : 'Cash deposit confirmed and receipt attached successfully!',
        'success'
      );
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      {/* Receipt Proof Photo Modal */}
      {activePreviewReceiptUrl && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 border border-slate-200 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
              <span className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-emerald-600" />
                <span>{isBg ? 'Касова бележка за капаро' : 'Cash Deposit Receipt Proof'}</span>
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

      {/* Cash Proof Upload Modal */}
      {activeCashProofBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-5 bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center border border-emerald-400/30">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base tracking-tight">
                    {isBg ? 'Отбележи платено капаро в брой' : 'Confirm Cash Deposit Handover'}
                  </h3>
                  <span className="text-xs text-emerald-200">{activeCashProofBooking.businessName}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCashProofBooking(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmitCashProof} className="p-6 space-y-4">
              <div className="p-3.5 bg-emerald-50/80 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <div className="flex justify-between font-extrabold">
                  <span>{isBg ? 'Дължимо капаро за предаване:' : 'Cash Deposit Due:'}</span>
                  <span className="text-sm font-black text-emerald-700">€{activeCashProofBooking.depositAmount}.00</span>
                </div>
                <div className="flex justify-between text-emerald-800 text-[11px]">
                  <span>{isBg ? 'Обща стойност на договора:' : 'Total Contract Value:'}</span>
                  <span>€{activeCashProofBooking.totalAmount}.00</span>
                </div>
                <p className="text-[11px] text-emerald-700 pt-1 border-t border-emerald-200/80">
                  {isBg
                    ? 'След потвърждение, капарото ще се приспадне официално от общата сума в системата.'
                    : 'Once verified, the deposit will be officially deducted from the contract total.'}
                </p>
              </div>

              {/* Upload Receipt Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-800">
                    {isBg ? 'Снимка на касова бележка / разписка' : 'Receipt / Cash Voucher Photo'}
                  </label>
                  {!activeCashProofBooking.id.startsWith('cash-') && <button
                    type="button"
                    onClick={handleSampleReceipt}
                    className="text-[11px] font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
                  >
                    {isBg ? 'Използвай тестова бележка' : 'Use sample photo'}
                  </button>}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={receiptUrl}
                    onChange={(e) => setReceiptUrl(e.target.value)}
                    placeholder={isBg ? 'HTTPS адрес на снимката' : 'HTTPS image URL'}
                    className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    required
                  />
                </div>

                {/* File drop simulation / preview */}
                {receiptUrl && (
                  <div className="relative mt-2 rounded-xl border border-emerald-200 bg-slate-50 p-2 flex items-center gap-3">
                    <img
                      src={receiptUrl}
                      alt="Preview"
                      className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0 text-xs flex-1">
                      <span className="font-bold text-slate-800 block truncate">
                        {isBg ? 'Касова бележка (Прикачена)' : 'Receipt Attached'}
                      </span>
                      <span className="text-[11px] text-emerald-600 font-medium block">
                        {isBg ? 'Готова за потвърждение' : 'Ready to confirm'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReceiptUrl('')}
                      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Handover Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {isBg ? 'Дата на предаване' : 'Handover Date'}
                  </label>
                  <input
                    type="date"
                    value={proofDate}
                    onChange={(e) => setProofDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1">
                    {isBg ? 'Номер на разписка (опция)' : 'Receipt No. (optional)'}
                  </label>
                  <input
                    type="text"
                    placeholder="№ 004128..."
                    className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  {isBg ? 'Бележка или коментар (опция)' : 'Notes / Comments'}
                </label>
                <textarea
                  rows={2}
                  value={proofNote}
                  onChange={(e) => setProofNote(e.target.value)}
                  placeholder={
                    isBg
                      ? 'Например: Капарото е предадено на фотографа при лична среща в студиото му...'
                      : 'e.g. Deposit handed over during personal meeting...'
                  }
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveCashProofBooking(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  {isBg ? 'Отказ' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingProof}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition active:scale-95 cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isSubmittingProof ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>{isBg ? 'Записване...' : 'Saving...'}</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isBg ? 'Потвърди платено капаро' : 'Confirm Cash Deposit'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Receipt / Voucher Modal */}
      {activeReceiptBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className={`p-6 text-white flex items-center justify-between ${
              activeReceiptBooking.paymentMethod === 'CASH'
                ? 'bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-800'
                : 'bg-gradient-to-r from-blue-950 via-blue-900 to-cyan-900'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center">
                  {activeReceiptBooking.paymentMethod === 'CASH' ? (
                    <Banknote className="w-5 h-5 text-emerald-300" />
                  ) : (
                    <Receipt className="w-5 h-5 text-cyan-300" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-black tracking-tight">
                    {activeReceiptBooking.paymentMethod === 'CASH'
                      ? (isBg ? 'Официален Ваучер за Резервация в Брой' : 'Official Cash Booking Voucher')
                      : (isBg ? 'Официална Разписка за Капаро' : 'Official Receipt')}
                  </h3>
                  <span className="text-xs text-white/75 font-mono">
                    {activeReceiptBooking.paymentMethod === 'CASH' ? 'Voucher Code: ' : 'PayPal Transaction ID: '}
                    {activeReceiptBooking.paypalTransactionId || activeReceiptBooking.id}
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
              <div className={`flex items-center justify-between p-4 rounded-2xl border text-xs font-bold ${
                activeReceiptBooking.paymentMethod === 'CASH'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-blue-50 border-blue-200 text-blue-800'
              }`}>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    {activeReceiptBooking.paymentMethod === 'CASH'
                      ? (isBg ? 'Датата е резервирана и заключена. Капарото се заплаща на място.' : 'Date locked in calendar. Deposit settled in person.')
                      : (isBg ? 'Плащане през PayPal.' : 'Payment via PayPal.')}
                  </span>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-white text-[10px] font-black uppercase ${
                  activeReceiptBooking.paymentMethod === 'CASH' ? 'bg-emerald-600' : 'bg-blue-600'
                }`}>
                  {activeReceiptBooking.paymentMethod === 'CASH' ? 'CASH VOUCHER' : 'PAID'}
                </span>
              </div>

              {/* Booking Details Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    {isBg ? 'Изпълнител' : 'Service Provider'}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900 block">{activeReceiptBooking.businessName}</span>
                  <span className="text-slate-500">{activeReceiptBooking.businessCategory}</span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    {isBg ? 'Дата на събитието' : 'Event Date'}
                  </span>
                  <span className="font-extrabold text-sm text-slate-900 block">{activeReceiptBooking.eventDate}</span>
                  <span className="text-slate-500">{activeReceiptBooking.eventTitle}</span>
                </div>
              </div>

              {/* Price Breakdown with Deduction */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{isBg ? 'Обща стойност на договора:' : 'Total Agreed Contract:'}</span>
                  <span className="font-bold text-slate-900">€{activeReceiptBooking.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    {isBg ? 'Приспаднато капаро (20%):' : 'Initial Deposit (20%):'}
                  </span>
                  <span className="font-bold text-emerald-600">-€{activeReceiptBooking.depositAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isBg ? 'Такса сигурност и обработка:' : 'Platform Fee:'}</span>
                  <span className="font-bold text-slate-900">
                    {activeReceiptBooking.paymentMethod === 'CASH' ? '€0.00 (0%)' : `€${activeReceiptBooking.platformFee.toFixed(2)}`}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                  <span>{isBg ? 'Остатък за плащане на събитието:' : 'Balance Due on Event Day:'}</span>
                  <span className="text-slate-900 font-mono">
                    €{(activeReceiptBooking.totalAmount - activeReceiptBooking.depositAmount).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPdf(activeReceiptBooking)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-600" />
                  <span>{isBg ? 'Свали като PDF' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{isBg ? 'Принтирай' : 'Print'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReceiptBooking(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition cursor-pointer"
                >
                  {isBg ? 'Затвори' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header with Switcher Tabs */}
        <div className="ep-panel-heading flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isBg ? 'Капаро' : 'PayPal'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isBg ? 'Моите Резервации и Плащания' : 'My Bookings & Payments'}
            </h1>
            <p className="text-slate-500 text-xs sm:text-sm mt-1">
              {isBg
                ? 'Проследявайте потвърдените договори, плащанията на капаро в брой или с карта и официалните разписки.'
                : 'Track your confirmed vendor contracts, cash and card deposit settlements, and official receipts.'}
            </p>
          </div>

          <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'bookings'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarCheck className="w-4 h-4 text-cyan-600" />
              <span>{isBg ? 'Резервации' : 'Bookings'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('transactions')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'transactions'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Receipt className="w-4 h-4 text-emerald-600" />
              <span>{isBg ? 'История на плащанията' : 'Payment History'}</span>
            </button>
          </div>
        </div>

        {activeTab === 'bookings' ? (
          /* Bookings List */
          bookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200/80 shadow-xs max-w-md mx-auto">
              <CalendarCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">
                {isBg ? 'Нямате потвърдени резервации' : 'No Confirmed Bookings Yet'}
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                {isBg
                  ? 'Когато приемете оферта и потвърдите капаро (в брой или с карта), вашите резервации ще се появят тук.'
                  : 'When you accept an offer with deposit, your confirmed bookings will appear here.'}
              </p>
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-cyan-600 hover:bg-cyan-700 transition"
              >
                <span>{isBg ? 'Прегледай оферти' : 'Browse Offers'}</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {bookings.map((b) => {
                const isCash = b.paymentMethod === 'CASH';
                const isDepositPaid = b.depositStatus === 'PAID';
                const onlineStatus = isDepositPaid ? (isBg ? 'Платено чрез PayPal' : 'Paid via PayPal')
                  : b.depositStatus === 'REFUNDED' ? (isBg ? 'Възстановено' : 'Refunded')
                  : b.depositStatus === 'PARTIALLY_REFUNDED' ? (isBg ? 'Частично възстановено' : 'Partially refunded')
                  : (isBg ? 'Чака плащане' : 'Pending payment');
                const remainingAmount = Math.max(0, b.totalAmount - (isDepositPaid ? b.depositAmount : 0));

                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs hover:border-slate-300 transition flex flex-col justify-between space-y-4"
                  >
                    <div>
                      {/* Vendor Header */}
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={b.businessLogo}
                            alt=""
                            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white shadow-xs shrink-0"
                          />
                          <div className="min-w-0">
                            <h3 className="text-lg font-black text-slate-900 truncate">{b.businessName}</h3>
                            <span className="text-xs text-slate-500 font-medium block truncate">
                              {b.businessCategory} · {b.eventDate}
                            </span>
                            <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>{isBg ? ({CONFIRMED:'ПОТВЪРДЕНА',CANCELLED:'ОТМЕНЕНА',PENDING:'ЧАКАЩА',COMPLETED:'ПРИКЛЮЧЕНА',IN_PROGRESS:'В ПРОЦЕС'})[b.status] : b.status}</span>
                              </span>

                              {isCash ? (
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                  isDepositPaid
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-amber-50 text-amber-800 border-amber-200'
                                }`}>
                                  <Banknote className="w-3 h-3" />
                                  <span>
                                    {isDepositPaid
                                      ? (isBg ? 'Капаро предадено (В брой)' : 'Cash Deposit Paid')
                                      : (isBg ? 'Очаква капаро в брой' : 'Cash Deposit Due')}
                                  </span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                  <CreditCard className="w-3 h-3 text-blue-600" />
                                  <span>{onlineStatus}</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-2xl font-black text-slate-900 font-mono block">€{b.totalAmount}</span>
                          <span className="text-[10px] uppercase font-bold text-slate-400">
                            {isBg ? 'обща стойност' : 'total quote'}
                          </span>
                        </div>
                      </div>

                      {/* Financial Breakdown with Explicit Deposit Deduction */}
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2 text-xs">
                        <div className="flex justify-between text-slate-600">
                          <span>{isBg ? 'Събитие:' : 'Event:'}</span>
                          <span className="font-bold text-slate-900 truncate max-w-[200px]">{b.eventTitle}</span>
                        </div>

                        {/* Transaction ID if Card/PayPal */}
                        {b.paypalTransactionId && (
                          <div className="flex justify-between text-slate-600">
                            <span>{isBg ? 'Номер на транзакция:' : 'Transaction Ref:'}</span>
                            <span className="font-mono text-cyan-700 font-bold">{b.paypalTransactionId}</span>
                          </div>
                        )}

                        <div className="flex justify-between text-slate-600">
                          <span>{isBg ? 'Обща стойност на договора:' : 'Agreed Contract Total:'}</span>
                          <span className="font-bold text-slate-900">€{b.totalAmount.toFixed(2)}</span>
                        </div>

                        <div className="flex justify-between items-center text-slate-600">
                          <div>
                            <span className="font-bold text-emerald-700">
                              {isBg ? 'Капаро (20%):' : 'Deposit (20%):'}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {isCash
                                ? isDepositPaid
                                  ? (isBg ? 'Платено в брой на място' : 'Settled in person')
                                  : (isBg ? 'Дължимо в брой при среща' : 'Payable in cash upon meeting')
                                : onlineStatus}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-black text-emerald-600 font-mono">€{b.depositAmount.toFixed(2)}</span>
                            {b.depositReceiptUrl && (
                              <button
                                type="button"
                                onClick={() => setActivePreviewReceiptUrl(b.depositReceiptUrl || null)}
                                title={isBg ? 'Преглед на качена касова бележка' : 'View receipt'}
                                className="p-1 rounded-md bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                          <div>
                            <span className="font-extrabold text-slate-900 block">
                              {isBg ? 'Дължим остатък в деня на събитието:' : 'Remaining Balance Due:'}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {isBg ? 'Заплаща се директно на изпълнителя' : 'Payable directly to vendor'}
                            </span>
                          </div>
                          <span className="text-base font-black text-slate-900 font-mono">
                            {b.depositStatus?.endsWith('REFUNDED') ? '—' : `€${remainingAmount.toFixed(2)}`}
                          </span>
                        </div>
                      </div>

                      {/* Cash Handover Action Prompt (if Cash and NOT paid yet) */}
                      {isCash && !isDepositPaid && b.depositConfirmedByCustomer && <p className="text-sm">{isBg?'Бележката очаква потвърждение.':'Awaiting receipt confirmation.'}</p>}
                      {isCash && !isDepositPaid && !b.depositConfirmedByCustomer && b.status !== 'CANCELLED' && (
                        <div className="mt-3 p-3.5 bg-amber-50 rounded-2xl border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="text-xs text-amber-900">
                            <span className="font-extrabold block">
                              {isBg ? 'Предстои предаване на капаро (€' + b.depositAmount + ')' : 'Pending cash handover (€' + b.depositAmount + ')'}
                            </span>
                            <span className="text-[11px] text-amber-800">
                              {isBg
                                ? 'След като предадете сумата, отбележете и качете снимка на касовата бележка.'
                                : 'Once paid in person, attach receipt photo to verify.'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleOpenCashProof(b)}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition active:scale-95 cursor-pointer shrink-0 flex items-center gap-1.5"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{isBg ? 'Отбележи капаро & касова бележка' : 'Confirm Cash Deposit'}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <CancellationPanel booking={b} cases={cases}/>
                    {/* Footer Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3 flex-wrap">
                      {(isCash || isDepositPaid) && <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveReceiptBooking(b)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-600 hover:text-cyan-700 cursor-pointer"
                        >
                          <FileText className="w-4 h-4" />
                          <span>
                            {isCash
                              ? (isBg ? 'Виж ваучер' : 'View Voucher')
                              : (isBg ? 'Виж PayPal Разписка' : 'View Receipt')}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(b)}
                          title={isBg ? 'Свали PDF' : 'Download PDF'}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>}

                      <div className="flex items-center gap-2">
                        <Link
                          to="/messages"
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
                        >
                          {isBg ? 'Чат' : 'Chat'}
                        </Link>
                        <Link
                          to="/reviews"
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-cyan-600 transition shadow-xs"
                        >
                          {isBg ? 'Остави отзив' : 'Review'}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* Payments & Transactions History Tab */
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">
                  {isBg ? 'Моите Плащания & Депозити' : 'My Payments & Deposit Records'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isBg
                    ? 'Списък с всички направени плащания на капаро през PayPal, карти и в брой.'
                    : 'List of all your deposit and service transactions.'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-500 px-3 py-1 bg-slate-100 rounded-full">
                {transactions.length} {isBg ? 'записа' : 'records'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-extrabold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3.5 px-4">{isBg ? 'Реф. номер' : 'Transaction Ref'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Изпълнител' : 'Vendor'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Метод' : 'Payment Method'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Сума на капарото' : 'Deposit Amount'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Бележка / Доказателство' : 'Receipt Proof'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Статус' : 'Status'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Дата' : 'Date'}</th>
                    <th className="py-3.5 px-4 text-right">{isBg ? 'Разписка' : 'Receipt'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-slate-400">
                        {isBg ? 'Нямате регистрирани плащания.' : 'No payment records found.'}
                      </td>
                    </tr>
                  ) : (
                    transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">{t.transactionRef}</td>
                        <td className="py-3 px-4 font-bold text-slate-800">{t.businessName || 'Eventor'}</td>
                        <td className="py-3 px-4">
                          {t.paymentMethod === 'CASH' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <Banknote className="w-3 h-3 text-emerald-600" />
                              <span>{isBg ? 'В брой' : 'Cash'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              <CreditCard className="w-3 h-3 text-blue-600" />
                              <span>{t.paymentMethod === 'CARD' ? (isBg ? 'Карта' : 'Card') : 'PayPal'}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono font-black text-slate-900">€{t.amount.toFixed(2)}</td>
                        <td className="py-3 px-4">
                          {t.receiptUrl ? (
                            <button
                              type="button"
                              onClick={() => setActivePreviewReceiptUrl(t.receiptUrl || null)}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:underline cursor-pointer"
                            >
                              <FileText className="w-3 h-3 text-emerald-600" />
                              <span>{isBg ? 'Виж бележка' : 'View receipt'}</span>
                            </button>
                          ) : t.paymentMethod === 'CASH' ? (
                            <span className="text-[11px] text-amber-700 font-medium">
                              {isBg ? 'Очаква се' : 'Pending handover'}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              {isBg ? 'Онлайн' : 'Electronic'}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            t.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {t.status === 'COMPLETED' ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Clock className="w-3 h-3 text-amber-600" />
                            )}
                            <span>{t.status}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            disabled={t.paymentMethod !== 'CASH' && t.status !== 'COMPLETED'}
                            type="button"
                            onClick={() => {
                              if (t.paymentMethod === 'CASH') {
                                downloadVoucherPdf({
                                  voucherCode: t.transactionRef,
                                  paymentMethod: 'CASH',
                                  eventTitle: t.description,
                                  eventDate: new Date(t.createdAt).toLocaleDateString(),
                                  clientName: t.customerName,
                                  clientEmail: t.customerEmail,
                                  vendorName: t.businessName || 'Vendor',
                                  vendorCategory: 'Event Professional',
                                  totalAmount: t.amount * 5,
                                  depositAmount: t.amount,
                                  remainingBalance: t.amount * 4,
                                  issuedAt: t.createdAt,
                                });
                              } else {
                                downloadReceiptPdf({
                                  receiptId: t.id,
                                  transactionRef: t.transactionRef,
                                  paymentMethod: t.paymentMethod,
                                  payerName: t.customerName,
                                  payerEmail: t.customerEmail,
                                  vendorName: t.businessName || 'Vendor',
                                  serviceDescription: t.description,
                                  totalCharged: t.amount,
                                  depositAmount: t.netAmount ?? t.amount,
                                  platformFee: t.platformFee ?? 0,
                                  paidAt: t.completedAt || t.createdAt,
                                });
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                          >
                            <Download className="w-3 h-3 text-emerald-600" />
                            <span>PDF</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerBookingsPage;
