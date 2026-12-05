// Crea una sessione di pagamento Stripe. L'acquisto è riservato ai maggiorenni.
import { NextResponse } from "next/server";
import { stripe } from "@/lib/acquisti";
import { indirizzoSito, prezzoCentesimi, stripeAttivo } from "@/lib/servizi";
import { DOMANDE } from "@/lib/percorso-dati";
import type { Fascia } from "@/lib/percorso";

export const runtime = "nodejs";
const errore = (stato: number, messaggio: string) => NextResponse.json({ ok: false, errore: messaggio }, { status: stato });

export async function POST(req: Request) {
  const s = stripe();
  if (!s || !stripeAttivo()) return errore(503, "I pagamenti non sono ancora attivi.");
  let dati: Record<string, unknown>;
  try {
    dati = await req.json();
  } catch {
    return errore(400, "Richiesta non valida.");
  }
  const fascia = dati.fascia as Fascia;
  if (!(fascia in DOMANDE.fasce)) return errore(400, "Scegli dove si trova chi farà il percorso.");
  if (dati.maggiorenne !== true) return errore(400, "L'acquisto è riservato ai maggiorenni.");
  if (dati.condizioni !== true || dati.recesso !== true) return errore(400, "Per continuare servono le due conferme.");
  const email = typeof dati.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(dati.email.trim()) ? dati.email.trim() : undefined;
  const perAltri = dati.perAltri === true;
  const sito = indirizzoSito(req);

  const sessione = await s.checkout.sessions.create({
    mode: "payment",
    locale: "it",
    customer_email: email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: prezzoCentesimi(),
          product_data: {
            name: "Percorso di orientamento Chi Sarò Da Grande",
            description: `${DOMANDE.fasce[fascia].nome}: cento domande, profilo, carriere vicine e report PDF.`,
          },
        },
      },
    ],
    metadata: { fascia, perAltri: perAltri ? "1" : "0", maggiorenne: "1", rinunciaRecesso: "1" },
    payment_intent_data: { metadata: { fascia } },
    custom_text: {
      submit: { message: "Acquisto riservato ai maggiorenni. Dopo il pagamento ricevi il link personale per fare il percorso." },
    },
    success_url: `${sito}/acquista/fatto?sessione={CHECKOUT_SESSION_ID}`,
    cancel_url: `${sito}/acquista?annullato=1`,
  });
  return NextResponse.json({ ok: true, url: sessione.url });
}
