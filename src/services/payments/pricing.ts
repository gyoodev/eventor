import type { PayPalCheckoutItem } from '../../types';
import { PaymentError } from './errors';

export const SUPPORTED_CURRENCIES = ['EUR', 'USD', 'GBP', 'BGN'] as const;
export type CurrencyCode = (typeof SUPPORTED_CURRENCIES)[number];

/** Escrow deposit charged through Eventor (20% of the offer / package price). */
export const DEPOSIT_RATE = 0.2;
/** Eventor escrow protection fee charged online (2% of the total price). */
export const PLATFORM_FEE_RATE = 0.02;

export const PAYMENT_LIMITS = {
  /** Smallest amount we allow a customer to be charged. */
  minCharge: 0.5,
  /** Hard safety cap to catch malformed / tampered prices. */
  maxOrderAmount: 100_000,
  /** Maximum platform fee as a share of the order (defence in depth). */
  maxFeeRate: 0.25,
} as const;

export type PaymentChannel = 'online' | 'cash';
export type QuoteKind = 'deposit' | 'subscription';

export interface PaymentQuote {
  kind: QuoteKind;
  channel: PaymentChannel;
  currency: CurrencyCode;
  /** Full value of the offer / package / subscription. */
  totalPrice: number;
  /** Amount that must be paid now (escrow deposit or membership fee). */
  depositAmount: number;
  /** Eventor fee added on top of the deposit (0 for cash). */
  platformFee: number;
  /** Exact amount charged to the customer right now. */
  totalCharged: number;
  /** Remaining service balance settled directly with the vendor later. */
  balanceDueLater: number;
}

export function isSupportedCurrency(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && (SUPPORTED_CURRENCIES as readonly string[]).includes(value);
}

/**
 * Round a monetary amount to whole cents using half-up rounding.
 * Adding Number.EPSILON avoids binary floating point surprises such as
 * 1.005 * 100 = 100.49999999999999.
 */
export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) {
    throw new PaymentError('VALIDATION', 'Invalid monetary amount.');
  }
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100;
}

function assertAmount(value: number, field: string, { allowZero = false } = {}) {
  if (!Number.isFinite(value) || value < 0 || (!allowZero && value === 0)) {
    throw new PaymentError('VALIDATION', `Invalid ${field}.`);
  }
  if (value > PAYMENT_LIMITS.maxOrderAmount) {
    throw new PaymentError('VALIDATION', `${field} exceeds the maximum allowed amount.`);
  }
}

function finalizeQuote(
  kind: QuoteKind,
  channel: PaymentChannel,
  currency: CurrencyCode,
  totalPrice: number,
  depositAmount: number,
  platformFee: number,
  balanceDueLater: number,
): PaymentQuote {
  const quote: PaymentQuote = {
    kind,
    channel,
    currency,
    totalPrice: roundMoney(totalPrice),
    depositAmount: roundMoney(depositAmount),
    platformFee: roundMoney(platformFee),
    totalCharged: roundMoney(depositAmount + platformFee),
    balanceDueLater: roundMoney(Math.max(0, balanceDueLater)),
  };

  if (quote.totalCharged < PAYMENT_LIMITS.minCharge) {
    throw new PaymentError('VALIDATION', 'The amount due is below the minimum charge.');
  }
  if (quote.totalCharged > PAYMENT_LIMITS.maxOrderAmount) {
    throw new PaymentError('VALIDATION', 'The amount due exceeds the maximum allowed charge.');
  }
  if (quote.platformFee > quote.totalPrice * PAYMENT_LIMITS.maxFeeRate + 0.01) {
    throw new PaymentError('VALIDATION', 'The platform fee is outside allowed limits.');
  }
  return quote;
}

/**
 * Canonical deposit quote for offers and packages.
 * The server must recompute the same values from the stored offer/package —
 * never trust the numbers submitted by a browser.
 */
export function calculateDepositQuote(
  totalPrice: number,
  options: { channel?: PaymentChannel; currency?: CurrencyCode } = {},
): PaymentQuote {
  const channel = options.channel ?? 'online';
  const currency = options.currency ?? 'EUR';
  if (!isSupportedCurrency(currency)) {
    throw new PaymentError('VALIDATION', 'Unsupported currency.');
  }
  assertAmount(totalPrice, 'totalPrice');
  if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
    throw new PaymentError('VALIDATION', 'Total price must be greater than zero.');
  }

  const depositAmount = roundMoney(totalPrice * DEPOSIT_RATE);
  const platformFee = channel === 'cash' ? 0 : roundMoney(totalPrice * PLATFORM_FEE_RATE);
  const balanceDueLater = totalPrice - depositAmount;

  return finalizeQuote('deposit', channel, currency, totalPrice, depositAmount, platformFee, balanceDueLater);
}

/**
 * Canonical subscription quote. Subscriptions are charged in full and never
 * carry a payment-channel fee in the client quote.
 */
export function calculateSubscriptionQuote(
  totalPrice: number,
  options: { channel?: PaymentChannel; currency?: CurrencyCode } = {},
): PaymentQuote {
  const channel = options.channel ?? 'online';
  const currency = options.currency ?? 'EUR';
  if (!isSupportedCurrency(currency)) {
    throw new PaymentError('VALIDATION', 'Unsupported currency.');
  }
  assertAmount(totalPrice, 'totalPrice');
  if (!Number.isFinite(totalPrice) || totalPrice <= 0) {
    throw new PaymentError('VALIDATION', 'Total price must be greater than zero.');
  }
  return finalizeQuote('subscription', channel, currency, totalPrice, totalPrice, 0, 0);
}

/**
 * Derive the quote for a checkout item coming from the UI.
 * Existing item amounts are treated as display hints only — the canonical
 * percentages above are always recomputed so a tampered object cannot change
 * what is charged.
 */
export function calculateQuoteForCheckoutItem(
  item: PayPalCheckoutItem,
  channel: PaymentChannel = 'online',
  currency: CurrencyCode = 'EUR',
): PaymentQuote {
  if (item.type === 'SUBSCRIPTION') {
    return calculateSubscriptionQuote(item.totalPrice, { channel, currency });
  }
  return calculateDepositQuote(item.totalPrice, { channel, currency });
}

export function quoteToCents(quote: PaymentQuote) {
  return {
    totalPriceCents: Math.round(quote.totalPrice * 100),
    depositCents: Math.round(quote.depositAmount * 100),
    platformFeeCents: Math.round(quote.platformFee * 100),
    totalChargedCents: Math.round(quote.totalCharged * 100),
  };
}

/** Amounts must match to the cent before a capture result is trusted. */
export function amountsMatch(expected: number, actual: number): boolean {
  return Number.isFinite(expected) && Number.isFinite(actual) && Math.round(expected * 100) === Math.round(actual * 100);
}

export function formatMoney(amount: number, currency: CurrencyCode = 'EUR'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  try {
    return new Intl.NumberFormat('en-IE', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    return `${currency} ${safe.toFixed(2)}`;
  }
}
