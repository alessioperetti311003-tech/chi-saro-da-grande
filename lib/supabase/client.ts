"use client";
// Client Supabase nel browser: usa solo la chiave pubblica, i dati sono protetti dalle regole del database (RLS).
import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const chiave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

let client: SupabaseClient | null = null;
export function supabaseBrowser(): SupabaseClient | null {
  if (!url || !chiave) return null;
  client ??= createBrowserClient(url, chiave);
  return client;
}
