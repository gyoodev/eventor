import { z } from 'zod';
import { PAYMENT_LIMITS, SUPPORTED_CURRENCIES } from './pricing';
import { PaymentError } from './errors';

const money = z
  .number()
  .finite()
  .min(0)
  .max(PAYMENT_LIMITS.maxOrderAmount);

export const currencySchema = z.enum(SUPPORTED_CURRENCIES);

export const paymentItemTypeSchema = z.enum(['OFFER_DEPOSIT', 'PACKAGE_DEPOSIT', 'SUBSCRIPTION']);

export const paymentAmountSchema = z
  .object({
    totalPrice: money,
    depositAmount: money,
    platformFee: money,
    totalCharged: money,
  })
  .refine((a) => Math.abs(a.depositAmount + a.platformFee - a.totalCharged) < 0.005, {
    message: 'Total charged must equal deposit plus platform fee.',
  })
  .refine((a) => a.depositAmount > 0, { message: 'Deposit must be greater than zero.' })
  .refine((a) => a.depositAmount <= a.totalPrice + 0.005, {
    message: 'Deposit cannot exceed the total price.',
  });

export const createOrderRequestSchema = z.object({
  businessId: z.string().max(128).optional(),
  eventId: z.string().max(128).optional(),
  billingCycle: z.enum(['monthly','yearly']).optional(),
  itemType: paymentItemTypeSchema,
  referenceId: z.string().trim().min(1).max(128),
  description: z.string().trim().min(1).max(1000),
  currency: currencySchema,
  amount: paymentAmountSchema,
  customer: z
    .object({
      id: z.string().trim().max(128).optional(),
      email: z.string().trim().email().max(254).optional(),
      name: z.string().trim().max(160).optional(),
    })
    .optional(),
});

export type CreateOrderRequest = z.infer<typeof createOrderRequestSchema>;

export const captureOrderRequestSchema = z.object({
  orderId: z.string().trim().min(1).max(128),
  expectedAmount: money.refine((v) => v > 0, { message: 'Expected amount must be positive.' }),
  currency: currencySchema,
  fundingSource: z.enum(['PAYPAL_BALANCE', 'PAY_LATER', 'CARD']).optional(),
  payer: z
    .object({
      email: z.string().trim().email().max(254).optional(),
      name: z.string().trim().max(160).optional(),
    })
    .optional(),
});

export type CaptureOrderRequest = z.infer<typeof captureOrderRequestSchema>;

export const paypalCaptureResponseSchema = z.object({
  id: z.string().min(1),
  orderId: z.string().min(1),
  status: z.enum(['COMPLETED', 'DECLINED', 'PENDING', 'DEMO']),
  mode: z.enum(['live', 'demo']),
  amount: z.object({
    currencyCode: currencySchema,
    value: z.number().finite(),
  }),
  finalCapture: z.boolean().optional(),
  sellerProtection: z
    .object({
      status: z.enum(['ELIGIBLE', 'PARTIALLY_ELIGIBLE', 'NOT_ELIGIBLE']),
      disputeCategories: z.array(z.string()),
    })
    .optional(),
  createTime: z.string(),
  payer: z.object({
    payerId: z.string(),
    emailAddress: z.string(),
    name: z.string(),
  }),
  fundingSource: z.enum(['PAYPAL_BALANCE', 'PAY_LATER', 'CARD']),
  purchaseDescription: z.string(),
  escrowStatus: z.enum(['NOT_APPLICABLE', 'SIMULATED']),
});

export function parseOrThrow<T>(schema: z.ZodType<T>, input: unknown, label: string): T {
  const result = schema.safeParse(input);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new PaymentError('VALIDATION', `${label}: ${first?.message || 'invalid payload'}`);
  }
  return result.data;
}
