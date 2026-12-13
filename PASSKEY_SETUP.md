# WorkerConnect free passkey job-start verification

This update uses browser-native WebAuthn/passkeys. The worker's device performs its local user verification (face unlock, fingerprint, or device PIN/screen lock). WorkerConnect does not collect or store face photos or biometric templates. A passkey verifies the registered authenticator, not a centrally enrolled facial identity.

## Included

- Worker dashboard passkey enrollment card.
- Server-generated WebAuthn registration and authentication challenges.
- Server-side registration/assertion validation with `@simplewebauthn/server`.
- Private server-only credential records (credential ID, public key, counter, transports).
- Passkey check required for each booking before the worker enters the customer's start code.
- Trusted callable function checks the worker, accepted booking, verified passkey window, and customer's start code, then starts the booking atomically.
- Firestore rules prevent the browser from directly changing an accepted booking to `started`.
- Five incorrect start-code attempts invalidate the current passkey verification.

## Important Firebase billing requirement

Passkeys and the SimpleWebAuthn library are free. This implementation uses Firebase Cloud Functions for trusted verification. Firebase requires the project to be on the Blaze plan (a billing account linked) to deploy Cloud Functions, although the Functions service has a no-cost monthly usage tier. This is not a guaranteed zero-bill plan; an adult project owner should enable it, configure billing alerts/spend controls, and monitor usage. Do not enable billing without the adult project owner's approval.

## Setup and deployment

1. Install dependencies in the website folder:

   ```bash
   npm install
   ```

2. Install Functions dependencies:

   ```bash
   cd functions
   npm install
   cd ..
   ```

3. Ensure Firebase CLI is logged in and the project is selected:

   ```bash
   firebase use workerconnect-6aa79
   ```

4. Confirm the website is served on one of the allowed origins in `functions/index.js`:
   - `https://workerconnect-6aa79.web.app`
   - `https://workerconnect-6aa79.firebaseapp.com`
   - `http://localhost:5173` or `http://127.0.0.1:5173` for local development

   If using a custom domain, add its exact HTTPS origin to `allowedWebOrigins` in `functions/index.js` and deploy Functions again. The RP ID is derived from that origin's hostname.

5. Deploy the security rules and callable functions:

   ```bash
   firebase deploy --only firestore:rules,functions
   ```

   If Firebase prompts for the existing `GEMINI_API_KEY` secret used by AXI, configure the secret with the adult project owner before deployment.

6. Deploy the website:

   ```bash
   npm run build
   firebase deploy --only hosting
   ```

7. Sign in with a worker account, open the Worker dashboard, and press **Register passkey**. Use a device/browser that supports passkeys. When starting each job, choose **Verify passkey**, complete the device's user verification, then enter the customer's six-digit START code.

## Security notes

- The private passkey records and challenge records are denied to client Firestore access; only Admin SDK functions can access them.
- Challenges expire after five minutes and are tied to the authenticated worker, purpose, booking, and approved origin.
- Job-start verification expires after five minutes and is consumed when the booking starts.
- The customer START code remains required.
- Passkeys may use a face, fingerprint, or device PIN depending on the authenticator. The website cannot force a particular biometric modality.
- A worker should register a passkey on their own device. A lost-device recovery flow is not included in this initial update; use account recovery and re-register after the account is secured.
- Review the applicable privacy requirements before using passkeys for worker identity or employment-related decisions.
