import { describe, expect, it } from 'vitest';
import {
  amountsMatch,
  calculateDepositQuote,
  calculateQuoteForCheckoutItem,
  calculateSubscriptionQuote,
  formatMoney,
  quoteToCents,
  roundMoney,
} from '../pricing';
import { PaymentError } from '../errors';
import type { PayPalCheckoutItem } from '../../../types';

describe('pricing', () => {
  it('rounds monetary values to whole cents half-up', () => {
    expect(roundMoney(1.005)).toBe(1.01);
    expect(roundMoney(10.004)).toBe(10);
    expect(roundMoney(0.2 * 100.005)).toBe(20);
  });

  it('calculates a canonical 20% deposit and 2% online fee', () => {
    const quote = calculateDepositQuote(1000);
    expect(quote).toMatchObject({
      kind: 'deposit',
      channel: 'online',
      currency: 'EUR',
      totalPrice: 1000,
      depositAmount: 200,
      platformFee: 20,
      totalCharged: 220,
      balanceDueLater: 800,
    });
    expect(quoteToCents(quote)).toEqual({
      totalPriceCents: 100000,
      depositCents: 20000,
      platformFeeCents: 2000,
      totalChargedCents: 22000,
    });
  });

  it('charges no platform fee for cash reservations', () => {
    const quote = calculateDepositQuote(1000, { channel: 'cash' });
    expect(quote.platformFee).toBe(0);
    expect(quote.totalCharged).toBe(200);
    expect(quote.balanceDueLater).toBe(800);
  });

  it('handles rounding for awkward prices', () => {
    const quote = calculateDepositQuote(99.99);
    expect(quote.depositAmount).toBe(20);
    expect(quote.platformFee).toBe(2);
    expect(quote.totalCharged).toBe(22);
    expect(quote.balanceDueLater).toBe(79.99);
  });

  it('calculates subscription quotes in full without fee', () => {
    const quote = calculateSubscriptionQuote(79.99, { currency: 'USD' });
    expect(quote).toMatchObject({
      kind: 'subscription',
      currency: 'USD',
      totalPrice: 79.99,
      depositAmount: 79.99,
      platformFee: 0,
      totalCharged: 79.99,
      balanceDueLater: 0,
    });
  });

  it('derives quotes from checkout items using canonical rates', () => {
    const tampered: PayPalCheckoutItem = {
      id: 'offer-1',
      type: 'OFFER_DEPOSIT',
      name: 'Wedding band',
      totalPrice: 500,
      depositAmount: 1,
      platformFee: 0,
      purchaseDescription: 'Offer',
    };
    const quote = calculateQuoteForCheckoutItem(tampered);
    expect(quote.depositAmount).toBe(100);
    expect(quote.platformFee).toBe(10);
    expect(quote.totalCharged).toBe(110);
  });

  it('rejects invalid, zero, negative or oversized amounts', () => {
    expect(() => calculateDepositQuote(0)).toThrow(PaymentError);
    expect(() => calculateDepositQuote(-50)).toThrow(PaymentError);
    expect(() => calculateDepositQuote(Number.NaN)).toThrow(PaymentError);
    expect(() => calculateDepositQuote(1_000_000)).toThrow(PaymentError);
    expect(() => calculateDepositQuote(0.1)).toThrow(PaymentError);
  });

  it('rejects unsupported currencies', () => {
    expect(() => calculateDepositQuote(100, { currency: 'XYZ' as never })).toThrow(PaymentError);
  });

  it('compares amounts to the cent', () => {
    expect(amountsMatch(10.1, 10.1)).toBe(true);
    expect(amountsMatch(10.1, 10.100000001)).toBe(true);
    expect(amountsMatch(10.1, 10.11)).toBe(false);
    expect(amountsMatch(Number.NaN, 10)).toBe(false);
  });

  it('formats money consistently', () => {
    expect(formatMoney(1234.5, 'EUR')).toContain('1,234.50');
    expect(formatMoney(10, 'USD')).toContain('10.00');
  });
});
