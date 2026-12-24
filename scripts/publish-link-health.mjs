import { readFile } from "node:fs/promises";

const token = process.env.LINK_HEALTH_INGEST_TOKEN;
if (!token) {
  console.log("Skipping Moderation upload because LINK_HEALTH_INGEST_TOKEN is unset.");
  process.exit(0);
}

const { broken } = JSON.parse(await readFile(new URL("../link-report.json", import.meta.url), "utf8"));
if (!Array.isArray(broken)) throw new Error("Link health report is missing its findings.");
const findings = broken.map(({ where, label, url, detail }) => ({
  where, url, label: label.slice(0, 350), detail: detail?.slice(0, 350),
}));
const endpoint = new URL("/rest/v1/rpc/publish_link_health", process.env.SUPABASE_URL);
const response = await fetch(endpoint, {
  method: "POST",
  headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
  body: JSON.stringify({ p_token: token, p_findings: findings }),
  signal: AbortSignal.timeout(30_000),
});

if (!response.ok) throw new Error(`Moderation upload failed with HTTP ${response.status}.`);
console.log(`Published ${findings.length} link findings to Moderation.`);
