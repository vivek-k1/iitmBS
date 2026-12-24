import { createClient } from "jsr:@supabase/supabase-js@2";

/** Cheapest current Anthropic chat model. Keep max_tokens low to control spend. */
const MODEL = "claude-haiku-4-5-20251001";
const MAX_QUESTION = 500;
const MAX_TOKENS = 320;
const DAILY_LIMIT = 20;

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "private, no-store",
};

function reply(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers });
}

function clip(value: unknown, max: number) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

type Body = {
  question?: string;
  course?: { code?: string; title?: string; program?: string };
  lecture?: string;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST only" });

  const token = req.headers.get("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) return reply(401, { error: "Sign in required" });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  });
  const { data: auth, error: authError } = await supabase.auth.getUser(token);
  if (authError || !auth.user || auth.user.is_anonymous) {
    return reply(401, { error: "Sign in required" });
  }

  const key = Deno.env.get("ANTHROPIC_API_KEY")?.trim();
  if (!key) return reply(503, { error: "AI is not configured yet" });

  let body: Body;
  try {
    body = await req.json();
  } catch {
    return reply(400, { error: "Invalid JSON" });
  }

  const question = clip(body.question, MAX_QUESTION + 1);
  if (!question) return reply(400, { error: "Ask a short question" });
  if (question.length > MAX_QUESTION) {
    return reply(400, { error: `Keep the question under ${MAX_QUESTION} characters` });
  }

  const { data: remaining, error: quotaError } = await supabase.rpc("take_ai_quota", { p_limit: DAILY_LIMIT });
  if (quotaError) return reply(503, { error: "AI quota is not ready yet" });
  if (remaining === -1) {
    return reply(429, { error: `Daily limit reached (${DAILY_LIMIT} questions). Try again tomorrow.` });
  }

  const code = clip(body.course?.code, 16);
  const title = clip(body.course?.title, 120);
  const program = clip(body.course?.program, 80);
  const lecture = clip(body.lecture, 160);
  const courseLine = code
    ? `Course context: ${code}${title ? ` — ${title}` : ""}${program ? ` (${program})` : ""}.`
    : "Course context: general IIT Madras BS DSA.";
  const lectureLine = lecture ? `Current lecture: ${lecture}.` : "";

  const system = [
    "You are a concise study tutor for the unofficial IITMBS app (IIT Madras BS in Data Science & Applications).",
    "Answer in plain English, short paragraphs or a short bullet list. Prefer intuition over jargon.",
    "Do not invent official dates, grades, or handbook rules; say when the student should check IITM docs.",
    "Do not write full assignment or exam solutions. Give hints and explanations of concepts instead.",
    "If the question is off-topic, say so in one sentence.",
    courseLine,
    lectureLine,
  ].filter(Boolean).join(" ");

  const anthropic = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system,
      messages: [{ role: "user", content: question }],
    }),
  });

  const payload = await anthropic.json().catch(() => null);
  if (!anthropic.ok) {
    if (anthropic.status === 429) return reply(429, { error: "The AI helper is busy. Try again in a minute." });
    return reply(502, { error: "The AI helper could not answer just now." });
  }

  const text = Array.isArray(payload?.content)
    ? payload.content.filter((part: { type?: string; text?: string }) => part?.type === "text").map((part: { text?: string }) => part.text || "").join("\n").trim()
    : "";
  if (!text) return reply(502, { error: "Empty model response" });

  return reply(200, {
    answer: text,
    remaining: typeof remaining === "number" ? remaining : null,
  });
});
