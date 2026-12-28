// Salva il profilo alla fine del questionario e manda il link personale per email.
// Serve l'email (chiesta prima di iniziare) oppure l'accesso già fatto.
import { NextResponse } from "next/server";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso, risposteValide } from "@/lib/percorso-dati";
import { calcola, sintesi } from "@/lib/percorso";
import { inviaEmail, modello } from "@/lib/email";
import { emailValida } from "@/lib/accesso";
import { linkProfilo, nuovaChiave } from "@/lib/profili";
import { indirizzoSito, pagamentoObbligatorio, prezzoTesto, venditeAperte } from "@/lib/servizi";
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
  const bloccato = pagamentoObbligatorio();
  const { data, error } = await db
    .from("risultati")
    .insert({ user_id: u.user?.id ?? null, email, fascia: risposte.fascia, versione: risposte.versione, risposte, sintesi: breve, chiave, sbloccato: !bloccato })
    .select("id")
    .single();
  if (error || !data) {
    console.error("Salvataggio profilo", error);
    return NextResponse.json({ ok: false, errore: "Salvataggio non riuscito." }, { status: 500 });
  }
  const link = linkProfilo(indirizzoSito(req), { id: data.id, chiave });
  const m = modello({
    titolo: bloccato && !venditeAperte() ? "Le tue risposte sono salvate" : "Il tuo profilo è pronto",
    paragrafi: bloccato
      ? [
          "Hai finito il questionario: le tue risposte sono salvate.",
          !venditeAperte()
            ? `Il profilo completo sarà disponibile a breve (${prezzoTesto()}, una volta sola, acquistabile solo da un maggiorenne). Le risposte restano salvate: conserva il link qui sotto per tornarci.`
            : `Dal link qui sotto lo puoi sbloccare (${prezzoTesto()}, una volta sola, solo da un maggiorenne): i lavori più vicini in ordine con il perché, il report del questionario parte per parte, il primo passo da fare e il PDF.`,
        ]
      : ["Hai finito il questionario. Ecco i lavori più vicini a te, in ordine. Nel profilo trovi il perché di ognuno, il primo passo da fare e il PDF."],
    elenco: bloccato ? undefined : breve.carriere.slice(0, 3).map((c) => c.nome),
    pulsante: { testo: "Apri il profilo", url: link },
    nota: "Il link è personale: chi lo ha può vedere il profilo. Lo ritrovi anche entrando nel sito con questa email.",
  });
  const posta = await inviaEmail({ a: email, oggetto: "Il tuo profilo Chi Sarò Da Grande", ...m });
  return NextResponse.json({ ok: true, id: data.id, chiave, email: posta.ok });
}
