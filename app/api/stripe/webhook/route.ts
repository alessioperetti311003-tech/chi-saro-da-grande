// Webhook di Stripe (facoltativo): sblocca il profilo anche se chi paga chiude la pagina prima di tornare al sito.
// Su Stripe: Sviluppatori > Webhook > https://<sito>/api/stripe/webhook, evento checkout.session.completed.
// Il segreto di firma va su Vercel come STRIPE_WEBHOOK_SECRET.
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { sbloccaDaSessione, stripe } from "@/lib/profili";
import { confermaDaSessione } from "@/lib/consulenze";
import { indirizzoSito } from "@/lib/servizi";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const s = stripe();
  const segreto = process.env.STRIPE_WEBHOOK_SECRET;
  if (!s || !segreto) return NextResponse.json({ ok: false }, { status: 503 });
  let evento: Stripe.Event;
  try {
    evento = s.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", segreto);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (evento.type === "checkout.session.completed" || evento.type === "checkout.session.async_payment_succeeded") {
    const sessione = evento.data.object as Stripe.Checkout.Session;
    if (sessione.metadata?.tipo === "consulenza") await confermaDaSessione(sessione, indirizzoSito(req));
    else await sbloccaDaSessione(sessione, indirizzoSito(req));
  }
  return NextResponse.json({ ok: true });
}
