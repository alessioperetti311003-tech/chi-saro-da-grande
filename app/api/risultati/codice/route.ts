// Salva il risultato di un percorso fatto con un link personale. Rifacendo il percorso, il risultato si aggiorna.
import { NextResponse } from "next/server";
import { acquistoDaCodice } from "@/lib/acquisti";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso, risposteValide } from "@/lib/percorso-dati";
import { calcola, sintesi } from "@/lib/percorso";
import { inviaEmail, modello } from "@/lib/email";
import { indirizzoSito } from "@/lib/servizi";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const db = supabaseAmministratore();
  const corpo = await req.json().catch(() => null);
  const acquisto = await acquistoDaCodice(corpo?.codice);
  if (!db || !acquisto) return NextResponse.json({ ok: false }, { status: 404 });
  const risposte = corpo?.risposte;
  if (!risposteValide(risposte) || risposte.fascia !== acquisto.fascia) return NextResponse.json({ ok: false }, { status: 400 });
  const ris = calcola(DOMANDE, risposte, carrierePercorso());
  const breve = sintesi(ris);
  const riga = { acquisto_id: acquisto.id, fascia: risposte.fascia, versione: risposte.versione, risposte, sintesi: breve, creato: new Date().toISOString() };
  const prima = await db.from("risultati").select("id").eq("acquisto_id", acquisto.id).maybeSingle();
  const { error } = prima.data
    ? await db.from("risultati").update(riga).eq("id", prima.data.id)
    : await db.from("risultati").insert(riga);
  if (error) return NextResponse.json({ ok: false }, { status: 500 });
  if (!prima.data) {
    const m = modello({
      titolo: "Il percorso è completato",
      paragrafi: ["Le risposte sono state date e il profilo è pronto. Lo trovi riaprendo il link personale, con il perché di ogni carriera e il PDF da scaricare."],
      elenco: breve.carriere.slice(0, 3).map((c) => c.nome),
      pulsante: { testo: "Apri il profilo", url: `${indirizzoSito(req)}/percorso/inizia?codice=${acquisto.codice}` },
    });
    await inviaEmail({ a: acquisto.email, oggetto: "Il percorso Chi Sarò Da Grande è completato", ...m });
  }
  return NextResponse.json({ ok: true });
}
