import http from "node:http";

/* ------------------------------------------------------------------
   Axi AI API: a free, multi-provider chat backend.
   It tries each configured free provider in order and automatically
   falls back to the next one if a provider is rate-limited or down.
   Set at least one key (all have free tiers, no credit card needed):
     GEMINI_API_KEY      https://aistudio.google.com/apikey
     GROQ_API_KEY        https://console.groq.com/keys
     OPENROUTER_API_KEY  https://openrouter.ai/keys
   With no keys at all, it falls back to the keyless Pollinations
   endpoint (set KEYLESS_FALLBACK=off to disable it).
------------------------------------------------------------------- */

const PORT = Number(process.env.PORT || 3001);
const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",").map((v) => v.trim()).filter(Boolean);

const SYSTEM_PROMPT =
  "You are Axi, a friendly, knowledgeable general-purpose AI assistant inside WorkerConnect. " +
  "Answer any question the user asks, on any topic: science, maths, coding, writing, study help, " +
  "history, health basics, travel, business, everyday life and more. Give clear, accurate, well-organised " +
  "answers; use short paragraphs, lists and fenced code blocks where helpful. Match the user's language. " +
  "If you are unsure, say so rather than inventing facts, and note when information may be out of date. " +
  "For WorkerConnect questions, you are only an assistant: never claim to have accessed or changed the user's " +
  "account, bookings, payments or data. Decline requests for seriously dangerous or illegal harm, and give " +
  "safe, supportive guidance for medical, legal or financial topics while suggesting a professional for decisions.";

const SITE_RULES =
  "When the user asks about WorkerConnect (booking, workers, tracking, accounts, fees, safety, pages, problems), answer from the " +
  "website knowledge below, in a friendly, short, step-by-step way. Never invent features, prices or policies; if the knowledge does " +
  "not cover it, say so and suggest the 'Contact the mentor' tab in this chat. You can tell users to type 'open notifications', " +
  "'open invoices' or 'go to dashboard' and Axi will open those pages. If asked which AI or model you are, say you are Axi, " +
  "WorkerConnect's AI assistant powered by a free AI model, and do not claim to be ChatGPT, Gemini or any named product.";

const MAX_TOKENS = Number(process.env.MAX_OUTPUT_TOKENS || 2048);
const TEMPERATURE = 0.7;
const TIMEOUT_MS = 25000;

// ---- providers (order = priority) ----------------------------------
const openAiStyle = (name, url, key, model, extraHeaders = {}, extraBody = {}) => ({
  name,
  async call(messages, system = SYSTEM_PROMPT) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(key ? { Authorization: `Bearer ${key}` } : {}), ...extraHeaders },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: system }, ...messages.map((m) => ({
          role: m.role === "model" ? "assistant" : "user", content: m.text,
        }))],
        temperature: TEMPERATURE,
        max_tokens: MAX_TOKENS,
        ...extraBody,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) throw new Error(`${name} ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim();
  },
});

function buildProviders(env) {
  const list = [];
  if (env.GEMINI_API_KEY) {
    const model = env.GEMINI_MODEL || "gemini-3.5-flash-lite"; // gemini-2.5-flash was retired Dec 1, 2026
    list.push({
      name: `gemini/${model}`,
      async call(messages, system = SYSTEM_PROMPT) {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: system }] },
              contents: messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
              generationConfig: { temperature: TEMPERATURE, maxOutputTokens: MAX_TOKENS },
            }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
          }
        );
        if (!res.ok) throw new Error(`gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim();
      },
    });
  }
  if (env.GROQ_API_KEY) {
    // Several models, tried in order. (llama-3.3-70b-versatile is now enterprise-only on Groq.)
    const models = (env.GROQ_MODEL || "openai/gpt-oss-120b,openai/gpt-oss-20b,llama-3.1-8b-instant")
      .split(",").map((m) => m.trim()).filter(Boolean);
    for (const model of models) {
      list.push(openAiStyle(`groq/${model}`, "https://api.groq.com/openai/v1/chat/completions",
        env.GROQ_API_KEY, model, {}, model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}));
    }
  }
  if (env.OPENROUTER_API_KEY) {
    list.push(openAiStyle("openrouter", "https://openrouter.ai/api/v1/chat/completions",
      env.OPENROUTER_API_KEY, env.OPENROUTER_MODEL || "openrouter/free"));
  }
  if (env.KEYLESS_FALLBACK !== "off") {
    list.push(openAiStyle("pollinations", "https://text.pollinations.ai/openai", null, "openai"));
  }
  return list;
}

