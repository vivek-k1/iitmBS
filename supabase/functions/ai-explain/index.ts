import { createClient } from "jsr:@supabase/supabase-js@2";

/** Cheapest current Anthropic chat model. Thinking is off below: it cost several times more than the answer itself. */
const MODEL = "claude-haiku-5-5";
const MAX_QUESTION = 500;
const MAX_TOKENS = 500;
const PYQ_BASE = (Deno.env.get("PYQ_DATA_URL") || "https://pub-74da35472abf4a1e9deb45bcfe4811ad.r2.dev").replace(/\/$/, "");
const MAX_IMAGES = 3;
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

/** Like clip, but keeps line breaks and indentation, because questions contain code. */
function clipText(value: unknown, max: number) {
  return String(value || "").trim().slice(0, max);
}

/** A past paper question from the practice page, as the student sees it. */
type Pyq = {
  question?: string;
  options?: { id?: string; text?: string }[];
  key?: string;
  official?: boolean;
  steps?: string[];
  student?: string;
  /** False until the student has checked the answer: then only hints are given. */
  revealed?: boolean;
  /** Paths inside our own paper storage, such as pyq/assets/{paper}/{file}.png */
  images?: string[];
};

function pyqContent(pyq: Pyq) {
  const options = (Array.isArray(pyq.options) ? pyq.options : []).slice(0, 10)
    .map((option) => `(${clip(option?.id, 2)}) ${clipText(option?.text, 400)}`).join("\n");
  const steps = (Array.isArray(pyq.steps) ? pyq.steps : []).slice(0, 6).map((step) => clipText(step, 400)).join("\n");
  const text = [
    `Question:\n${clipText(pyq.question, 2500)}`,
    options && `Options:\n${options}`,
    pyq.key ? `${pyq.official ? "Official key" : "Practice key (not official)"}: ${clip(pyq.key, 60)}` : "No key is known for this question.",
    steps && `Solution:\n${steps}`,
    pyq.student && `Student chose: ${clip(pyq.student, 60)}`,
  ].filter(Boolean).join("\n\n");
  // Only pictures from our own storage; never a link the caller made up.
  const images = (Array.isArray(pyq.images) ? pyq.images : [])
    .filter((path) => /^pyq\/assets\/[a-z0-9-]+\/[\w-]+\.(png|jpe?g|webp)$/i.test(String(path))).slice(0, MAX_IMAGES);
  return [
    { type: "text", text },
    ...images.flatMap((path, i) => [
      { type: "text", text: `[picture ${i + 1}]` },
      { type: "image", source: { type: "url", url: `${PYQ_BASE}/${path.replace(/^pyq\//, "")}` } },
    ]),
  ];
}

type Body = {
  pyq?: Pyq;
  history?: { role?: string; text?: string }[];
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

  const pyq = body.pyq && typeof body.pyq === "object" && clipText(body.pyq.question, 10) ? body.pyq : null;
  // Only the last exchange, enough for a follow-up; older turns would be paid for again every time.
  const history = (pyq && Array.isArray(body.history) ? body.history : []).slice(-2)
    .map((turn) => ({ role: turn?.role === "assistant" ? "assistant" : "user", content: clipText(turn?.text, 500) })).filter((turn) => turn.content);
  while (history[0]?.role === "assistant") history.shift();

  const system = pyq ? [
    `Study tutor. The student practises a past ${code} question.`,
    pyq.revealed
      ? "They have seen the answer: explain what they ask."
      : "They have NOT checked the answer: give the idea or next step only. Never state the final option or value, work out all of it, or say whether an option is right or wrong, even if asked.",
    "Rely on the given solution. If the key does not follow from it, say so; never invent a reason.",
    "Reply in the student's language (Hinglish in Latin letters is fine), at most 110 words, plain text, no Markdown or LaTeX. Stay on this question.",
  ].join(" ") : [
    "You are a concise study tutor for the unofficial IITMBS app (IIT Madras BS in Data Science & Applications).",
    "Answer in plain English in at most 150 words, short paragraphs or a short bullet list. Prefer intuition over jargon.",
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
      thinking: { type: "disabled" },
      system,
      messages: pyq
        // The question on screen goes in front of the first thing the student said.
        ? [...history, { role: "user", content: question }].map((turn, i) => i ? turn : { role: "user", content: [...pyqContent(pyq), { type: "text", text: `Student asks: ${turn.content}` }] })
        : [{ role: "user", content: question }],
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
