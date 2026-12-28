// Salva il profilo alla fine delle domande gratis e manda il link personale per email.
// Serve l'email (chiesta prima di iniziare) oppure l'accesso già fatto.
import { NextResponse } from "next/server";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso, risposteValide } from "@/lib/percorso-dati";
import { calcola, finito, sintesi } from "@/lib/percorso";
import { inviaEmail, modello } from "@/lib/email";
import { emailValida } from "@/lib/accesso";
import { linkProfilo, nuovaChiave } from "@/lib/profili";
import { indirizzoSito, prezzoConsulenzaTesto, profiloInAnteprima, quandoSiApre } from "@/lib/servizi";
import { collegaProfilo } from "@/lib/consulenze";
import { DOMANDE_PREPARAZIONE } from "@/lib/offerta";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const db = supabaseAmministratore();
  if (!db) return NextResponse.json({ ok: false, errore: "Il salvataggio non è ancora attivo." }, { status: 503 });
  const corpo = await req.json().catch(() => null);
  const risposte = corpo?.risposte;
  if (!risposteValide(risposte)) return NextResponse.json({ ok: false, errore: "Risposte non valide o di una versione precedente." }, { status: 400 });
  if (!finito(DOMANDE, risposte, "breve")) return NextResponse.json({ ok: false, errore: "Mancano alcune risposte." }, { status: 400 });
  const sb = await supabaseSessione();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  const email = u.user?.email ?? (emailValida(corpo?.email) ? corpo.email.trim().toLowerCase() : null);
  if (!email) return NextResponse.json({ ok: false, errore: "Manca l'email." }, { status: 400 });

  if (!(await consentito("risultati", indirizzoDi(req), 20, 60)) || !(await consentito("risultati-email", email, 8, 60))) return troppe();

  const ris = calcola(DOMANDE, risposte, carrierePercorso());
  const breve = sintesi(ris);
  const chiave = nuovaChiave();
  const anteprima = profiloInAnteprima();
  const { data, error } = await db
    .from("risultati")
    .insert({ user_id: u.user?.id ?? null, email, fascia: risposte.fascia, versione: risposte.versione, risposte, sintesi: breve, chiave, sbloccato: !anteprima })
    .select("id")
    .single();
  if (error || !data) {
    console.error("Salvataggio profilo", error);
    return NextResponse.json({ ok: false, errore: "Salvataggio non riuscito." }, { status: 500 });
  }
  const sito = indirizzoSito(req);
  const link = linkProfilo(sito, { id: data.id, chiave });
  const prenotata = typeof corpo?.consulenza === "string" && (await collegaProfilo(corpo.consulenza, { id: data.id, chiave }, sito));
  const m = modello({
    titolo: anteprima ? "L'anteprima del tuo profilo è pronta" : "Il tuo profilo è pronto",
    paragrafi: anteprima
      ? [
          "Hai risposto alle prime domande. Ecco il lavoro più vicino a te. Dal link qui sotto apri l'anteprima gratuita: il perché di questo lavoro e i tuoi interessi più forti.",
          prenotata
            ? `La consulenza è già prenotata. Per prepararla ci sono altre ${DOMANDE_PREPARAZIONE} domande: le trovi nell'anteprima. Il profilo completo si apre ${quandoSiApre()}.`
            : `Il profilo completo è compreso nella consulenza di orientamento (${prezzoConsulenzaTesto()}, facoltativa, la prenota un maggiorenne).`,
        ]
      : ["Hai risposto alle prime domande. Ecco i lavori più vicini a te, in ordine. Nel profilo trovi il perché di ognuno, il primo passo da fare e il PDF."],
    elenco: breve.carriere.slice(0, anteprima ? 1 : 3).map((c) => c.nome),
    pulsante: { testo: anteprima ? "Apri l'anteprima" : "Apri il profilo", url: link },
    nota: "Il link è personale: chi lo ha può vedere il profilo. Lo ritrovi anche entrando nel sito con questa email.",
  });
  const posta = await inviaEmail({ a: email, oggetto: "Il tuo profilo Chi Sarò Da Grande", ...m });
  return NextResponse.json({ ok: true, id: data.id, chiave, email: posta.ok });
}
