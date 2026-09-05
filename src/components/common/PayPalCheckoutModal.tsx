import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BusinessOffer, PayPalCheckoutItem } from '../../types';
import { useTranslation } from '../../i18n/LanguageContext';
import { paypalService } from '../../services/paypalService';
import { storage } from '../../services/storageService';

export interface PayPalSuccessResult {
  transactionId: string;
  orderId: string;
  captureId: string;
  paymentMethod: 'PAYPAL';
  fundingSource: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD';
  totalCharged: number;
  depositAmount: number;
  platformFee: number;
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

  const payerName = currentUser?.name || 'Maria Petrova';
  const payerEmail = currentUser?.email || 'customer@eventor.demo';
  const initials = payerName
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const handleExecutePayment = async (fundingSource: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD') => {
    setProcessing(true);
    setErrorMessage(null);
    setActiveFunding(fundingSource);

    try {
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
        paymentMethod: 'PAYPAL',
        fundingSource,
        totalCharged,
        depositAmount: deposit,
        platformFee: fee,
        purchaseDescription: itemDescription,
        paidAt: capture.createTime,
        payerEmail: capture.payer.emailAddress,
        payerName: capture.payer.name,
        status: 'COMPLETED',
      };

      setStepStatus('completed');
      setPaymentResult(result);
      onSuccess(result);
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

  const handleClose = () => {
    setPaymentResult(null);
    setStepStatus('idle');
    setErrorMessage(null);
    onClose();
  };

  return (
    <AnimatePresence>
      <div
        className="modal show d-block"
        tabIndex={-1}
        style={{ backgroundColor: 'rgba(15, 23, 42, 0.75)', zIndex: 1060 }}
        onClick={handleClose}
      >
        <div
          className="modal-dialog modal-dialog-centered modal-lg"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 20 }}
            className="modal-content border-0 rounded-4 shadow-2xl overflow-hidden"
          >
            {/* PayPal Branded Header */}
            <div
              className="p-3.5 px-4 text-white d-flex justify-content-between align-items-center"
              style={{ background: 'linear-gradient(135deg, #001C64 0%, #003087 60%, #0079C1 100%)' }}
            >
              <div className="d-flex align-items-center gap-3">
                <div
                  className="d-flex align-items-center justify-content-center bg-white rounded-circle shadow-xs"
                  style={{ width: 44, height: 44 }}
                >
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
                </div>
                <div>
                  <div className="d-flex align-items-center gap-2 flex-wrap">
                    <h5 className="fw-extrabold mb-0 text-white tracking-tight">PayPal Checkout</h5>
                    <span className="badge bg-info bg-opacity-25 text-white border border-info border-opacity-50 rounded-pill px-2.5 py-0.5 small">
                      Buyer Protection Eligible
                    </span>
                    <span className="badge bg-warning bg-opacity-25 text-white border border-warning border-opacity-50 rounded-pill px-2.5 py-0.5 small text-uppercase font-monospace">
                      {paypalConfig.environment} · {paypalConfig.currency}
                    </span>
                  </div>
                  <span className="small text-white-50">Eventor Secure Escrow Deposit Protection</span>
                </div>
              </div>

              <button
                type="button"
                className="btn-close btn-close-white"
                onClick={handleClose}
                aria-label="Close"
              ></button>
            </div>

