// Manda il link per entrare con l'email.
import { NextResponse } from "next/server";
import { emailValida, inviaLinkAccesso } from "@/lib/accesso";
import { accountAttivi, emailAttive, indirizzoSito } from "@/lib/servizi";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const corpo = await req.json().catch(() => null);
  if (!accountAttivi() || !emailAttive()) return NextResponse.json({ ok: false, errore: "L'accesso con email non è ancora attivo." }, { status: 503 });
  if (!emailValida(corpo?.email)) return NextResponse.json({ ok: false, errore: "Scrivi un'email valida." }, { status: 400 });
  if (!(await consentito("accedi", indirizzoDi(req), 10, 60)) || !(await consentito("accedi-email", corpo.email.trim(), 4, 60))) return troppe();
  const esito = await inviaLinkAccesso(corpo.email, typeof corpo.prossima === "string" ? corpo.prossima : "/profilo", indirizzoSito(req));
  return NextResponse.json({ ok: esito.ok, errore: esito.ok ? undefined : "Non sono riuscito a mandare l'email. Riprova tra un attimo." }, { status: esito.ok ? 200 : 500 });
}
