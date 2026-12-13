# WorkerConnect Futuristic Phase 3 — Global screen styling

This phase extends the futuristic design system beyond the landing page. The global stylesheet now applies the same dark navy/cyan visual language to dashboards, worker/customer flows, marketplace, authentication, notifications, invoices, and admin screens.

Included globally:
- Dark ambient background and subtle technical grid
- Holographic glass-style surfaces and raised card depth
- Beveled, layered buttons with hover/press states
- Dark neon inputs, selects, and text areas
- Consistent navigation, dialog, menu, and chat panel styling
- Responsive and reduced-motion fallbacks

No page routes, Firebase services, Firestore operations, booking logic, or authentication handlers were intentionally changed.

## Important
This is a global visual pass, not a full conversion of every Stitch screen into a pixel-perfect independent page. Existing page layouts and workflows remain; screen-by-screen structural matching and true Three.js scenes are still follow-up work.

## Run
From this folder:
1. `npm install`
2. `npm run dev`
3. `npm run build` to verify locally.
