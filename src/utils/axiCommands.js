import { MENTOR_EMAIL, TOPICS } from "./supportKnowledge.js";

/* ------------------------------------------------------------------
   Axi helpers: page commands ("open invoices"), "which AI are you?"
   answers, and the website knowledge sent to the AI with each question.
------------------------------------------------------------------- */

const norm = (s) =>
  String(s).toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();

const DESTINATIONS = [
  { id: "notifications", to: "/notifications", label: "your notifications", auth: true, kw: ["notifications", "notification", "alerts", "alert"] },
  { id: "invoices", to: "/invoices", label: "your invoices", auth: true, kw: ["invoices", "invoice", "bills", "bill", "receipts", "receipt"] },
  { id: "dashboard", to: "dashboard", label: "your dashboard", kw: ["dashboard", "my account", "account", "bookings", "booking", "my bookings", "requests", "my requests", "jobs", "my jobs"] },
  { id: "customer-dashboard", to: "/customer-dashboard", label: "the customer dashboard", auth: true, kw: ["customer dashboard"] },
  { id: "worker-dashboard", to: "/worker-dashboard", label: "the worker dashboard", auth: true, kw: ["worker dashboard"] },
  { id: "admin", to: "/admin", label: "the admin panel", auth: true, kw: ["admin", "admin panel", "admin dashboard"] },
  { id: "home", to: "/", label: "the home page", kw: ["home", "homepage", "home page", "main page", "front page"] },
  { id: "workers", to: "/workers", label: "the workers page", kw: ["workers", "find workers", "find a worker", "worker list", "workers map", "map", "browse workers", "all workers"] },
  { id: "worker-register", to: "/worker-register", label: "worker registration", kw: ["worker registration", "worker register", "join as a worker", "join as worker", "become a worker", "register as a worker"] },
  { id: "login", to: "/login", label: "the login page", kw: ["login", "log in", "sign in"] },
  { id: "signup", to: "/signup", label: "the sign-up page", kw: ["signup", "sign up", "register", "create account", "create an account"] },
  { id: "privacy", to: "/privacy", label: "the privacy policy", kw: ["privacy", "privacy policy"] },
  { id: "terms", to: "/terms", label: "the terms and conditions", kw: ["terms", "terms and conditions", "terms of service", "terms of use"] },
  { id: "delete-account", to: "/delete-account", label: "the delete account page", kw: ["delete account", "delete my account"] },
  { id: "mentor", mentor: true, label: "the mentor contact form", kw: ["mentor", "contact mentor", "contact the mentor", "contact form", "contact support", "support"] },
];

const VERB =
  /^(?:(?:please|pls|can you|could you|would you|will you|i want to|i would like to|i need to|let me|lets|let us|just|hey axi|hi axi|axi)\s+)*(?:open up|open|go to|goto|go|take me to|take me|show me|show|navigate to|navigate|visit|bring up|launch|switch to|move to|jump to|head to)\s+(.+)$/;

/** Turns "open invoices" / "go to dashboard" into an action, or null for normal questions. */
export function parseCommand(text, { user, role } = {}) {
  const m = VERB.exec(norm(text));
  if (!m) return null;

  let target = m[1];
  for (let prev = ""; prev !== target; ) {
    prev = target;
    target = target.replace(/^(?:to|the|my|me|up|into|our)\s+/, "").replace(/\s+(?:please|pls|now|page|area|section|tab|screen)$/, "");
  }
  if (!target) return null;

  let best = null;
  let bestLen = 0;
  for (const d of DESTINATIONS) {
    for (const k of d.kw) {
      if (` ${target} `.includes(` ${k} `) && k.length > bestLen) {
        best = d;
        bestLen = k.length;
      }
    }
  }
  if (!best) return null;
  if (target.split(" ").length > bestLen / 3 + 4) return null; // long sentence, probably a question

  if (best.mentor) return { mentor: true, reply: "Opening the mentor contact form." };

  let to = best.to;
  if (to === "dashboard") {
    if (!user || !role) {
      return { to: "/login", reply: "You're not signed in yet, so I'm taking you to the login page. Your dashboard opens after you log in." };
    }
    to = role === "admin" ? "/admin" : role === "worker" ? "/worker-dashboard" : "/customer-dashboard";
  }
  if (best.auth && !user) {
    return { to, reply: `You need to be logged in to see ${best.label}. Taking you to the login page first.` };
  }
  return { to, reply: `Opening ${best.label}…` };
}

