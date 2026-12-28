// Prenotazione della consulenza: tiene l'orario scelto e apre il pagamento su Stripe.
import { NextResponse } from "next/server";
import { caricaProfilo, stripe } from "@/lib/profili";
import { emailValida } from "@/lib/accesso";
import { DURATA, collegaSessione, liberaOrario, orariLiberi, quando, tieniOrario } from "@/lib/consulenze";
import { consulenzeAttive, indirizzoSito, prezzoConsulenzaCentesimi } from "@/lib/servizi";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";
import { AVVERTENZA_CONSULENZA } from "@/lib/avvertenza";

export const runtime = "nodejs";
const errore = (stato: number, messaggio: string) => NextResponse.json({ ok: false, errore: messaggio }, { status: stato });
const testo = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");

export async function GET() {
  if (!consulenzeAttive()) return errore(503, "Le consulenze non sono ancora attive.");
  return NextResponse.json({ ok: true, giorni: await orariLiberi() });
}

export async function POST(req: Request) {
  const s = stripe();
  if (!s || !consulenzeAttive()) return errore(503, "Le consulenze non sono ancora attive.");
  const d = await req.json().catch(() => null);
  if (!d) return errore(400, "Richiesta non valida.");
  if (!(await consentito("consulenza", indirizzoDi(req), 10, 60))) return troppe();
  if (d.maggiorenne !== true) return errore(400, "La prenotazione la fa un maggiorenne.");
  if (d.condizioni !== true || d.avvio !== true) return errore(400, "Per continuare servono le conferme.");
  const nome = testo(d.nome, 60);
  const cognome = testo(d.cognome, 60);
  const telefono = testo(d.telefono, 30);
  if (!nome || !cognome) return errore(400, "Scrivi nome e cognome.");
  if (!emailValida(d.email)) return errore(400, "Scrivi un'email valida.");
  if (!/^[+0-9 ()-]{6,30}$/.test(telefono)) return errore(400, "Scrivi un numero di telefono valido.");
  // Il profilo è facoltativo: si può prenotare anche prima di fare il questionario.
  const profilo = d.profilo ? await caricaProfilo(testo(d.profilo, 40), testo(d.chiave, 60)) : null;
  if (d.profilo && !profilo) return errore(404, "Il profilo non si trova più. Apri di nuovo la pagina della consulenza dal menu e prenota senza collegarlo.");
  const inizio = testo(d.inizio, 40);
  if (Number.isNaN(Date.parse(inizio))) return errore(400, "Scegli giorno e ora.");

  const tenuto = await tieniOrario({
    risultatoId: profilo?.id ?? null,
    inizio,
    nome,
    cognome,
    email: d.email.trim().toLowerCase(),
    telefono,
    minorenne: d.minorenne === true,
    note: testo(d.note, 500),
  });
  if (!tenuto) return errore(409, "Questo orario non è più libero. Scegline un altro.");

  const sito = indirizzoSito(req);
  const ritorno = `${sito}/consulenza?${profilo ? `profilo=${profilo.id}&k=${profilo.chiave}&` : ""}`;
  try {
    const sessione = await s.checkout.sessions.create({
      mode: "payment",
      locale: "it",
      customer_email: d.email.trim(),
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: prezzoConsulenzaCentesimi(),
            product_data: {
              name: `Consulenza di orientamento (${DURATA} minuti)`,
              description: `In videochiamata, ${quando(inizio)}.`,
            },
          },
        },
      ],
      metadata: { tipo: "consulenza", consulenzaId: tenuto.id, risultatoId: profilo?.id ?? "" },
      payment_intent_data: { metadata: { tipo: "consulenza", consulenzaId: tenuto.id } },
      custom_text: { submit: { message: `L'orario resta tenuto per 30 minuti. Dopo il pagamento ricevi la conferma e il link alla videochiamata. ${AVVERTENZA_CONSULENZA}` } },
      success_url: `${sito}/consulenza/fatto?id=${tenuto.id}&sessione={CHECKOUT_SESSION_ID}`,
      cancel_url: `${ritorno}annullata=${tenuto.id}`,
    });
    await collegaSessione(tenuto.id, sessione.id);
    return NextResponse.json({ ok: true, url: sessione.url });
  } catch (e) {
    console.error("Pagamento consulenza", e);
    await liberaOrario(tenuto.id);
    return errore(500, "Il pagamento non è partito. Riprova tra un attimo.");
  }
}
