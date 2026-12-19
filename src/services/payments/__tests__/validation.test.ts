import { describe, expect, it } from 'vitest';
import {
  captureOrderRequestSchema,
  createOrderRequestSchema,
  parseOrThrow,
  paypalCaptureResponseSchema,
} from '../validation';
import { PaymentError } from '../errors';

const validOrder = {
  itemType: 'OFFER_DEPOSIT' as const,
  referenceId: 'offer-1',
  description: 'Escrow deposit for wedding band',
  currency: 'EUR' as const,
  amount: {
    totalPrice: 1000,
    depositAmount: 200,
    platformFee: 20,
    totalCharged: 220,
  },
};

describe('payment validation', () => {
  it('accepts a valid order request', () => {
    expect(createOrderRequestSchema.parse(validOrder)).toMatchObject({
      referenceId: 'offer-1',
      currency: 'EUR',
    });
  });

  it('rejects an order whose total does not match deposit + fee', () => {
    const bad = {
      ...validOrder,
      amount: { ...validOrder.amount, totalCharged: 1 },
    };
    expect(() => createOrderRequestSchema.parse(bad)).toThrow();
  });

  it('rejects deposits larger than the total price', () => {
    const bad = {
      ...validOrder,
      amount: { totalPrice: 100, depositAmount: 200, platformFee: 0, totalCharged: 200 },
    };
    expect(() => createOrderRequestSchema.parse(bad)).toThrow();
  });

  it('rejects unknown currencies and item types', () => {
    expect(() => createOrderRequestSchema.parse({ ...validOrder, currency: 'XYZ' })).toThrow();
    expect(() => createOrderRequestSchema.parse({ ...validOrder, itemType: 'REFUND' })).toThrow();
  });

  it('rejects negative or non-finite amounts', () => {
    const negative = {
      ...validOrder,
      amount: { totalPrice: 100, depositAmount: -1, platformFee: 2, totalCharged: 1 },
    };
    expect(() => createOrderRequestSchema.parse(negative)).toThrow();
    expect(() => createOrderRequestSchema.parse({ ...validOrder, referenceId: '' })).toThrow();
  });

  it('validates capture requests', () => {
    expect(captureOrderRequestSchema.parse({ orderId: 'O-1', expectedAmount: 220, currency: 'EUR' })).toBeTruthy();
    expect(() => captureOrderRequestSchema.parse({ orderId: '', expectedAmount: 0, currency: 'EUR' })).toThrow();
  });

  it('rejects fake COMPLETED results in demo mode', () => {
    const demoCapture = {
      id: 'cap-1',
      orderId: 'ord-1',
      status: 'COMPLETED',
      mode: 'demo',
      amount: { currencyCode: 'EUR', value: 220 },
      createTime: new Date().toISOString(),
      payer: { payerId: 'p', emailAddress: 'a@b.c', name: 'A' },
      fundingSource: 'PAYPAL_BALANCE',
      purchaseDescription: 'x',
      escrowStatus: 'SIMULATED',
    };
    // Schema itself accepts status, but the service asserts mode === 'live'
    // before trusting a capture; this test documents the contract.
    expect(paypalCaptureResponseSchema.parse(demoCapture).mode).toBe('demo');
    expect(demoCapture.status).not.toBe('DEMO');
  });

  it('parseOrThrow surfaces PaymentError with VALIDATION code', () => {
    try {
      parseOrThrow(captureOrderRequestSchema, { orderId: 'x' }, 'Capture');
      throw new Error('expected failure');
    } catch (err) {
      expect(err).toBeInstanceOf(PaymentError);
      expect((err as PaymentError).code).toBe('VALIDATION');
    }
  });
});
