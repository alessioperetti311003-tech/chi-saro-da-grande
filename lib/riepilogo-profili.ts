// Il riepilogo dei profili per «Il mio profilo»: data, fascia, stato, i lavori più vicini (solo il primo se è in anteprima)
// e le consulenze confermate. Il link alla videochiamata si dà solo per le consulenze che devono ancora esserci.
import { supabaseAmministratore } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso } from "@/lib/percorso-dati";
import { aggiornaAperture } from "@/lib/profili";
import { profiloCompleto } from "@/lib/servizi";
import { calcola, finito, type Fascia } from "@/lib/percorso";

export type ConsulenzaRiepilogo = { inizio: string; futura: boolean; video: string | null };
export type ProfiloRiepilogo = {
  id: string;
  chiave: string;
  creato: string;
  fascia: string;
  completo: boolean;
  aggiornato: boolean;
  daPreparare: boolean; // può rispondere alle altre domande e non l'ha ancora fatto
  carriere: string[];
  consulenze: ConsulenzaRiepilogo[];
};

type Riga = { id: string; chiave: string; creato: string; fascia: Fascia; versione: string; sbloccato: boolean; risposte: Parameters<typeof calcola>[1] };

export async function riepiloga(righe: Riga[], email?: string | null): Promise<ProfiloRiepilogo[]> {
  const db = supabaseAmministratore();
  const ids = righe.map((r) => r.id);
  const prenotate = await aggiornaAperture(righe);
  const consulenze: Record<string, ConsulenzaRiepilogo[]> = {};
  if (db && ids.length) {
    const campi = "id, risultato_id, inizio, video";
    const perProfilo = await db.from("consulenze").select(campi).eq("stato", "confermata").in("risultato_id", ids);
    const perEmail = email
      ? await db.from("consulenze").select(campi).eq("stato", "confermata").ilike("email", email.replace(/[\\%_]/g, (c) => `\\${c}`))
      : { data: [] };
    const viste = new Set<string>();
    const tutte = [...(perProfilo.data ?? []), ...(perEmail.data ?? [])].sort((a, b) => a.inizio.localeCompare(b.inizio));
    for (const c of tutte) {
      if (viste.has(c.id)) continue;
      viste.add(c.id);
      const di = c.risultato_id && ids.includes(c.risultato_id) ? c.risultato_id : ids[0];
      const futura = new Date(c.inizio).getTime() + 45 * 60_000 > Date.now();
      (consulenze[di] ??= []).push({ inizio: c.inizio, futura, video: futura ? c.video : null });
    }
  }
  return righe.map((r) => ({
    id: r.id,
    chiave: r.chiave,
    creato: r.creato,
    fascia: DOMANDE.fasce[r.fascia]?.nome ?? "",
    completo: profiloCompleto(r),
    aggiornato: r.versione === DOMANDE.versione,
    daPreparare: (profiloCompleto(r) || !!prenotate[r.id]) && r.versione === DOMANDE.versione && !finito(DOMANDE, r.risposte),
    // Ricalcolati come nella pagina del profilo, così i nomi coincidono sempre.
    carriere: primi(r.risposte, profiloCompleto(r) ? 3 : 1),
    consulenze: consulenze[r.id] ?? [],
  }));
}

function primi(risposte: Riga["risposte"], quanti: number): string[] {
  try {
    return calcola(DOMANDE, risposte, carrierePercorso()).tutte.slice(0, quanti).map((a) => a.carriera.nome);
  } catch {
    return [];
  }
}

// Profili chiesti dal dispositivo: valgono solo le coppie id + chiave giuste.
export async function riepilogoDaChiavi(elenco: { id: string; chiave: string }[]): Promise<ProfiloRiepilogo[]> {
  const db = supabaseAmministratore();
  const validi = elenco.filter((p) => /^[0-9a-f-]{36}$/.test(p?.id ?? "") && typeof p?.chiave === "string" && p.chiave.length >= 16).slice(0, 10);
  if (!db || !validi.length) return [];
  const { data } = await db.from("risultati").select("id, chiave, creato, fascia, versione, sbloccato, risposte").in("id", validi.map((p) => p.id));
  const giuste = ((data ?? []) as Riga[]).filter((r) => validi.some((p) => p.id === r.id && p.chiave === r.chiave));
  giuste.sort((a, b) => b.creato.localeCompare(a.creato));
  return riepiloga(giuste);
}
