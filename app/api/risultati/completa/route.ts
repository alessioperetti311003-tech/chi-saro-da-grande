// Le altre domande del questionario: si aggiungono a un profilo già salvato, che si ricalcola con tutte le risposte.
// Le può dare chi ha prenotato la consulenza, o chi vede già il profilo completo.
import { NextResponse } from "next/server";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso, risposteValide } from "@/lib/percorso-dati";
import { calcola, finito, sintesi, type Risposte } from "@/lib/percorso";
import { caricaProfilo } from "@/lib/profili";
import { profiloCompleto } from "@/lib/servizi";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";

export const runtime = "nodejs";
const errore = (stato: number, messaggio: string) => NextResponse.json({ ok: false, errore: messaggio }, { status: stato });

export async function POST(req: Request) {
  const db = supabaseAmministratore();
  if (!db) return errore(503, "Il salvataggio non è ancora attivo.");
  const corpo = await req.json().catch(() => null);
  const nuove = corpo?.risposte;
  if (!risposteValide(nuove)) return errore(400, "Risposte non valide o di una versione precedente.");
  if (!(await consentito("risultati", indirizzoDi(req), 20, 60))) return troppe();
  const riga = await caricaProfilo(String(corpo?.id ?? ""), typeof corpo?.chiave === "string" ? corpo.chiave : null);
  if (!riga) return errore(404, "Il profilo non si trova.");
  if (!riga.prenotata && !profiloCompleto(riga)) return errore(403, "Queste domande preparano la consulenza: si aprono dopo la prenotazione.");
  if (riga.versione !== DOMANDE.versione || riga.fascia !== nuove.fascia) return errore(409, "Il questionario è cambiato: va rifatto dall'inizio.");
  const risposte: Risposte = { ...nuove, v: { ...riga.risposte.v, ...nuove.v } };
  if (!finito(DOMANDE, risposte)) return errore(400, "Mancano alcune risposte.");
  const { error } = await db
    .from("risultati")
    .update({ risposte, sintesi: sintesi(calcola(DOMANDE, risposte, carrierePercorso())) })
    .eq("id", riga.id);
  if (error) {
    console.error("Completamento profilo", error);
    return errore(500, "Salvataggio non riuscito.");
  }
  return NextResponse.json({ ok: true, id: riga.id, chiave: riga.chiave });
}
