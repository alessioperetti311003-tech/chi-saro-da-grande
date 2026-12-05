// Salva il risultato nell'account di chi è entrato con la sua email, e glielo manda per posta.
import { NextResponse } from "next/server";
import { supabaseSessione } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso, risposteValide } from "@/lib/percorso-dati";
import { calcola, sintesi } from "@/lib/percorso";
import { inviaEmail, modello } from "@/lib/email";
import { indirizzoSito } from "@/lib/servizi";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const sb = await supabaseSessione();
  if (!sb) return NextResponse.json({ ok: false, errore: "Gli account non sono ancora attivi." }, { status: 503 });
  const { data: u } = await sb.auth.getUser();
  if (!u.user) return NextResponse.json({ ok: false, errore: "Entra con la tua email per salvare." }, { status: 401 });
  const corpo = await req.json().catch(() => null);
  const risposte = corpo?.risposte;
  if (!risposteValide(risposte)) return NextResponse.json({ ok: false, errore: "Risposte non valide o di una versione precedente." }, { status: 400 });
  const ris = calcola(DOMANDE, risposte, carrierePercorso());
  const breve = sintesi(ris);
  const { data, error } = await sb
    .from("risultati")
    .insert({ user_id: u.user.id, fascia: risposte.fascia, versione: risposte.versione, risposte, sintesi: breve })
    .select("id")
    .single();
  if (error) return NextResponse.json({ ok: false, errore: "Salvataggio non riuscito." }, { status: 500 });
  if (u.user.email) {
    const m = modello({
      titolo: "Il tuo profilo di orientamento",
      paragrafi: ["Ecco le carriere più vicine a te, in ordine. Nel profilo trovi il perché di ognuna, il primo passo da dove sei e il PDF da scaricare."],
      elenco: breve.carriere.slice(0, 3).map((c) => c.nome),
      pulsante: { testo: "Apri il profilo completo", url: `${indirizzoSito(req)}/risultati/${data.id}` },
    });
    await inviaEmail({ a: u.user.email, oggetto: "Il tuo profilo di orientamento", ...m });
  }
  return NextResponse.json({ ok: true, id: data.id });
}
