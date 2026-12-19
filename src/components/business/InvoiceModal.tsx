import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Booking, Business } from '../../types';
import { storage } from '../../services/storageService';
import { useTranslation } from '../../i18n/LanguageContext';
import { X, Printer, Download, ShieldCheck, CheckCircle2, FileText, Building2, Banknote } from 'lucide-react';
import { downloadInvoicePdf } from '../../utils/pdfExport';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, booking }) => {
  const { isBg } = useTranslation();
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !booking) return null;

  const currentBiz: Business = storage.getActiveBusiness();

  const bank = storage.getBankDetails(booking.businessId);

  const invoiceNumber = `INV-2026-${booking.id.replace(/\D/g, '').slice(-4) || '8412'}`;
  const issueDate = booking.createdAt || new Date().toISOString().split('T')[0];
  const total = booking.totalAmount || 1850;
  const deposit = booking.depositAmount || Math.round(total * 0.2);
  const platformFee = booking.platformFee || Math.round(total * 0.05);
  const remainingDue = total - deposit;
  const netEarnings = total - platformFee;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    downloadInvoicePdf({
      invoiceNumber,
      issueDate,
      vendorName: currentBiz.name,
      vendorCity: currentBiz.city,
      vendorIban: bank.iban,
      vendorBic: bank.bic,
      vendorBankName: bank.bankName,
      clientName: booking.customerName,
      clientEmail: booking.customerEmail,
      eventTitle: booking.eventTitle,
      eventDate: booking.eventDate,
      serviceSummary: booking.serviceSummary,
      totalAmount: total,
      depositAmount: deposit,
      platformFee,
      remainingDue,
      paymentMethod: booking.paymentMethod || 'PAYPAL',
      depositStatus: booking.depositStatus,
      transactionRef: booking.paypalTransactionId,
    });
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-2xl my-8 bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Top Actions */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-600" />
              <span className="font-extrabold text-sm text-slate-800">
                {isBg ? 'Фактура / Проформа за резервация' : 'Booking Invoice / Statement'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-2xs transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isBg ? 'Свали PDF' : 'Download PDF'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-2xs transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isBg ? 'Принтирай' : 'Print'}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Printable Invoice Document Sheet */}
          <div ref={printRef} className="p-8 sm:p-10 space-y-8 bg-white text-slate-900">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-9 h-9 rounded-xl bg-cyan-600 text-white flex items-center justify-center font-black text-lg">
                    E
                  </div>
                  <span className="text-xl font-black tracking-tight text-slate-900">
                    EVENTOR
                  </span>
                </div>
                <p className="text-xs text-slate-500 max-w-xs">
                  {isBg ? 'Официална платформа за сватби и събития в България' : 'Official Bulgarian Event & Wedding Marketplace'}
                </p>
              </div>

              <div className="sm:text-right">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isBg ? 'PayPal' : 'PayPal'}</span>
                </span>
                <div className="text-lg font-black text-slate-900">{invoiceNumber}</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {isBg ? 'Дата на издаване:' : 'Issue Date:'} {issueDate}
                </div>
              </div>
            </div>

            {/* Issuer & Recipient Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                  {isBg ? 'Изпълнител (Доставчик):' : 'Vendor (Supplier):'}
                </div>
                <div className="font-bold text-sm text-slate-900">{currentBiz.name}</div>
                <div className="text-slate-600">ЕИК / BULSTAT: BG204891823</div>
                <div className="text-slate-600">
                  {isBg ? 'Град:' : 'City:'} {currentBiz.city || 'София'}
                </div>
                <div className="text-slate-600">IBAN: {bank.iban}</div>
                <div className="text-slate-600">BIC: {bank.bic} ({bank.bankName})</div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                <div className="font-extrabold text-[11px] uppercase tracking-wider text-slate-400 mb-1">
                  {isBg ? 'Клиент (Получател):' : 'Client (Recipient):'}
                </div>
                <div className="font-bold text-sm text-slate-900">{booking.customerName}</div>
                <div className="text-slate-600">{booking.customerEmail}</div>
                <div className="text-slate-600 font-medium">
                  {isBg ? 'Събитие:' : 'Event:'} {booking.eventTitle}
                </div>
                <div className="text-slate-600">
                  {isBg ? 'Дата на провеждане:' : 'Event Date:'} {booking.eventDate}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-extrabold">
                  <tr>
                    <th className="p-3.5">{isBg ? 'Описание на услугата' : 'Service Description'}</th>
                    <th className="p-3.5 text-center">{isBg ? 'Кол.' : 'Qty'}</th>
                    <th className="p-3.5 text-right">{isBg ? 'Сума (€)' : 'Amount (€)'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  <tr>
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">
                        {booking.serviceSummary || (isBg ? 'Пълен пакет заснемане и обслужване' : 'Full Event Service Package')}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {booking.eventTitle} · {booking.eventDate}
                      </div>
                    </td>
                    <td className="p-3.5 text-center">1</td>
                    <td className="p-3.5 text-right font-bold text-slate-900">€{total}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Totals & Breakdown */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pt-2">
              <div className="text-xs text-slate-500 max-w-xs space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-emerald-700">
                  {booking.paymentMethod === 'CASH' ? (
                    <>
                      <Banknote className="w-4 h-4 text-emerald-600" />
                      <span>{isBg ? 'Плащане в брой (На място)' : 'Cash Settlement (In Person)'}</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      <span>{isBg ? 'Плащане през PayPal' : 'PayPal payment'}</span>
                    </>
                  )}
                </div>
                <p>
                  {booking.paymentMethod === 'CASH'
                    ? (isBg
                        ? 'Капарото и остатъкът се заплащат директно на изпълнителя срещу разписка/договор.'
                        : 'Deposit and balance are settled in person directly with the vendor.')
                    : (isBg
                        ? 'При онлайн резервация плащате веднага през PayPal 20% капаро и 2% такса върху общата цена. Останалите 80% се плащат директно на изпълнителя.'
                        : 'Online checkout charges a 20% deposit plus a 2% fee on the total price via PayPal immediately. Pay the remaining 80% directly to the vendor.')}
                </p>
              </div>

              <div className="w-full sm:w-64 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>{isBg ? 'Начин на плащане:' : 'Payment Method:'}</span>
                  <span className="font-bold text-slate-900">
                    {booking.paymentMethod === 'CASH'
                      ? (isBg ? 'В брой (на място)' : 'Cash in Person')
                      : 'PayPal / Карта'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{isBg ? 'Обща стойност:' : 'Total Value:'}</span>
                  <span className="font-bold text-slate-900">€{total}</span>
                </div>
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>{isBg ? 'Капаро (20%):' : 'Deposit (20%):'}</span>
                  <span>-€{deposit}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{isBg ? 'Такса платформа:' : 'Platform Fee:'}</span>
                  <span>€{platformFee}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 flex justify-between text-sm font-black text-slate-900">
                  <span>{isBg ? 'Дължим остатък в деня:' : 'Due on Event Day:'}</span>
                  <span className="text-cyan-700">€{remainingDue}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
