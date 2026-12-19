import React, { useState, useEffect, useMemo } from 'react';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { ReviewCancellations } from '../../components/events/Cancellations';
import { storage } from '../../services/storageService';
import { Transaction } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { useToast } from '../../components/common/ToastContext';
import { downloadReceiptPdf, downloadVoucherPdf } from '../../utils/pdfExport';
import {
  Receipt,
  Search,
  Filter,
  CreditCard,
  Banknote,
  CheckCircle2,
  Clock,
  Download,
  Printer,
  Eye,
  X,
  FileText,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  User,
  Building2,
  ExternalLink,
} from 'lucide-react';

export const AdminTransactionsPage: React.FC = () => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const { showToast } = useToast();

  const [transactions, setTransactions] = useState<Transaction[]>(() => storage.getTransactions());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [activeTxModal, setActiveTxModal] = useState<Transaction | null>(null);

  useEffect(() => {
    return storage.subscribe(() => {
      setTransactions(storage.getTransactions());
    });
  }, []);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      const matchesSearch =
        searchQuery === '' ||
        tx.transactionRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.businessName && tx.businessName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        tx.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesMethod =
        selectedMethod === 'ALL' || tx.paymentMethod === selectedMethod;

      const matchesStatus =
        selectedStatus === 'ALL' || tx.status === selectedStatus;

      const matchesType =
        selectedType === 'ALL' || tx.type === selectedType;

      return matchesSearch && matchesMethod && matchesStatus && matchesType;
    });
  }, [transactions, searchQuery, selectedMethod, selectedStatus, selectedType]);

  // KPIs
  const totalVolume = transactions.reduce((sum, t) => sum + (t.status === 'COMPLETED' ? t.amount : 0), 0);
  const paypalVolume = transactions
    .filter((t) => (t.paymentMethod === 'PAYPAL' || t.paymentMethod === 'CARD') && t.status === 'COMPLETED')
    .reduce((sum, t) => sum + t.amount, 0);
  const cashVolume = transactions
    .filter((t) => t.paymentMethod === 'CASH')
    .reduce((sum, t) => sum + t.amount, 0);
  const platformFees = Math.round(paypalVolume * 0.02);

  const handleExportCsv = () => {
    const headers = ['ID', 'Date', 'Type', 'Method', 'Status', 'Amount', 'Currency', 'Customer', 'Business', 'Ref'];
    const rows = filteredTransactions.map((t) => [
      t.id,
      t.createdAt,
      t.type,
      t.paymentMethod,
      t.status,
      t.amount,
      t.currency,
      `"${t.customerName}"`,
      `"${t.businessName || 'Platform'}"`,
      t.transactionRef,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Eventor-Transactions-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(isBg ? 'Експортът на транзакции в CSV е завършен!' : 'Transactions exported to CSV successfully!', 'success');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdfForTx = (tx: Transaction) => {
    if (tx.paymentMethod === 'CASH') {
      downloadVoucherPdf({
        voucherCode: tx.transactionRef,
        paymentMethod: 'CASH',
        eventTitle: tx.description,
        eventDate: new Date(tx.createdAt).toLocaleDateString(),
        clientName: tx.customerName,
        clientEmail: tx.customerEmail,
        vendorName: tx.businessName || 'Vendor',
        vendorCategory: 'Event Service',
        totalAmount: tx.amount * 5, // approx 20%
        depositAmount: tx.amount,
        remainingBalance: tx.amount * 4,
        issuedAt: tx.createdAt,
      });
    } else {
      downloadReceiptPdf({
        receiptId: tx.id,
        transactionRef: tx.transactionRef,
        paymentMethod: tx.paymentMethod,
        payerName: tx.customerName,
        payerEmail: tx.customerEmail,
        vendorName: tx.businessName || 'Eventor Marketplace',
        serviceDescription: tx.description,
        totalCharged: tx.amount,
        depositAmount: tx.amount,
        platformFee: Math.round(tx.amount * 0.02),
        paidAt: tx.completedAt || tx.createdAt,
      });
    }
  };

  return (
    <div className="min-h-[85vh] bg-slate-50/60 py-8 px-4 sm:px-6 lg:px-8">
      {/* Transaction Details & Proof Modal */}
      {activeTxModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className={`p-5 text-white flex items-center justify-between gap-4 ${
              activeTxModal.paymentMethod === 'CASH'
                ? 'bg-gradient-to-r from-emerald-950 to-teal-800'
                : 'bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900'
            }`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                  {activeTxModal.paymentMethod === 'CASH' ? (
                    <Banknote className="w-5 h-5 text-emerald-300" />
                  ) : (
                    <CreditCard className="w-5 h-5 text-cyan-300" />
                  )}
                </div>
                <div>
                  <h3 className="font-extrabold text-base tracking-tight">
                    {isBg ? 'Детайли за транзакция' : 'Transaction Details'}
                  </h3>
                  <span className="text-xs text-white/75 font-mono">{activeTxModal.transactionRef}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTxModal(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">{isBg ? 'Вид транзакция:' : 'Type:'}</span>
                  <span className="font-bold text-slate-800">{activeTxModal.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isBg ? 'Начин на плащане:' : 'Payment Method:'}</span>
                  <span className="font-bold text-slate-800">
                    {activeTxModal.paymentMethod === 'CASH' ? 'В брой (На място)' : 'PayPal / Банкова карта'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isBg ? 'Сума:' : 'Amount:'}</span>
                  <span className="text-base font-black text-emerald-600">€{activeTxModal.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isBg ? 'Статус:' : 'Status:'}</span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    activeTxModal.status === 'COMPLETED'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {activeTxModal.status === 'COMPLETED' ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Clock className="w-3 h-3 text-amber-600" />
                    )}
                    <span>{activeTxModal.status}</span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{isBg ? 'Дата & час:' : 'Date & Time:'}</span>
                  <span className="text-slate-700">{new Date(activeTxModal.createdAt).toLocaleString()}</span>
                </div>
              </div>

              {/* Customer and Vendor */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    {isBg ? 'Платец (Клиент):' : 'Payer (Client):'}
                  </span>
                  <span className="font-extrabold text-slate-900 block">{activeTxModal.customerName}</span>
                  <span className="text-slate-500 text-[11px] truncate block">{activeTxModal.customerEmail}</span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                    {isBg ? 'Получател (Бизнес):' : 'Payee (Vendor):'}
                  </span>
                  <span className="font-extrabold text-slate-900 block">{activeTxModal.businessName || 'Eventor Platform'}</span>
                  <span className="text-slate-500 text-[11px] block">{isBg ? 'Изпълнител' : 'Vendor'}</span>
                </div>
              </div>

              {/* Description */}
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  {isBg ? 'Описателно основание:' : 'Description:'}
                </span>
                <p className="text-slate-700">{activeTxModal.description}</p>
                {activeTxModal.notes && (
                  <p className="text-emerald-800 text-[11px] mt-1.5 pt-1.5 border-t border-slate-200 font-medium">
                    {isBg ? 'Бележка от клиент:' : 'Customer Note:'} {activeTxModal.notes}
                  </p>
                )}
              </div>

              {/* Proof / Receipt Preview (for Cash payments) */}
              {activeTxModal.receiptUrl ? (
                <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-emerald-700" />
                      <span>{isBg ? 'Доказателство за плащане (Касова бележка)' : 'Payment Receipt Proof'}</span>
                    </span>
                    <a
                      href={activeTxModal.receiptUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-emerald-700 hover:underline flex items-center gap-1"
                    >
                      <span>{isBg ? 'Отвори оригинала' : 'Open full'}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <div className="rounded-xl overflow-hidden border border-emerald-300 max-h-56 bg-white flex items-center justify-center">
                    <img
                      src={activeTxModal.receiptUrl}
                      alt="Receipt Proof"
                      className="w-full h-full object-contain max-h-56"
                    />
                  </div>
                </div>
              ) : activeTxModal.paymentMethod === 'CASH' ? (
                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {isBg
                      ? 'Очаква се клиентът да прикачи касова бележка при физическото предаване на капарото.'
                      : 'Waiting for customer to attach receipt upon cash handover.'}
                  </span>
                </div>
              ) : null}

              {/* Modal Actions */}
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPdfForTx(activeTxModal)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isBg ? 'Свали PDF' : 'Download PDF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTxModal(null)}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 transition cursor-pointer"
                >
                  {isBg ? 'Затвори' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full lg:w-72 shrink-0">
          <AdminSidebar />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-xs">
                  <Receipt className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                    {isBg ? 'Транзакции & Плащания' : 'Transactions & Payments'}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-500">
                    {isBg
                      ? 'Централизиран мониторинг на всички постъпили плащания през PayPal, карти и в брой (капаро).'
                      : 'Global oversight of all platform transactions, PayPal deposits, and cash vouchers.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-2xs transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-slate-500" />
                <span>{isBg ? 'Експорт в CSV' : 'Export CSV'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-2xs transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-slate-500" />
                <span>{isBg ? 'Принтирай' : 'Print'}</span>
              </button>
            </div>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {isBg ? 'Общ обем плащания' : 'Total Volume'}
                </span>
                <div className="w-8 h-8 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">€{totalVolume.toFixed(2)}</div>
              <span className="text-2xs text-slate-400 mt-1 block">
                {transactions.length} {isBg ? 'общо регистрирани' : 'total operations'}
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {isBg ? 'През PayPal / Карти' : 'PayPal / Cards'}
                </span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-blue-700 font-mono">€{paypalVolume.toFixed(2)}</div>
              <span className="text-2xs text-emerald-600 font-bold mt-1 block">
                {isBg ? 'PayPal' : 'PayPal'}
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {isBg ? 'В брой (На място)' : 'Cash in Person'}
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <Banknote className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-700 font-mono">€{cashVolume.toFixed(2)}</div>
              <span className="text-2xs text-slate-400 mt-1 block">
                {isBg ? '0% платформена такса' : '0% commission'}
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {isBg ? 'Приходи от такси' : 'Platform Revenue'}
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-amber-700 font-mono">€{platformFees.toFixed(2)}</div>
              <span className="text-2xs text-slate-400 mt-1 block">
                {isBg ? '2% комисионна' : '2% fee cut'}
              </span>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder={
                    isBg
                      ? 'Търси по реф. номер, клиент, изпълнител или описание...'
                      : 'Search by reference ID, client, vendor, or note...'
                  }
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 transition-all"
                />
              </div>

              {/* Method filter */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl overflow-x-auto">
                {[
                  { id: 'ALL', label: isBg ? 'Всички' : 'All' },
                  { id: 'PAYPAL', label: 'PayPal' },
                  { id: 'CARD', label: isBg ? 'Карта' : 'Card' },
                  { id: 'CASH', label: isBg ? 'В брой' : 'Cash' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSelectedMethod(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
                      selectedMethod === tab.id
                        ? 'bg-white text-slate-900 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Subfilters */}
            <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-bold">{isBg ? 'Статус:' : 'Status:'}</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                >
                  <option value="ALL">{isBg ? 'Всички статуси' : 'All Statuses'}</option>
                  <option value="COMPLETED">{isBg ? 'Завършени (Completed)' : 'Completed'}</option>
                  <option value="PENDING">{isBg ? 'Чакащи (Pending)' : 'Pending'}</option>
                  <option value="REFUNDED">{isBg ? 'Възстановени (Refunded)' : 'Refunded'}</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 font-bold">{isBg ? 'Тип:' : 'Type:'}</span>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-slate-50 border border-slate-200 rounded-xl font-medium focus:outline-none"
                >
                  <option value="ALL">{isBg ? 'Всички типове' : 'All Types'}</option>
                  <option value="DEPOSIT">{isBg ? 'Капаро (Deposit)' : 'Deposit'}</option>
                  <option value="FINAL_PAYMENT">{isBg ? 'Окончателно плащане' : 'Final Payment'}</option>
                  <option value="SUBSCRIPTION">{isBg ? 'Абонамент (Subscription)' : 'Subscription'}</option>
                </select>
              </div>

              <span className="text-slate-400 text-[11px] ml-auto">
                {isBg ? 'Намерени' : 'Showing'} <strong>{filteredTransactions.length}</strong> {isBg ? 'записа' : 'records'}
              </span>
            </div>
          </div>

          <ReviewCancellations/>
          {/* Transactions Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 text-slate-500 font-extrabold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3.5 px-4">{isBg ? 'Реф. номер' : 'Reference / Ref'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Клиент (Payer)' : 'Customer (Payer)'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Изпълнител' : 'Vendor (Payee)'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Метод' : 'Method'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Сума' : 'Amount'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Доказателство' : 'Proof / Receipt'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Статус' : 'Status'}</th>
                    <th className="py-3.5 px-4">{isBg ? 'Дата' : 'Date'}</th>
                    <th className="py-3.5 px-4 text-right">{isBg ? 'Действия' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400">
                        <Receipt className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                        <span>{isBg ? 'Няма намерени транзакции по зададените критерии.' : 'No transactions found.'}</span>
                      </td>
                    </tr>
                  ) : (
                    filteredTransactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-slate-50/70 transition">
                        {/* Ref */}
                        <td className="py-3 px-4 font-mono font-bold text-slate-900">
                          <button
                            type="button"
                            onClick={() => setActiveTxModal(tx)}
                            className="text-cyan-700 hover:underline cursor-pointer"
                          >
                            {tx.transactionRef}
                          </button>
                        </td>

                        {/* Customer */}
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{tx.customerName}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[130px]">{tx.customerEmail}</div>
                        </td>

                        {/* Vendor */}
                        <td className="py-3 px-4 font-bold text-slate-800">
                          {tx.businessName || 'Platform'}
                        </td>

                        {/* Method */}
                        <td className="py-3 px-4">
                          {tx.paymentMethod === 'CASH' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <Banknote className="w-3 h-3 text-emerald-600" />
                              <span>{isBg ? 'В брой' : 'Cash'}</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              <CreditCard className="w-3 h-3 text-blue-600" />
                              <span>{tx.paymentMethod === 'CARD' ? (isBg ? 'Карта' : 'Card') : 'PayPal'}</span>
                            </span>
                          )}
                        </td>

                        {/* Amount */}
                        <td className="py-3 px-4 font-black font-mono text-slate-900">
                          €{tx.amount.toFixed(2)}
                        </td>

                        {/* Proof / Receipt */}
                        <td className="py-3 px-4">
                          {tx.receiptUrl ? (
                            <button
                              type="button"
                              onClick={() => setActiveTxModal(tx)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition cursor-pointer"
                            >
                              <FileText className="w-3 h-3" />
                              <span>{isBg ? 'Виж бележка' : 'View Receipt'}</span>
                            </button>
                          ) : tx.paymentMethod === 'CASH' ? (
                            <span className="text-[11px] text-slate-400 italic">
                              {isBg ? 'Очаква се' : 'Pending'}
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              {isBg ? 'Електронен' : 'Electronic'}
                            </span>
                          )}
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            tx.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {tx.status === 'COMPLETED' ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Clock className="w-3 h-3 text-amber-600" />
                            )}
                            <span>{tx.status}</span>
                          </span>
                        </td>

                        {/* Date */}
                        <td className="py-3 px-4 text-slate-500 text-[11px]">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>

                        {/* Actions */}
                        <td className="py-3 px-4 text-right space-x-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadPdfForTx(tx)}
                            title={isBg ? 'Свали PDF разписка' : 'Download PDF Receipt'}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-600" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveTxModal(tx)}
                            title={isBg ? 'Преглед' : 'View Details'}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-cyan-600" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminTransactionsPage;
