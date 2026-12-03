# WorkerConnect setup

## Run locally

1. Install Node.js 22 or newer.
2. Copy `.env.example` to `.env` and add a Google Maps browser key. Restrict that key to your deployed domain and localhost, and enable the Maps JavaScript API. Routes API is optional; the app has route fallbacks.
3. Install packages with `npm ci`.
4. Start the development server with `npm run dev`.
5. Run checks with `npm run lint` and `npm run build`.

## Firebase setup

- The app uses the Firebase project configured in `src/services/firebase.js`. Confirm that Authentication email/password and Google sign-in providers are enabled, and add your local/deployed hostnames under Authentication authorised domains.
- Publish the included Firestore rules before testing bookings, reviews, worker qualifications, verification, and fees: `firebase deploy --only firestore:rules`.
- Deploy the frontend with `npm run deploy` after a successful local production build.
- Create the initial administrator document at `admins/{your-auth-uid}` from the Firebase Console. Client-side users cannot grant themselves admin access.

## Important runtime notes

- Browser geolocation requires HTTPS (localhost is allowed) and the user must grant location permission.
- Google Maps requires a valid restricted browser key and an enabled Maps JavaScript API. If the key is missing or rejected, the map shows an on-screen setup message; Firebase booking/auth features are separate.
- Firebase credentials, API restrictions, authorised domains, billing, and deployed Firestore rules are project-console settings and cannot be verified by a local source build.
