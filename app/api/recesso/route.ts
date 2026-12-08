// Funzione di recesso (art. 54-bis del Codice del consumo): chi ha acquistato può recedere da qui.
// Si salva la dichiarazione e si manda subito una ricevuta via email con il contenuto, la data e l'ora.
import { NextResponse } from "next/server";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { inviaEmail, modello } from "@/lib/email";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";
import { SITO } from "@/lib/sito";

export const runtime = "nodejs";

const CONTRATTI: Record<string, string> = {
  profilo: "Profilo di orientamento",
  consulenza: "Consulenza di orientamento",
};

const testo = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

export async function POST(req: Request) {
  const corpo = await req.json().catch(() => null);
  const nome = testo(corpo?.nome, 120);
  const email = testo(corpo?.email, 200);
  const contratto = CONTRATTI[testo(corpo?.contratto, 20)] ?? "";
  const riferimento = testo(corpo?.riferimento, 200);
  const messaggio = testo(corpo?.messaggio, 2000);
  if (!nome) return NextResponse.json({ ok: false, errore: "Scrivi nome e cognome di chi ha acquistato." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, errore: "Scrivi un'email valida." }, { status: 400 });
  if (!contratto) return NextResponse.json({ ok: false, errore: "Scegli il contratto da cui vuoi recedere." }, { status: 400 });
  if (!(await consentito("recesso", indirizzoDi(req), 10, 60))) return troppe();

  const db = supabaseAmministratore();
  if (!db) return NextResponse.json({ ok: false, errore: `Scrivi a ${SITO.email} con oggetto «Recesso»: la richiesta vale lo stesso.` }, { status: 503 });
  const ricevuta = new Date();
  const { error } = await db.from("recessi").insert({ nome, email, contratto, riferimento, messaggio, creato: ricevuta.toISOString() });
  if (error) {
    console.error("Recesso", error);
    return NextResponse.json({ ok: false, errore: `Non è andata a buon fine. Scrivi a ${SITO.email} con oggetto «Recesso».` }, { status: 500 });
  }
  const quando = ricevuta.toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "long", timeStyle: "short" });
  const dichiarazione = [
    `Nome e cognome: ${nome}`,
    `Email: ${email}`,
    `Contratto: ${contratto}`,
    `Riferimento dell'ordine: ${riferimento || "non indicato"}`,
    `Messaggio: ${messaggio || "nessuno"}`,
    `Inviata il ${quando} (ora italiana)`,
  ];
  await inviaEmail({
    a: email,
    oggetto: "Ricevuta della tua dichiarazione di recesso",
    rispondiA: SITO.email,
    ...modello({
      titolo: "Abbiamo ricevuto la tua dichiarazione di recesso",
      paragrafi: [
        `Il ${quando} (ora italiana) hai inviato dal sito questa dichiarazione di recesso:`,
        ...dichiarazione,
        "Ti scriviamo entro pochi giorni con l'esito. Se il rimborso spetta, arriva entro 14 giorni sullo stesso metodo di pagamento, senza costi.",
      ],
      nota: "Conserva questa email: è la ricevuta della tua dichiarazione.",
    }),
  });
  await inviaEmail({
    a: SITO.email,
    oggetto: `Nuova dichiarazione di recesso: ${contratto}`,
    rispondiA: email,
    ...modello({ titolo: "Nuova dichiarazione di recesso", paragrafi: dichiarazione }),
  });
  return NextResponse.json({ ok: true, quando });
}