const providers = buildProviders(process.env);

async function generate(messages, system) {
  const errors = [];
  for (const p of providers) {
    try {
      const answer = await p.call(messages, system);
      if (answer) return { answer, provider: p.name };
      errors.push(`${p.name}: empty answer`);
    } catch (e) {
      errors.push(e.message);
    }
  }
  console.error("All providers failed:", errors.join(" | "));
  return null;
}

// ---- http plumbing -------------------------------------------------
const requests = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = Number(process.env.MAX_REQUESTS_PER_10_MIN || 30);
const MAX_BODY_BYTES = 160 * 1024;

function send(res, status, data, origin) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...(origin ? { "Access-Control-Allow-Origin": origin, Vary: "Origin" } : {}),
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "", size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) { reject(new Error("Request is too large.")); req.destroy(); return; }
      body += chunk;
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); } catch { reject(new Error("Invalid JSON request.")); }
    });
    req.on("error", reject);
  });
}

function rateLimited(ip) {
  const now = Date.now();
  const recent = (requests.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) { requests.set(ip, recent); return true; }
  recent.push(now);
  requests.set(ip, recent);
  return false;
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  const isAllowed = !origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin);

  if (req.method === "OPTIONS") {
    if (!isAllowed) return send(res, 403, { error: "Origin not allowed." });
    res.writeHead(204, {
      "Access-Control-Allow-Origin": origin || "*",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
      Vary: "Origin",
    });
    return res.end();
  }
  if (origin && !isAllowed) return send(res, 403, { error: "Origin not allowed." });

  if (req.method === "GET" && req.url === "/health") {
    return send(res, 200, { ok: true, service: "Axi AI", providers: providers.map((p) => p.name) }, origin);
  }
  if (req.method !== "POST" || req.url !== "/api/chat") return send(res, 404, { error: "Not found." }, origin);

  const ip = (req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").toString().split(",")[0].trim();
  if (rateLimited(ip)) return send(res, 429, { error: "Too many messages. Please wait a few minutes and try again." }, origin);

  try {
    const payload = await readBody(req);
    const raw = Array.isArray(payload.messages) ? payload.messages.slice(-16) : [];
    const messages = raw
      .map((m) => ({ role: m?.role === "model" ? "model" : "user", text: typeof m?.text === "string" ? m.text.trim().slice(0, 4000) : "" }))
      .filter((m) => m.text);

    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return send(res, 400, { error: "Please send a question to Axi." }, origin);
    }
    const context = typeof payload.context === "string" ? payload.context.trim().slice(0, 20000) : "";
    const system = context ? `${SYSTEM_PROMPT}\n\n${SITE_RULES}\n\n--- WORKERCONNECT WEBSITE KNOWLEDGE ---\n${context}` : SYSTEM_PROMPT;
    const result = await generate(messages, system);
    if (!result) return send(res, 502, { error: "Axi is busy right now (free AI limits reached). Please try again in a minute." }, origin);
    return send(res, 200, result, origin);
  } catch (error) {
    return send(res, 400, { error: error.message || "Invalid request." }, origin);
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Axi API on :${PORT} · providers: ${providers.map((p) => p.name).join(" -> ") || "none"}`);
});
