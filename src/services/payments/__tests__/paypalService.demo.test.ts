import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../firebase', () => ({
  auth: { currentUser: null },
}));

import { PayPalService } from '../../paypalService';
import { calculateDepositQuote } from '../pricing';
import { PaymentError } from '../errors';

function setEnv(key: string, value: string | undefined) {
  if (value === undefined) {
    delete (import.meta.env as Record<string, unknown>)[key];
  } else {
    (import.meta.env as Record<string, unknown>)[key] = value;
  }
}

describe('PayPalService', () => {
  beforeEach(() => {
    setEnv('VITE_PAYMENTS_API_URL', undefined);
    setEnv('VITE_PAYPAL_CURRENCY', 'EUR');
  });

  it('runs in explicit demo mode when no payments API is configured', () => {
    const service = new PayPalService();
    expect(service.getConfig().mode).toBe('demo');
    expect(service.isDemo()).toBe(true);
    expect(service.isLive()).toBe(false);
  });

  it('creates a demo order with demo mode marker', async () => {
    const service = new PayPalService();
    const order = await service.createOrder({
      itemType: 'OFFER_DEPOSIT',
      referenceId: 'offer-1',
      description: 'Deposit',
      quote: calculateDepositQuote(500),
    });
    expect(order.mode).toBe('demo');
    expect(order.id).toMatch(/^DEMO-ORD-/);
    expect(order.status).toBe('CREATED');
  });

  it('never returns COMPLETED from a demo capture', async () => {
    const service = new PayPalService();
    const order = await service.createOrder({
      itemType: 'OFFER_DEPOSIT',
      referenceId: 'offer-1',
      description: 'Deposit',
      quote: calculateDepositQuote(500),
    });
    const capture = await service.captureOrder(order.id, {
      expectedAmount: 110,
      currency: 'EUR',
      purchaseDescription: 'Deposit',
    });
    expect(capture.mode).toBe('demo');
    expect(capture.status).toBe('DEMO');
    expect(capture.status).not.toBe('COMPLETED');
    expect(capture.escrowStatus).toBe('SIMULATED');
  });

  it('validates input before simulating a capture', async () => {
    const service = new PayPalService();
    await expect(
      service.captureOrder('', { expectedAmount: 10, currency: 'EUR', purchaseDescription: 'x' }),
    ).rejects.toBeInstanceOf(PaymentError);
  });

  it('requires authentication in live mode', async () => {
    setEnv('VITE_PAYMENTS_API_URL', 'https://api.example.test');
    const service = new PayPalService();
    expect(service.isLive()).toBe(true);
    await expect(
      service.createOrder({
        itemType: 'OFFER_DEPOSIT',
        referenceId: 'offer-1',
        description: 'Deposit',
        quote: calculateDepositQuote(500),
      }),
    ).rejects.toMatchObject({ code: 'AUTH' });
  });
});
