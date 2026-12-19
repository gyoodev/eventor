/**
 * Eventor PayPal payment client.
 *
 * Architecture
 * ------------
 * Real payments are created and captured on a trusted backend. This client
 * never talks to PayPal's REST API directly and never sees `PAYPAL_CLIENT_SECRET`.
 *
 *   Browser ──(Firebase ID token)──▶ Eventor Payments API ──▶ PayPal Orders v2
 *                                        │
 *                                        └─▶ Webhooks reconcile / capture
 *                                            (source of truth for "paid")
 *
 * Modes
 * -----
 * - LIVE:  `VITE_PAYMENTS_API_URL` is configured. Every order/capture is
 *          validated, authenticated, idempotent and re-checked against the
 *          expected amount and currency before it is returned to the UI.
 * - DEMO:  no API URL is configured. Orders/captures are simulated and clearly
 *          labelled `mode: 'demo'`. A demo capture NEVER has status
 *          `COMPLETED`, so callers cannot mistake it for a real payment.
 *
 * The UI must never collect raw card numbers / CVC. PayPal-hosted checkout
 * (SDK buttons or hosted redirect) handles card data when live.
 */
import { auth } from './firebase';
import { PaymentError, normalizePaymentError } from './payments/errors';
import {
  formatMoney,
  isSupportedCurrency,
  amountsMatch,
  roundMoney,
  type CurrencyCode,
  type PaymentQuote,
} from './payments/pricing';
import {
  createOrderRequestSchema,
  captureOrderRequestSchema,
  paypalCaptureResponseSchema,
  parseOrThrow,
  type CreateOrderRequest,
  type CaptureOrderRequest,
} from './payments/validation';
import { z } from 'zod';

export type { CurrencyCode, PaymentQuote };
export type PaymentMode = 'live' | 'demo';

export interface PayPalConfig {
  clientId: string;
  currency: CurrencyCode;
  environment: 'sandbox' | 'production';
  /** Base URL of the Eventor Payments API (e.g. https://api.eventor.bg). Empty in demo mode. */
  apiBaseUrl: string;
  mode: PaymentMode;
}

export interface PayPalOrder {
  expires?: number;
  id: string;
  status: 'CREATED' | 'SAVED' | 'APPROVED' | 'COMPLETED' | 'VOIDED';
  intent: 'CAPTURE';
  createTime: string;
  mode: PaymentMode;
  links?: Array<{ href: string; rel: string; method: string }>;
}

export interface PayPalCapture {
  id: string;
  orderId: string;
  status: 'COMPLETED' | 'DECLINED' | 'PENDING' | 'DEMO';
  mode: PaymentMode;
  amount: {
    currencyCode: CurrencyCode;
    value: number;
  };
  finalCapture?: boolean;
  sellerProtection?: {
    status: 'ELIGIBLE' | 'PARTIALLY_ELIGIBLE' | 'NOT_ELIGIBLE';
    disputeCategories: string[];
  };
  createTime: string;
  payer: {
    payerId: string;
    emailAddress: string;
    name: string;
  };
  fundingSource: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD';
  purchaseDescription: string;
  escrowStatus: 'NOT_APPLICABLE' | 'SIMULATED';
}

/** Input accepted by `createOrder` (derived from a trusted quote). */
export interface CreateOrderInput extends Pick<CreateOrderRequest, 'businessId' | 'eventId' | 'billingCycle'> {
  itemType: CreateOrderRequest['itemType'];
  referenceId: string;
  description: string;
  quote: PaymentQuote;
  customer?: CreateOrderRequest['customer'];
}

export interface CaptureOrderInput extends Partial<Pick<CreateOrderInput, 'itemType' | 'referenceId' | 'businessId' | 'eventId' | 'billingCycle'>> {
  expectedAmount: number;
  currency: CurrencyCode;
  fundingSource?: CaptureOrderRequest['fundingSource'];
  payer?: CaptureOrderRequest['payer'];
  purchaseDescription: string;
}

const REQUEST_TIMEOUT_MS = 20_000;
const MAX_ATTEMPTS = 2;

