# PayPal checkout on Firebase Hosting

`functions/index.js` handles immediate EUR capture to one configured merchant. There is no escrow, vendor routing, automatic payout or automatic refund. Confirm the merchant's right to collect marketplace deposits and settle with vendors before enabling live charges.

## Sandbox first

Use an isolated Firebase project with Auth, Firestore, Hosting, Functions and billing enabled. Use Node 22. Install dependencies with `npm ci` and `npm --prefix functions ci`.

1. Register `https://YOUR_HOST/api/payments/paypal/webhook` in the PayPal REST application for `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.REFUNDED` and `PAYMENT.CAPTURE.REVERSED`. Use the webhook ID for that environment.
2. Set `PAYPAL_CLIENT_SECRET` via `firebase functions:secrets:set PAYPAL_CLIENT_SECRET`. Never put it in a `VITE_` variable, settings or Firestore.
3. Configure `functions/.env.<project-id>` with `PAYPAL_ENVIRONMENT=sandbox`, `PAYPAL_CLIENT_ID`, `PAYPAL_MERCHANT_ID` (merchant account ID), and `PAYPAL_WEBHOOK_ID`.
4. Configure the web build for that Firebase project, `VITE_PAYMENTS_API_URL=/api`, `VITE_PAYPAL_ENVIRONMENT=sandbox`, `VITE_PAYPAL_CURRENCY=EUR`, and matching `VITE_PAYPAL_CLIENT_ID`. An empty API URL runs the local simulation. The Firebase Hosting rewrite is required; Vite and Vercel alone do not provide this endpoint.
5. Run `npm test`, `npm --prefix functions test`, `npm run build`, then deploy the selected Firebase project with `firebase deploy --only firestore:rules,functions,hosting`. See [event planning](PLANNING.md) for email setup and scheduled jobs.
6. Use a signed-in buyer with a current pending offer on their published request or a future event and package from a verified business. For plans, use the business owner and Firestore `subscriptionPlans/pro` or `subscriptionPlans/premium`. Prices come from Firestore. A €1,000 service should charge €220 (€200 deposit + €20 fee).
7. Check `sandboxPaypalOrders` and `sandboxPaypalIntents` with server privileges. Test retry, replay, wrong buyer, price change, cancellation, partial then full refund from the PayPal dashboard. Sandbox returns `DEMO` and does not issue paid bookings or subscriptions.

For production repeat with separate live credentials, webhook and `production` on both sides. Check `paypalOrders`, `paypalIntents`, `transactions/pp-<captureId>` and `bookings/pp-<captureId>`. Never use the browser settings panel to switch environments.

## Reconciliation

`OPEN` deposit orders hold the vendor date for ten minutes. Subscription orders expire after three hours. `CAPTURING` blocks replacement while the result is uncertain. Retry the original capture with the same order ID; a verified completion notification can settle an interrupted request. Monitor stuck intents, denied payments, disputes, webhook failures and discrepancies with PayPal. Investigate with the merchant before clearing a lock. A timeout is not proof of failure.

Refunds are initiated in PayPal. Notifications update full/partial status; consult the PayPal ledger for exact amounts, dispute outcomes and reconciliation before approving withdrawals. Partial refunds require manual review. Full refunds revoke the matching paid tier. Subscription purchases are one-time charges; automatic renewal and scheduled expiry are outside this handler.
