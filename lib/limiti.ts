// Limiti contro gli abusi: quante richieste dallo stesso indirizzo (o per la stessa email) in una finestra di tempo.
// Nel database va solo un'impronta HMAC che cambia ogni giorno, mai l'indirizzo IP o l'email in chiaro.
// Se il database non risponde, la richiesta passa: meglio un invio in più che un servizio bloccato.
import { createHmac } from "node:crypto";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { supabaseChiaveSegreta } from "@/lib/servizi";

export const indirizzoDi = (req: Request) =>
  (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "sconosciuto";

const impronta = (valore: string) =>
  createHmac("sha256", supabaseChiaveSegreta() || "csdg")
    .update(`${new Date().toISOString().slice(0, 10)}|${valore}`)
    .digest("base64url")
    .slice(0, 32);

// true se la richiesta può passare. «nome» distingue i servizi (accedi, risultati...), «chi» è IP o email.
export async function consentito(nome: string, chi: string, massimo: number, minuti: number): Promise<boolean> {
  const db = supabaseAmministratore();
  if (!db) return true;
  const chiave = impronta(`${nome}|${chi.toLowerCase()}`);
  const da = new Date(Date.now() - minuti * 60_000).toISOString();
  try {
    const { count, error } = await db.from("limiti").select("id", { count: "exact", head: true }).eq("chiave", chiave).gte("creato", da);
    if (error) return true;
    if ((count ?? 0) >= massimo) return false;
    await db.from("limiti").insert({ chiave });
    // Pulizia: ogni tanto si cancellano le righe più vecchie di un giorno.
    if (Math.random() < 0.05) await db.from("limiti").delete().lt("creato", new Date(Date.now() - 86_400_000).toISOString());
    return true;
  } catch {
    return true;
  }
}

export const troppe = (messaggio = "Troppe richieste in poco tempo. Riprova tra qualche minuto.") =>
  Response.json({ ok: false, errore: messaggio }, { status: 429 });