const orderResponseSchema = z.object({
  expires: z.number().optional(),
  order: z
    .object({
      expires: z.number().optional(),
      id: z.string().min(1),
      status: z.enum(['CREATED', 'SAVED', 'APPROVED', 'COMPLETED', 'VOIDED']).default('CREATED'),
      createTime: z.string().optional(),
      links: z.array(z.object({ href: z.string().url(), rel: z.string(), method: z.string() })).optional(),
    })
    .optional(),
  id: z.string().min(1).optional(),
  status: z.enum(['CREATED', 'SAVED', 'APPROVED', 'COMPLETED', 'VOIDED']).optional(),
  createTime: z.string().optional(),
  links: z.array(z.object({ href: z.string().url(), rel: z.string(), method: z.string() })).optional(),
});

function randomId(prefix: string): string {
  const cryptoObj = typeof crypto !== 'undefined' ? crypto : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return `${prefix}-${cryptoObj.randomUUID().replace(/-/g, '').slice(0, 16).toUpperCase()}`;
  }
  const random = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}${random}`;
}

function idempotencyKey(scope: string): string {
  const cryptoObj = typeof crypto !== 'undefined' ? crypto : undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return `${scope}-${cryptoObj.randomUUID()}`;
  }
  return `${scope}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readApiError(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const record = payload as Record<string, unknown>;
  const candidate = record.message ?? record.error ?? record.details;
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim().slice(0, 300) : undefined;
}

export class PayPalService {
  private readonly config: PayPalConfig;
  private sdkPromise: Promise<boolean> | null = null;

  constructor() {
    const env = (import.meta.env ?? {}) as Record<string, string | undefined>;
    const rawCurrency = (env.VITE_PAYPAL_CURRENCY || 'EUR').toUpperCase();
    const currency: CurrencyCode = isSupportedCurrency(rawCurrency) ? rawCurrency : 'EUR';
    const environment = env.VITE_PAYPAL_ENVIRONMENT === 'production' ? 'production' : 'sandbox';
    const apiBaseUrl = (env.VITE_PAYMENTS_API_URL || '').trim().replace(/\/+$/, '');

    this.config = {
      clientId: env.VITE_PAYPAL_CLIENT_ID || '',
      currency,
      environment,
      apiBaseUrl,
      mode: apiBaseUrl ? 'live' : 'demo',
    };
  }

  public getConfig(): PayPalConfig {
    // SECURITY: never read payment credentials or mode from localStorage.
    // Both are client-controlled, so trusting them allows payment redirection
    // and mode downgrade.
    return { ...this.config };
  }

  public isLive(): boolean {
    return this.config.mode === 'live';
  }

  public isDemo(): boolean {
    return this.config.mode === 'demo';
  }

  /**
   * Loads the PayPal JS SDK (hosted buttons) when a client id is available.
   * Raw card data is only ever entered inside PayPal's hosted iframes.
   */
  public async loadSdk(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    const existing = (window as any).paypal;
    if (existing?.Buttons) return true;
    if (!this.config.clientId || !this.isLive()) {
      return false;
    }
    if (this.sdkPromise) return this.sdkPromise;

    this.sdkPromise = new Promise<boolean>((resolve) => {
      const scriptId = 'paypal-sdk-js';
      const existingScript = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (existingScript && existingScript.dataset.loaded === 'true') {
        resolve(Boolean((window as any).paypal?.Buttons));
        return;
      }

      const script = existingScript ?? document.createElement('script');
      script.id = scriptId;
      script.src =
        `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(this.config.clientId)}` +
        `&currency=${encodeURIComponent(this.config.currency)}&intent=capture&components=buttons`;
      script.async = true;
      script.onload = () => {
        script.dataset.loaded = 'true';
        resolve(Boolean((window as any).paypal?.Buttons));
      };
      script.onerror = () => {
        this.sdkPromise = null;
        resolve(false);
      };
      if (!existingScript) {
        document.head.appendChild(script);
      }
    });

    return this.sdkPromise;
  }

  /** Builds the validated payload sent to the Eventor Payments API. */
  private buildCreateOrderRequest(input: CreateOrderInput): CreateOrderRequest {
    return parseOrThrow(
      createOrderRequestSchema,
      {
        itemType: input.itemType,
        businessId: input.businessId,
        eventId: input.eventId,
        billingCycle: input.billingCycle,
        referenceId: input.referenceId,
        description: input.description,
        currency: input.quote.currency,
        amount: {
          totalPrice: roundMoney(input.quote.totalPrice),
          depositAmount: roundMoney(input.quote.depositAmount),
          platformFee: roundMoney(input.quote.platformFee),
          totalCharged: roundMoney(input.quote.totalCharged),
        },
        customer: input.customer,
      },
      'Payment order',
    );
  }

