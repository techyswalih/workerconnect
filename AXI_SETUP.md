# Axi: free general-purpose AI chatbot

Axi answers any question (science, coding, study, writing, travel, WorkerConnect help) using **free AI tiers only**. No Firebase Blaze plan and no credit card needed.

The backend (`axi-server/`) tries each configured free provider in order and automatically falls back if one is rate-limited:

1. **Gemini** (`GEMINI_API_KEY`) – https://aistudio.google.com/apikey
2. **Groq** (`GROQ_API_KEY`) – https://console.groq.com/keys
3. **OpenRouter** (`OPENROUTER_API_KEY`) – https://openrouter.ai/keys (free models)
4. **Pollinations** – keyless last resort (works with no keys; disable with `KEYLESS_FALLBACK=off`)

Add 2 or 3 keys for the most reliable free service. Free tiers have daily/per-minute limits that can change without notice.

> Note: `gemini-2.5-flash` was retired on 1 Dec 2026. The server now defaults to `gemini-3.5-flash-lite`. Override with `GEMINI_MODEL`.

## Run locally (2 minutes)

```bash
cd axi-server
GROQ_API_KEY=your_key ALLOWED_ORIGINS=http://localhost:5173 npm start
# new terminal, in the wc folder:
echo "VITE_AXI_API_URL=http://localhost:3001" > .env
npm install && npm run dev
```
Open the site and click **Ask Axi**.

## Deploy free
Follow `axi-server/README.md` (Render free web service), set the keys above as environment variables, then put the service URL in `VITE_AXI_API_URL`, run `npm run build` and `firebase deploy --only hosting`.

Never put an API key in React code, a `VITE_` variable or Git.
