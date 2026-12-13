# WorkerConnect Google Stitch integration

## Source material
- `design-reference/google-stitch/` contains the 19 exported Google Stitch `code.html` screen references and the supplied screen image.
- The original React + Vite + Firebase application remains the runtime application.

## Existing application routes mapped to Stitch screens
| Stitch screen | Existing route / implementation |
|---|---|
| Landing page | `/` — `src/pages/Home.jsx` |
| Customer dashboard | `/customer-dashboard` — `src/pages/CustomerDashboard.jsx` |
| Worker dashboard | `/worker-dashboard` — `src/pages/WorkerDashboard.jsx` |
| Worker marketplace | `/workers` — `src/pages/Workers.jsx` and `src/components/WorkerExplorer.jsx` |
| Worker command centre | `/worker-dashboard` — worker dashboard sections |
| Professional profile | Worker cards / profile flows in marketplace |
| Booking & negotiation | Existing booking services and dashboard flows |
| Messaging centre | Existing chat components and message service |
| Notification centre | `/notifications` — `src/pages/Notifications.jsx` |
| Customer login | `/login` — `src/pages/Login.jsx` |
| Worker login | `/login` — role-aware login |
| Customer registration | `/signup` — `src/pages/Signup.jsx` |
| Worker registration | `/worker-register` — `src/pages/WorkerRegister.jsx` |
| Passkey authentication | Existing authentication/passkey integration where configured |
| Email verification | `/verify-email` — `src/pages/VerifyEmail.jsx` |
| Password recovery | Login/auth recovery flow; verify current Firebase action before wiring |
| Account security settings | Existing account and authentication flows; dedicated route still to be built |
| Account & security control centre | Existing account and authentication flows; dedicated route still to be built |
| Admin command centre | `/admin` — `src/pages/AdminDashboard.jsx` |

## Phase 1 completed in this working copy
- Added a consistent midnight-navy / electric-blue / cyan visual layer to `src/index.css`.
- Added dimensional glass panels, 3D tactile button states, holographic focus states, subtle grid atmosphere and depth effects.
- Preserved the original moving route/car map implementation on the landing page.
- Preserved the existing React routes, Firebase services, hooks, booking flows, messaging, notification logic and security rules.
- Added all 19 Stitch HTML exports as design references for subsequent component-by-component conversion.

## Remaining implementation work
The Stitch HTML files are design references, not runtime React components. Each screen still needs a careful React implementation against the existing route and service layer. Dedicated account-security and password-recovery routes should only be added after checking the current authentication implementation. The exported HTML must not be loaded as independent pages or allowed to replace the existing Firebase app.

## Validation note
A production build was not verified in this environment: the supplied archive did not include a complete runnable `node_modules/.bin` installation, and dependency installation did not finish. Run `npm ci` and `npm run build` locally before deployment.
