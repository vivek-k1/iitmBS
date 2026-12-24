export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  goatcounter: process.env.NEXT_PUBLIC_GOATCOUNTER || "",
  /** Public base that mirrors `public/pyq` (papers/, assets/, catalog.json). */
  pyqDataUrl: process.env.NEXT_PUBLIC_PYQ_DATA_URL || "",
  github: {
    owner: process.env.NEXT_PUBLIC_GITHUB_OWNER || "",
    repo: process.env.NEXT_PUBLIC_GITHUB_REPO || "",
  },
};

/** Public address of the site, used for link previews and the sitemap. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://iitmbs.co.in/";

export function supabaseEnabled() {
  return Boolean(config.supabaseUrl && config.supabaseAnonKey);
}

export function githubRepoUrl() {
  const { owner, repo } = config.github;
  return owner && repo ? `https://github.com/${owner}/${repo}` : "";
}
