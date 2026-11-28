import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BusinessOffer, PayPalCheckoutItem } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { paypalService } from '../../services/paypalService';
import { storage } from '../../services/storageService';
import {
  Banknote,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Info,
  Calendar,
  Sparkles,
  Printer,
  Check,
  Phone,
  MapPin,
  Clock,
  Receipt,
  X,
  Download,
} from 'lucide-react';
import { downloadVoucherPdf, downloadReceiptPdf } from '../../utils/pdfExport';

export interface PayPalSuccessResult {
  transactionId: string;
  orderId: string;
  captureId: string;
  paymentMethod: 'PAYPAL' | 'CARD' | 'CASH';
  fundingSource: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD' | 'CASH_ON_DELIVERY';
  totalCharged: number;
  depositAmount: number;
  grossAmount?: number;
  platformFee: number;
  netAmount?: number;
  purchaseDescription: string;
  paidAt: string;
  payerEmail: string;
  payerName: string;
  status: 'COMPLETED';
}

interface PayPalCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer?: BusinessOffer | null;
  customItem?: PayPalCheckoutItem | null;
  onSuccess: (result: PayPalSuccessResult) => void;
}

export const PayPalCheckoutModal: React.FC<PayPalCheckoutModalProps> = ({
  isOpen,
  onClose,
  offer,
  customItem,
  onSuccess,
}) => {
  const { language } = useTranslation();
  const paypalConfig = paypalService.getConfig();
  const currentUser = storage.getCurrentUser();

  const [paymentChannel, setPaymentChannel] = useState<'online' | 'cash'>('online');
  const [selectedFunding, setSelectedFunding] = useState<'paypal' | 'paylater' | 'card'>('paypal');
  const [processing, setProcessing] = useState(false);
  const [stepStatus, setStepStatus] = useState<'idle' | 'creating_order' | 'capturing_payment' | 'completed' | 'failed'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeFunding, setActiveFunding] = useState<'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD' | null>(null);
  const [paymentResult, setPaymentResult] = useState<PayPalSuccessResult | null>(null);

  // Card form state
  const [cardNumber, setCardNumber] = useState('•••• •••• •••• 4242');
  const [expiry, setExpiry] = useState('12/28');
  const [cvc, setCvc] = useState('888');
  const [postalCode, setPostalCode] = useState('1000');

  if (!isOpen || (!offer && !customItem)) return null;

  // Derive item details & purchase description
  let itemName = '';
  let itemDescription = '';
  let providerName = '';
  let providerLogo = '';
  let totalQuote = 0;
  let deposit = 0;
  let fee = 0;
  let totalCharged = 0;
  let balanceDueLater = 0;
  let eventContext = '';
  let itemCategory = '';

  if (offer) {
    itemName = `${offer.businessName} — ${offer.requestCategory}`;
    providerName = offer.businessName;
    providerLogo = offer.businessLogo;
    itemCategory = offer.requestCategory;
    totalQuote = offer.price;
    deposit = Math.round(offer.price * 0.2);
    fee = Math.round(offer.price * 0.02);
    totalCharged = deposit + fee;
    balanceDueLater = offer.price - deposit;
    eventContext = `${offer.requestEventTitle} · ${offer.requestDate} (${offer.requestCity})`;

    // Explicit purchase description for PayPal
    const servicesList = offer.includedServices && offer.includedServices.length > 0
      ? offer.includedServices.join(', ')
      : offer.description.slice(0, 80);
    itemDescription = `Eventor 20% Escrow Deposit: "${offer.requestEventTitle}" on ${offer.requestDate}. Vendor: ${offer.businessName} (${offer.requestCategory}). Services: ${servicesList}. Ref #${offer.id}`;
  } else if (customItem) {
    itemName = customItem.name;
    providerName = customItem.businessName || 'Eventor Platform';
    providerLogo = customItem.businessLogo || 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=200&auto=format&fit=crop&q=80';
    itemCategory = customItem.category || 'Subscription';
    totalQuote = customItem.totalPrice;
    deposit = customItem.depositAmount;
    fee = customItem.platformFee;
    totalCharged = deposit + fee;
    balanceDueLater = Math.max(0, totalQuote - deposit);
    eventContext = customItem.eventTitle ? `${customItem.eventTitle} · ${customItem.eventDate || ''}` : `${customItem.billingCycle || 'One-time'} Plan`;
    itemDescription = customItem.purchaseDescription;
  }

  if (paymentChannel === 'cash') {
    fee = 0;
    totalCharged = deposit;
  }

  const payerName = currentUser?.name || 'Customer';
  const payerEmail = currentUser?.email || 'client@eventor.bg';
  const initials = payerName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleExecuteCashPayment = () => {
    setProcessing(true);
    setErrorMessage(null);
    setStepStatus('creating_order');

    setTimeout(async () => {
      try {
        if (!Number.isFinite(deposit) || deposit <= 0) {
          throw new Error(language === 'bg' ? 'Невалидна сума за резервация.' : 'Invalid reservation deposit amount.');
        }

        const generatedCode = `CASH-EVT-${Date.now().toString().slice(-8)}`;
        const cashDesc =
          language === 'bg'
            ? `В брой / На място: Резервация за "${itemName}" на ${eventContext}. Изпълнител: ${providerName}`
            : `Cash on Delivery: Reservation for "${itemName}" on ${eventContext}. Vendor: ${providerName}`;

        const result: PayPalSuccessResult = {
          transactionId: generatedCode,
          orderId: `ORDER-${generatedCode}`,
          captureId: generatedCode,
          paymentMethod: 'CASH',
          fundingSource: 'CASH_ON_DELIVERY',
          totalCharged: deposit,
          depositAmount: deposit,
          grossAmount: deposit,
          platformFee: 0,
          netAmount: deposit,
          purchaseDescription: cashDesc,
          paidAt: new Date().toISOString(),
          payerEmail,
          payerName,
          status: 'COMPLETED',
        };

        await Promise.resolve(onSuccess(result));
        setStepStatus('completed');
        setPaymentResult(result);
      } catch (err: any) {
        console.error('Cash Reservation Error:', err);
        setErrorMessage(err?.message || (language === 'bg' ? 'Грешка при потвърждаване на резервацията в брой.' : 'Could not confirm cash reservation.'));
        setStepStatus('failed');
      } finally {
        setProcessing(false);
      }
    }, 500);
  };

  const handleExecutePayment = async (fundingSource: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD') => {
    setProcessing(true);
    setErrorMessage(null);
    setActiveFunding(fundingSource);

    try {
      if (fundingSource === 'CARD') {
        const isDefaultMasked = cardNumber.includes('••••');
        const digitsOnly = cardNumber.replace(/\D/g, '');
        if (!isDefaultMasked && digitsOnly.length < 13) {
          throw new Error(language === 'bg' ? 'Моля, въведете валиден номер на карта (поне 13 цифри).' : 'Please enter a valid card number.');
        }
        if (!/^\d{2}\s*\/\s*\d{2}$/.test(expiry.trim())) {
          throw new Error(language === 'bg' ? 'Невалидна дата на валидност (MM/YY).' : 'Invalid expiry date (MM/YY).');
        }
        if (!/^\d{3,4}$/.test(cvc.trim())) {
          throw new Error(language === 'bg' ? 'Невалиден CVV/CVC код (3-4 цифри).' : 'Invalid CVV/CVC code (3-4 digits).');
        }
      }

      // Step 1: PayPal Checkout Phase — Create Order with intent CAPTURE
      setStepStatus('creating_order');
      const order = await paypalService.createOrder({
        intent: 'CAPTURE',
        purchaseUnits: [
          {
            description: itemDescription,
            amount: {
              currencyCode: paypalConfig.currency,
              value: totalCharged,
              breakdown: {
                itemTotal: deposit,
                platformFee: fee,
              },
            },
          },
        ],
        payer: {
          emailAddress: payerEmail,
          name: {
            givenName: payerName.split(' ')[0] || payerName,
            surname: payerName.split(' ').slice(1).join(' ') || '',
          },
        },
      });

      // Step 2: PayPal Capture Phase — Capture authorized escrow funds
      setStepStatus('capturing_payment');
      const capture = await paypalService.captureOrder(order.id, {
        fundingSource,
        payerEmail,
        payerName,
        totalAmount: totalCharged,
        purchaseDescription: itemDescription,
      });

      const result: PayPalSuccessResult = {
        transactionId: capture.id,
        orderId: order.id,
        captureId: capture.id,
        paymentMethod: fundingSource === 'CARD' ? 'CARD' : 'PAYPAL',
        fundingSource,
        totalCharged,
        depositAmount: deposit,
        grossAmount: deposit,
        platformFee: fee,
        netAmount: deposit - fee,
        purchaseDescription: itemDescription,
        paidAt: capture.createTime,
        payerEmail: capture.payer.emailAddress,
        payerName: capture.payer.name,
        status: 'COMPLETED',
      };

      await Promise.resolve(onSuccess(result));
      setStepStatus('completed');
      setPaymentResult(result);
    } catch (err: any) {
      console.error('PayPal Checkout/Capture Error:', err);
      setErrorMessage(err?.message || 'PayPal transaction could not be completed.');
      setStepStatus('failed');
    } finally {
      setProcessing(false);
      setActiveFunding(null);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleDownloadPdf = () => {
    if (!paymentResult) return;
    if (paymentResult.paymentMethod === 'CASH') {
      downloadVoucherPdf({
        voucherCode: paymentResult.transactionId,
        paymentMethod: 'CASH',
        eventTitle: offer?.requestEventTitle || customItem?.name || 'Event Service Booking',
        eventDate: offer?.requestDate || '',
        clientName: payerName,
        clientEmail: payerEmail,
        vendorName: providerName,
        vendorCategory: itemCategory,
        totalAmount: totalQuote,
        depositAmount: deposit,
        remainingBalance: balanceDueLater,
        issuedAt: new Date().toISOString(),
      });
    } else {
      downloadReceiptPdf({
        receiptId: paymentResult.captureId,
        orderId: paymentResult.orderId,
        transactionRef: paymentResult.transactionId,
        paymentMethod: 'PAYPAL',
        payerName: payerName,
        payerEmail: payerEmail,
        vendorName: providerName,
        serviceDescription: itemDescription,
        totalCharged: paymentResult.totalCharged,
        depositAmount: paymentResult.depositAmount,
        platformFee: paymentResult.platformFee,
        paidAt: paymentResult.paidAt,
      });
    }
  };

  const handleClose = () => {
    setPaymentResult(null);
    setStepStatus('idle');
    setErrorMessage(null);
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-md overflow-y-auto"
        onClick={handleClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden my-auto flex flex-col max-h-[92vh]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div
            className={`px-5 py-4 sm:px-6 sm:py-4.5 text-white flex items-center justify-between gap-4 transition-all duration-300 shrink-0 ${
              paymentChannel === 'cash'
                ? 'bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-800'
                : 'bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-inner ${
                  paymentChannel === 'cash'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    : 'bg-white/10 text-cyan-300 border border-white/20'
                }`}
              >
                {paymentChannel === 'cash' ? (
                  <Banknote className="w-6 h-6 text-emerald-300" />
                ) : (
                  <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
                    <path
                      d="M20.2 6.5C19.5 3.3 17 1 13.1 1H4.5C3.8 1 3.2 1.5 3.1 2.2L0.1 21.2C0 21.7 0.4 22.1 0.9 22.1H6.1L7.5 13.3L7.4 13.9C7.5 13.2 8.1 12.7 8.8 12.7H11.2C15.6 12.7 19 10.9 20 5.8C20.1 5.4 20.2 5 20.2 4.6C20.3 5.3 20.3 5.9 20.2 6.5Z"
                      fill="#0079C1"
                    />
                    <path
                      d="M8.8 12.7L7.4 21.5L6.6 26.6C6.5 27.1 6.9 27.5 7.4 27.5H12C12.6 27.5 13.2 27 13.3 26.4L14.4 19.4L14.7 17.6C14.8 17 15.4 16.5 16 16.5H16.8C20.6 16.5 23.6 14.9 24.5 10.4C24.8 8.6 24.4 7.2 23.5 6.1C22.7 10.3 19.6 12.7 14.8 12.7H11.2C9.9 12.7 8.9 12.7 8.8 12.7Z"
                      fill="#00457C"
                    />
                    <path
                      d="M20.2 4.6C19.3 1.9 16.9 1 13.1 1H4.5C3.8 1 3.2 1.5 3.1 2.2L0.1 21.2C0 21.7 0.4 22.1 0.9 22.1H6.1L7.5 13.3C7.6 12.6 8.2 12.1 8.9 12.1H11.2C15.6 12.1 19 10.3 20 5.2C20.1 5 20.2 4.8 20.2 4.6Z"
                      fill="#0079C1"
                    />
                  </svg>
                )}
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-black tracking-tight text-white">
                    {paymentChannel === 'cash'
                      ? language === 'bg'
                        ? 'Плащане в брой (На място)'
                        : 'Cash Payment (In Person)'
                      : 'PayPal & Card Checkout'}
                  </h3>
                  {paymentChannel === 'cash' ? (
                    <>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30">
                        {language === 'bg' ? '0% такси' : '0% Fee'}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-teal-400/20 text-teal-200 border border-teal-400/30">
                        {language === 'bg' ? 'Директно капаро' : 'Direct Deposit'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-cyan-400/20 text-cyan-200 border border-cyan-400/30">
                        Buyer Protection
                      </span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-white/15 text-white border border-white/20 uppercase">
                        {paypalConfig.currency}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-white/70 mt-0.5">
                  {paymentChannel === 'cash'
                    ? language === 'bg'
                      ? 'Официален код за резервация и капаро на място при среща'
                      : 'Official booking voucher & direct cash settlement'
                    : 'Eventor Secure Escrow Deposit Protection'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white flex items-center justify-center transition shrink-0 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub-header Switcher Bar */}
          {!paymentResult && (
            <div className="bg-slate-100/90 border-b border-slate-200/80 p-3 sm:px-6 flex items-center justify-between gap-3 shrink-0">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:inline-block">
                {language === 'bg' ? 'Начин на плащане:' : 'Payment Method:'}
              </span>
              <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 shadow-xs w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setPaymentChannel('online')}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                    paymentChannel === 'online'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-cyan-400" />
                  <span>{language === 'bg' ? 'Онлайн с PayPal / Карта' : 'Online (PayPal / Card)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentChannel('cash')}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${
                    paymentChannel === 'cash'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Banknote className="w-4 h-4 text-emerald-300" />
                  <span>{language === 'bg' ? 'В брой (На място)' : 'Cash (In Person)'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Modal Body */}
          <div className="px-4 py-4 sm:px-6 sm:py-5 overflow-y-auto flex-1 space-y-5">
            {!paymentResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                {/* Left Column (5 cols): Purchase Description & Breakdown */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="bg-slate-50/90 rounded-3xl p-4 sm:p-5 border border-slate-200/80 space-y-3.5">
                    {/* Provider Info */}
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-200/70">
                      <img
                        src={providerLogo}
                        alt={providerName}
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-cyan-100 text-cyan-800 mb-0.5">
                          {itemCategory}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 truncate">{itemName}</h4>
                        <p className="text-[11px] text-slate-500 truncate">{eventContext}</p>
                      </div>
                    </div>

                    {/* Financial Itemization */}
                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between text-slate-500">
                        <span>{language === 'bg' ? 'Обща стойност на услугата:' : 'Total Service Quote:'}</span>
                        <span className="font-bold text-slate-800">€{totalQuote.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>
                          {customItem?.type === 'SUBSCRIPTION'
                            ? language === 'bg' ? 'Абонаментна такса:' : 'Membership Fee:'
                            : language === 'bg' ? 'Начално капаро (20%):' : 'Escrow Deposit (20%):'}
                        </span>
                        <span className="font-extrabold text-slate-900">€{deposit.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>
                          {paymentChannel === 'cash'
                            ? language === 'bg' ? 'Такса за обработка:' : 'Processing Fee:'
                            : language === 'bg' ? 'Такса сигурност и ескроу (2%):' : 'Platform Guarantee Fee (2%):'}
                        </span>
                        <span className={paymentChannel === 'cash' ? 'font-bold text-emerald-600' : 'text-slate-700'}>
                          {paymentChannel === 'cash' ? '€0.00 (0%)' : `€${fee.toFixed(2)}`}
                        </span>
                      </div>

                      <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                        <div>
                          <span className="font-extrabold text-sm text-slate-900 block">
                            {paymentChannel === 'cash'
                              ? language === 'bg' ? 'Капаро дължимо в брой:' : 'Deposit Due in Cash:'
                              : language === 'bg' ? 'Общо дължимо сега:' : 'Total Charged Now:'}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {paymentChannel === 'cash'
                              ? language === 'bg' ? 'Заплаща се директно на изпълнителя' : 'Paid in person upon meeting'
                              : language === 'bg' ? 'Включва ДДС и защита' : 'Includes escrow protection & fees'}
                          </span>
                        </div>
                        <span className={`text-2xl font-black ${paymentChannel === 'cash' ? 'text-emerald-600' : 'text-cyan-600'}`}>
                          €{totalCharged.toFixed(2)}
                        </span>
                      </div>

                      {balanceDueLater > 0 && (
                        <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/70 text-amber-900 text-[11px] leading-relaxed flex items-start gap-2">
                          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            {language === 'bg'
                              ? `Оставащият баланс от €${balanceDueLater.toFixed(2)} се заплаща на изпълнителя в деня на събитието.`
                              : `The remaining €${balanceDueLater.toFixed(2)} balance is settled directly with the vendor on the event date.`}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Trust guarantee */}
                    <div className="pt-3 border-t border-slate-200 flex items-center gap-2 text-[11px] text-slate-500">
                      {paymentChannel === 'cash' ? (
                        <>
                          <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            {language === 'bg'
                              ? 'Капарото се заплаща на място при среща с изпълнителя.'
                              : 'Deposit is paid in person upon meeting the vendor.'}
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            {language === 'bg'
                              ? 'Средствата се държат защитени в ескроу до потвърждение.'
                              : 'Funds are safeguarded in PayPal escrow until confirmation.'}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Column (7 cols): Payment Controls */}
                <div className="lg:col-span-7 space-y-3.5">
                  {/* Payer Persona Context */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center shrink-0">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-900 block truncate">{payerName}</span>
                        <span className="text-[11px] text-slate-400 block truncate">{payerEmail}</span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 shrink-0">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{language === 'bg' ? 'Проверен клиент' : 'Verified Client'}</span>
                    </span>
                  </div>

                  {/* Processing Status Banner */}
                  {processing && (
                    <div className="p-3 bg-cyan-50 rounded-2xl border border-cyan-200 text-cyan-900 text-xs flex items-center gap-3">
                      <span className="w-4 h-4 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin shrink-0" />
                      <div>
                        <span className="font-bold block">
                          {paymentChannel === 'cash'
                            ? language === 'bg' ? 'Регистриране на резервация в брой...' : 'Registering cash booking...'
                            : 'Processing PayPal transaction...'}
                        </span>
                        <span className="text-[11px] text-cyan-700">
                          {paymentChannel === 'cash'
                            ? language === 'bg' ? 'Генериране на официален ваучер и код...' : 'Generating voucher code...'
                            : 'Executing funds capture...'}
                        </span>
                      </div>
                    </div>
                  )}

                  {errorMessage && (
                    <div className="p-3 bg-red-50 rounded-2xl border border-red-200 text-red-800 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* CASH CHANNEL VIEW */}
                  {paymentChannel === 'cash' ? (
                    <div className="space-y-3">
                      {/* Cash Benefits Container */}
                      <div className="bg-emerald-50/80 border border-emerald-200 rounded-3xl p-4 space-y-3 shadow-xs">
                        <div className="flex items-center gap-2.5 text-emerald-950 font-black text-sm">
                          <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Banknote className="w-4 h-4" />
                          </div>
                          <span>{language === 'bg' ? 'Плащане на капаро в брой' : 'Cash Deposit Handover'}</span>
                        </div>

                        <p className="text-xs text-emerald-900 leading-relaxed">
                          {language === 'bg'
                            ? `Капарото от €${deposit.toFixed(2)} се заплаща директно на изпълнителя (${providerName}) при лична среща или в деня на събитието.`
                            : `The deposit of €${deposit.toFixed(2)} will be paid directly in cash to the vendor (${providerName}) in person or on the event date.`}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/80">
                          <div className="p-2.5 bg-white/90 rounded-2xl border border-emerald-100 flex items-start gap-1.5 text-[11px] text-emerald-900">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{language === 'bg' ? '0% такса за транзакция' : '0% card fee'}</span>
                          </div>
                          <div className="p-2.5 bg-white/90 rounded-2xl border border-emerald-100 flex items-start gap-1.5 text-[11px] text-emerald-900">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{language === 'bg' ? 'Официален код за резервация' : 'Official voucher code'}</span>
                          </div>
                          <div className="p-2.5 bg-white/90 rounded-2xl border border-emerald-100 flex items-start gap-1.5 text-[11px] text-emerald-900">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{language === 'bg' ? 'Блокирана дата в календара' : 'Date locked in calendar'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Cash Handover Summary Card */}
                      <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-1.5 text-xs">
                        <div className="flex justify-between text-slate-600">
                          <span>{language === 'bg' ? 'Дължимо капаро в брой:' : 'Cash Deposit Due:'}</span>
                          <span className="font-extrabold text-slate-900">€{deposit.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>{language === 'bg' ? 'Остатък в деня на събитието:' : 'Balance Due on Event Day:'}</span>
                          <span className="font-extrabold text-slate-900">€{balanceDueLater.toFixed(2)}</span>
                        </div>
                        <div className="pt-1.5 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                          <span>{language === 'bg' ? 'Обща стойност:' : 'Total Value:'}</span>
                          <span className="text-emerald-700">€{totalQuote.toFixed(2)}</span>
                        </div>
                      </div>

                      {/* Cash Submit Button */}
                      <button
                        type="button"
                        disabled={processing}
                        onClick={handleExecuteCashPayment}
                        className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2.5 transition active:scale-[0.99] cursor-pointer disabled:opacity-50"
                      >
                        {processing ? (
                          <>
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>{language === 'bg' ? 'Генериране на резервация...' : 'Generating booking...'}</span>
                          </>
                        ) : (
                          <>
                            <Banknote className="w-5 h-5" />
                            <span>
                              {language === 'bg'
                                ? `Потвърди резервация с плащане в брой (€${deposit.toFixed(2)})`
                                : `Confirm Booking with Cash (€${deposit.toFixed(2)})`}
                            </span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    /* ONLINE PAYPAL CHANNEL VIEW */
                    <div className="space-y-3">
                      {/* 1. PayPal Balance */}
                      <div
                        onClick={() => setSelectedFunding('paypal')}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          selectedFunding === 'paypal'
                            ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                            <input
                              type="radio"
                              name="funding"
                              checked={selectedFunding === 'paypal'}
                              onChange={() => setSelectedFunding('paypal')}
                              className="text-blue-600 focus:ring-blue-500"
                            />
                            <span>PayPal Wallet / Balance</span>
                          </label>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            Fast 1-Click
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={processing}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecutePayment('PAYPAL_BALANCE');
                          }}
                          className="w-full py-3 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.99] cursor-pointer"
                          style={{ backgroundColor: '#FFC439', color: '#003087' }}
                        >
                          {processing && activeFunding === 'PAYPAL_BALANCE' ? (
                            <>
                              <span className="w-4 h-4 border-2 border-[#003087] border-t-transparent rounded-full animate-spin" />
                              <span>Authorizing with PayPal...</span>
                            </>
                          ) : (
                            <>
                              <span className="font-mono font-black italic tracking-tighter">PayPal</span>
                              <span>Checkout (€{totalCharged.toFixed(2)})</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* 2. PayPal Pay Later */}
                      <div
                        onClick={() => setSelectedFunding('paylater')}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          selectedFunding === 'paylater'
                            ? 'border-blue-500 bg-blue-50/40 ring-2 ring-blue-500/20 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                            <input
                              type="radio"
                              name="funding"
                              checked={selectedFunding === 'paylater'}
                              onChange={() => setSelectedFunding('paylater')}
                              className="text-blue-600 focus:ring-blue-500"
                            />
                            <span>PayPal Pay in 4 (Interest-free)</span>
                          </label>
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                            0% APR
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mb-3 ms-5">
                          Pay 4 installments of <strong>€{(totalCharged / 4).toFixed(2)}</strong> every 2 weeks.
                        </p>

                        <button
                          type="button"
                          disabled={processing}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecutePayment('PAY_LATER');
                          }}
                          className="w-full py-2.5 px-4 rounded-xl font-extrabold text-xs text-white flex items-center justify-center gap-1.5 shadow-sm transition active:scale-[0.99] cursor-pointer"
                          style={{ backgroundColor: '#0079C1' }}
                        >
                          {processing && activeFunding === 'PAY_LATER' ? (
                            <>
                              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                              <span>Setting up Pay Later...</span>
                            </>
                          ) : (
                            <>
                              <span>Pay in 4 with</span>
                              <span className="font-mono font-black italic">PayPal</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* 3. Card via PayPal */}
                      <div
                        onClick={() => setSelectedFunding('card')}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          selectedFunding === 'card'
                            ? 'border-slate-900 bg-white ring-2 ring-slate-900/10 shadow-sm'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                            <input
                              type="radio"
                              name="funding"
                              checked={selectedFunding === 'card'}
                              onChange={() => setSelectedFunding('card')}
                              className="text-slate-900 focus:ring-slate-900"
                            />
                            <span>Debit or Credit Card</span>
                          </label>
                          <span className="text-[10px] font-bold text-slate-400">Visa · Mastercard</span>
                        </div>

                        {selectedFunding === 'card' && (
                          <div className="pt-3 mt-2 border-t border-slate-100 space-y-2.5" onClick={(e) => e.stopPropagation()}>
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="Card number (4242 •••• •••• 4242)"
                              className="w-full px-3.5 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                            />
                            <div className="grid grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={expiry}
                                onChange={(e) => setExpiry(e.target.value)}
                                placeholder="MM / YY"
                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-center"
                              />
                              <input
                                type="text"
                                value={cvc}
                                onChange={(e) => setCvc(e.target.value)}
                                placeholder="CVV"
                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-center"
                              />
                              <input
                                type="text"
                                value={postalCode}
                                onChange={(e) => setPostalCode(e.target.value)}
                                placeholder="Postal"
                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 text-center"
                              />
                            </div>
                            <button
                              type="button"
                              disabled={processing}
                              onClick={() => handleExecutePayment('CARD')}
                              className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs shadow-sm transition active:scale-[0.99] cursor-pointer"
                            >
                              {processing && activeFunding === 'CARD' ? (
                                <>
                                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block me-1.5" />
                                  <span>Processing Card via PayPal...</span>
                                </>
                              ) : (
                                <span>Pay €{totalCharged.toFixed(2)} via Card</span>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Security Footer */}
                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
                    {paymentChannel === 'cash' ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{language === 'bg' ? 'Официална Eventor гаранция. Резервацията се удостоверява с ваучер.' : 'Eventor Booking Guarantee. Reservation confirmed with voucher.'}</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                        <span>PayPal 256-Bit TLS Encryption. Payment details are processed directly by PayPal.</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Success Screen (Cash Voucher vs PayPal Official Receipt) */
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 py-2"
              >
                <div className="text-center space-y-2">
                  <div
                    className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto shadow-sm ${
                      paymentResult.paymentMethod === 'CASH'
                        ? 'bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50'
                        : 'bg-blue-100 text-blue-700 ring-8 ring-blue-50'
                    }`}
                  >
                    {paymentResult.paymentMethod === 'CASH' ? (
                      <Banknote className="w-8 h-8" />
                    ) : (
                      <CheckCircle2 className="w-8 h-8" />
                    )}
                  </div>

                  <span
                    className={`inline-block text-xs font-extrabold px-3 py-1 rounded-full ${
                      paymentResult.paymentMethod === 'CASH'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}
                  >
                    {paymentResult.paymentMethod === 'CASH'
                      ? language === 'bg' ? 'Официална резервация с плащане в брой' : 'Official Cash Booking Voucher'
                      : 'PayPal Transaction Approved & Captured'}
                  </span>

                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    {paymentResult.paymentMethod === 'CASH'
                      ? language === 'bg' ? 'Резервацията е потвърдена успешно!' : 'Cash Reservation Confirmed!'
                      : language === 'bg' ? 'Плащането е извършено успешно!' : 'Payment Completed Successfully!'}
                  </h3>

                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    {paymentResult.paymentMethod === 'CASH'
                      ? language === 'bg'
                        ? 'Датата е блокирана в графика на изпълнителя. Капарото се заплаща директно в брой при среща.'
                        : 'The date is locked in the vendor calendar. The deposit is settled in person upon meeting.'
                      : language === 'bg'
                      ? 'Вашето капаро е защитено в PayPal ескроу сметка. Резервацията е официално потвърдена.'
                      : 'Your deposit is held securely in PayPal escrow. The booking is officially confirmed.'}
                  </p>
                </div>

                {paymentResult.paymentMethod === 'CASH' ? (
                  /* Cash Voucher Card */
                  <div className="bg-emerald-50/60 border-2 border-dashed border-emerald-300 rounded-3xl p-6 font-mono text-xs space-y-4 shadow-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-emerald-700 block">EVENTOR CASH RESERVATION VOUCHER</span>
                        <strong className="text-base font-black text-emerald-950">{paymentResult.transactionId}</strong>
                      </div>
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white self-start sm:self-auto">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{language === 'bg' ? 'РЕЗЕРВИРАНО В БРОЙ' : 'CASH CONFIRMED'}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                      <div className="p-3 bg-white/80 rounded-2xl border border-emerald-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Клиент (Client):</span>
                        <span className="font-bold text-slate-900 block">{paymentResult.payerName}</span>
                        <span className="text-[11px] text-slate-500">{paymentResult.payerEmail}</span>
                      </div>
                      <div className="p-3 bg-white/80 rounded-2xl border border-emerald-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">Изпълнител (Vendor):</span>
                        <span className="font-bold text-slate-900 block">{providerName}</span>
                        <span className="text-[11px] text-slate-500">{itemCategory}</span>
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-2xl border border-emerald-200 space-y-2">
                      <span className="text-[10px] uppercase font-extrabold text-emerald-800 tracking-wider block">
                        {language === 'bg' ? 'Инструкции за плащане на капарото:' : 'Handover Instructions:'}
                      </span>
                      <ul className="text-xs text-slate-700 space-y-1.5 font-sans">
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span><strong>Стъпка 1:</strong> Свържете се с <strong>{providerName}</strong> за уточняване на детайлите и организиране на среща.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span><strong>Стъпка 2:</strong> Предайте уговореното капаро от <strong className="text-emerald-700">€{paymentResult.depositAmount.toFixed(2)}</strong> в брой срещу подписана разписка/договор.</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span><strong>Стъпка 3:</strong> Оставащият баланс от <strong>€{balanceDueLater.toFixed(2)}</strong> се изплаща в деня на събитието.</span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-emerald-200 flex justify-between items-baseline font-sans">
                      <span className="font-bold text-slate-700 text-xs">{language === 'bg' ? 'Дължимо капаро за предаване в брой:' : 'Cash Deposit Due:'}</span>
                      <span className="text-2xl font-black text-emerald-700">€{paymentResult.depositAmount.toFixed(2)}</span>
                    </div>
                  </div>
                ) : (
                  /* PayPal Official Receipt Card */
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 font-mono text-xs space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-slate-200">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">PAYPAL ESCROW TRANSACTION RECEIPT</span>
                        <strong className="text-base font-black text-slate-900">{paymentResult.transactionId}</strong>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-blue-600 text-white">CAPTURED</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Payer Account:</span>
                        <span className="font-bold text-slate-900">{paymentResult.payerEmail}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">PayPal Order ID:</span>
                        <span className="font-bold text-slate-900">{paymentResult.orderId}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Payment Date:</span>
                        <span>{new Date(paymentResult.paidAt).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">Escrow Status:</span>
                        <span className="font-bold text-emerald-600">HELD_IN_ESCROW</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline font-sans">
                      <span className="font-bold text-slate-700 text-xs">Total Amount Paid Now:</span>
                      <span className="text-2xl font-black text-cyan-600">€{paymentResult.totalCharged.toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {/* Bottom Actions */}
                <div className="flex flex-wrap justify-end gap-2.5 pt-2 pb-1">
                  <button
                    type="button"
                    onClick={handleDownloadPdf}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition cursor-pointer shadow-2xs"
                  >
                    <Download className="w-4 h-4 text-emerald-600" />
                    <span>{language === 'bg' ? 'Свали като PDF' : 'Download PDF'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintReceipt}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>{language === 'bg' ? 'Принтирай' : 'Print'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl text-xs font-bold text-white transition shadow-sm cursor-pointer ${
                      paymentResult.paymentMethod === 'CASH'
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'bg-slate-900 hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'bg' ? 'Затвори и виж резервацията' : 'Done & View Booking'}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PayPalCheckoutModal;