/** True for "which AI are you using?", "who made you?", "are you ChatGPT?" and similar. */
export function isIdentityQuestion(text) {
  const t = norm(text);
  if (!t) return false;
  const a = /\b(which|what)\b/.test(t) && /\b(ai|model|llm|gpt|chatbot|engine|brain|technology)\b/.test(t);
  const b = /\b(you|your|axi|this)\b/.test(t) && /\b(use|using|used|powered|run|running|based|behind|built|made)\b/.test(t);
  return (
    (a && b) ||
    /\bwho (made|created|built|trained|developed|owns|runs) (you|axi|this)\b/.test(t) ||
    /^(are|r) you (a |an |the )?(chat ?gpt|gpt|gemini|claude|llama|grok|bard|openai|google|meta|deepseek)/.test(t) ||
    /^(what|who) are you$/.test(t)
  );
}

export function friendlyProvider(provider) {
  if (!provider) return null;
  const [service, ...rest] = String(provider).split("/");
  const model = rest.join("/");
  if (service === "groq") {
    const names = {
      "openai/gpt-oss-120b": "OpenAI GPT-OSS 120B",
      "openai/gpt-oss-20b": "OpenAI GPT-OSS 20B",
      "llama-3.1-8b-instant": "Meta Llama 3.1 8B",
    };
    return `${names[model] || model} (an open AI model, running on Groq)`;
  }
  if (service === "gemini") return `Google ${model || "Gemini"}`;
  if (service === "openrouter") return "a free open AI model through OpenRouter";
  if (service === "pollinations") return "a free open AI model through Pollinations";
  return provider;
}

export function identityAnswer(provider) {
  const name = friendlyProvider(provider);
  const now = name
    ? `Right now my answers are generated by **${name}**.`
    : "My answers come from a free AI model that runs on the Axi server.";
  return (
    `I'm Axi, the AI assistant of WorkerConnect. ${now}\n\n` +
    "The Axi server can use several free AI services (Groq, Google Gemini, OpenRouter) and switches automatically if one is busy, so the model behind me can change. " +
    "My WorkerConnect answers come from this website's own help knowledge, so I can explain booking, tracking, fees, safety and your account."
  );
}

/** Everything Axi knows about the site, sent along with each question. */
export function buildSiteContext(role, name) {
  const who = !role
    ? "The user is a visitor who is not signed in."
    : `The user is a signed-in ${role}${name ? ` named ${name}` : ""}.`;
  const topics = TOPICS.filter((t) => !t.weak)
    .map((t) => `### ${t.id}${t.audience && t.audience !== "any" ? ` (for ${t.audience}s)` : ""}\n${t.answer.replace(/\{name\}/g, "")}`)
    .join("\n\n");
  return (
    `${who}\n` +
    "Pages: Home (/), Find workers map (/workers), Login (/login), Sign up (/signup), Worker registration (/worker-register), " +
    "Customer dashboard (/customer-dashboard), Worker dashboard (/worker-dashboard), Notifications (/notifications), Invoices (/invoices), " +
    "Privacy (/privacy), Terms (/terms), Delete account (/delete-account).\n" +
    "Axi can open these pages when the user types or says things like \"open notifications\", \"open invoices\" or \"go to dashboard\".\n" +
    `Human help: the \"Contact the mentor\" tab in this chat, or ${MENTOR_EMAIL}.\n\n` +
    topics
  );
}
