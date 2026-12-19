import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BusinessOffer, PayPalCheckoutItem } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  paypalService,
  type CreateOrderInput,
  type PayPalCapture,
  type PaymentMode,
} from '../../services/paypalService';
import {
  calculateDepositQuote,
  calculateQuoteForCheckoutItem,
  formatMoney,
  roundMoney,
  type PaymentQuote,
} from '../../services/payments/pricing';
import { PaymentError, normalizePaymentError, type PaymentErrorCode } from '../../services/payments/errors';
import { storage } from '../../services/storageService';
import { app } from '../../services/firebase';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import {
  Banknote,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Info,
  Receipt,
  X,
  Download,
  Printer,
  FlaskConical,
  Lock,
  Check,
  AlertTriangle,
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
  /** 'DEMO' means simulated in demo mode — no real money moved. */
  status: 'COMPLETED' | 'PENDING' | 'DEMO';
  isDemo: boolean;
  mode: PaymentMode;
}

interface PayPalCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  offer?: BusinessOffer | null;
  customItem?: PayPalCheckoutItem | null;
  onSuccess: (result: PayPalSuccessResult) => void | Promise<void>;
}

type FundingSource = 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD';

type StepStatus = 'idle' | 'creating_order' | 'awaiting_approval' | 'capturing' | 'completed' | 'failed';
type SdkStatus = 'idle' | 'loading' | 'ready' | 'unavailable';

