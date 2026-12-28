// Salva il profilo alla fine del questionario e manda il link personale per email.
// Serve l'email (chiesta prima di iniziare) oppure l'accesso già fatto.
import { NextResponse } from "next/server";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso, risposteValide } from "@/lib/percorso-dati";
import { calcola, sintesi } from "@/lib/percorso";
import { inviaEmail, modello } from "@/lib/email";
import { emailValida } from "@/lib/accesso";
import { linkProfilo, nuovaChiave } from "@/lib/profili";
import { indirizzoSito } from "@/lib/servizi";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const db = supabaseAmministratore();
  if (!db) return NextResponse.json({ ok: false, errore: "Il salvataggio non è ancora attivo." }, { status: 503 });
  const corpo = await req.json().catch(() => null);
  const risposte = corpo?.risposte;
  if (!risposteValide(risposte)) return NextResponse.json({ ok: false, errore: "Risposte non valide o di una versione precedente." }, { status: 400 });
  const sb = await supabaseSessione();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  const email = u.user?.email ?? (emailValida(corpo?.email) ? corpo.email.trim().toLowerCase() : null);
  if (!email) return NextResponse.json({ ok: false, errore: "Manca l'email." }, { status: 400 });

  if (!(await consentito("risultati", indirizzoDi(req), 20, 60)) || !(await consentito("risultati-email", email, 8, 60))) return troppe();

  const ris = calcola(DOMANDE, risposte, carrierePercorso());
  const breve = sintesi(ris);
  const chiave = nuovaChiave();
  const { data, error } = await db
    .from("risultati")
    .insert({ user_id: u.user?.id ?? null, email, fascia: risposte.fascia, versione: risposte.versione, risposte, sintesi: breve, chiave })
    .select("id")
    .single();
  if (error || !data) {
    console.error("Salvataggio profilo", error);
    return NextResponse.json({ ok: false, errore: "Salvataggio non riuscito." }, { status: 500 });
  }
  const link = linkProfilo(indirizzoSito(req), { id: data.id, chiave });
  const m = modello({
    titolo: "Il tuo profilo è pronto",
    paragrafi: ["Hai finito il questionario. Ecco i lavori più vicini a te, in ordine. Nel profilo trovi il perché di ognuno, il primo passo da fare e il PDF."],
    elenco: breve.carriere.slice(0, 3).map((c) => c.nome),
    pulsante: { testo: "Apri il profilo", url: link },
    nota: "Il link è personale: chi lo ha può vedere il profilo. Lo ritrovi anche entrando in «Il mio profilo» con questa email: da lì lo puoi cancellare quando vuoi. Dopo 24 mesi senza aprirlo si cancella da solo.",
  });
  const posta = await inviaEmail({ a: email, oggetto: "Il tuo profilo Chi Sarò Da Grande", ...m });
  return NextResponse.json({ ok: true, id: data.id, chiave, email: posta.ok });
}
