# Eventor Payments — Architecture & Server Contract

This document describes how Eventor handles money and the exact contract the
trusted payments backend must implement. The web client is intentionally **not**
authoritative for payments.

## Modes

| Mode | Trigger | Behaviour |
| ---- | ------- | --------- |
| **LIVE** | `VITE_PAYMENTS_API_URL` is set | Orders and captures go through the Eventor Payments API with a Firebase ID token + idempotency key. Card / PayPal data is collected only in PayPal's hosted checkout. |
| **DEMO** | `VITE_PAYMENTS_API_URL` is empty | Payments are simulated locally. Results are marked `mode: 'demo'`, `status: 'DEMO'`, `isDemo: true`. Bookings created from demo payments keep `depositStatus: 'PENDING'`, transactions are `PENDING`, and subscriptions are **not** activated. |

Demo captures never return `COMPLETED`, so no code path can mistake a
simulation for a settled payment.

## Client-side guarantees

- **Canonical pricing** (`src/services/payments/pricing.ts`): deposit = 20% of
  the service price, online platform fee = 2% (0% for cash). Total price, fee
  and currency are recomputed client-side so tampered UI props cannot change
  the requested amount. The server must recompute them again from stored data.
- **No raw card data**: `PayPalCheckoutModal` never renders PAN / expiry / CVV
  inputs. Live mode renders PayPal JS SDK buttons (`intent=capture&currency=...`),
  which open PayPal-hosted authentication and card forms.
- **Strict capture verification** (`src/services/paypalService.ts`): a live
  capture is accepted only when the response parses with the expected schema,
  `mode === 'live'`, `orderId` matches, `status === 'COMPLETED'`, and the
  captured currency + amount equal the expected quote to the cent.
- **Timeout / retry / idempotency**: every API request uses a 20 s timeout,
  at most 2 attempts for retryable failures, `Authorization: Bearer <Firebase ID token>`
  and a per-request `Idempotency-Key` header. 4xx errors (except transient)
  are never retried.
- **Double-submit protection**: the checkout modal holds a submission lock and
  `storageService` de-duplicates bookings by offer id / PayPal order / capture id
  and refuses to create a duplicate transaction for the same reference.

## Environment variables (client)

| Variable | Purpose |
| -------- | ------- |
| `VITE_PAYMENTS_API_URL` | Base URL of the payments API (no trailing slash). Empty = demo mode. |
| `VITE_PAYPAL_CLIENT_ID` | PayPal JS SDK client id (public). |
| `VITE_PAYPAL_CURRENCY` | One of `EUR`, `USD`, `GBP`, `BGN`. |
| `VITE_PAYPAL_ENVIRONMENT` | `sandbox` or `production` (metadata only; the server decides). |

No PayPal client secret, webhook id or API credentials may ever be placed in
`VITE_*` variables.

## API contract

All endpoints are JSON over HTTPS and require
`Authorization: Bearer <Firebase ID token>` and `Idempotency-Key: <uuid>`.
Unknown or malformed payloads must return `400` with `{ "message": "..." }`.
Auth failures return `401/403`, state conflicts `409`, unexpected errors `5xx`.

### `POST /payments/paypal/orders`

Request body (validated by `createOrderRequestSchema`):

```json
{
  "itemType": "OFFER_DEPOSIT | PACKAGE_DEPOSIT | SUBSCRIPTION",
  "referenceId": "offer-123",
  "description": "20% escrow deposit ...",
  "currency": "EUR",
  "amount": {
    "totalPrice": 1000,
    "depositAmount": 200,
    "platformFee": 20,
    "totalCharged": 220
  },
  "customer": { "id": "uid", "email": "a@b.c", "name": "Name" }
}
```

Server duties:

1. Verify the Firebase ID token, derive the user from `uid` (ignore
   `customer.id` if it differs).
2. Load the referenced offer / package / subscription plan from Firestore.
   Recompute `depositAmount`, `platformFee`, `totalCharged` from stored prices
   and the canonical rates. Reject if they differ from the request (tampering).
