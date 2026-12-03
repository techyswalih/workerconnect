# Axi standalone AI API (no Firebase Blaze required)

This small Node.js service calls Gemini from the server. The Gemini API key is kept in the hosting provider's environment variables and is never shipped to the React browser bundle. It does **not** use Firebase Cloud Functions or Firebase Secret Manager, so the Axi chat API can be hosted separately while WorkerConnect stays on Firebase Spark.

## Deploy on Render

1. Create a private GitHub repository for your WorkerConnect project and push the extracted project contents.
2. In Render, create **New → Web Service** and connect that repository.
3. Set **Root Directory** to `axi-server` (if your repository root is the `wc` folder).
4. Set **Runtime** to Node.
5. Set **Build Command** to `npm install`.
6. Set **Start Command** to `npm start`.
7. Add environment variables:
   - At least one free key (secret; never in React or Git): `GEMINI_API_KEY` (Google AI Studio), `GROQ_API_KEY` (console.groq.com), `OPENROUTER_API_KEY` (openrouter.ai). Providers are tried in that order with automatic fallback. See `../AXI_SETUP.md`.
   - `ALLOWED_ORIGINS` = your exact website origin, e.g. `https://YOUR_SITE.web.app,https://YOUR_CUSTOM_DOMAIN` (no trailing slash).
   - Optional `GEMINI_MODEL` (default `gemini-3.5-flash-lite`; `gemini-2.5-flash` was retired on 1 Dec 2026).
8. Deploy and copy the service URL, e.g. `https://your-axi-service.onrender.com`.

Render free services may sleep when idle and take time to wake; hosting availability and pricing can change. Gemini API usage may also have quotas or charges. Check the current provider terms and limits before public use.

## Connect the React website

In the `wc` project root, create a local `.env` file (do not commit it) containing:

```env
VITE_AXI_API_URL=https://your-axi-service.onrender.com
```

Replace the example with your actual deployed service URL. Then run:

```bash
npm install
npm run build
firebase deploy --only hosting
```

No Firestore rules deployment is needed for this Axi backend change. No Firebase Blaze upgrade is needed for this separate web service.

## Local API test

```bash
GROQ_API_KEY=your_key ALLOWED_ORIGINS=http://localhost:5173 npm start
```

Then open another terminal:

```bash
curl http://localhost:3001/health
```

The API includes a basic per-process request limit and CORS allowlist. These are starter protections, not a complete production abuse-prevention system. Before public launch, add a shared rate limiter, usage limits/alerts at the AI provider, monitoring, and appropriate privacy disclosures. Do not expose the Gemini key or commit `.env`.
