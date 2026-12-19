# Event planning operations

Deploy Firestore rules, Functions and Hosting together using the [PayPal setup](PAYPAL.md). Callable functions run in `europe-west1`. Use separate sandbox and production projects. The local demo uses browser storage and does not reserve shared dates.

## Business panel

Deploy `publishEvent`, `publishRequest`, `sendProposal`, rules and the web build together. The triggers populate `opportunities` from the latest source document. Once the triggers are live, run `node functions/backfill-opportunities.js PROJECT_ID` with authorized Application Default Credentials to index existing published requests and events that explicitly accept offers. This is safe to repeat. Older events without a visibility choice stay private until the organizer enables proposals in the event editor. Older requests without a recorded recipient cannot be identified as direct automatically. Review those before importing.

Test with separate accounts: select a service in a new event, check the matching and all-events tabs, send a proposal, and check the customer's offers and bell. A direct inquiry should appear only for its recipient. Vendors can make proposals before verification; checkout still requires a verified business. A vendor may submit one offer per request. A booked service closes its generated request while other service categories remain open.

## Availability

One business can serve one booking per calendar date. `availability` stores the business ID, date, anonymous token, state and hold deadline. Firestore transactions check the business calendar, existing bookings and competing holds. Expired `HELD` slots are reusable without a scheduled cleanup. `CAPTURING` slots require reconciliation before release. Sandbox holds use `sandboxAvailability` and do not appear in the public directory.

For existing bookings created before rollout, block occupied dates in the business calendar before opening the public directory. Checkout also checks legacy confirmed and in-progress bookings. Unblock any manually blocked dates after approved cancellations. New bookings use server-managed slots. Package guest capacity is optional; missing limits require vendor confirmation.

## Cancellations

Customer bookings and the vendor's booking status menu offer cancellation requests. Admin → Transactions contains the review queue. Cancellation tiers use calendar days in Europe/Sofia. Only confirmed deposits count. An approval releases the slot, records the decision and notifies the parties. Initiate the actual refund in PayPal or arrange a cash handover separately. Reconcile against prior refunds before paying. One case per booking; escalations after a decline require support.

## Guests

Each link grants access to one invitation, including the ability to change that group's reply. Share privately. Delete the invitation to revoke access. Invitation details reflect the event at creation; reissue after a date or venue change. The catering estimate is separate from actual spending.

## Reminders

Enable Cloud Scheduler and install Firebase's **Trigger Email from Firestore** extension on the `mail` collection. Configure SMTP and a verified sender in the extension and set `EVENTOR_SITE_URL` to the canonical HTTPS origin without a trailing slash in the Functions environment. Do not allow client access to `mail` or `reminderLog`.

Customers opt in by saving their preferences on the dashboard. The job checks today and tomorrow at 09:00 and 17:00 Europe/Sofia. Each item and deadline produces at most one reminder. In-app messages appear in the bell. Email uses only verified Firebase Auth addresses. Check the extension's delivery records and function logs for failures. Before launch, exercise two concurrent checkouts, a cancellation, a guest reply without signing in, and verified/unverified email delivery in an isolated project.
