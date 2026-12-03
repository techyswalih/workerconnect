# WorkerConnect

React + Vite + Tailwind 4 + Firebase + Google Maps.

## Run it

```bash
npm install
cp .env.example .env     # add your Google Maps key
npm run dev
```

## Google Cloud checklist (live tracking needs these)

- **Maps JavaScript API** enabled
- **Routes API** enabled (road route + ETA). Without it the map falls back to a dashed straight line.
- **Geocoding API** enabled (optional, only for the address text on worker sign-up)
- Billing on, key restricted to your site's address

## Testing live location

Browsers only allow GPS on **HTTPS or localhost**. Opening `http://192.168.x.x:5173` on a phone will be blocked.
Deploy (Firebase Hosting, Netlify, Vercel) or use a tunnel such as `cloudflared tunnel --url http://localhost:5173`.

To try it on one computer: log in as a customer in one browser profile and as a worker in another (or use an
incognito window). Book the worker, accept the job on the worker side, and watch the car appear.

## Firestore

`firestore.rules` is a starting point. Bookings now store `workerUid`, so older test bookings will not appear for workers.

## Structure

```
src/
  context/AuthContext.jsx        session + role, waits for Firebase before rendering
  hooks/useLiveLocationSharing   worker GPS -> Firestore (throttled, resumes after refresh)
  hooks/useCurrentPosition       customer GPS with clear error messages
  components/WorkerMap.jsx       map, markers, route, live car
  components/BookingTracker.jsx  customer status + ETA card
  components/WorkerExplorer.jsx  map + searchable list (public page and customer dashboard)
  pages/                         Home, Login, Signup, WorkerRegister, Workers, dashboards
```

## Owner (admin) access

1. Sign up normally with the owner email, then copy that account's **User UID** (Firebase Console > Authentication > Users).
2. Firestore Database > **Start collection** `admins` > Document ID = that UID > add a field `email` (string) > Save.
3. Log in again. The owner is taken to `/admin`, where every worker, customer, booking and job photo is listed.

Only the Firebase Console can add or remove owners; the app and its users cannot.

## Job photos

When a worker completes a job they must add 1 to 4 photos. Photos are shrunk on the phone and stored in the
`jobPhotos` collection (no paid Firebase Storage plan needed). Workers and the owner can read them.

## Deploying

```
npm run deploy      # builds, then publishes to Firebase Hosting
```

## Google sign-in

Firebase Console > Authentication > Sign-in method > **Google** > Enable > choose a support email > Save.
`localhost` and your `.web.app` address are authorised by default; add any custom domain under Authentication > Settings > Authorized domains.

## Reviews

After a worker completes a job, the customer sees a pop-up to rate 1 to 5 stars (and comment). Reviews live in the
public `reviews` collection (one per booking, never editable). Each worker's average and review count are shown on
their card and profile, and customers can sort by "Top rated". **Publish the latest `firestore.rules`** for this.

## Help assistant

The floating "Help" button opens a built-in assistant (no server or API key needed) that answers customer and worker
questions about the app. Its knowledge lives in `src/utils/supportKnowledge.js`. The "Contact the mentor" tab opens a
pre-filled email to techyswalih@gmail.com. To make it a true AI model, the chat needs a small server that holds the
AI key; never put that key in this website.

## Reading reviews

On every worker card, the star rating is a button: **Read reviews** opens a panel with the average, a 5-to-1 star
breakdown and every comment (sort by newest, highest or lowest), with a Book button inside. The owner dashboard shows
each worker's reviews (with the customer's full name) in the Workers tab, and each booking's rating in the Bookings tab.

## Motion

Page changes fade and slide in (`PageTransition`), sections reveal as you scroll (`Reveal`), lists stagger in, the
navbar underline slides to the active page, and a thin gold progress bar tracks scrolling. Everything switches off
automatically for people who ask their device to reduce motion.

## Real emails only

Every email/password account must confirm its address before it can use the app. After signing up, people land on
`/verify-email`, which emails a link, checks every few seconds, and continues by itself once it's opened. Google
accounts are already confirmed. Profiles (customer and worker) are only created after confirmation.

