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
