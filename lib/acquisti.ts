// Acquisti: Stripe incassa, il server registra l'acquisto e crea il link personale per fare il percorso.
import { randomBytes } from "node:crypto";
import Stripe from "stripe";
import { supabaseAmministratore } from "@/lib/supabase/server";
import { inviaEmail, modello } from "@/lib/email";
import { DOMANDE } from "@/lib/percorso-dati";
import type { Fascia } from "@/lib/percorso";

export const stripe = () => (process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null);

// Codice leggibile, senza lettere che si confondono (0/O, 1/I/L).
export function nuovoCodice() {
  const alfabeto = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  return [...randomBytes(12)].map((b) => alfabeto[b % alfabeto.length]).join("");
}

export type Acquisto = { id: string; email: string; fascia: Fascia; per_altri: boolean; codice: string; importo: number; creato: string };

export async function acquistoDaCodice(codice: string | null | undefined): Promise<Acquisto | null> {
  const db = supabaseAmministratore();
  if (!db || !codice || !/^[A-Z2-9]{12}$/.test(codice)) return null;
  const { data } = await db.from("acquisti").select("*").eq("codice", codice).maybeSingle();
  return (data as Acquisto) ?? null;
}

// Registra una sessione di Checkout pagata. Si può chiamare più volte: l'acquisto nasce una volta sola.
export async function registraAcquisto(sessione: Stripe.Checkout.Session, sito: string): Promise<Acquisto | null> {
  const db = supabaseAmministratore();
  if (!db || sessione.payment_status !== "paid") return null;
  const esistente = await db.from("acquisti").select("*").eq("stripe_sessione", sessione.id).maybeSingle();
  if (esistente.data) return esistente.data as Acquisto;
  const fascia = (sessione.metadata?.fascia ?? "superiori") as Fascia;
  const email = sessione.customer_details?.email ?? sessione.customer_email ?? "";
  const nuovo = {
    stripe_sessione: sessione.id,
    email,
    fascia,
    per_altri: sessione.metadata?.perAltri === "1",
    codice: nuovoCodice(),
    importo: sessione.amount_total ?? 0,
  };
  const { data, error } = await db.from("acquisti").insert(nuovo).select("*").single();
  if (error) {
    // Due richieste insieme: l'altra ha già registrato l'acquisto.
    const dopo = await db.from("acquisti").select("*").eq("stripe_sessione", sessione.id).maybeSingle();
    return (dopo.data as Acquisto) ?? null;
  }
  const a = data as Acquisto;
  const link = `${sito}/percorso/inizia?codice=${a.codice}`;
  const m = modello({
    titolo: "Il percorso è pronto",
    paragrafi: a.per_altri
      ? [
          `Grazie per l'acquisto. Questo è il link personale per fare il percorso (${DOMANDE.fasce[a.fascia].nome.toLowerCase()}): mandalo al ragazzo o alla ragazza che lo farà.`,
          "Il link funziona da qualsiasi dispositivo. Alla fine, il risultato resta salvato nel link: potrete riaprirlo tutti e due quando volete.",
        ]
      : ["Grazie per l'acquisto. Questo è il tuo link personale: aprilo quando hai una mezz'ora tranquilla.", "Alla fine il risultato resta salvato nel link: puoi riaprirlo quando vuoi."],
    pulsante: { testo: "Apri il percorso", url: link },
  });
  await inviaEmail({ a: email, oggetto: "Il tuo percorso Chi Sarò Da Grande", ...m });
  return a;
}
