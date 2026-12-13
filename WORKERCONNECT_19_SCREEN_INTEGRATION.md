# WorkerConnect — 19 screen integration update

This update starts from the previously supplied `WorkerConnect_Axi_Legal_Fix.zip` and keeps its Firebase project configuration, authentication context, Firestore services, booking workflow, worker marketplace, customer/worker dashboards, admin authorization and existing legal pages.

## Stitch screen → live application route

| Stitch design | Live route / implementation |
|---|---|
| Ultimate 3D Admin Command Centre | `/admin` — existing role-protected admin dashboard |
| Password Recovery | `/password-recovery` — sends a Firebase password-reset email |
| Email Verification | `/verify-email` — existing Firebase verification and refresh flow |
| 3D Account & Security Control Centre | `/account-security` — account security page |
| Customer Registration | `/signup` — existing Firebase customer registration |
| Worker Registration | `/worker-register` — existing worker onboarding and verification flow |
| Holographic Messaging Centre | `/messages` — live Firestore conversation list and real-time message sending |
| 3D Notification Control Centre | `/notifications` — existing Firestore notification stream and mark-read action |
| Customer Login | `/login` — existing Firebase email/password and Google sign-in |
| Worker Login | `/login?as=worker` — existing worker-specific login and role check |
| Passkey Authentication | `/passkey` — honest availability screen; passkey/WebAuthn is not implemented in the source project |
| Account Security Settings | `/security-settings` — password reset and account verification status |
| 3D Professional Profile | `/professional-profile` — existing worker dashboard/profile workflow |
| 3D Booking & Negotiation Centre | `/booking-negotiation` — existing customer booking and negotiation workflow |
| Worker Dashboard | `/worker-dashboard` — existing protected worker dashboard |
| Worker Command Centre | `/worker-command-centre` — existing protected worker dashboard |
| Worker Marketplace | `/worker-marketplace` — existing worker search/marketplace |
| Landing Page | `/` — existing landing page with animated route/map illustration |
| Customer Dashboard | `/customer-dashboard` — existing protected customer dashboard |

## What changed

- Added a shared dark glass / cyan-violet 3D visual theme to the application, including raised buttons, layered panels, form fields, shadows and responsive layouts.
- Added a working messaging page backed by the existing `conversations` Firestore collection and existing `listenMessages` / `sendMessage` services.
- Added a password recovery screen backed by the existing Firebase `resetPassword` function.
- Added account security pages that show actual Firebase account status and can send a password reset email.
- Added route aliases so all 19 Stitch screen concepts have a corresponding live application route.
- Kept the original Firebase configuration and existing service functions. No Firebase Functions or paid Blaze upgrade is required for these additions.

## Important implementation limits

- The 19 Stitch HTML files are design references; this update maps their screens to the existing functional React pages and applies a shared 3D visual system. It does not copy every Stitch HTML layout pixel-for-pixel into separate React components.
- Passkey/WebAuthn authentication is not present in the supplied source project. `/passkey` explains this and does not fake a successful passkey login.
- The professional profile and booking-negotiation routes reuse the existing dashboard workflows; they are not yet separate, dedicated React screens.
- Messaging requires Firestore security rules to permit signed-in conversation participants to read their conversations and messages and create messages. If rules block access, the page shows an error toast rather than bypassing security.
- This environment could not complete `npm install` within the available time, so a production build has not been verified here. Run the commands below on your Windows computer and share any error output for correction.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). Test customer and worker accounts separately, and test messaging with two accounts that already share a booking conversation.

## Deploy to Firebase Hosting

After confirming the local build:

```bash
npm run build
firebase deploy --only hosting
```

Deploy Firestore rules only if you have intentionally reviewed and changed them:

```bash
firebase deploy --only firestore:rules
```