  /**
   * STEP 1 — Create an order with intent CAPTURE.
   * Live mode delegates to the backend; the backend must recompute the quote
   * from its own records (offer/package/plan price) before calling PayPal.
   */
  public async createOrder(input: CreateOrderInput): Promise<PayPalOrder> {
    const validated = this.buildCreateOrderRequest(input);

    if (this.isDemo()) {
      await sleep(300);
      return {
        id: randomId('DEMO-ORD'),
        status: 'CREATED',
        intent: 'CAPTURE',
        createTime: new Date().toISOString(),
        mode: 'demo',
        links: [],
      };
    }

    const payload = await this.requestJson('/payments/paypal/orders', {
      method: 'POST',
      body: { ...validated, environment: this.config.environment },
      idempotencyKey: idempotencyKey('order'),
    });

    const parsed = orderResponseSchema.safeParse(payload);
    if (!parsed.success) {
      throw new PaymentError('SERVER', 'Unexpected response from the payments service.');
    }
    const order = parsed.data.order ?? parsed.data;
    if (!order.id) {
      throw new PaymentError('SERVER', 'The payments service did not return an order id.');
    }

    return {
      id: order.id,
      expires: order.expires,
      status: order.status ?? 'CREATED',
      intent: 'CAPTURE',
      createTime: order.createTime ?? new Date().toISOString(),
      mode: 'live',
      links: order.links ?? [],
    };
  }

  /**
   * STEP 2 — Capture an approved order.
   * Live mode verifies the capture result strictly: status must be COMPLETED,
   * and the captured amount + currency must match what we expected to charge.
   */
  public async captureOrder(orderId: string, input: CaptureOrderInput): Promise<PayPalCapture> {
    if (!orderId || !orderId.trim()) {
      throw new PaymentError('VALIDATION', 'Missing PayPal order id for capture.');
    }

    const expected = parseOrThrow(
      captureOrderRequestSchema,
      {
        orderId,
        expectedAmount: roundMoney(input.expectedAmount),
        currency: input.currency,
        fundingSource: input.fundingSource,
        payer: input.payer,
      },
      'Payment capture',
    );

    if (this.isDemo()) {
      await sleep(600);
      const fundingSource = input.fundingSource ?? 'PAYPAL_BALANCE';
      return {
        id: randomId('DEMO-CAP'),
        orderId,
        status: 'DEMO',
        mode: 'demo',
        amount: { currencyCode: expected.currency, value: expected.expectedAmount },
        finalCapture: true,
        sellerProtection: { status: 'NOT_ELIGIBLE', disputeCategories: [] },
        createTime: new Date().toISOString(),
        payer: {
          payerId: 'DEMO-PAYER',
          emailAddress: input.payer?.email || 'demo@eventor.bg',
          name: input.payer?.name || 'Demo Customer',
        },
        fundingSource,
        purchaseDescription: input.purchaseDescription,
        escrowStatus: 'SIMULATED',
      };
    }

    const payload = await this.requestJson(
      `/payments/paypal/orders/${encodeURIComponent(orderId)}/capture`,
      {
        method: 'POST',
        body: {
          expectedAmount: expected.expectedAmount,
          environment: this.config.environment,
          referenceId: input.referenceId,
          itemType: input.itemType,
          businessId: input.businessId,
          eventId: input.eventId,
          billingCycle: input.billingCycle,
          currency: expected.currency,
          fundingSource: expected.fundingSource,
          payer: expected.payer,
        },
        idempotencyKey: idempotencyKey('capture'),
      },
    );

    const rawCapture =
      payload && typeof payload === 'object' && 'capture' in (payload as Record<string, unknown>)
        ? (payload as Record<string, unknown>).capture
        : payload;

    const parsed = paypalCaptureResponseSchema.safeParse(rawCapture);
    if (!parsed.success) {
      throw new PaymentError('SERVER', 'Unexpected capture response from the payments service.');
    }
    const capture = parsed.data;

    const sandbox = this.config.environment === 'sandbox';
    if (capture.mode !== (sandbox ? 'demo' : 'live') || capture.finalCapture !== true ||
        capture.escrowStatus !== (sandbox ? 'SIMULATED' : 'NOT_APPLICABLE')) {
      throw new PaymentError('SERVER', 'Capture response was not from the live payments service.');
    }
    if (capture.orderId !== orderId) {
      throw new PaymentError('VALIDATION', 'Capture response does not match the requested order.');
    }
    if (capture.status !== (sandbox ? 'DEMO' : 'COMPLETED')) {
      const message =
        capture.status === 'PENDING'
          ? 'Your payment is pending review. You will be notified once it completes.'
          : 'The payment was not completed by PayPal.';
      throw new PaymentError(capture.status === 'PENDING' ? 'SERVER' : 'DECLINED', message);
    }
    if (capture.amount.currencyCode !== expected.currency) {
      throw new PaymentError('VALIDATION', 'Captured currency does not match the order.');
    }
    if (!amountsMatch(expected.expectedAmount, capture.amount.value)) {
      throw new PaymentError(
        'VALIDATION',
        `Captured amount mismatch: expected ${formatMoney(expected.expectedAmount, expected.currency)}, got ${formatMoney(capture.amount.value, capture.amount.currencyCode)}.`,
      );
    }

    return {
      id: capture.id,
      orderId: capture.orderId,
      status: capture.status,
      mode: capture.mode,
      amount: { currencyCode: capture.amount.currencyCode, value: capture.amount.value },
      finalCapture: capture.finalCapture,
      sellerProtection: capture.sellerProtection,
      createTime: capture.createTime,
      payer: capture.payer,
      fundingSource: capture.fundingSource,
      purchaseDescription: capture.purchaseDescription,
      escrowStatus: capture.escrowStatus,
    };
  }

