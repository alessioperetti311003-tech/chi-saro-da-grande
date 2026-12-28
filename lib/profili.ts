// Profili salvati: ogni profilo ha un link personale con un codice segreto (chiave). Chi ha il link, o entra con
// la stessa email, lo vede. Il profilo non si vende: con PROFILO_ACCESSO «anteprima» il profilo completo è compreso nella consulenza.
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import Stripe from "stripe";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";
import { aperturaProfilo, supabaseChiaveSegreta } from "@/lib/servizi";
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
export type Prenotazione = { inizio: string };

export const linkProfilo = (sito: string, p: { id: string; chiave: string }) => `${sito}/profilo/${p.id}?k=${p.chiave}`;

// Il profilo, se chi lo chiede ha il link giusto oppure è entrato con la stessa email.
export async function caricaProfilo(id: string, chiave?: string | null): Promise<(RigaProfilo & { prenotata: Prenotazione | null }) | null> {
  const db = supabaseAmministratore();
  if (!db || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data } = await db.from("risultati").select("*").eq("id", id).maybeSingle();
  const riga = data as RigaProfilo | null;
  if (!riga) return null;
  const conPrenotazione = async () => {
    const prenotata = (await aggiornaAperture([riga]))[riga.id] ?? null;
    return { ...riga, prenotata };
  };
  if (chiave && riga.chiave === chiave) return conPrenotazione();
  const sb = await supabaseSessione();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (u.user && (u.user.id === riga.user_id || (u.user.email && u.user.email.toLowerCase() === riga.email?.toLowerCase()))) return conPrenotazione();
  return null;
}

// Le consulenze confermate di questi profili. Se è arrivato il momento (aperturaProfilo), il profilo completo si apre:
// si controlla ogni volta che si guarda il profilo, senza processi in attesa. Cambia «sbloccato» anche nelle righe passate.
export async function aggiornaAperture(righe: { id: string; sbloccato: boolean }[]): Promise<Record<string, Prenotazione>> {
  const db = supabaseAmministratore();
  if (!db || !righe.length) return {};
  const { data } = await db.from("consulenze").select("risultato_id, inizio").eq("stato", "confermata").in("risultato_id", righe.map((r) => r.id));
  const out: Record<string, Prenotazione> = {};
  for (const r of righe) {
    const sue = (data ?? []).filter((c) => c.risultato_id === r.id).sort((a, b) => Date.parse(a.inizio) - Date.parse(b.inizio));
    if (!sue.length) continue;
    out[r.id] = { inizio: sue[sue.length - 1].inizio };
    if (!r.sbloccato && (aperturaProfilo() === "pagamento" || Date.parse(sue[0].inizio) <= Date.now())) {
      await db.from("risultati").update({ sbloccato: true }).eq("id", r.id);
      r.sbloccato = true;
    }
  }
  return out;
}

// Il link per chi tiene la consulenza: mostra il profilo completo anche prima che si apra. Sta solo nelle email all'organizzatore.
const codiceOrganizzatore = (id: string) => createHmac("sha256", supabaseChiaveSegreta()).update(`organizzatore:${id}`).digest("base64url");
export const linkOrganizzatore = (sito: string, p: { id: string; chiave: string }) => `${linkProfilo(sito, p)}&o=${codiceOrganizzatore(p.id)}`;
export function eOrganizzatore(id: string, codice?: string | null) {
  if (!codice || !supabaseChiaveSegreta()) return false;
  const [a, b] = [Buffer.from(codice), Buffer.from(codiceOrganizzatore(id))];
  return a.length === b.length && timingSafeEqual(a, b);
}

// Le altre domande del questionario, per chi prepara la consulenza.
export const linkPreparazione = (sito: string, p: { id: string; chiave: string }) => `${sito}/questionario?profilo=${p.id}&k=${p.chiave}`;
