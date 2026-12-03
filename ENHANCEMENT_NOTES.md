# WorkerConnect enhancement notes

This update extends the supplied React 19 + Vite + Firebase application. Existing authentication, worker discovery/map, live presence/location, booking negotiation, ID verification, reviews, fee handling and the support chatbot were retained.

## Implemented in this source update

- Appointment date/time selection in the existing booking sheet, urgent-service flag, worker working days/hours/break/unavailable settings, live slot availability lookup, transaction-based hourly slot reservations, overlap prevention, customer rescheduling, and slot release on cancellation/rejection/completion.
- Private booking chat for the customer and assigned worker, with real-time message listeners, text and small image attachments (PNG/JPG/WEBP/GIF, max 250 KB), timestamps, read receipts and message notifications. Conversations are created on acceptance; legacy accepted bookings can create their conversation on first message.
- Invoice creation on job completion, invoice history for both parties, print-to-PDF output, and worker-entered material charges/payment method/payment status. This is manual record keeping only; no payment gateway or payment collection is present. The existing worker platform fee is not added to the customer invoice total.
- Firestore-backed notification centre with unread count, history, mark-read and mark-all-read. Booking request, acceptance, counteroffer, cancellation/rejection, job-start, completion, reschedule and message events create notifications.
- Worker search filters for availability, verification, daily price, distance and minimum rating; sorting by distance, rating, price and experience; rule-based service keyword recommendations; favourite and recently viewed worker shortcuts.
- Customer dashboard booking summaries, upcoming/previous booking lists, rescheduling, favourites/recent worker shortcuts and invoice history. Worker dashboard availability settings, appointment list/calendar, invoice history and existing live Firestore analytics.
- About, Contact, Help Centre, FAQ and Terms pages; account settings with saved addresses and password reset email action. Existing Privacy and 404 pages remain.
- English, Malayalam and Hindi language selection. Navigation, booking form labels and notification titles have translations; untranslated content currently falls back to English. Noto Malayalam/Devanagari fonts are loaded for correct glyph rendering.
- Burgundy/Navy 3D button/card interactions, hover/press depth, and reduced-motion support.

## Firestore changes

`firestore.rules` now includes access controls for `bookingSlots`, `conversations/{bookingId}/messages`, `notifications` and `invoices`, plus validation for worker availability and booking schedules. Existing collections are retained. No migration is required for old booking documents; older records without schedule fields continue to render. Older accepted bookings can establish a chat when a participant sends the first message.

Publish the updated rules before using the new features:

```bash
firebase deploy --only firestore:rules
```

Review the rules in Firebase Console before publishing to production. The app has not been connected to a Firebase Emulator in this environment, so the rules have not been emulator-compiled or integration-tested here.

## Configuration

- Preserve the existing Firebase project configuration in `src/services/firebase.js`. Firebase web config is client-side configuration, not a private service-account credential. Do not add service-account keys to the frontend.
- The existing Google Maps integration still requires `VITE_GOOGLE_MAPS_API_KEY` in a local `.env` file. Restrict that key by HTTP referrer and enable only the Maps/Routes/Geocoding APIs the project uses.
- Optional 3D Google Maps rendering uses `VITE_MAP_3D=true` and a vector `VITE_GOOGLE_MAP_ID`.
- Message images are stored as small data URLs in Firestore, not Firebase Storage. This keeps setup simple but is intentionally size-limited; production-scale image messaging should move to Firebase Storage with matching Storage rules.
- Automatic scheduled appointment reminders and notifications for travel/arrival milestones require a trusted backend (for example, Firebase Cloud Functions plus Cloud Scheduler). The current source creates real-time notifications for events initiated in the app, but does not run scheduled jobs in the background.

## Known limitations / remaining work

- A true calendar grid with drag/drop, worker-specific public slot browsing, and backend-scheduled reminders are not included; the worker dashboard shows a date-ordered appointment calendar/list and customers check a chosen slot before submitting.
- Notification bodies and most secondary page copy are still English; translated navigation, core booking labels and notification titles are in place.
- Saved addresses are stored in Account Settings but are not yet selectable as a booking location; booking continues to use the existing browser location flow.
- Favourite and recently viewed shortcuts show workers currently available in the live worker explorer. Recently viewed IDs are stored locally in the browser; favourites are stored on the user's Firestore profile.
- PDF download uses the browser's print dialog (choose “Save as PDF”) rather than a server-generated PDF file.
- No online payment gateway, worker portfolio/gallery feature, or complaints/disputes system was added.

## Verification performed

- TypeScript's parser successfully parsed all 115 JavaScript/JSX source files with zero syntax diagnostics.
- All relative source imports were checked; zero unresolved relative imports were found.
- `npm ci` was attempted twice but timed out in this environment. Consequently `node_modules` was unavailable, `npm run build` could not run (`vite: not found`), and ESLint / browser / Firebase integration tests could not be run here.

Before deployment, run:

```bash
npm ci
npm run lint
npm run build
firebase deploy --only firestore:rules
firebase deploy --only hosting
```