This is enforced by `firestore.rules` (`request.auth.token.email_verified`), not just by the screens, so it can't be
bypassed from the browser. Disposable inboxes (mailinator, yopmail...) are also refused at sign-up, though that list can
never be complete; the confirmation link is the real check.

Accounts created before this update are unconfirmed. Their owners log in once, get taken to the confirm page, and are
sent a link.

## Online workers only

Customers see only workers who are online right now. A worker is online when they switched **Online** on (top of the
worker dashboard) AND their open dashboard has checked in within the last 4 minutes (it checks in every minute by
stamping `lastSeen`). A worker who closes the app drops off the map after about 4 minutes. The list updates live.

`lastSeen` can only be set to the server's clock (see `firestore.rules`), so it can't be faked from the browser.
Workers registered before this update appear after they open their dashboard once.
The owner dashboard shows each worker's online status.

## Platform fee (₹20 per completed job)

When a worker completes a job, a `fees/{bookingId}` record of ₹20 (status `due`) is created in the SAME batch as the
completion, and `firestore.rules` refuse to let a booking become "completed" without it. The worker pays it by UPI to
`OWNER_UPI` (`src/utils/fees.js`), enters the transaction ID (`reported`), and the owner confirms it in the owner
dashboard's **Fees** tab once it shows in their UPI app (`received`). With 3 unpaid fees, the worker's dashboard
stops them going online or accepting new jobs.

Important: this is NOT automatic debiting. A UPI ID can only receive money; taking money from a worker automatically needs
a payment gateway (e.g. Razorpay) and the worker's explicit mandate. The app cannot see your UPI account, so every payment
is confirmed by you by hand, and the pause on new jobs is enforced by the app, not the database.

## Android app / Google Play

The site is an installable web app (`public/manifest.webmanifest`, `public/sw.js`, icons in `public/icons`).
To publish it on Google Play as a Trusted Web Activity:

1. `npm run deploy`, then check the live site at https://www.pwabuilder.com
2. PWABuilder > Package for stores > Android: download the `.aab` (turn on "Location delegation" so GPS works).
3. Upload to Play Console (closed testing first). After upload, copy the app-signing SHA-256 from
   Setup > App signing into `public/.well-known/assetlinks.json` (template in the guide), then `npm run deploy`.
4. Listing needs: privacy policy URL `/privacy`, account-deletion URL `/delete-account`, and a working test login
   for reviewers (see `create-test-accounts.mjs`).

New personal developer accounts must run a closed test with 12 testers for 14 days before applying for production.
Live tracking in the app works like on the website: the screen must stay on (background tracking needs a native app).

## Start and end codes (OTP)

Each booking gets two secret 6-digit codes, created in the same batch as the booking and stored in `bookingCodes/{id}`,
which only the customer can read (the worker's phone never receives them). The customer's status card shows them:
the START code once the worker accepts, the END code once the work has started.

- accepted -> started: the worker types the START code; `firestore.rules` compare it with the secret.
- started -> completed: the worker types the END code (with the job photos); the rules compare it, and the ₹20 fee
  record must be written in the same batch.

Limits: rules can't count wrong guesses, so a determined cheater could script guesses (1 in a million each). Real
rate-limiting needs a server (Cloud Functions). Bookings made before this update have no codes: cancel them.

## Worker ID verification

New workers upload an Indian ID (driving licence, voter ID, PAN, passport or masked Aadhaar) and a selfie while
registering; existing workers see the same form on their dashboard. Requests are saved as `verifications/{uid}` (status
always `pending` from the worker) with the photos in `verificationFiles`, which ONLY the owner can read. The owner reviews
them in the owner dashboard's **Verification** tab; pressing Approve sets `verified: true` on the worker's public profile
(customers see an "ID verified" badge and can filter to verified workers). `firestore.rules` stop a worker from setting
`verified` themselves. Aadhaar: only masked copies are accepted, never a full number.

Storage note: the photos are stored in Firestore (small compressed images). For a larger launch, move them to a private
Cloud Storage bucket (needs the Blaze plan) and talk to a lawyer about handling ID documents.

## UPI QR

`public/upi-qr.jpg` is shown beside the UPI ID in the worker's Platform fees card.
