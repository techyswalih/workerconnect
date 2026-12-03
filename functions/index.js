const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");

const geminiApiKey = defineSecret("GEMINI_API_KEY");

exports.axiChat = onCall(
  {
    region: "asia-south1",
    secrets: [geminiApiKey],
    timeoutSeconds: 60,
    memory: "256MiB",
  },
  async (request) => {
    const messages = Array.isArray(request.data?.messages) ? request.data.messages.slice(-12) : [];
    if (!messages.length) throw new HttpsError("invalid-argument", "Send a question to Axi.");

    const contents = [];
    for (const item of messages) {
      const role = item?.role === "model" ? "model" : "user";
      const text = typeof item?.text === "string" ? item.text.trim().slice(0, 2500) : "";
      if (text) contents.push({ role, parts: [{ text }] });
    }
    if (!contents.length || contents[contents.length - 1].role !== "user") {
      throw new HttpsError("invalid-argument", "The latest message must be a user question.");
    }

    const key = geminiApiKey.value();
    if (!key) throw new HttpsError("failed-precondition", "The AI service is not configured.");

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are Axi, a helpful general-purpose AI assistant inside WorkerConnect. Answer a broad range of safe questions clearly and accurately, not only questions about WorkerConnect. You can explain school subjects, science, technology, writing, general knowledge, travel and everyday topics. Be honest when uncertain, do not invent facts, and say when current information needs checking. For WorkerConnect questions, explain that you are an assistant and never claim to have accessed or changed the user's account, bookings, payments or database. Keep answers age-appropriate. Do not provide dangerous instructions. Prefer concise, useful answers and ask one clarifying question only when necessary."
            }]
          },
          contents,
          generationConfig: { temperature: 0.65, maxOutputTokens: 900 },
        }),
      }
    );

    if (!response.ok) {
      const body = await response.text();
      console.error("Gemini API error", response.status, body.slice(0, 500));
      throw new HttpsError("unavailable", "Axi is temporarily unavailable. Please try again.");
    }
    const data = await response.json();
    const answer = data.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("").trim();
    if (!answer) throw new HttpsError("unavailable", "Axi could not prepare an answer. Please try again.");
    return { answer };
  }
);