const ERROR_MESSAGES: Record<PaymentErrorCode, [string, string]> = {
  VALIDATION: ['Невалидни данни за плащането. Презаредете страницата и опитайте отново.', 'Invalid payment details. Please refresh and try again.'],
  CONFIG: ['Плащането не е конфигурирано правилно. Свържете се с поддръжката.', 'Payments are not configured correctly. Please contact support.'],
  AUTH: ['Моля, влезте в профила си, за да завършите плащането.', 'Please sign in to your account to complete the payment.'],
  NETWORK: ['Проблем с връзката. Проверете интернета и опитайте отново.', 'Connection problem. Check your network and try again.'],
  TIMEOUT: ['Заявката за плащане изтече. Опитайте отново — няма да бъдете таксувани двойно.', 'The payment request timed out. Please retry — you will not be charged twice.'],
  DECLINED: ['Плащането беше отказано. Опитайте с друг метод или се свържете с банката си.', 'The payment was declined. Try another method or contact your bank.'],
  SERVER: ['Платежната услуга е временно недостъпна. Опитайте отново след малко.', 'The payment service is temporarily unavailable. Please try again shortly.'],
  CANCELLED: ['Плащането беше прекъснато. Можете да опитате отново.', 'The payment was cancelled. You can try again.'],
  UNKNOWN: ['Възникна неочаквана грешка при плащането. Опитайте отново.', 'An unexpected payment error occurred. Please try again.'],
};

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export const PayPalCheckoutModal: React.FC<PayPalCheckoutModalProps> = ({
  isOpen,
  onClose,
  offer,
  customItem,
  onSuccess,
}) => {
  const { language } = useTranslation();
  const isBg = language === 'bg';
  const t = useCallback((bg: string, en: string) => (isBg ? bg : en), [isBg]);

  const paypalConfig = paypalService.getConfig();
  const isLive = paypalConfig.mode === 'live';
  const currentUser = storage.getCurrentUser();
  const currency = paypalConfig.currency;

  const [channel, setChannel] = useState<'online' | 'cash'>('online');
  const [selectedFunding, setSelectedFunding] = useState<FundingSource>('PAYPAL_BALANCE');
  const [processing, setProcessing] = useState(false);
  const [step, setStep] = useState<StepStatus>('idle');
  const [error, setError] = useState<PaymentError | null>(null);
  const [result, setResult] = useState<PayPalSuccessResult | null>(null);
  const [persistWarning, setPersistWarning] = useState<string | null>(null);
  const [sdkStatus, setSdkStatus] = useState<SdkStatus>('idle');
  const [expires,setExpires]=useState(0);
  const [clock,setClock]=useState(Date.now);
  useEffect(()=>{
    if(!expires || !isOpen || result) return;
    const timer=setInterval(()=>{
      setClock(Date.now());
      if(Date.now()>=expires) clearInterval(timer);
    },1000);
    return ()=>clearInterval(timer);
  },[expires,isOpen,result]);
  const seconds=Math.max(0,Math.ceil((expires-clock)/1000));

  const submittingRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const paypalButtonsRef = useRef<HTMLDivElement>(null);

  const payerName = currentUser?.name || t('Клиент', 'Customer');
  const payerEmail = currentUser?.email || 'client@eventor.bg';

  // Canonical quote — recomputed from trusted prices, never from display hints.
  const quoteState = useMemo((): { quote: PaymentQuote | null; error: PaymentError | null } => {
    try {
      if (offer) {
        return { quote: calculateDepositQuote(offer.price, { channel, currency }), error: null };
      }
      if (customItem) {
        return { quote: calculateQuoteForCheckoutItem(customItem, channel, currency), error: null };
      }
      return { quote: null, error: new PaymentError('VALIDATION', 'No checkout item provided.') };
    } catch (err) {
      return { quote: null, error: normalizePaymentError(err) };
    }
  }, [offer, customItem, channel, currency]);

  const quote = quoteState.error ? null : quoteState.quote;

  const item = useMemo(() => {
    if (offer) {
      const servicesList =
        offer.includedServices && offer.includedServices.length > 0
          ? offer.includedServices.join(', ')
          : offer.description.slice(0, 80);
      return {
        name: `${offer.businessName} — ${offer.requestCategory}`,
        providerName: offer.businessName,
        providerLogo: offer.businessLogo,
        category: offer.requestCategory,
        context: `${offer.requestEventTitle} · ${offer.requestDate} (${offer.requestCity})`,
        description: `Eventor 20% Deposit: "${offer.requestEventTitle}" on ${offer.requestDate}. Vendor: ${offer.businessName} (${offer.requestCategory}). Services: ${servicesList}. Ref #${offer.id}`,
        itemType: 'OFFER_DEPOSIT' as const,
        referenceId: offer.id,
      };
    }
    if (customItem) {
      return {
        name: customItem.name,
        providerName: customItem.businessName || 'Eventor Platform',
        providerLogo:
          customItem.businessLogo ||
          'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=200&auto=format&fit=crop&q=80',
        category: customItem.category || 'Subscription',
        context: customItem.eventTitle
          ? `${customItem.eventTitle} · ${customItem.eventDate || ''}`
          : `${customItem.billingCycle || 'One-time'} Plan`,
        description: customItem.purchaseDescription,
        itemType: customItem.type,
        referenceId: customItem.id,
      };
    }
    return null;
  }, [offer, customItem]);

  const resetTransientState = useCallback(() => {
    setExpires(0);
    setChannel('online');
    setSelectedFunding('PAYPAL_BALANCE');
    setProcessing(false);
    setStep('idle');
    setError(null);
    setResult(null);
    setPersistWarning(null);
    setSdkStatus('idle');
    submittingRef.current = false;
  }, []);

  const handleClose = useCallback(() => {
    if (submittingRef.current || processing) return;
    resetTransientState();
    onClose();
  }, [processing, resetTransientState, onClose]);

  const closeRef = useRef(handleClose);
  closeRef.current = handleClose;

  // Reset when parent closes the modal.
  useEffect(() => {
    if (!isOpen) {
      resetTransientState();
    }
  }, [isOpen, resetTransientState]);

  // Escape to close, focus trap, body scroll lock.
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => dialogRef.current?.focus(), 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [isOpen]);

  const buildCreateOrderInput = useCallback((): CreateOrderInput | null => {
    if (!quote || !item) return null;
    return {
      itemType: item.itemType,
      referenceId: item.referenceId,
      businessId: customItem?.businessId,
      eventId: customItem?.eventId,
      billingCycle: customItem?.billingCycle,
      description: item.description,
      quote,
      customer: {
        ...(currentUser?.id ? { id: currentUser.id } : {}),
        ...(currentUser?.email ? { email: currentUser.email } : {}),
        ...(currentUser?.name ? { name: currentUser.name } : {}),
      },
    };
  }, [quote, item, customItem, currentUser?.id, currentUser?.email, currentUser?.name]);

  // Latest values for async SDK callbacks (avoids re-creating PayPal buttons).
  const liveContextRef = useRef<{
    quote: PaymentQuote | null;
    input: CreateOrderInput | null;
    description: string;
    payerName: string;
    payerEmail: string;
  }>({ quote: null, input: null, description: '', payerName: '', payerEmail: '' });
  liveContextRef.current = {
    quote,
    input: buildCreateOrderInput(),
    description: item?.description || '',
    payerName,
    payerEmail,
  };

  const describeError = useCallback(
    (err: PaymentError): string => {
      const [bg, en] = ERROR_MESSAGES[err.code] ?? ERROR_MESSAGES.UNKNOWN;
      return isBg ? bg : en;
    },
    [isBg],
  );

  const handleFailure = useCallback((raw: unknown) => {
    const normalized = normalizePaymentError(raw);
    if (normalized.code === 'CANCELLED') {
      setError(normalized);
      setStep('idle');
      return;
    }
    setError(normalized);
    setStep('failed');
  }, []);

  const finalizeSuccess = useCallback(
    async (paymentResult: PayPalSuccessResult) => {
      setResult(paymentResult);
      setStep('completed');
      // Sandbox exercises the API without mutating application records.
      if (isLive && paymentResult.isDemo) return;
      if (isLive && paymentResult.paymentMethod==='CASH' && paypalConfig.environment==='production') return;
      try {
        await Promise.resolve(onSuccess(paymentResult));
      } catch (err) {
        console.error('Payment succeeded but booking persistence failed:', err);
        setPersistWarning(
          t(
            `Плащането е потвърдено (реф. ${paymentResult.captureId}), но записът на резервацията не успя. Запазете референцията и се свържете с поддръжката.`,
            `Payment was confirmed (ref ${paymentResult.captureId}), but saving the booking failed. Keep this reference and contact support.`,
          ),
        );
      }
    },
    [onSuccess, t, isLive,paypalConfig.environment],
  );

  const buildOnlineResult = useCallback(
    (capture: PayPalCapture, fallbackDescription: string, payer: { email: string; name: string }): PayPalSuccessResult | null => {
      if (!quote) return null;
      const isDemo = capture.mode === 'demo' || capture.status === 'DEMO';
      return {
        transactionId: capture.id,
        orderId: capture.orderId,
        captureId: capture.id,
        paymentMethod: capture.fundingSource === 'CARD' ? 'CARD' : 'PAYPAL',
        fundingSource: capture.fundingSource,
        totalCharged: quote.totalCharged,
        depositAmount: quote.depositAmount,
        grossAmount: quote.depositAmount,
        platformFee: quote.platformFee,
        netAmount: roundMoney(quote.depositAmount - quote.platformFee),
        purchaseDescription: capture.purchaseDescription || fallbackDescription,
        paidAt: capture.createTime,
        payerEmail: capture.payer.emailAddress || payer.email,
        payerName: capture.payer.name || payer.name,
        status: isDemo ? 'DEMO' : 'COMPLETED',
        isDemo,
        mode: capture.mode,
      };
    },
    [quote],
  );

  const handleCashReservation = useCallback(async () => {
    if (!quote || !item || submittingRef.current) return;
    submittingRef.current = true;
    setProcessing(true);
    setError(null);
    setPersistWarning(null);
    setResult(null);
    setStep('creating_order');

    try {
      await sleep(200);
      const randomPart =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase()
          : Math.random().toString(36).slice(2, 10).toUpperCase();
      let code = `CASH-EVT-${randomPart}`;
      if (isLive && paypalConfig.environment==='production') {
        const input = buildCreateOrderInput();
        if (!input || input.itemType==='SUBSCRIPTION') throw new PaymentError('VALIDATION','Invalid checkout.');
        const {totalPrice,depositAmount,platformFee,totalCharged}=calculateDepositQuote(quote.totalPrice);
        const reserve = httpsCallable<unknown,string>(getFunctions(app,'europe-west1'),'reserveCash');
        code = (await reserve({
          itemType:input.itemType,referenceId:input.referenceId,businessId:input.businessId || '',eventId:input.eventId || '',
          currency,amount:{totalPrice,depositAmount,platformFee,totalCharged},
        })).data;
      }
      const description = t(
        `В брой / На място: Резервация за "${item.name}" (${item.context}). Изпълнител: ${item.providerName}`,
        `Cash on Delivery: Reservation for "${item.name}" (${item.context}). Vendor: ${item.providerName}`,
      );

      const cashResult: PayPalSuccessResult = {
        transactionId: code,
        orderId: `ORDER-${code}`,
        captureId: code,
        paymentMethod: 'CASH',
        fundingSource: 'CASH_ON_DELIVERY',
        totalCharged: quote.totalCharged,
        depositAmount: quote.depositAmount,
        grossAmount: quote.depositAmount,
        platformFee: 0,
        netAmount: quote.depositAmount,
        purchaseDescription: description,
        paidAt: new Date().toISOString(),
        payerEmail,
        payerName,
        status: 'PENDING',
        isDemo: false,
        mode: paypalConfig.mode,
      };

      await finalizeSuccess(cashResult);
    } catch (err) {
      handleFailure(err);
    } finally {
      setProcessing(false);
      submittingRef.current = false;
    }
  }, [quote, item, t, payerEmail, payerName, paypalConfig.mode, paypalConfig.environment, isLive, currency, buildCreateOrderInput,finalizeSuccess, handleFailure]);

  const handleDemoOnlinePayment = useCallback(
    async (fundingSource: FundingSource) => {
      if (!quote || !item || submittingRef.current) return;
      if (isLive) {
        handleFailure(new PaymentError('CONFIG', 'Demo checkout is disabled in live mode.'));
        return;
      }
      submittingRef.current = true;
      setProcessing(true);
      setError(null);
      setPersistWarning(null);
      setResult(null);

      try {
        setStep('creating_order');
        const input = buildCreateOrderInput();
        if (!input) throw new PaymentError('VALIDATION', 'Missing checkout quote.');
        const order = await paypalService.createOrder(input);

        setStep('capturing');
        const capture = await paypalService.captureOrder(order.id, {
          expectedAmount: quote.totalCharged,
          currency: quote.currency,
          fundingSource,
          payer: { email: payerEmail, name: payerName },
          purchaseDescription: item.description,
        });

        const paymentResult = buildOnlineResult(capture, item.description, { email: payerEmail, name: payerName });
        if (!paymentResult) throw new PaymentError('UNKNOWN', 'Could not build payment result.');
        await finalizeSuccess(paymentResult);
      } catch (err) {
        handleFailure(err);
      } finally {
        setProcessing(false);
        submittingRef.current = false;
      }
    },
    [
      quote,
      item,
      isLive,
      buildCreateOrderInput,
      payerEmail,
      payerName,
      buildOnlineResult,
      finalizeSuccess,
      handleFailure,
    ],
  );

  const handleLiveCapture = useCallback(
    async (orderId: string) => {
      const ctx = liveContextRef.current;
      if (!ctx.quote) return;
      try {
        const capture = await paypalService.captureOrder(orderId, {
          ...ctx.input,
          expectedAmount: ctx.quote.totalCharged,
          currency: ctx.quote.currency,
          payer: { email: ctx.payerEmail, name: ctx.payerName },
          purchaseDescription: ctx.description,
        });
        const paymentResult = buildOnlineResult(capture, ctx.description, {
          email: ctx.payerEmail,
          name: ctx.payerName,
        });
        if (!paymentResult) throw new PaymentError('UNKNOWN', 'Could not build payment result.');
        await finalizeSuccess(paymentResult);
      } catch (err) {
        handleFailure(err);
      } finally {
        submittingRef.current = false;
        setProcessing(false);
      }
    },
    [buildOnlineResult, finalizeSuccess, handleFailure],
  );

  // Load PayPal JS SDK for live online payments.
  useEffect(() => {
    if (!isOpen || !isLive || channel !== 'online' || !!result) return;
    let cancelled = false;
    setSdkStatus('loading');
    paypalService
      .loadSdk()
      .then((ok) => {
        if (cancelled) return;
        setSdkStatus(ok ? 'ready' : 'unavailable');
      })
      .catch(() => {
        if (!cancelled) setSdkStatus('unavailable');
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, isLive, channel, result]);

  // Render hosted PayPal buttons once the SDK is ready (live mode only).
  useEffect(() => {
    if (!isOpen || !isLive || channel !== 'online' || result || sdkStatus !== 'ready') return;
    const container = paypalButtonsRef.current;
    const paypal = (window as any).paypal;
    if (!container || !paypal?.Buttons) {
      setSdkStatus('unavailable');
      return;
    }

    let buttonsInstance: any = null;
    let cancelled = false;

    try {
      container.innerHTML = '';
      buttonsInstance = paypal.Buttons({
        style: { layout: 'vertical', shape: 'pill', color: 'gold', label: 'paypal', height: 48, tagline: false },
        createOrder: async () => {
          if (submittingRef.current) {
            throw new Error('A payment is already in progress.');
          }
          const ctx = liveContextRef.current;
          if (!ctx.input) throw new Error('Missing checkout quote.');
          submittingRef.current = true;
          setProcessing(true);
          setError(null);
          setPersistWarning(null);
          setResult(null);
          setStep('creating_order');
          try {
            const order = await paypalService.createOrder(ctx.input);
            if (ctx.input.itemType!=='SUBSCRIPTION' && order.expires) {
              setClock(Date.now());setExpires(order.expires);
            }
            setStep('awaiting_approval');
            // Release the local lock while PayPal's hosted window handles approval;
            // onApprove re-acquires it before capturing.
            submittingRef.current = false;
            setProcessing(false);
            return order.id;
          } catch (err) {
            submittingRef.current = false;
            setProcessing(false);
            handleFailure(err);
            throw err;
          }
        },
        onApprove: async (data: { orderID: string }) => {
          if (submittingRef.current) return;
          submittingRef.current = true;
          setProcessing(true);
          setError(null);
          setStep('capturing');
          await handleLiveCapture(data.orderID);
        },
        onCancel: () => {
          submittingRef.current = false;
          setProcessing(false);
          setStep('idle');
          setError(new PaymentError('CANCELLED', 'Payment cancelled by customer.'));
        },
        onError: (sdkError: unknown) => {
          submittingRef.current = false;
          setProcessing(false);
          if (sdkError instanceof PaymentError) {
            handleFailure(sdkError);
          } else if (!error) {
            handleFailure(new PaymentError('SERVER', 'PayPal checkout failed. Please try again.'));
          }
        },
      });

      if (typeof buttonsInstance.isEligible === 'function' && !buttonsInstance.isEligible()) {
        setSdkStatus('unavailable');
        return;
      }

      Promise.resolve(buttonsInstance.render(container)).catch(() => {
        if (!cancelled) {
          setSdkStatus('unavailable');
        }
      });
    } catch {
      setSdkStatus('unavailable');
    }

    return () => {
      cancelled = true;
      try {
        buttonsInstance?.close?.();
      } catch {
        // ignore SDK cleanup errors
      }
      if (container) container.innerHTML = '';
    };
    // Intentionally limited deps: callbacks read latest data via liveContextRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isLive, channel, result, sdkStatus]);

  const handleDownloadPdf = () => {
    if (!result || !quote || !item) return;
    if (result.paymentMethod === 'CASH') {
      downloadVoucherPdf({
        voucherCode: result.transactionId,
        paymentMethod: 'CASH',
        eventTitle: offer?.requestEventTitle || customItem?.name || 'Event Service Booking',
        eventDate: offer?.requestDate || '',
        clientName: result.payerName,
        clientEmail: result.payerEmail,
        vendorName: item.providerName,
        vendorCategory: item.category,
        totalAmount: quote.totalPrice,
        depositAmount: quote.depositAmount,
        remainingBalance: quote.balanceDueLater,
        issuedAt: new Date().toISOString(),
      });
      return;
    }
    const description = result.isDemo ? `[DEMO] ${item.description}` : item.description;
    downloadReceiptPdf({
      receiptId: result.captureId,
      orderId: result.orderId,
      transactionRef: result.transactionId,
      paymentMethod: 'PAYPAL',
      payerName: result.payerName,
      payerEmail: result.payerEmail,
      vendorName: item.providerName,
      serviceDescription: description.slice(0, 240),
      totalCharged: result.totalCharged,
      depositAmount: result.depositAmount,
      platformFee: result.platformFee,
      paidAt: result.paidAt,
    });
  };

  if (!isOpen || (!offer && !customItem)) return null;

  const money = (value: number) => formatMoney(value, currency);
  const initials = payerName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
  const isCashSuccess = result?.paymentMethod === 'CASH';
  const isDemoSuccess = Boolean(result?.isDemo);
  const processingLabel =
    step === 'creating_order'
      ? channel === 'cash'
        ? t('Регистриране на резервацията...', 'Registering reservation...')
        : t('Създаване на защитена поръчка...', 'Creating secure order...')
      : step === 'awaiting_approval'
        ? t('Очаква се потвърждение в PayPal...', 'Waiting for PayPal approval...')
        : t('Потвърждаване на плащането...', 'Capturing payment...');

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-md overflow-y-auto"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) handleClose();
        }}
      >
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-modal-title"
          initial={{ opacity: 0, scale: 0.96, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 14 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200/80 overflow-hidden my-auto flex flex-col max-h-[92vh] outline-none"
        >
          {/* Header */}
          <div
            className={`px-5 py-4 sm:px-6 sm:py-4.5 text-white flex items-center justify-between gap-4 shrink-0 transition-colors duration-300 ${
              channel === 'cash'
                ? 'bg-gradient-to-r from-emerald-950 via-emerald-800 to-teal-800'
                : 'bg-gradient-to-r from-slate-950 via-blue-950 to-indigo-900'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                  channel === 'cash'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                    : 'bg-white/10 text-cyan-300 border-white/20'
                }`}
              >
                {channel === 'cash' ? <Banknote className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 id="checkout-modal-title" className="text-base sm:text-lg font-black tracking-tight text-white">
                    {channel === 'cash'
                      ? t('Резервация с плащане в брой', 'Reserve with Cash Payment')
                      : t('Сигурно плащане', 'Secure Checkout')}
                  </h3>
                  {(!isLive || paypalConfig.environment === 'sandbox') && (
                    <Badge tone="warning" icon={<FlaskConical className="w-3 h-3" />}>
                      {t('DEMO режим', 'DEMO mode')}
                    </Badge>
                  )}
                  {isLive && channel === 'online' && (
                    <Badge tone="glass">PayPal · {currency}</Badge>
                  )}
                </div>
                <p className="text-xs text-white/70 mt-0.5 truncate">
                  {item ? `${item.name}` : t('Плащане', 'Checkout')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              disabled={processing}
              className="w-9 h-9 rounded-2xl bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white/80 hover:text-white flex items-center justify-center transition shrink-0 cursor-pointer disabled:cursor-not-allowed"
              aria-label={t('Затвори', 'Close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Payment method switcher */}
          {!result && (
            <div className="bg-slate-100/90 border-b border-slate-200/80 p-2.5 sm:px-6 flex items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider hidden sm:inline-block">
                {t('Начин на плащане', 'Payment method')}
              </span>
              <div
                role="tablist"
                aria-label={t('Начин на плащане', 'Payment method')}
                className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-slate-200 w-full sm:w-auto"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={channel === 'online'}
                  disabled={processing}
                  onClick={() => {
                    setChannel('online');
                    setError(null);
                    setStep('idle');
                  }}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                    channel === 'online'
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-cyan-400" />
                  <span>{t('Онлайн (PayPal / Карта)', 'Online (PayPal / Card)')}</span>
                </button>
                {item?.itemType !== 'SUBSCRIPTION' && <button
                  type="button"
                  role="tab"
                  aria-selected={channel === 'cash'}
                  disabled={processing}
                  onClick={() => {
                    setChannel('cash');
                    setError(null);
                    setStep('idle');
                  }}
                  className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                    channel === 'cash'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Banknote className="w-4 h-4 text-emerald-500" />
                  <span>{t('В брой на място', 'Cash in person')}</span>
                </button>}
              </div>
            </div>
          )}

          {/* Body */}
          <div className="px-4 py-4 sm:px-6 sm:py-5 overflow-y-auto flex-1">
            {!result && item ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                {/* Left: order summary */}
                <div className="lg:col-span-5 space-y-3">
                  <div className="bg-slate-50/90 rounded-3xl p-4 sm:p-5 border border-slate-200/80 space-y-3.5">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-200/70">
                      <img
                        src={item.providerLogo}
                        alt=""
                        className="w-12 h-12 rounded-2xl object-cover ring-2 ring-white shadow-xs shrink-0"
                      />
                      <div className="min-w-0">
                        <Badge tone="cyan" className="mb-1">{item.category}</Badge>
                        <h4 className="text-sm font-black text-slate-900 truncate">{item.name}</h4>
                        <p className="text-[11px] text-slate-500 truncate">{item.context}</p>
                      </div>
                    </div>

                    {quote ? (
                      <div className="space-y-2.5 text-xs">
                        <div className="flex justify-between text-slate-500">
                          <span>{t('Обща стойност на услугата', 'Total service value')}</span>
                          <span className="font-bold text-slate-800">{money(quote.totalPrice)}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>
                            {quote.kind === 'subscription'
                              ? t('Абонаментна такса', 'Membership fee')
                              : channel === 'cash'
                                ? t('Капаро (20%), дължимо в брой', 'Deposit (20%), due in cash')
                                : t('Капаро (20%)', 'deposit (20%)')}
                          </span>
                          <span className="font-extrabold text-slate-900">{money(quote.depositAmount)}</span>
                        </div>
                        <div className="flex justify-between text-slate-500">
                          <span>
                            {channel === 'cash'
                              ? t('Такса за обработка', 'Processing fee')
                              : t('Такса платформа (2%)', 'Platform fee (2%)')}
                          </span>
                          <span className={channel === 'cash' ? 'font-bold text-emerald-600' : 'text-slate-700'}>
                            {channel === 'cash' ? `${money(0)} (0%)` : money(quote.platformFee)}
                          </span>
                        </div>

                        <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                          <div>
                            <span className="font-extrabold text-sm text-slate-900 block">
                              {channel === 'cash'
                                ? t('Капаро, дължимо в брой', 'Deposit due in cash')
                                : t('Общо дължимо сега', 'Total charged now')}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {channel === 'cash'
                                ? t('Заплаща се директно на изпълнителя', 'Paid directly to the vendor in person')
                                : isLive
                                  ? t('Включва защита на плащането', 'Includes payment protection')
                                  : t('Симулация — реални средства не се таксуват', 'Simulation — no real funds charged')}
                            </span>
                          </div>
                          <span className={`text-2xl font-black ${channel === 'cash' ? 'text-emerald-600' : 'text-cyan-600'}`}>
                            {money(quote.totalCharged)}
                          </span>
                        </div>

                        {quote.balanceDueLater > 0 && (
                          <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200/70 text-amber-900 text-[11px] leading-relaxed flex items-start gap-2">
                            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <span>
                              {t(
                                `Оставащият баланс от ${money(quote.balanceDueLater)} се заплаща на изпълнителя в деня на събитието.`,
                                `The remaining ${money(quote.balanceDueLater)} balance is settled directly with the vendor on the event date.`,
                              )}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <Alert tone="danger" title={t('Невалидна сума', 'Invalid amount')}>
                        {describeError(quoteState.error ?? new PaymentError('VALIDATION', 'Invalid quote'))}
                      </Alert>
                    )}

                    <div className="pt-3 border-t border-slate-200 flex items-center gap-2 text-[11px] text-slate-500">
                      {channel === 'cash' ? (
                        <>
                          <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            {t(
                              'Капарото се заплаща на място при среща с изпълнителя.',
                              'The deposit is paid in person when you meet the vendor.',
                            )}
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>
                            {isLive && paypalConfig.environment === 'production'
                              ? t(
                                  'PayPal събира сумата веднага. Възстановяването зависи от приложимите условия.',
                                  'PayPal charges the amount immediately. Refunds depend on the applicable terms.',
                                )
                              : t(
                                  'Демо режим: плащането е симулирано и не таксува реална карта или сметка.',
                                  'Demo mode: payment is simulated and never charges a real card or account.',
                                )}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: payment controls */}
                <div className="lg:col-span-7 space-y-3.5">
                  {/* Payer */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-slate-900 text-white font-black text-xs flex items-center justify-center shrink-0">
                        {initials || 'C'}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-slate-900 block truncate">{payerName}</span>
                        <span className="text-[11px] text-slate-400 block truncate">{payerEmail}</span>
                      </div>
                    </div>
                    <Badge tone={currentUser ? 'success' : 'neutral'} icon={<CheckCircle2 className="w-3 h-3" />}>
                      {currentUser ? t('Влязъл клиент', 'Signed in') : t('Гост', 'Guest')}
                    </Badge>
                  </div>

                  {/* Processing banner */}
                  {processing && (
                    <Alert tone="info" title={processingLabel}>
                      <span className="flex items-center gap-2">
                        <span className="w-3 h-3 border-2 border-cyan-600 border-t-transparent rounded-full animate-spin inline-block" />
                        {t('Моля, не затваряйте прозореца.', 'Please keep this window open.')}
                      </span>
                    </Alert>
                  )}

                  {error && (
                    <Alert tone={error.code === 'CANCELLED' ? 'warning' : 'danger'} title={t('Плащането не беше завършено', 'Payment not completed')}>
                      {describeError(error)}
                    </Alert>
                  )}

                  {persistWarning && (
                    <Alert tone="warning" title={t('Внимание', 'Attention')}>
                      {persistWarning}
                    </Alert>
                  )}

                  {channel === 'cash' ? (
                    /* CASH CHANNEL */
                    <div className="space-y-3">
                      <div className="bg-emerald-50/80 border border-emerald-200 rounded-3xl p-4 space-y-3">
                        <div className="flex items-center gap-2.5 text-emerald-950 font-black text-sm">
                          <div className="w-7 h-7 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                            <Banknote className="w-4 h-4" />
                          </div>
                          <span>{t('Плащане на капаро в брой', 'Cash Deposit Handover')}</span>
                        </div>
                        <p className="text-xs text-emerald-900 leading-relaxed">
                          {quote
                            ? t(
                                `Капарото от ${money(quote.depositAmount)} се заплаща директно на изпълнителя (${item.providerName}) при лична среща или в деня на събитието.`,
                                `The deposit of ${money(quote.depositAmount)} is paid directly to the vendor (${item.providerName}) in person or on the event date.`,
                              )
                            : t('Въведете валидна сума.', 'Please check the amount.')}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/80">
                          {[
                            t('0% такса за транзакция', '0% card fee'),
                            t('Официален код за резервация', 'Official voucher code'),
                            t('Блокирана дата в календара', 'Date locked in calendar'),
                          ].map((label) => (
                            <div
                              key={label}
                              className="p-2.5 bg-white/90 rounded-2xl border border-emerald-100 flex items-start gap-1.5 text-[11px] text-emerald-900"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {quote && (
                        <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-200/80 space-y-1.5 text-xs">
                          <div className="flex justify-between text-slate-600">
                            <span>{t('Дължимо капаро в брой', 'Cash deposit due')}</span>
                            <span className="font-extrabold text-slate-900">{money(quote.depositAmount)}</span>
                          </div>
                          <div className="flex justify-between text-slate-600">
                            <span>{t('Остатък в деня на събитието', 'Balance due on event day')}</span>
                            <span className="font-extrabold text-slate-900">{money(quote.balanceDueLater)}</span>
                          </div>
                          <div className="pt-1.5 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                            <span>{t('Обща стойност', 'Total value')}</span>
                            <span className="text-emerald-700">{money(quote.totalPrice)}</span>
                          </div>
                        </div>
                      )}

                      <Button
                        variant="success"
                        size="lg"
                        fullWidth
                        loading={processing}
                        disabled={!quote || processing}
                        onClick={handleCashReservation}
                        leftIcon={<Banknote className="w-5 h-5" />}
                      >
                        {quote
                          ? t(`Потвърди резервация с плащане в брой (${money(quote.depositAmount)})`, `Confirm booking with cash (${money(quote.depositAmount)})`)
                          : t('Потвърди резервация', 'Confirm reservation')}
                      </Button>
                    </div>
                  ) : isLive ? (
                    /* LIVE ONLINE PAYMENT — hosted PayPal buttons */
                    <div className="space-y-3">
                      {!quote && (
                        <Alert tone="danger">{t('Не може да се изчисли сумата за плащане.', 'Unable to calculate the payment amount.')}</Alert>
                      )}
                      {quote && !currentUser && (
                        <Alert tone="warning" title={t('Необходим е вход', 'Sign in required')}>
                          {t(
                            'За сигурно плащане трябва да влезете в профила си.',
                            'You need to sign in to your account to complete a secure payment.',
                          )}
                        </Alert>
                      )}
                      <div className="rounded-3xl border border-slate-200 bg-white p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            {t('Плати с PayPal или карта', 'Pay with PayPal or card')}
                          </span>
                          <Badge tone="success" icon={<ShieldCheck className="w-3 h-3" />}>
                            {t('Защитено', 'Protected')}
                          </Badge>
                        </div>
                        {sdkStatus === 'loading' || sdkStatus === 'idle' ? (
                          <div className="flex items-center justify-center gap-2 py-8 text-xs font-semibold text-slate-500">
                            <span className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                            {t('Зареждане на PayPal...', 'Loading PayPal...')}
                          </div>
                        ) : null}
                        {sdkStatus === 'unavailable' && (
                          <Alert tone="danger" title={t('PayPal не е наличен', 'PayPal unavailable')}>
                            {t(
                              'Неуспешно зареждане на PayPal. Проверете връзката си и опитайте отново.',
                              'Could not load PayPal checkout. Check your connection and try again.',
                            )}
                          </Alert>
                        )}
                        {item?.itemType!=='SUBSCRIPTION' && <p className="text-sm font-bold text-teal-700">
                          {!expires ? t('При започване на плащане пазим датата за 10 минути.','Starting checkout reserves this date for 10 minutes.')
                            : seconds ? `${t('Запазена дата','Date reserved')} · ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`
                            : t('Времето изтече. Започнете отново за проверка на датата.','Hold expired. Start again to check availability.')}
                        </p>}
                        <div ref={paypalButtonsRef} className={sdkStatus === 'ready' ? 'min-h-[48px]' : 'hidden'} />
                        <p className="text-[11px] leading-relaxed text-slate-500 flex items-start gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>
                            {t(
                              'Данните за картата се въвеждат само в защитения прозорец на PayPal и никога не достигат до Eventor.',
                              'Card details are entered only on PayPal\'s secure checkout and never reach Eventor servers.',
                            )}
                          </span>
                        </p>
                      </div>
                    </div>
                  ) : (
                    /* DEMO ONLINE PAYMENT — clearly labelled simulation, no card data */
                    <div className="space-y-3">
                      <Alert tone="warning" title={t('Демо / тестов режим', 'Demo / test mode')}>
                        {t(
                          'Това е симулация за преглед на интерфейса. Не се таксува реална карта или PayPal сметка, а резервацията остава с непотвърдено капаро.',
                          'This is a UI simulation. No real card or PayPal account is charged, and the booking deposit stays pending.',
                        )}
                      </Alert>

                      <div className="space-y-2.5">
                        {([
                          { id: 'PAYPAL_BALANCE' as FundingSource, title: 'PayPal Wallet / Balance', note: t('Бързо плащане с PayPal баланс', 'Fast checkout with PayPal balance'), badge: t('1 клик', '1-click') },
                          { id: 'PAY_LATER' as FundingSource, title: 'PayPal Pay in 4', note: t('4 вноски без лихва', '4 interest-free installments'), badge: '0% APR' },
                          { id: 'CARD' as FundingSource, title: t('Дебитна или кредитна карта', 'Debit or Credit Card'), note: t('Обработва се от PayPal', 'Processed by PayPal'), badge: 'Visa · MC' },
                        ] as const).map((option) => {
                          const active = selectedFunding === option.id;
                          return (
                            <div
                              key={option.id}
                              className={`rounded-2xl border p-4 transition ${
                                active ? 'border-slate-900 bg-slate-50 ring-2 ring-slate-900/10' : 'border-slate-200 bg-white'
                              }`}
                            >
                              <label className="flex items-start gap-2.5 cursor-pointer">
                                <input
                                  type="radio"
                                  name="funding-demo"
                                  className="mt-0.5 accent-slate-900"
                                  checked={active}
                                  disabled={processing}
                                  onChange={() => setSelectedFunding(option.id)}
                                />
                                <span className="flex-1 min-w-0">
                                  <span className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-slate-900">{option.title}</span>
                                    <Badge tone="neutral">{option.badge}</Badge>
                                  </span>
                                  <span className="text-[11px] text-slate-500 block mt-0.5">{option.note}</span>
                                </span>
                              </label>
                              {option.id === 'CARD' && active && (
                                <p className="mt-2 ms-6 text-[11px] text-slate-500 leading-relaxed">
                                  {t(
                                    'В реален режим данните за картата се въвеждат в защитената форма на PayPal. Eventor не събира и не съхранява номер на карта, срок или CVV.',
                                    'In live mode card details are entered inside PayPal\'s hosted form. Eventor never collects or stores card numbers, expiry dates or CVV.',
                                  )}
                                </p>
                              )}
                              {active && (
                                <div className="mt-3 sm:ms-6">
                                  <Button
                                    variant={option.id === 'PAYPAL_BALANCE' || option.id === 'PAY_LATER' ? 'paypal' : 'dark'}
                                    size="md"
                                    fullWidth
                                    loading={processing && selectedFunding === option.id}
                                    disabled={!quote || processing}
                                    onClick={() => handleDemoOnlinePayment(option.id)}
                                  >
                                    {quote
                                      ? t(
                                          `Симулирай плащане (${money(quote.totalCharged)})`,
                                          `Simulate payment (${money(quote.totalCharged)})`,
                                        )
                                      : t('Симулирай плащане', 'Simulate payment')}
                                  </Button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Security footer */}
                  <div className="pt-3 border-t border-slate-200/80 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
                    {channel === 'cash' ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>
                          {t(
                            'Официална Eventor гаранция. Резервацията се удостоверява с ваучер.',
                            'Eventor Booking Guarantee. Reservation confirmed with a voucher.',
                          )}
                        </span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        <span>
                          {isLive
                            ? t(
                                'Плащанията са криптирани и се обработват от PayPal.',
                                'Payments are encrypted and processed securely by PayPal.',
                              )
                            : t(
                                'Демо симулация — без реални плащания и без събиране на картови данни.',
                                'Demo simulation — no real payments and no card data collected.',
                              )}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : result && quote && item ? (
              /* SUCCESS SCREEN */
              <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="space-y-5 py-2">
                <div className="text-center space-y-2">
                  <div
                    className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto shadow-sm ring-8 ${
                      isCashSuccess
                        ? 'bg-emerald-100 text-emerald-700 ring-emerald-50'
                        : isDemoSuccess
                          ? 'bg-amber-100 text-amber-700 ring-amber-50'
                          : 'bg-blue-100 text-blue-700 ring-blue-50'
                    }`}
                  >
                    {isCashSuccess ? (
                      <Banknote className="w-8 h-8" />
                    ) : isDemoSuccess ? (
                      <FlaskConical className="w-8 h-8" />
                    ) : (
                      <CheckCircle2 className="w-8 h-8" />
                    )}
                  </div>

                  <Badge
                    tone={isCashSuccess ? 'success' : isDemoSuccess ? 'warning' : 'info'}
                    className="text-xs px-3 py-1"
                  >
                    {isCashSuccess
                      ? t('Официален ваучер за резервация в брой', 'Official cash booking voucher')
                      : isDemoSuccess
                        ? t('ДЕМО плащане — симулация', 'DEMO payment — simulated')
                        : t('Плащането е потвърдено от PayPal', 'Payment confirmed by PayPal')}
                  </Badge>

                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    {isCashSuccess
                      ? t('Резервацията е потвърдена успешно!', 'Cash reservation confirmed!')
                      : isDemoSuccess
                        ? t('Демо плащането е симулирано успешно', 'Demo payment simulated successfully')
                        : t('Плащането е извършено успешно!', 'Payment completed successfully!')}
                  </h3>

                  <p className="text-xs text-slate-500 max-w-lg mx-auto">
                    {isCashSuccess
                      ? t(
                          'Датата е блокирана в графика на изпълнителя. Капарото се заплаща директно в брой при среща и се отбелязва като чакащо потвърждение.',
                          'The date is locked in the vendor calendar. The deposit is settled in person and recorded as pending confirmation.',
                        )
                      : isDemoSuccess
                        ? t(
                            'Симулацията е успешна. Резервацията е записана, но капарото остава чакащо — в реален режим плащането се потвърждава на сървъра чрез PayPal.',
                            'Simulation complete. The booking is saved but the deposit remains pending — in live mode the payment is verified server-side via PayPal.',
                          )
                        : t(
                            'Вашето капаро е платено и защитено. Резервацията е официално потвърдена.',
                            'Your deposit has been paid and protected. The booking is officially confirmed.',
                          )}
                  </p>
                </div>

                {persistWarning && (
                  <Alert tone="warning" title={t('Записът на резервацията не успя', 'Booking persistence issue')}>
                    {persistWarning}
                  </Alert>
                )}

                {isCashSuccess ? (
                  /* Cash voucher */
                  <div className="bg-emerald-50/60 border-2 border-dashed border-emerald-300 rounded-3xl p-5 sm:p-6 text-xs space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-emerald-200">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-emerald-700 block">EVENTOR CASH RESERVATION VOUCHER</span>
                        <strong className="text-base font-black text-emerald-950 font-mono">{result.transactionId}</strong>
                      </div>
                      <Badge tone="success" className="self-start sm:self-auto">
                        {t('РЕЗЕРВИРАНО В БРОЙ', 'CASH CONFIRMED')}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                      <div className="p-3 bg-white/80 rounded-2xl border border-emerald-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">{t('Клиент', 'Client')}</span>
                        <span className="font-bold text-slate-900 block">{result.payerName}</span>
                        <span className="text-[11px] text-slate-500">{result.payerEmail}</span>
                      </div>
                      <div className="p-3 bg-white/80 rounded-2xl border border-emerald-100">
                        <span className="text-[10px] text-slate-400 block uppercase font-bold">{t('Изпълнител', 'Vendor')}</span>
                        <span className="font-bold text-slate-900 block">{item.providerName}</span>
                        <span className="text-[11px] text-slate-500">{item.category}</span>
                      </div>
                    </div>

                    <div className="p-4 bg-white rounded-2xl border border-emerald-200 space-y-2">
                      <span className="text-[10px] uppercase font-extrabold text-emerald-800 tracking-wider block">
                        {t('Инструкции за плащане на капарото', 'Handover instructions')}
                      </span>
                      <ul className="text-xs text-slate-700 space-y-1.5">
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>
                            {t(
                              `Свържете се с ${item.providerName} за уточняване на детайлите и организиране на среща.`,
                              `Contact ${item.providerName} to confirm details and arrange a meeting.`,
                            )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>
                            {t(
                              `Предайте уговореното капаро от ${money(result.depositAmount)} в брой срещу подписана разписка/договор.`,
                              `Hand over the ${money(result.depositAmount)} deposit in cash against a signed receipt/contract.`,
                            )}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>
                            {t(
                              `Оставащият баланс от ${money(quote.balanceDueLater)} се изплаща в деня на събитието.`,
                              `The remaining ${money(quote.balanceDueLater)} balance is due on the event day.`,
                            )}
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div className="pt-2 border-t border-emerald-200 flex justify-between items-baseline">
                      <span className="font-bold text-slate-700 text-xs">{t('Дължимо капаро в брой', 'Cash deposit due')}</span>
                      <span className="text-2xl font-black text-emerald-700">{money(result.depositAmount)}</span>
                    </div>
                  </div>
                ) : (
                  /* Online receipt (live or demo) */
                  <div
                    className={`rounded-3xl p-5 sm:p-6 text-xs space-y-4 border ${
                      isDemoSuccess ? 'bg-amber-50/60 border-amber-300 border-dashed' : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-center gap-2 pb-3 border-b border-slate-200">
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          {isDemoSuccess ? 'SIMULATED PAYMENT RECEIPT (DEMO)' : 'PAYPAL PAYMENT RECEIPT'}
                        </span>
                        <strong className="text-sm sm:text-base font-black text-slate-900 font-mono break-all">
                          {result.transactionId}
                        </strong>
                      </div>
                      <Badge tone={isDemoSuccess ? 'warning' : 'info'} className="shrink-0">
                        {isDemoSuccess ? 'DEMO' : 'CAPTURED'}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">{t('Платец', 'Payer')}</span>
                        <span className="font-bold text-slate-900 break-all">{result.payerEmail}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">{t('Поръчка', 'Order ID')}</span>
                        <span className="font-bold text-slate-900 break-all font-mono">{result.orderId}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">{t('Дата', 'Date')}</span>
                        <span>{new Date(result.paidAt).toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block uppercase">{t('Статус', 'Status')}</span>
                        <span className={`font-bold ${isDemoSuccess ? 'text-amber-700' : 'text-emerald-600'}`}>
                          {isDemoSuccess
                            ? t('СИМУЛИРАНО — без реални средства', 'SIMULATED — no funds moved')
                            : t('ПОТВЪРДЕНО', 'CONFIRMED')}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-3 border-t border-slate-200 text-slate-600">
                      <div className="flex justify-between">
                        <span>{t('Капаро', 'Deposit')}</span>
                        <span className="font-bold text-slate-800">{money(result.depositAmount)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t('Такса платформа', 'Platform fee')}</span>
                        <span className="font-bold text-slate-800">{money(result.platformFee)}</span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                      <span className="font-bold text-slate-700 text-xs">{t('Платено сега', 'Paid now')}</span>
                      <span className={`text-2xl font-black ${isDemoSuccess ? 'text-amber-700' : 'text-cyan-600'}`}>
                        {money(result.totalCharged)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-2.5 pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleDownloadPdf}
                    leftIcon={<Download className="w-4 h-4 text-emerald-600" />}
                  >
                    {t('Свали PDF', 'Download PDF')}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => window.print()} leftIcon={<Printer className="w-4 h-4" />}>
                    {t('Принтирай', 'Print')}
                  </Button>
                  <Button
                    variant={isCashSuccess ? 'success' : 'dark'}
                    size="sm"
                    onClick={handleClose}
                    leftIcon={<CheckCircle2 className="w-4 h-4" />}
                  >
                    {t('Готово', 'Done')}
                  </Button>
                </div>
              </motion.div>
            ) : (
              <div className="py-10 text-center space-y-3">
                <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                <p className="text-sm font-bold text-slate-700">
                  {t('Липсват данни за плащането.', 'Checkout details are missing.')}
                </p>
                <Button variant="secondary" size="sm" onClick={handleClose}>
                  {t('Затвори', 'Close')}
                </Button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PayPalCheckoutModal;
