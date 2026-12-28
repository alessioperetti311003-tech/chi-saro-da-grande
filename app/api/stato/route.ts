// Stato dei servizi, senza mostrare chiavi: utile per controllare che tutto sia collegato.
import { NextResponse } from "next/server";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { accountAttivi, emailAttive, prezzoConsulenzaTesto, profiloInAnteprima, smtpAttivo, stripeAttivo } from "@/lib/servizi";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const db = supabaseAmministratore();
  let database = "non collegato";
  if (db) {
    const { error } = await db.from("risultati").select("id, chiave, sbloccato, email", { head: true, count: "exact" });
    database = error ? `errore: ${error.message}` : "ok";
  }
  return NextResponse.json({
    account: accountAttivi(),
    database,
    email: emailAttive() ? (smtpAttivo() ? "smtp" : "resend") : "non collegate",
    stripe: stripeAttivo(),
    stripeModalita: process.env.STRIPE_SECRET_KEY?.startsWith("sk_live") ? "live" : process.env.STRIPE_SECRET_KEY ? "prova" : "nessuna",
    profilo: profiloInAnteprima() ? "anteprima" : "gratis",
    prezzoConsulenza: prezzoConsulenzaTesto(),
    proposte: !!process.env.GITHUB_TOKEN && !!process.env.PROPOSTE_REPO,
  }, { headers: { "Content-Type": "application/json; charset=utf-8" } });
}
