// Funzione di recesso: chi ha acquistato può chiedere di recedere da qui. Riceve una conferma via email.
import { NextResponse } from "next/server";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { inviaEmail, modello } from "@/lib/email";
import { SITO } from "@/lib/sito";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const corpo = await req.json().catch(() => null);
  const email = typeof corpo?.email === "string" ? corpo.email.trim().slice(0, 200) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ ok: false, errore: "Scrivi un'email valida." }, { status: 400 });
  const riferimento = typeof corpo?.riferimento === "string" ? corpo.riferimento.slice(0, 200) : "";
  const messaggio = typeof corpo?.messaggio === "string" ? corpo.messaggio.slice(0, 2000) : "";
  const db = supabaseAmministratore();
  if (!db) return NextResponse.json({ ok: false, errore: `Scrivi a ${SITO.email}: la richiesta vale lo stesso.` }, { status: 503 });
  const { error } = await db.from("recessi").insert({ email, riferimento, messaggio });
  if (error) return NextResponse.json({ ok: false, errore: `Non è andata a buon fine. Scrivi a ${SITO.email}.` }, { status: 500 });
  const quando = new Date().toLocaleString("it-IT", { timeZone: "Europe/Rome" });
  const conferma = modello({
    titolo: "Abbiamo ricevuto la tua richiesta di recesso",
    paragrafi: [`Richiesta ricevuta il ${quando}${riferimento ? `, riferimento: ${riferimento}` : ""}.`, "Ti rispondiamo entro pochi giorni con l'esito e, se spetta, il rimborso sullo stesso metodo di pagamento."],
  });
  await inviaEmail({ a: email, oggetto: "Richiesta di recesso ricevuta", ...conferma });
  await inviaEmail({
    a: SITO.email,
    oggetto: "Nuova richiesta di recesso",
    ...modello({ titolo: "Nuova richiesta di recesso", paragrafi: [`Da: ${email}`, `Riferimento: ${riferimento || "nessuno"}`, `Messaggio: ${messaggio || "nessuno"}`, `Ricevuta: ${quando}`] }),
    rispondiA: email,
  });
  return NextResponse.json({ ok: true });
}