  private async getAuthToken(): Promise<string | null> {
    try {
      const user = auth.currentUser;
      if (!user) return null;
      return await user.getIdToken();
    } catch {
      return null;
    }
  }

  private async requestJson(
    path: string,
    options: { method: 'POST' | 'GET'; body?: unknown; idempotencyKey: string },
  ): Promise<unknown> {
    const token = await this.getAuthToken();
    if (!token) {
      throw new PaymentError('AUTH', 'Please sign in to continue with the payment.');
    }

    const url = `${this.config.apiBaseUrl}${path}`;
    let lastError: PaymentError | null = null;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

      try {
        const response = await fetch(url, {
          method: options.method,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
            'Idempotency-Key': options.idempotencyKey,
          },
          body: options.body === undefined ? undefined : JSON.stringify(options.body),
          signal: controller?.signal,
          credentials: 'omit',
        });

        const text = await response.text();
        let parsed: unknown = undefined;
        if (text) {
          try {
            parsed = JSON.parse(text);
          } catch {
            if (response.ok) {
              throw new PaymentError('SERVER', 'The payments service returned an invalid response.');
            }
          }
        }

        if (response.ok) {
          return parsed;
        }

        const detail = readApiError(parsed);
        if (response.status === 401 || response.status === 403) {
          throw new PaymentError('AUTH', detail || 'Your session is not authorised for payments.', {
            status: response.status,
            retryable: false,
          });
        }
        if (response.status === 409) {
          // Idempotency / state conflict — do not silently retry.
          throw new PaymentError('SERVER', detail || 'This payment is already being processed.', {
            status: response.status,
            retryable: false,
          });
        }
        if (response.status >= 400 && response.status < 500) {
          throw new PaymentError('VALIDATION', detail || 'The payment request was rejected.', {
            status: response.status,
            retryable: false,
          });
        }

        const serverError = new PaymentError('SERVER', detail || 'The payments service is temporarily unavailable.', {
          status: response.status,
          retryable: true,
        });
        lastError = serverError;
      } catch (error) {
        const normalized = normalizePaymentError(error);
        if (!normalized.retryable) {
          throw normalized;
        }
        lastError = normalized;
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }

      if (attempt < MAX_ATTEMPTS) {
        await sleep(350 * attempt);
      }
    }

    throw lastError ?? new PaymentError('UNKNOWN', 'The payment could not be completed.');
  }
}

export const paypalService = new PayPalService();
export default paypalService;
