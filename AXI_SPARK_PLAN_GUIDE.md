# WorkerConnect Axi — Firebase Spark plan

Axi's browser widget now calls a standalone API at `VITE_AXI_API_URL`. The API lives in `axi-server/` and stores the Gemini API key on its server host. Follow `axi-server/README.md`.

- Keep Firebase on Spark for this Axi architecture.
- Deploy the separate `axi-server` web service first.
- Set `VITE_AXI_API_URL` in the React project's `.env`.
- Build and deploy Firebase Hosting only: `npm run build` then `firebase deploy --only hosting`.
- Do not deploy the old Firebase callable function for Axi.
- No Firestore rules change is required by this Axi integration.

This package includes source/configuration only. The API is not live until you deploy it and provide your own Gemini API key securely. A third-party AI API may have separate quotas, terms, or charges.
