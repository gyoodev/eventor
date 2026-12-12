/**
 * Eventor PayPal Checkout & Capture Payment Service
 *
 * ⚠️ SIMULATION ONLY: createOrder() and captureOrder() generate synthetic IDs
 * and always return COMPLETED without contacting PayPal. This is suitable for
 * UI demos, never for real money or for marking a booking as paid.
 *
 * Production requirements:
 *  - create/capture orders on a trusted server using PAYPAL_CLIENT_SECRET
 *  - verify the capture response and webhook signature server-side
 *  - only then mark the booking/transaction as paid
 */

export interface PayPalConfig {
  clientId: string;
  currency: string;
  environment: 'sandbox' | 'production';
}

export interface PayPalOrderUnit {
  referenceId?: string;
  description: string;
  amount: {
    currencyCode: string;
    value: number;
    breakdown?: {
      itemTotal?: number;
      platformFee?: number;
      taxTotal?: number;
    };
  };
  customId?: string;
  invoiceId?: string;
  payee?: {
    emailAddress?: string;
    merchantId?: string;
  };
}

export interface PayPalCreateOrderParams {
  intent?: 'CAPTURE';
  purchaseUnits: PayPalOrderUnit[];
  payer?: {
    name?: { givenName?: string; surname?: string };
    emailAddress?: string;
  };
}

export interface PayPalOrder {
  id: string;
  status: 'CREATED' | 'SAVED' | 'APPROVED' | 'COMPLETED' | 'VOIDED';
  intent: 'CAPTURE';
  createTime: string;
  purchaseUnits: PayPalOrderUnit[];
  links?: Array<{ href: string; rel: string; method: string }>;
}

export interface PayPalCapture {
  id: string;
  orderId: string;
  status: 'COMPLETED' | 'DECLINED' | 'PENDING';
  amount: {
    currencyCode: string;
    value: number;
  };
  finalCapture: boolean;
  sellerProtection: {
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
  escrowStatus: 'HELD_IN_ESCROW' | 'RELEASED';
}

class PayPalService {
  private config: PayPalConfig;
  private scriptLoaded: boolean = false;

  constructor() {
    this.config = {
      // No hardcoded fallback: a public sandbox client id in source looks like
      // a real credential and hides misconfiguration. Set VITE_PAYPAL_CLIENT_ID.
      clientId: import.meta.env.VITE_PAYPAL_CLIENT_ID || '',
      currency: import.meta.env.VITE_PAYPAL_CURRENCY || 'EUR',
      environment: (import.meta.env.VITE_PAYPAL_ENVIRONMENT as 'sandbox' | 'production') || 'sandbox',
    };
  }

  public getConfig(): PayPalConfig {
    // SECURITY: never read payment credentials or mode from localStorage.
    // Both are client-controlled, so trusting them allows payment redirection
    // and mode downgrade. Server-side capture verifies the real credentials.
    return { ...this.config };
  }

  /**
   * Dynamically loads the PayPal JS SDK into the document head
   */
  public async loadSdk(): Promise<boolean> {
    if (typeof window === 'undefined') return false;
    if (this.scriptLoaded || (window as any).paypal) {
      this.scriptLoaded = true;
      return true;
    }

    const currentConfig = this.getConfig();

    if (!currentConfig.clientId) {
      // Without a configured client id the SDK cannot be loaded. The checkout
      // UI can still run its local simulation, but no real payment is possible.
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(
        currentConfig.clientId
      )}&currency=${encodeURIComponent(currentConfig.currency)}&intent=capture&components=buttons`;
      script.async = true;
      script.onload = () => {
        this.scriptLoaded = true;
        resolve(true);
      };
      script.onerror = () => {
        // Fallback gracefully in offline/mock/sandbox mode
        resolve(false);
      };
      document.head.appendChild(script);
    });
  }

  /**
   * STEP 1: CHECKOUT / CREATE ORDER
   * Generates a PayPal order with intent CAPTURE and itemized purchase description.
   */
  public async createOrder(params: PayPalCreateOrderParams): Promise<PayPalOrder> {
    if (!params.purchaseUnits || params.purchaseUnits.length === 0) {
      throw new Error('Order must contain at least one purchase unit.');
    }
    const totalVal = params.purchaseUnits.reduce((sum, u) => sum + (u.amount?.value || 0), 0);
    if (!Number.isFinite(totalVal) || totalVal <= 0) {
      throw new Error('Invalid payment amount. Total must be greater than zero.');
    }

    const timestamp = Date.now();
    const generatedOrderId = `EC-${Math.random().toString(36).substring(2, 8).toUpperCase()}${timestamp.toString().slice(-4)}`;

    // Simulated network latency matching PayPal API standards
    await new Promise((res) => setTimeout(res, 400));

    const newOrder: PayPalOrder = {
      id: generatedOrderId,
      status: 'CREATED',
      intent: 'CAPTURE',
      createTime: new Date().toISOString(),
      purchaseUnits: params.purchaseUnits,
      links: [
        {
          href: `https://www.sandbox.paypal.com/checkoutnow?token=${generatedOrderId}`,
          rel: 'approve',
          method: 'GET',
        },
        {
          href: `https://api.sandbox.paypal.com/v2/checkout/orders/${generatedOrderId}/capture`,
          rel: 'capture',
          method: 'POST',
        },
      ],
    };

    return newOrder;
  }

  /**
   * STEP 2: CAPTURE PAYMENT
   * Executes funds capture on the created order, transitioning status to COMPLETED.
   */
  public async captureOrder(
    orderId: string,
    details: {
      fundingSource?: 'PAYPAL_BALANCE' | 'PAY_LATER' | 'CARD';
      payerEmail?: string;
      payerName?: string;
      totalAmount: number;
      purchaseDescription: string;
    }
  ): Promise<PayPalCapture> {
    if (!orderId || !orderId.trim()) {
      throw new Error('Missing PayPal Order ID for capture.');
    }
    if (!Number.isFinite(details.totalAmount) || details.totalAmount <= 0) {
      throw new Error('Invalid capture amount.');
    }

    // Simulated network capture roundtrip
    await new Promise((res) => setTimeout(res, 800));

    const currentConfig = this.getConfig();
    const generatedCaptureId = `PAYID-CAP-${Math.random().toString(36).substring(2, 9).toUpperCase()}${Date.now().toString().slice(-4)}`;
    const captureResult: PayPalCapture = {
      id: generatedCaptureId,
      orderId,
      status: 'COMPLETED',
      amount: {
        currencyCode: currentConfig.currency,
        value: details.totalAmount,
      },
      finalCapture: true,
      sellerProtection: {
        status: 'ELIGIBLE',
        disputeCategories: [
          'ITEM_NOT_RECEIVED',
          'UNAUTHORIZED_TRANSACTION',
        ],
      },
      createTime: new Date().toISOString(),
      payer: {
        payerId: `PAYER-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        emailAddress: details.payerEmail || 'client@eventor.com',
        name: details.payerName || 'Verified Client',
      },
      fundingSource: details.fundingSource || 'PAYPAL_BALANCE',
      purchaseDescription: details.purchaseDescription,
      escrowStatus: 'HELD_IN_ESCROW',
    };

    return captureResult;
  }
}

export const paypalService = new PayPalService();
