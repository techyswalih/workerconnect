# WorkerConnect update: account legal flow and Axi

## Account creation and legal pages
- Added separate Terms and Conditions and Privacy Policy pages.
- Both legal pages have a visible **Back to account creation** link.
- Customer and worker registration keep their in-progress form values and consent checkbox state while navigating to a legal page and back within the same open website tab. Password values are retained only in application memory, not browser storage.
- Registration and Google sign-up are blocked until the user checks the agreement box.
- The accepted legal document version and timestamp are saved with the user's profile when the profile is created.
- Terms are a draft and require review by a qualified Indian lawyer before public launch. They do not promise to remove liability that cannot legally be excluded.

## Axi AI assistant
- Renamed the floating assistant to **Axi**.
- Free-form questions are sent to a Firebase callable Cloud Function, which calls Gemini 2.5 Flash. It is not restricted to WorkerConnect FAQs; it can answer general knowledge and learning questions too.
- The Gemini API key is kept in Firebase Secret Manager, not in frontend code.
- See `AXI_SETUP.md` for the one-time secret configuration and deployment steps.

## Deployment notes
- No Firestore rules change is required specifically for the new Axi callable function; it uses Firebase Functions, not Firestore.
- The new legal-consent metadata is stored in the user's own profile document. The current `/users/{uid}` rules allow the signed-in owner to create their own profile.
- Deploy the callable function separately with `firebase deploy --only functions:axiChat`, then deploy Hosting.
- Enable billing and review quotas, abuse protection/App Check and budget alerts before exposing a public AI endpoint.

## Verification status
- Cloud Function JavaScript syntax and Firebase configuration JSON were checked.
- A full Vite build/lint could not be run in this environment because project dependencies were not installed and `npm install` timed out. Run `npm install`, `npm run build` and `npm run lint` locally before deployment.
