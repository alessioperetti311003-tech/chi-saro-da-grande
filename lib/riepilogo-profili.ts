// Il riepilogo dei profili per «Il mio profilo»: data, fascia e i lavori più vicini.
import { supabaseAmministratore } from "@/lib/supabase/server";
import { DOMANDE, carrierePercorso } from "@/lib/percorso-dati";
import { calcola, type Fascia } from "@/lib/percorso";

export type ProfiloRiepilogo = {
  id: string;
  chiave: string;
  creato: string;
  fascia: string;
  aggiornato: boolean;
  carriere: string[];
};

type Riga = { id: string; chiave: string; creato: string; fascia: Fascia; versione: string; risposte: Parameters<typeof calcola>[1] };

export function riepiloga(righe: Riga[]): ProfiloRiepilogo[] {
  return righe.map((r) => ({
    id: r.id,
    chiave: r.chiave,
    creato: r.creato,
    fascia: DOMANDE.fasce[r.fascia]?.nome ?? "",
    aggiornato: r.versione === DOMANDE.versione,
    // Ricalcolati come nella pagina del profilo, così i nomi coincidono sempre.
    carriere: primiTre(r.risposte),
  }));
}

function primiTre(risposte: Riga["risposte"]): string[] {
  try {
    return calcola(DOMANDE, risposte, carrierePercorso()).tutte.slice(0, 3).map((a) => a.carriera.nome);
  } catch {
    return [];
  }
}

// Profili chiesti dal dispositivo: valgono solo le coppie id + chiave giuste.
export async function riepilogoDaChiavi(elenco: { id: string; chiave: string }[]): Promise<ProfiloRiepilogo[]> {
  const db = supabaseAmministratore();
  const validi = elenco.filter((p) => /^[0-9a-f-]{36}$/.test(p?.id ?? "") && typeof p?.chiave === "string" && p.chiave.length >= 16).slice(0, 10);
  if (!db || !validi.length) return [];
  const { data } = await db.from("risultati").select("id, chiave, creato, fascia, versione, risposte").in("id", validi.map((p) => p.id));
  const giuste = ((data ?? []) as Riga[]).filter((r) => validi.some((p) => p.id === r.id && p.chiave === r.chiave));
  giuste.sort((a, b) => b.creato.localeCompare(a.creato));
  return riepiloga(giuste);
}
