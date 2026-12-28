// Profili salvati: ogni profilo ha un link personale con un codice segreto (chiave). Chi ha il link, o entra con
// la stessa email, lo vede.
import { randomBytes } from "node:crypto";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";
import type { Fascia, Risposte } from "@/lib/percorso";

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
  creato: string;
  aperto: string;
};

export const linkProfilo = (sito: string, p: { id: string; chiave: string }) => `${sito}/profilo/${p.id}?k=${p.chiave}`;

// Segna che il profilo è stato aperto, al massimo una volta al giorno: dopo 24 mesi senza aperture si cancella da solo.
async function segnaAperto(riga: RigaProfilo) {
  if (Date.now() - new Date(riga.aperto).getTime() < 86_400_000) return;
  await supabaseAmministratore()?.from("risultati").update({ aperto: new Date().toISOString() }).eq("id", riga.id);
}

// Il profilo, se chi lo chiede ha il link giusto oppure è entrato con la stessa email. Se il database non risponde lancia un errore.
export async function caricaProfilo(id: string, chiave?: string | null): Promise<RigaProfilo | null> {
  const db = supabaseAmministratore();
  if (!db || !/^[0-9a-f-]{36}$/.test(id)) return null;
  const { data, error } = await db.from("risultati").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  const riga = data as RigaProfilo | null;
  if (!riga) return null;
  if (chiave && riga.chiave === chiave) {
    await segnaAperto(riga);
    return riga;
  }
  const sb = await supabaseSessione();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  if (u.user && (u.user.id === riga.user_id || (u.user.email && u.user.email.toLowerCase() === riga.email?.toLowerCase()))) {
    await segnaAperto(riga);
    return riga;
  }
  return null;
}
