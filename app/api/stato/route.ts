// Stato dei servizi, senza mostrare chiavi: utile per controllare che tutto sia collegato.
import { NextResponse } from "next/server";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { accountAttivi, emailAttive, smtpAttivo } from "@/lib/servizi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAmministratore();
  let database = "non collegato";
  if (db) {
    const { error } = await db.from("risultati").select("id, chiave, email", { head: true, count: "exact" });
    database = error ? `errore: ${error.message}` : "ok";
  }
  return NextResponse.json({
    account: accountAttivi(),
    database,
    email: emailAttive() ? (smtpAttivo() ? "smtp" : "resend") : "non collegate",
    proposte: !!process.env.GITHUB_TOKEN && !!process.env.PROPOSTE_REPO,
  }, { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
