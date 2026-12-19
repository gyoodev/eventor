import React, { useState, useEffect } from 'react';
import { BusinessLayout } from '../../components/business/BusinessLayout';
import { InvoiceModal } from '../../components/business/InvoiceModal';
import { storage } from '../../services/storageService';
import { Booking, PayoutRequest, BankDetails, Business, Transaction } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import {
  Wallet,
  DollarSign,
  ShieldCheck,
  ArrowDownToLine,
  FileText,
  Building2,
  CheckCircle2,
  Clock,
  XCircle,
  CreditCard,
  Send,
  Save,
  Euro,
  Printer,
  Receipt,
  Download,
  Eye,
  X,
  Banknote,
} from 'lucide-react';
import { downloadInvoicePdf, downloadReceiptPdf } from '../../utils/pdfExport';

export const BusinessFinancesPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const currentBiz: Business = storage.getActiveBusiness();

  const [allBookings, setBookings] = useState<Booking[]>(() => storage.getBookings());
  const bookings=allBookings.filter(b=>b.businessId===currentBiz.id);
  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    storage.getBusinessTransactions(currentBiz.id)
  );
  const [activeFinTab, setActiveFinTab] = useState<'transactions' | 'bookings'>('transactions');
  const [activePreviewReceiptUrl, setActivePreviewReceiptUrl] = useState<string | null>(null);

  const [payouts, setPayouts] = useState<PayoutRequest[]>(() =>
    storage.getPayoutRequests(currentBiz.id)
  );
  const [bank, setBank] = useState<BankDetails>(() =>
    storage.getBankDetails(currentBiz.id)
  );
  const [selectedInvoiceBooking, setSelectedInvoiceBooking] = useState<Booking | null>(null);

  // Payout Modal State
  const [isPayoutModalOpen, setIsPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(1000);
  const [payoutNote, setPayoutNote] = useState('');

  // Bank Edit Form State
  const [iban, setIban] = useState(bank.iban);
  const [bic, setBic] = useState(bank.bic);
  const [bankName, setBankName] = useState(bank.bankName);
  const [accountHolder, setAccountHolder] = useState(bank.accountHolder);
  const [isSavingBank, setIsSavingBank] = useState(false);

  useEffect(() => {
    return storage.subscribe(() => {
      setBookings(storage.getBookings());
      setTransactions(storage.getBusinessTransactions(currentBiz.id));
      setPayouts(storage.getPayoutRequests(currentBiz.id));
      const b = storage.getBankDetails(currentBiz.id);
      setBank(b);
    });
  }, [currentBiz.id]);

  const handleDownloadTransactionReceipt = (t: Transaction) => {
    if (t.status !== 'COMPLETED') {
      showToast(isBg ? 'Разписката е налична само за завършено плащане.' : 'Only completed payments have receipts.', 'info');
      return;
    }
    downloadReceiptPdf({
      receiptId: t.id,
      transactionRef: t.transactionRef || t.id,
      paymentMethod: t.paymentMethod,
      payerName: t.customerName,
      payerEmail: t.customerEmail,
      vendorName: currentBiz.name,
      serviceDescription: t.description || 'Deposit Payment',
      totalCharged: t.grossAmount || t.amount,
      depositAmount: t.netAmount || t.amount,
      platformFee: t.platformFee || 0,
      paidAt: t.createdAt,
    });
  };

  const handleDownloadBookingPdf = (b: Booking) => {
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

  // Financial calculations
  const totalGrossRevenue = bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
  const totalPlatformFees = bookings.reduce((sum, b) => sum + (b.depositStatus === 'PAID' ? b.platformFee : 0), 0);

  const completedBookings = bookings.filter((b) => b.status === 'COMPLETED' && b.depositStatus === 'PAID' && b.paymentMethod !== 'CASH');
  const completedRevenue = completedBookings.reduce((sum, b) => sum + b.depositAmount, 0);
  const totalProcessedPayouts = payouts
    .filter((p) => p.status === 'PROCESSED')
    .reduce((sum, p) => sum + p.amount, 0);

  // Available to withdraw: completed bookings net earnings minus already withdrawn
  const netCompleted = Math.max(0, completedRevenue);
  const availableBalance = Math.max(0, netCompleted - totalProcessedPayouts);

  const activeDeposits = bookings
    .filter((b) => b.depositStatus === 'PAID' && (b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS'))
    .reduce((sum, b) => sum + (b.depositAmount || Math.round((b.totalAmount || 0) * 0.2)), 0);

  const handleRequestPayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (payoutAmount <= 0) {
      showToast(isBg ? 'Въведете валидна сума за теглене.' : 'Please enter a valid amount.', 'danger');
      return;
    }
    if (payoutAmount > availableBalance) {
      showToast(
        isBg
          ? `Сумата надвишава наличния ви баланс (€${availableBalance}).`
          : `Amount exceeds available balance (€${availableBalance}).`,
        'danger'
      );
      return;
    }

    storage.createPayoutRequest(payoutAmount, currentBiz.id, payoutNote);
    setIsPayoutModalOpen(false);
    setPayoutNote('');
    showToast(
      isBg
        ? `Заявката за изплащане на €${payoutAmount} беше изпратена за обработка!`
        : `Payout request for €${payoutAmount} submitted successfully!`,
      'success'
    );
  };

  const handleSaveBank = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingBank(true);
    setTimeout(() => {
      const updated: BankDetails = {
        iban: iban.trim(),
        bic: bic.trim(),
        bankName: bankName.trim(),
        accountHolder: accountHolder.trim(),
      };
      storage.saveBankDetails(updated, currentBiz.id);
      setIsSavingBank(false);
      showToast(
        isBg ? 'Банковите детайли бяха запазени успешно!' : 'Bank details updated successfully!',
        'success'
      );
    }, 400);
  };

  return (
    <BusinessLayout
      activeTitle={isBg ? 'Приходи, фактури & банкови плащания' : 'Earnings, Invoices & Payouts'}
      activeSubtitle={
        isBg
          ? 'Проследявайте оборота си, управлявайте банковата сметка и генерирайте фактури за клиенти.'
          : 'Track gross turnover, manage bank credentials, request payouts, and issue invoices.'
      }
      actions={
        <button
          type="button"
          onClick={() => {
            setPayoutAmount(Math.min(availableBalance, 1000) || 100);
            setIsPayoutModalOpen(true);
          }}
          disabled={availableBalance <= 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 active:scale-95 transition shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          <span>{isBg ? 'Заяви изплащане (IBAN)' : 'Request Payout'}</span>
        </button>
      }
    >
      {/* Receipt Proof Photo Modal */}
      {activePreviewReceiptUrl && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-4 border border-slate-200 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100">
              <span className="font-extrabold text-xs text-slate-800 flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-emerald-600" />
                <span>{isBg ? 'Касова бележка за капаро от клиента' : 'Customer Cash Deposit Receipt Proof'}</span>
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

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={!!selectedInvoiceBooking}
        onClose={() => setSelectedInvoiceBooking(null)}
        booking={selectedInvoiceBooking}
      />

      <div className="space-y-6">
        {/* 4 Financial KPI Cards */}
        <div className="ep-metrics">
          {/* Card 1: Total Gross */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Общ брутен оборот' : 'Gross Turnover'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Euro className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 mb-1">
              €{totalGrossRevenue.toLocaleString()}
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {bookings.length} {isBg ? 'общо резервации' : 'total bookings'}
            </span>
          </div>

          {/* Card 2: Available for Payout */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-emerald-200 bg-emerald-50/20 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                {isBg ? 'Налично за теглене' : 'Available for Payout'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-700 mb-1">
              €{availableBalance.toLocaleString()}
            </div>
            <span className="text-xs font-bold text-emerald-600">
              {isBg ? 'Готово за превод по IBAN' : 'Ready for SEPA transfer'}
            </span>
          </div>

          {/* Card 3: Booking deposits */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-cyan-200 bg-cyan-50/20 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-700">
                {isBg ? 'Капаро' : 'Booking deposits'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-cyan-100 text-cyan-700 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-cyan-800 mb-1">
              €{activeDeposits.toLocaleString()}
            </div>
            <span className="text-xs font-bold text-cyan-600">
              {isBg ? 'Активни резервации' : 'Active bookings'}
            </span>
          </div>

          {/* Card 4: Platform Fee */}
          <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {isBg ? 'Такса платформа (2%)' : 'Platform fee (2%)'}
              </span>
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-700 mb-1">
              €{totalPlatformFees.toLocaleString()}
            </div>
            <span className="text-xs font-bold text-slate-400">
              {isBg ? 'Капаро по резервации' : 'Booking deposits'}
            </span>
          </div>
        </div>

        {/* Transactions & Invoices Section with Tabs */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {activeFinTab === 'transactions'
                  ? (isBg ? 'Получени плащания & транзакции' : 'Received Payments & Ledger')
                  : (isBg ? 'Резервации & Фактури' : 'Bookings & Issued Invoices')}
              </h3>
              <p className="text-xs text-slate-500">
                {activeFinTab === 'transactions'
                  ? (isBg
                      ? 'Всички получени суми от капаро (през PayPal или предадени в брой с приложена бележка).'
                      : 'All deposit receipts recorded via PayPal or client-confirmed cash handovers.')
                  : (isBg
                      ? 'Генерирайте и разпечатвайте официални PDF фактури с подробна разбивка.'
                      : 'Generate, download, and print official statements with breakdowns.')}
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl self-start sm:self-auto border border-slate-200/60">
              <button
                type="button"
                onClick={() => setActiveFinTab('transactions')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeFinTab === 'transactions'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                <span>{isBg ? 'Плащания' : 'Transactions'} ({transactions.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveFinTab('bookings')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeFinTab === 'bookings'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5 text-cyan-600" />
                <span>{isBg ? 'Фактури' : 'Invoices'} ({bookings.length})</span>
              </button>
            </div>
          </div>

          {/* Tab 1: Transactions Table */}
          {activeFinTab === 'transactions' && (
            <div className="overflow-x-auto">
              {transactions.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  {isBg
                    ? 'Все още няма регистрирани плащания към вашия профил.'
                    : 'No payment transactions recorded for your profile yet.'}
                </div>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-600 font-extrabold border-b border-slate-200/80">
                    <tr>
                      <th className="py-3 px-4">{isBg ? 'Дата / Ref' : 'Date / Ref'}</th>
                      <th className="py-3 px-4">{isBg ? 'Клиент' : 'Customer'}</th>
                      <th className="py-3 px-4">{isBg ? 'Услуга / Описание' : 'Description'}</th>
                      <th className="py-3 px-4">{isBg ? 'Метод' : 'Method'}</th>
                      <th className="py-3 px-4">{isBg ? 'Бруто' : 'Gross'}</th>
                      <th className="py-3 px-4">{isBg ? 'Такса (2%)' : 'Fee (2%)'}</th>
                      <th className="py-3 px-4">{isBg ? 'Нето за вас' : 'Net'}</th>
                      <th className="py-3 px-4">{isBg ? 'Статус' : 'Status'}</th>
                      <th className="py-3 px-4 text-right">{isBg ? 'Действие' : 'Action'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {transactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">
                            {new Date(t.createdAt).toLocaleDateString()}
                          </div>
                          <div className="font-mono text-[10px] text-slate-400 truncate max-w-[120px]">
                            {t.transactionRef || t.id}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{t.customerName}</div>
                          <div className="text-[11px] text-slate-400">{t.customerEmail}</div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 truncate max-w-[160px]">
                          {t.description}
                        </td>
                        <td className="py-3.5 px-4">
                          {t.paymentMethod === 'CASH' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <Banknote className="w-3 h-3 text-emerald-600" />
                              <span>{isBg ? 'В брой' : 'Cash'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-800 border border-blue-200">
                              <CreditCard className="w-3 h-3 text-blue-600" />
                              <span>{t.paymentMethod === 'CARD' ? (isBg ? 'Карта' : 'Card') : 'PayPal'}</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-black text-slate-900">€{(t.grossAmount ?? t.amount).toFixed(2)}</td>
                        <td className="py-3.5 px-4 text-slate-400 font-mono text-[11px]">-€{(t.platformFee ?? 0).toFixed(2)}</td>
                        <td className="py-3.5 px-4 font-black text-emerald-600">€{(t.netAmount ?? t.amount).toFixed(2)}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              t.status === 'COMPLETED'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : t.status === 'PENDING'
                                ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                : 'bg-slate-100 text-slate-700 border border-slate-200'
                            }`}
                          >
                            {t.status === 'COMPLETED' ? (isBg ? 'Платено' : 'Completed') : t.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5 justify-end">
                            {(t.depositReceiptUrl || t.receiptUrl) && (
                              <button
                                type="button"
                                onClick={() => setActivePreviewReceiptUrl(t.depositReceiptUrl || t.receiptUrl || null)}
                                title={isBg ? 'Преглед на качена касова бележка' : 'View cash receipt photo'}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 transition cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                <span>{isBg ? 'Бележка' : 'Proof'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDownloadTransactionReceipt(t)}
                              title={isBg ? 'Свали PDF разписка за плащане' : 'Download PDF receipt'}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/60 transition cursor-pointer"
                            >
                              <Download className="w-3 h-3 text-cyan-600" />
                              <span>PDF</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* Tab 2: Bookings & Invoices Table */}
          {activeFinTab === 'bookings' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-extrabold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-4">{isBg ? 'Резервация / Клиент' : 'Booking / Customer'}</th>
                    <th className="py-3 px-4">{isBg ? 'Дата на събитие' : 'Event Date'}</th>
                    <th className="py-3 px-4">{isBg ? 'Стойност' : 'Contract Total'}</th>
                    <th className="py-3 px-4">{isBg ? 'Приспаднато капаро' : 'Deducted Deposit'}</th>
                    <th className="py-3 px-4">{isBg ? 'Дължим остатък' : 'Remaining Due'}</th>
                    <th className="py-3 px-4">{isBg ? 'Статус' : 'Status'}</th>
                    <th className="py-3 px-4 text-right">{isBg ? 'Действие' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{b.eventTitle}</div>
                        <div className="text-[11px] text-slate-400">{b.customerName}</div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-600">{b.eventDate}</td>
                      <td className="py-3.5 px-4 font-black text-slate-900">€{b.totalAmount}.00</td>
                      <td className="py-3.5 px-4 text-emerald-600 font-bold">
                        -€{b.depositAmount || Math.round(b.totalAmount * 0.2)}.00
                      </td>
                      <td className="py-3.5 px-4 font-black text-cyan-800">
                        €{Math.max(0, b.totalAmount - b.depositAmount)}.00
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            b.status === 'COMPLETED'
                              ? 'bg-cyan-50 text-cyan-700 border border-cyan-200'
                              : b.status === 'CONFIRMED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-700 border border-slate-200'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5 justify-end">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceBooking(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold text-cyan-700 bg-cyan-50 hover:bg-cyan-100 border border-cyan-200/60 transition cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>{isBg ? 'Преглед' : 'View'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadBookingPdf(b)}
                            title={isBg ? 'Свали официална PDF фактура' : 'Download PDF invoice'}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/60 transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>PDF</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Bottom Split: Payout Requests History & Bank Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Payout History */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">
                {isBg ? 'История на тегленията' : 'Payout Withdrawal Requests'}
              </h3>
              <span className="text-xs text-slate-500">{payouts.length} {isBg ? 'заявки' : 'requests'}</span>
            </div>

            <div className="space-y-3">
              {payouts.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  {isBg ? 'Няма предишни заявки за теглене.' : 'No payout requests recorded.'}
                </div>
              ) : (
                payouts.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-black text-slate-900 text-sm">€{p.amount.toLocaleString()}</div>
                      <div className="text-[11px] text-slate-400">
                        {isBg ? 'Заявено:' : 'Requested:'} {p.requestedAt}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate max-w-xs">{p.iban}</div>
                    </div>

                    <div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                          p.status === 'PROCESSED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : p.status === 'PENDING'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {p.status === 'PROCESSED' && <CheckCircle2 className="w-3 h-3" />}
                        {p.status === 'PENDING' && <Clock className="w-3 h-3" />}
                        {p.status === 'REJECTED' && <XCircle className="w-3 h-3" />}
                        <span>
                          {isBg
                            ? p.status === 'PROCESSED'
                              ? 'Преведено'
                              : p.status === 'PENDING'
                              ? 'В обработка'
                              : 'Отхвърлено'
                            : p.status}
                        </span>
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Bank Credentials Form */}
          <div className="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">
                {isBg ? 'Банкова сметка за получаване на преводи' : 'Payout Bank Account Details'}
              </h3>
              <p className="text-xs text-slate-500">
                {isBg
                  ? 'Вашите приходи от завършени събития се превеждат директно по посочения IBAN.'
                  : 'Funds from completed bookings are wired directly to this IBAN.'}
              </p>
            </div>

            <form onSubmit={handleSaveBank} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isBg ? 'IBAN сметка (BG или SEPA):' : 'Bank IBAN:'}
                </label>
                <input
                  type="text"
                  required
                  value={iban}
                  onChange={(e) => setIban(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isBg ? 'BIC / SWIFT код:' : 'Bank BIC / SWIFT:'}
                  </label>
                  <input
                    type="text"
                    required
                    value={bic}
                    onChange={(e) => setBic(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isBg ? 'Име на банката:' : 'Bank Name:'}
                  </label>
                  <input
                    type="text"
                    required
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isBg ? 'Титуляр на сметката:' : 'Account Holder Name:'}
                </label>
                <input
                  type="text"
                  required
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingBank}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition active:scale-95 shadow-sm cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingBank ? (isBg ? 'Запазване...' : 'Saving...') : (isBg ? 'Запази банкови данни' : 'Save Bank Details')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Payout Request Modal */}
      {isPayoutModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm"
          onClick={() => setIsPayoutModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-slate-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ArrowDownToLine className="w-5 h-5 text-emerald-600" />
                <h3 className="font-black text-slate-900 text-lg">
                  {isBg ? 'Заяви теглене към IBAN' : 'Request Bank Payout'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPayoutModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-xs">
              <div className="text-emerald-700 font-bold">
                {isBg ? 'Наличен баланс за теглене:' : 'Available Payout Balance:'}
              </div>
              <div className="text-2xl font-black text-emerald-900 mt-0.5">
                €{availableBalance.toLocaleString()}
              </div>
            </div>

            <form onSubmit={handleRequestPayout} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isBg ? 'Сума за превод (€):' : 'Amount to withdraw (€):'}
                </label>
                <input
                  type="number"
                  min={50}
                  max={availableBalance}
                  required
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-black text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <div className="font-bold text-slate-800">
                  {isBg ? 'Банков превод към:' : 'Bank transfer to:'}
                </div>
                <div>{bank.bankName} · {bank.accountHolder}</div>
                <div className="font-mono text-slate-700">{bank.iban}</div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  {isBg ? 'Бележка или референция (опционално):' : 'Reference / Note (optional):'}
                </label>
                <input
                  type="text"
                  placeholder={isBg ? 'напр. Месечен хонорар сватби' : 'e.g. Monthly wedding payout'}
                  value={payoutNote}
                  onChange={(e) => setPayoutNote(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                >
                  {isBg ? `Потвърди теглене на €${payoutAmount}` : `Confirm Withdrawal of €${payoutAmount}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </BusinessLayout>
  );
};
