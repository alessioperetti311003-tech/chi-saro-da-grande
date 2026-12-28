// Pagamento per sbloccare il profilo completo. L'acquisto è riservato ai maggiorenni.
import { NextResponse } from "next/server";
import { caricaProfilo, linkProfilo, stripe } from "@/lib/profili";
import { emailValida } from "@/lib/accesso";
import { indirizzoSito, prezzoCentesimi, venditeAperte } from "@/lib/servizi";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";
import { AVVERTENZA_QUESTIONARIO } from "@/lib/avvertenza";

export const runtime = "nodejs";
const errore = (stato: number, messaggio: string) => NextResponse.json({ ok: false, errore: messaggio }, { status: stato });

export async function POST(req: Request) {
  const s = stripe();
  if (!s || !venditeAperte()) return errore(503, "Il profilo completo non si può ancora acquistare.");
  const dati = await req.json().catch(() => null);
  if (!dati) return errore(400, "Richiesta non valida.");
  if (!(await consentito("checkout", indirizzoDi(req), 20, 60))) return troppe();
  if (dati.maggiorenne !== true) return errore(400, "L'acquisto è riservato ai maggiorenni.");
  if (dati.condizioni !== true || dati.recesso !== true) return errore(400, "Per continuare servono le conferme.");
  const profilo = await caricaProfilo(String(dati.id ?? ""), String(dati.chiave ?? ""));
  if (!profilo) return errore(404, "Profilo non trovato.");
  if (profilo.sbloccato) return NextResponse.json({ ok: true, url: linkProfilo(indirizzoSito(req), profilo) });
  const sito = indirizzoSito(req);
  const link = linkProfilo(sito, profilo);
  const sessione = await s.checkout.sessions.create({
    mode: "payment",
    locale: "it",
    customer_email: emailValida(dati.email) ? dati.email.trim() : undefined,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: prezzoCentesimi(),
          product_data: {
            name: "Profilo di orientamento completo",
            description: "Le carriere più vicine in ordine con il perché, il primo passo da fare e il report PDF.",
          },
        },
      },
    ],
    metadata: { risultatoId: profilo.id, maggiorenne: "1", rinunciaRecesso: "1" },
    payment_intent_data: { metadata: { risultatoId: profilo.id } },
    custom_text: { submit: { message: `Acquisto riservato ai maggiorenni. Il profilo si sblocca subito dopo il pagamento. ${AVVERTENZA_QUESTIONARIO}` } },
    success_url: `${link}&sessione={CHECKOUT_SESSION_ID}`,
    cancel_url: `${link}&annullato=1`,
  });
  return NextResponse.json({ ok: true, url: sessione.url });
}
