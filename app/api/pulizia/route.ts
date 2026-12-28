// Pulizia automatica, tre volte al giorno (vercel.json): cancella i profili e gli account non usati da 24 mesi.
// La funzione è in supabase/schema.sql. Chiamarla più volte non fa danni, quindi non serve una chiave.
import { NextResponse } from "next/server";
import { supabaseAmministratore } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAmministratore();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });
  const { error } = await db.rpc("pulizia");
  if (error) console.error("Pulizia non riuscita", error.message);
  return NextResponse.json({ ok: !error }, { status: error ? 500 : 200 });
}
