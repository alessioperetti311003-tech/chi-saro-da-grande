// Profili salvati: ogni profilo ha un link personale con un codice segreto (chiave). Chi ha il link, o entra con
// la stessa email, lo vede. Se il pagamento è attivo, il profilo completo si sblocca con un acquisto.
import { randomBytes } from "node:crypto";
import Stripe from "stripe";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";
import { inviaEmail, modello } from "@/lib/email";
import { riepilogoOrdine } from "@/lib/ordini";
import type { Fascia, Risposte } from "@/lib/percorso";

export const stripe = () => (process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null);
export const nuovaChiave = () => randomBytes(18).toString("base64url");

export type RigaProfilo = {
  id: string;
  user_id: string | null;
  email: string | null;
  fascia: Fascia;
  versione: string;
  risposte: Risposte;
  sintesi: { carriere: { slug: string; nome: string; pallini: number }[]; interessi: string[]; valori: string[] };
  chiave: string;
  sbloccato: boolean;
  creato: string;
};

export const linkProfilo = (sito: string, p: { id: string; chiave: string }) => `${sito}/profilo/${p.id}?k=${p.chiave}`;

// Il profilo, se chi lo chiede ha il link giusto oppure è entrato con la stessa email.
export async function caricaProfilo(id: string, chiave?: string | null): Promise<RigaProfilo | null> {
  const db = supabaseAmministratore();
  if (!db || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await db.from("risultati").select("*").eq("id", id).maybeSingle();
  const riga = data as RigaProfilo | null;
  if (!riga) return null;
  if (chiave && riga.chiave === chiave) return riga;
  const sb = await supabaseSessione();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (u.user && (u.user.id === riga.user_id || (u.user.email && u.user.email.toLowerCase() === riga.email?.toLowerCase()))) return riga;
  return null;
}

// Dopo il pagamento: controlla la sessione su Stripe, sblocca il profilo e registra l'acquisto. Si può ripetere.
export async function sbloccaDaSessione(sessione: Stripe.Checkout.Session, sito: string): Promise<boolean> {
  const db = supabaseAmministratore();
  const id = sessione.metadata?.risultatoId;
  if (!db || !id || sessione.payment_status !== "paid" || sessione.metadata?.tipo === "consulenza") return false;
  const { data: riga } = await db.from("risultati").select("id, chiave, sbloccato, email").eq("id", id).maybeSingle();
  if (!riga) return false;
  const email = sessione.customer_details?.email ?? sessione.customer_email ?? riga.email ?? "";
  const nuovo = await db.from("acquisti").insert({ stripe_sessione: sessione.id, email, importo: sessione.amount_total ?? 0, risultato_id: id });
  if (!riga.sbloccato) await db.from("risultati").update({ sbloccato: true }).eq("id", id);
  if (!nuovo.error && email) {
    const m = modello({
      titolo: "Il profilo completo è sbloccato",
      paragrafi: [
        "Grazie per l'acquisto. Il profilo completo è pronto: le carriere in ordine con il perché, il primo passo da fare e il PDF da scaricare.",
        "Il link qui sotto è personale: chi lo ha può vedere il profilo.",
      ],
      pulsante: { testo: "Apri il profilo", url: linkProfilo(sito, riga) },
      nota: [
        "Conferma dell'ordine, da conservare.",
        ...riepilogoOrdine({
          prodotto: "Profilo di orientamento completo (contenuto digitale)",
          importo: sessione.amount_total ?? 0,
          quando: new Date((sessione.created ?? Date.now() / 1000) * 1000),
          sessione: sessione.id,
          rinuncia:
            "Prima di pagare hai chiesto di vedere subito il profilo completo e hai confermato di sapere che, una volta sbloccato, perdi il diritto di recesso (art. 59, comma 1, lettera o, del Codice del consumo). Restano la garanzia legale e il rimborso se il profilo non si apre.",
          sito,
        }),
      ].join("\n"),
    });
    await inviaEmail({ a: email, oggetto: "Il tuo profilo Chi Sarò Da Grande: conferma dell'ordine", ...m });
  }
  return true;
}
