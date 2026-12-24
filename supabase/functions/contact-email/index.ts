import { createClient } from "jsr:@supabase/supabase-js@2";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "private, no-store",
};

function reply(status: number, body: Record<string, string>) {
  return Response.json(body, { status, headers });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (req.method !== "POST") return reply(405, { error: "POST only" });

  const token = req.headers.get("Authorization")?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!token) return reply(401, { error: "Sign in required" });

  const client = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user || data.user.is_anonymous) {
    return reply(401, { error: "Sign in required" });
  }

  const email = Deno.env.get("CONTACT_EMAIL")?.trim();
  if (!email || !/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(email)) {
    return reply(503, { error: "Direct email unavailable" });
  }
  return reply(200, { email });
});