            {/* Modal Body */}
            <div className="p-4 bg-light">
              {!paymentResult ? (
                <div className="row g-4">
                  {/* Left Column: Purchase Description & Breakdown */}
                  <div className="col-lg-6 col-12">
                    <div className="card border-0 rounded-4 shadow-xs bg-white p-3.5 h-100">
                      <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                        <img
                          src={providerLogo}
                          alt={providerName}
                          className="rounded-3 object-fit-cover shadow-xs border"
                          style={{ width: 48, height: 48 }}
                        />
                        <div>
                          <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-2 py-0.5 small mb-1">
                            {itemCategory}
                          </span>
                          <h6 className="fw-bold text-dark mb-0">{itemName}</h6>
                          <span className="text-muted small d-block">{eventContext}</span>
                        </div>
                      </div>

                      {/* Explicit Purchase Description Container */}
                      <div className="mb-3 p-3 bg-light rounded-3 border border-secondary border-opacity-10">
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <label className="text-uppercase fw-bold text-muted small" style={{ fontSize: '0.68rem', letterSpacing: '0.05em' }}>
                            <i className="bi bi-file-text me-1 text-primary"></i>
                            {language === 'bg' ? 'Описание на плащането (PayPal Purchase Unit)' : 'PayPal Purchase Description'}
                          </label>
                          <span className="badge bg-secondary bg-opacity-10 text-secondary" style={{ fontSize: '0.65rem' }}>
                            Itemized
                          </span>
                        </div>
                        <p className="text-dark small mb-0 fw-medium font-monospace" style={{ fontSize: '0.8rem', lineHeight: 1.45 }}>
                          {itemDescription}
                        </p>
                      </div>

                      {/* Financial Itemization */}
                      <div className="d-flex flex-column gap-1.5 small mb-3">
                        <div className="d-flex justify-content-between text-muted">
                          <span>{language === 'bg' ? 'Обща стойност на услугата' : 'Total Service Quote'}</span>
                          <span>€{totalQuote.toFixed(2)}</span>
                        </div>
                        <div className="d-flex justify-content-between text-muted">
                          <span>
                            {customItem?.type === 'SUBSCRIPTION'
                              ? language === 'bg' ? 'Абонаментна такса' : 'Membership Fee'
                              : language === 'bg' ? 'Начално капаро (20% ескроу)' : 'Escrow Deposit (20%)'}
                          </span>
                          <span className="fw-bold text-dark">€{deposit.toFixed(2)}</span>
                        </div>
                        <div className="d-flex justify-content-between text-muted">
                          <span>
                            {language === 'bg' ? 'Гаранционна ескроу такса (2%)' : 'Platform Guarantee & Escrow Fee (2%)'}
                          </span>
                          <span>€{fee.toFixed(2)}</span>
                        </div>

                        <div className="d-flex justify-content-between align-items-baseline fw-bold text-dark fs-6 pt-2 mt-1 border-top">
                          <div>
                            <span>{language === 'bg' ? 'Общо дължимо сега' : 'Total Charged via PayPal'}</span>
                            <span className="d-block text-muted fw-normal small" style={{ fontSize: '0.72rem' }}>
                              {language === 'bg' ? 'Включва ДДС и PayPal защита' : 'Includes escrow protection & fees'}
                            </span>
                          </div>
                          <span className="text-primary fs-4 fw-extrabold">€{totalCharged.toFixed(2)}</span>
                        </div>

                        {balanceDueLater > 0 && (
                          <div className="p-2 bg-warning bg-opacity-10 rounded-2 text-warning-emphasis small mt-2" style={{ fontSize: '0.74rem' }}>
                            <i className="bi bi-info-circle me-1"></i>
                            {language === 'bg'
                              ? `Оставащият баланс от €${balanceDueLater.toFixed(2)} се заплаща директно на изпълнителя през седмицата на събитието.`
                              : `The remaining €${balanceDueLater.toFixed(2)} balance is settled directly with the vendor upon delivery on the event week.`}
                          </div>
                        )}
                      </div>

                      {/* Escrow Guarantee Pill */}
                      <div className="mt-auto pt-2 border-top d-flex align-items-center gap-2 text-muted" style={{ fontSize: '0.73rem' }}>
                        <i className="bi bi-shield-check text-success fs-5"></i>
                        <span>
                          {language === 'bg'
                            ? 'Средствата се държат защитени в ескроу до потвърждение на услугата.'
                            : 'Funds are safeguarded in PayPal escrow until service milestones are met.'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: PayPal Smart Buttons & Funding Selection */}
                  <div className="col-lg-6 col-12">
                    <div className="card border-0 rounded-4 shadow-xs bg-white p-4 h-100 d-flex flex-column">
                      <div className="mb-3">
                        <span className="text-uppercase fw-bold text-muted small" style={{ fontSize: '0.7rem', letterSpacing: '0.05em' }}>
                          {language === 'bg' ? 'Изберете начин за плащане' : 'Select Payment Method'}
                        </span>
                        <h6 className="fw-extrabold text-dark mt-1 mb-0">
                          {language === 'bg' ? 'Платете сигурно с PayPal' : 'Pay Securely with PayPal'}
                        </h6>
                      </div>

                      {/* Payer Persona Context */}
                      <div className="d-flex align-items-center justify-content-between p-2.5 bg-light rounded-3 mb-3 border">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold small"
                            style={{ width: 28, height: 28 }}
                          >
                            {initials}
                          </div>
                          <div>
                            <span className="fw-semibold text-dark small d-block">{payerName}</span>
                            <span className="text-muted small" style={{ fontSize: '0.72rem' }}>{payerEmail}</span>
                          </div>
                        </div>
                        <span className="badge bg-success bg-opacity-10 text-success small">
                          <i className="bi bi-check-circle me-1"></i>Verified Payer
                        </span>
                      </div>

                      {/* Dynamic Two-Phase Step Status Feedback */}
                      {processing && (
                        <div className="alert alert-info py-2.5 px-3 mb-3 d-flex align-items-center gap-2 rounded-3 border-0 shadow-xs" style={{ fontSize: '0.82rem' }}>
                          <span className="spinner-border spinner-border-sm text-primary flex-shrink-0" role="status"></span>
                          <div className="flex-grow-1">
                            {stepStatus === 'creating_order' && (
                              <div>
                                <span className="fw-bold">Step 1/2: Initializing PayPal Checkout</span>
                                <span className="d-block text-muted" style={{ fontSize: '0.72rem' }}>
                                  Creating order with intent: CAPTURE...
                                </span>
                              </div>
                            )}
                            {stepStatus === 'capturing_payment' && (
                              <div>
                                <span className="fw-bold">Step 2/2: Capturing Escrow Deposit</span>
                                <span className="d-block text-muted" style={{ fontSize: '0.72rem' }}>
                                  Executing funds capture via PayPal v2 API...
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {errorMessage && (
                        <div className="alert alert-danger py-2 px-3 mb-3 rounded-3 small">
                          <i className="bi bi-exclamation-triangle-fill me-1"></i>
                          {errorMessage}
                        </div>
                      )}

                      {/* Funding Selector Tabs */}
                      <div className="d-flex flex-column gap-2.5 mb-3">
                        {/* 1. Official PayPal Button */}
                        <div
                          className={`p-3 rounded-3 border transition-all cursor-pointer ${
                            selectedFunding === 'paypal' ? 'border-primary bg-primary bg-opacity-10' : 'bg-light hover-bg-light'
                          }`}
                          onClick={() => setSelectedFunding('paypal')}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="radio"
                                className="form-check-input mt-0"
                                checked={selectedFunding === 'paypal'}
                                onChange={() => setSelectedFunding('paypal')}
                              />
                              <span className="fw-bold text-dark small">PayPal Balance / Linked Account</span>
                            </div>
                            <span className="badge bg-white text-primary border small">Fast 1-Click</span>
                          </div>

                          <button
                            type="button"
                            className="btn w-100 py-2.5 rounded-pill fw-extrabold d-flex align-items-center justify-content-center gap-2 shadow-xs transition-transform"
                            style={{
                              backgroundColor: '#FFC439',
                              color: '#003087',
                              border: 'none',
                              fontSize: '0.95rem',
                            }}
                            disabled={processing}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExecutePayment('PAYPAL_BALANCE');
                            }}
                          >
                            {processing && activeFunding === 'PAYPAL_BALANCE' ? (
                              <>
                                <span className="spinner-border spinner-border-sm" role="status"></span>
                                <span>Authorizing with PayPal...</span>
                              </>
                            ) : (
                              <>
                                <span className="font-monospace fw-black" style={{ fontStyle: 'italic', letterSpacing: '-0.5px' }}>
                                  PayPal
                                </span>
                                <span>Checkout (€{totalCharged.toFixed(2)})</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* 2. PayPal Pay Later / Pay in 4 */}
                        <div
                          className={`p-3 rounded-3 border transition-all cursor-pointer ${
                            selectedFunding === 'paylater' ? 'border-info bg-info bg-opacity-10' : 'bg-light hover-bg-light'
                          }`}
                          onClick={() => setSelectedFunding('paylater')}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="d-flex align-items-center justify-content-between mb-1">
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="radio"
                                className="form-check-input mt-0"
                                checked={selectedFunding === 'paylater'}
                                onChange={() => setSelectedFunding('paylater')}
                              />
                              <span className="fw-bold text-dark small">PayPal Pay in 4 (Interest-free)</span>
                            </div>
                            <span className="badge bg-info text-white small">0% APR</span>
                          </div>
                          <p className="text-muted small mb-2 ms-4" style={{ fontSize: '0.74rem' }}>
                            Pay 4 installments of <strong>€{(totalCharged / 4).toFixed(2)}</strong> every 2 weeks.
                          </p>

                          <button
                            type="button"
                            className="btn w-100 py-2 rounded-pill fw-bold d-flex align-items-center justify-content-center gap-2 shadow-xs"
                            style={{
                              backgroundColor: '#0079C1',
                              color: '#ffffff',
                              border: 'none',
                              fontSize: '0.88rem',
                            }}
                            disabled={processing}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExecutePayment('PAY_LATER');
                            }}
                          >
                            {processing && activeFunding === 'PAY_LATER' ? (
                              <>
                                <span className="spinner-border spinner-border-sm" role="status"></span>
                                <span>Setting up Pay Later...</span>
                              </>
                            ) : (
                              <>
                                <span>Pay in 4 with</span>
                                <span className="font-monospace fw-bold" style={{ fontStyle: 'italic' }}>PayPal</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* 3. Debit or Credit Card powered by PayPal */}
                        <div
                          className={`p-3 rounded-3 border transition-all cursor-pointer ${
                            selectedFunding === 'card' ? 'border-dark bg-white shadow-xs' : 'bg-light hover-bg-light'
                          }`}
                          onClick={() => setSelectedFunding('card')}
                          style={{ cursor: 'pointer' }}
                        >
                          <div className="d-flex align-items-center justify-content-between mb-2">
                            <div className="d-flex align-items-center gap-2">
                              <input
                                type="radio"
                                className="form-check-input mt-0"
                                checked={selectedFunding === 'card'}
                                onChange={() => setSelectedFunding('card')}
                              />
                              <span className="fw-bold text-dark small">Debit or Credit Card</span>
                            </div>
                            <div className="d-flex gap-1">
                              <i className="bi bi-credit-card-2-front text-muted"></i>
                              <span className="small text-muted" style={{ fontSize: '0.68rem' }}>Visa · MC</span>
                            </div>
                          </div>

                          {selectedFunding === 'card' && (
                            <div className="mt-2 pt-2 border-top" onClick={(e) => e.stopPropagation()}>
                              <div className="mb-2">
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="Card number (4242 •••• •••• 4242)"
                                  value={cardNumber}
                                  onChange={(e) => setCardNumber(e.target.value)}
                                />
                              </div>
                              <div className="row g-2 mb-2">
                                <div className="col-4">
                                  <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="MM / YY"
                                    value={expiry}
                                    onChange={(e) => setExpiry(e.target.value)}
                                  />
                                </div>
                                <div className="col-4">
                                  <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="CVV"
                                    value={cvc}
                                    onChange={(e) => setCvc(e.target.value)}
                                  />
                                </div>
                                <div className="col-4">
                                  <input
                                    type="text"
                                    className="form-control form-control-sm"
                                    placeholder="Postal"
                                    value={postalCode}
                                    onChange={(e) => setPostalCode(e.target.value)}
                                  />
                                </div>
                              </div>
                              <button
                                type="button"
                                className="btn btn-dark w-100 py-2 rounded-pill fw-bold shadow-xs small"
                                disabled={processing}
                                onClick={() => handleExecutePayment('CARD')}
                              >
                                {processing && activeFunding === 'CARD' ? (
                                  <>
                                    <span className="spinner-border spinner-border-sm me-1"></span>
                                    <span>Processing Card via PayPal...</span>
                                  </>
                                ) : (
                                  <span>Pay €{totalCharged.toFixed(2)} via PayPal Card Services</span>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Security Footer */}
                      <div className="mt-auto pt-3 border-top text-center text-muted small" style={{ fontSize: '0.72rem' }}>
                        <i className="bi bi-lock-fill text-success me-1"></i>
                        <span>PayPal 256-Bit TLS Encryption. Payment details are processed directly by PayPal.</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Payment Success & PayPal Official Receipt */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white rounded-4 p-4 shadow-sm"
                >
                  <div className="text-center mb-4">
                    <div
                      className="mx-auto bg-success bg-opacity-10 text-success rounded-circle d-flex align-items-center justify-content-center mb-2"
                      style={{ width: 64, height: 64 }}
                    >
                      <i className="bi bi-check-circle-fill fs-1"></i>
                    </div>
                    <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3 py-1 mb-1">
                      PayPal Transaction Approved & Captured
                    </span>
                    <h4 className="fw-extrabold text-dark mb-1">
                      {language === 'bg' ? 'Плащането е извършено успешно!' : 'Payment Completed Successfully!'}
                    </h4>
                    <p className="text-muted small mb-0">
                      {language === 'bg'
                        ? 'Вашето капаро е защитено в PayPal ескроу сметка. Резервацията е официално потвърдена.'
                        : 'Your deposit is held securely in PayPal escrow. The booking is officially confirmed.'}
                    </p>
                  </div>

                  {/* Official PayPal Receipt Card */}
                  <div className="p-4 rounded-3 border bg-light mb-4 font-monospace" style={{ fontSize: '0.85rem' }}>
                    <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                      <div>
                        <span className="text-muted small d-block">PAYPAL ESCROW TRANSACTION RECEIPT</span>
                        <strong className="text-dark fs-6">{paymentResult.transactionId}</strong>
                      </div>
                      <div className="d-flex gap-2">
                        <span className="badge bg-warning bg-opacity-25 text-dark border border-warning small">
                          {paypalConfig.environment.toUpperCase()}
                        </span>
                        <span className="badge bg-success text-white px-2.5 py-1">CAPTURED</span>
                      </div>
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-sm-6 col-12">
                        <span className="text-muted small d-block">Payer Account:</span>
                        <span className="fw-bold text-dark">{paymentResult.payerEmail}</span>
                      </div>
                      <div className="col-sm-6 col-12">
                        <span className="text-muted small d-block">PayPal Order ID (Checkout):</span>
                        <span className="fw-bold text-dark">{paymentResult.orderId}</span>
                      </div>
                      <div className="col-sm-6 col-12">
                        <span className="text-muted small d-block">PayPal Capture ID (Payment):</span>
                        <span className="fw-bold text-primary">{paymentResult.captureId}</span>
                      </div>
                      <div className="col-sm-6 col-12">
                        <span className="text-muted small d-block">Payment Date:</span>
                        <span className="text-dark">{new Date(paymentResult.paidAt).toLocaleString()}</span>
                      </div>
                      <div className="col-sm-6 col-12">
                        <span className="text-muted small d-block">Funding Source:</span>
                        <span className="text-dark">PayPal Wallet ({paymentResult.fundingSource})</span>
                      </div>
                      <div className="col-sm-6 col-12">
                        <span className="text-muted small d-block">Escrow Status:</span>
                        <span className="badge bg-success bg-opacity-10 text-success fw-bold">HELD_IN_ESCROW</span>
                      </div>
                    </div>

                    {/* Prominent Purchase Description */}
                    <div className="p-3 bg-white rounded-2 border mb-3">
                      <span className="text-muted small d-block mb-1 text-uppercase fw-bold" style={{ fontSize: '0.7rem' }}>
                        Official Purchase Description:
                      </span>
                      <span className="text-dark fw-semibold" style={{ lineHeight: 1.4 }}>
                        {paymentResult.purchaseDescription}
                      </span>
                    </div>

                    <div className="d-flex justify-content-between border-top pt-2">
                      <span className="fw-bold text-dark">Total Amount Paid Now:</span>
                      <span className="fw-extrabold text-primary fs-5">€{paymentResult.totalCharged.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-flex flex-wrap justify-content-end gap-2">
                    <button
                      type="button"
                      className="btn btn-outline-secondary rounded-pill px-4 fw-semibold"
                      onClick={handlePrintReceipt}
                    >
                      <i className="bi bi-printer me-1.5"></i>
                      {language === 'bg' ? 'Принтирай разписка' : 'Print Receipt'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary rounded-pill px-4 fw-bold shadow-sm"
                      onClick={handleClose}
                    >
                      <i className="bi bi-check2-circle me-1.5"></i>
                      {language === 'bg' ? 'Затвори и виж резервацията' : 'Done & View Booking'}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
