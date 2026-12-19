/**
 * Typed payment errors so the UI can render accurate, localised messages
 * instead of leaking raw provider / network errors.
 */
export type PaymentErrorCode =
  | 'VALIDATION'
  | 'CONFIG'
  | 'AUTH'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'DECLINED'
  | 'SERVER'
  | 'CANCELLED'
  | 'UNKNOWN';

export interface PaymentErrorOptions {
  retryable?: boolean;
  status?: number;
  cause?: unknown;
}

export class PaymentError extends Error {
  public readonly code: PaymentErrorCode;
  public readonly retryable: boolean;
  public readonly status?: number;

  constructor(code: PaymentErrorCode, message: string, options: PaymentErrorOptions = {}) {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
    this.retryable = options.retryable ?? (code === 'NETWORK' || code === 'TIMEOUT' || code === 'SERVER');
    this.status = options.status;
    if (options.cause !== undefined) {
      (this as { cause?: unknown }).cause = options.cause;
    }
  }
}

export function isPaymentError(error: unknown): error is PaymentError {
  return error instanceof PaymentError;
}

export function normalizePaymentError(error: unknown): PaymentError {
  if (isPaymentError(error)) return error;
  if (error instanceof DOMException && error.name === 'AbortError') {
    return new PaymentError('TIMEOUT', 'The payment request timed out.');
  }
  if (error instanceof TypeError) {
    return new PaymentError('NETWORK', 'Network request failed.', { cause: error });
  }
  const message = error instanceof Error ? error.message : String(error ?? 'Unknown payment error');
  return new PaymentError('UNKNOWN', message, { cause: error });
}
