import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config, supabaseEnabled } from "./config";

let client: SupabaseClient | null = null;

export function browserClient() {
  if (!supabaseEnabled() || typeof window === "undefined") return null;
  if (!client) client = createClient(config.supabaseUrl, config.supabaseAnonKey);
  return client;
}
