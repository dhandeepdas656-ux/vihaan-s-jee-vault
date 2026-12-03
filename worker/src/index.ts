export interface Env {
  GEMINI_API_KEY: string;
  GEMINI_MODEL?: string;
  ALLOWED_ORIGINS: string;
  BUDDY_LIMITER: DurableObjectNamespace<BuddyRateLimiter>;
}

const MAX_MESSAGE_LENGTH = 4000;
const MAX_BODY_BYTES = 8000;
const MAX_OUTPUT_TOKENS = 800;

function json(data: unknown, status: number, origin: string | null, allowed: boolean): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  });
  if (origin && allowed) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function allowedOrigin(origin: string | null, env: Env): boolean {
  if (!origin) return false;
  return env.ALLOWED_ORIGINS.split(",").map(value => value.trim()).filter(Boolean).includes(origin);
}

async function readLimitedBody(request: Request): Promise<string | null> {
  const declaredLength = Number(request.headers.get("Content-Length") || 0);
  if (declaredLength > MAX_BODY_BYTES) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const isAllowed = allowedOrigin(origin, env);

    if (request.method === "OPTIONS") {
      if (!isAllowed) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin!,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin",
        },
      });
    }

    if (!isAllowed) return json({ error: "This app origin is not allowed." }, 403, origin, false);
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, origin, true);
    if (!request.headers.get("Content-Type")?.toLowerCase().startsWith("application/json")) {
      return json({ error: "Send a JSON request." }, 415, origin, true);
    }
    if (!env.GEMINI_API_KEY) return json({ error: "The AI service is not configured yet." }, 503, origin, true);

    let rawBody: string | null;
    try {
      rawBody = await readLimitedBody(request);
    } catch {
      return json({ error: "Could not read request body." }, 400, origin, true);
    }
    if (rawBody === null) return json({ error: "Message is too large." }, 413, origin, true);

    let body: { message?: unknown; mode?: unknown };
    try {
      body = JSON.parse(rawBody) as { message?: unknown; mode?: unknown };
    } catch {
      return json({ error: "Invalid JSON request." }, 400, origin, true);
    }

    if (typeof body.message !== "string" || !body.message.trim() || body.message.length > MAX_MESSAGE_LENGTH) {
      return json({ error: "Write a message between 1 and 4000 characters." }, 400, origin, true);
    }
    const mode = body.mode === "study" ? "study" : body.mode === "personal" ? "personal" : null;
    if (!mode) return json({ error: "Invalid conversation mode." }, 400, origin, true);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const limiterId = env.BUDDY_LIMITER.idFromName(ip);
    const limitResponse = await env.BUDDY_LIMITER.get(limiterId).fetch("https://rate-limit/check");
    if (!limitResponse.ok) return json({ error: "You've reached the short-term message limit. Please wait a minute and try again." }, 429, origin, true);

    const systemInstruction = mode === "study"
      ? "You are Vault Buddy, a careful JEE Main and Advanced study tutor. Explain concepts step by step, show formulas with units, check algebra and arithmetic, and distinguish verified facts from uncertainty. Do not invent official exam weightage or claim a question is guaranteed. If a question is ambiguous or missing data, ask one concise clarification. For calculations, independently verify the result before answering. Be encouraging but concise."
      : "You are Vault Buddy, a friendly, respectful personal study companion. Be warm, grounded, and conversational without pretending to be human or emotionally dependent. Do not diagnose health conditions. For serious safety concerns, encourage the user to speak with a trusted adult or qualified professional. Keep replies supportive and age-appropriate.";

    const model = env.GEMINI_MODEL || "gemini-3.8-flash";
    let upstream: Response;
    try {
      upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: body.message.trim() }] }],
            generationConfig: {
              temperature: mode === "study" ? 0.2 : 0.65,
              maxOutputTokens: MAX_OUTPUT_TOKENS,
            },
          }),
        },
      );
    } catch {
      return json({ error: "The AI service is temporarily unreachable. Please try again later." }, 502, origin, true);
    }

    if (!upstream.ok) {
      return json({ error: upstream.status === 429
        ? "The free AI service is busy or its daily limit was reached. Try later."
        : "The AI service couldn't complete that request. Please try again later." }, upstream.status === 429 ? 429 : 502, origin, true);
    }

    let result: { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    try {
      result = await upstream.json() as typeof result;
    } catch {
      return json({ error: "The AI service returned an unreadable response." }, 502, origin, true);
    }
    const answer = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!answer) return json({ error: "The AI service returned no answer. Please rephrase and try again." }, 502, origin, true);
    return json({ answer }, 200, origin, true);
  },
};

export class BuddyRateLimiter {
  constructor(private readonly state: DurableObjectState) {}

  async fetch(): Promise<Response> {
    const now = Date.now();
    const minute = Math.floor(now / 60_000);
    const key = `minute:${minute}`;
    const allowed = await this.state.storage.transaction(async transaction => {
      const count = (await transaction.get<number>(key)) || 0;
      if (count >= 10) return false;
      await transaction.put(key, count + 1);
      await transaction.delete(`minute:${minute - 2}`);
      return true;
    });
    return new Response(allowed ? "ok" : "rate limited", { status: allowed ? 200 : 429 });
  }
}