3. Verify ownership/entitlement and that the offer is still acceptable.
4. Create a PayPal order with `intent: CAPTURE`, `purchase_units[0].amount`
   equal to `totalCharged` in major units, `custom_id` / `reference_id` set to
   the reference, and `application_context.return_url` / `cancel_url` pointing
   back to the app.
5. Persist an order record (`payments` collection) keyed by the idempotency
   key so retries return the same order.

Response:

```json
{
  "order": {
    "id": "5O190127TN364715T",
    "status": "CREATED",
    "createTime": "2026-01-01T10:00:00Z"
  }
}
```

### `POST /payments/paypal/orders/{orderId}/capture`

Request body: `{ "expectedAmount": 220, "currency": "EUR" }` (plus optional
payer / funding hints, never trusted for money).

Server duties:

1. Verify the caller owns the order record.
2. For an order created from the JS SDK buttons, call PayPal
   `POST /v2/checkout/orders/{orderId}/capture` on the server.
3. Verify PayPal capture status is `COMPLETED`, currency and amount match the
   stored order, and the order is not already captured.
4. Write a `transactions` record and update the `bookings` deposit status to
   `PAID` inside a Firestore transaction (Admin SDK). Confirming payment in
   Firestore is server-only — client writes to financial fields are rejected by
   `firestore.rules`.
5. Return the capture in the exact shape parsed by
   `paypalCaptureResponseSchema`:

```json
{
  "capture": {
    "id": "CAPTURE-ID",
    "orderId": "ORDER-ID",
    "status": "COMPLETED",
    "mode": "live",
    "amount": { "currencyCode": "EUR", "value": 220 },
    "finalCapture": true,
    "sellerProtection": { "status": "ELIGIBLE", "disputeCategories": [] },
    "createTime": "2026-01-01T10:01:00Z",
    "payer": { "payerId": "PAYER", "emailAddress": "a@b.c", "name": "Name" },
    "fundingSource": "PAYPAL_BALANCE",
    "purchaseDescription": "20% escrow deposit ...",
    "escrowStatus": "HELD_IN_ESCROW"
  }
}
```

For an async / pending capture return `status: "PENDING"`; the client surfaces
it as an error and the webhook reconciles the final state.

### `POST /webhooks/paypal`

The webhook endpoint (no user auth, verified via PayPal) is the source of
truth for settlement:

1. Verify the signature with PayPal's
   `POST /v1/notifications/verify-webhook-signature` using the webhook id from
   server-side config; reject if `verification_status != SUCCESS`.
2. Handle `PAYMENT.CAPTURE.COMPLETED` (finalise booking/transaction),
   `PAYMENT.CAPTURE.DENIED` / `PAYMENT.CAPTURE.REFUNDED` (update state, refund
   escrow ledger), `CHECKOUT.ORDER.APPROVED` (optional), `CUSTOMER.DISPUTE.*`
   (freeze payout / open dispute).
3. Be idempotent — deduplicate by event id and capture id.
4. Always respond `200` after persisting; retries come from PayPal.

## Firestore data & rules

- `transactions`: admin/server-write only. Reads allowed to the owning customer
  or business. The browser's local cache is a UI convenience only.
- `bookings`: clients may create a booking with `depositStatus: 'PENDING'` and
  update only its `status`. Amounts, payment references and `depositStatus`
  can only be changed by the Admin SDK after a verified capture.
- `payments` (server-managed collection): order/capture ledger with idempotency
  keys, amounts, user id, reference id and PayPal ids. Client access denied.

## Refunds, payouts, disputes

- Refunds: server-initiated `POST /v2/payments/captures/{captureId}/refund`,
  recorded against the transaction; partial refunds must not exceed the
  captured amount.
- Payouts: business payout requests remain read-only for the owner after
  creation; payout execution is server/admin only and should reference the
  escrow ledger, releasing funds only after the event date / completion.
- Disputes: PayPal dispute webhooks update the transaction and block payouts;
  sellers respond via PayPal's Resolution Center.

## Tests

`npm test` runs unit tests for pricing/rounding, payload validation and the
demo payment client. Live mode requires the backend contract above and a
PayPal sandbox for end-to-end tests.
