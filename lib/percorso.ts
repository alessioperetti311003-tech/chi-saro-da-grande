// Il percorso di orientamento: tipi e calcolo del profilo.
// Funzioni pure, senza accesso a file: le usa il browser mentre si risponde e, in seguito, il server.
// Pesi e soglie sono provvisori fino alla taratura con le prime risposte.

import type { Fase } from "@/lib/carriere";

export type SlugArea = "realistica" | "investigativa" | "artistica" | "sociale" | "intraprendente" | "convenzionale";
export const LETTERE: Record<string, SlugArea> = {
  R: "realistica",
  I: "investigativa",
  A: "artistica",
  S: "sociale",
  E: "intraprendente",
  C: "convenzionale",
};
export const ORDINE_AREE: SlugArea[] = ["realistica", "investigativa", "artistica", "sociale", "intraprendente", "convenzionale"];

export type Domanda = { id: string; area: SlugArea; testo: string };
export type Valore = { slug: string; nome: string; breve: string };
export type Materia = { slug: string; nome: string };
export type Domande = {
  versione: string;
  situazioni: { fase: Fase; nome: string }[];
  scalaInteressi: string[];
  interessi: Domanda[];
  valori: Valore[];
  coppie: [string, string][];
  materie: Materia[];
  scalaPiace: string[];
  scalaRiesce: string[];
};

// Le risposte di una persona. Interessi da 1 a 5; per le coppie lo slug del valore scelto;
// per le materie 0-2 su «ti piace» e «ti riesce», oppure null se non l'ha ancora studiata.
export type Risposte = {
  versione: string;
  fase: Fase | null;
  interessi: Record<string, number>;
  coppie: Record<number, string>;
  materie: Record<string, { piace: number; riesce: number } | null>;
};

export type PrimoPasso = { titolo: string; testo: string };

export type CarrieraPerIlPercorso = {
  slug: string;
  nome: string;
  settore: string;
  codice: string;
  inBreve: string;
  scheda: boolean;
  valori: string[];
  materie: string[];
};

export type Profilo = {
  aree: { area: SlugArea; punteggio: number }[]; // 0-100, in ordine decrescente
  valori: { slug: string; scelte: number }[]; // 0-4, in ordine decrescente
  materie: { slug: string; piace: number; riesce: number }[]; // solo quelle studiate, le più forti prima
};

export type Abbinamento = {
  carriera: CarrieraPerIlPercorso;
  totale: number; // 0-1
  livello: "vicina" | "da-esplorare";
  perche: string[]; // frasi brevi già pronte da mostrare
};

export const PESI = { interessi: 0.6, valori: 0.2, materie: 0.2 };
export const BONUS_SCHEDA = 0.02;
const PESI_LETTERE = [3, 2, 1];

export function risposteVuote(versione: string): Risposte {
  return { versione, fase: null, interessi: {}, coppie: {}, materie: {} };
}

export function profilo(d: Domande, r: Risposte): Profilo {
  const aree = ORDINE_AREE.map((area) => {
    const voti = d.interessi.filter((q) => q.area === area).map((q) => r.interessi[q.id]).filter((v) => v != null);
    const media = voti.length ? voti.reduce((a, b) => a + b, 0) / voti.length : 3;
    return { area, punteggio: Math.round(((media - 1) / 4) * 100) };
  }).sort((a, b) => b.punteggio - a.punteggio);

  const conta: Record<string, number> = Object.fromEntries(d.valori.map((v) => [v.slug, 0]));
  for (const scelto of Object.values(r.coppie)) if (scelto in conta) conta[scelto] += 1;
  const valori = Object.entries(conta).map(([slug, scelte]) => ({ slug, scelte })).sort((a, b) => b.scelte - a.scelte);

  const materie = Object.entries(r.materie)
    .filter((x): x is [string, { piace: number; riesce: number }] => x[1] != null)
    .map(([slug, m]) => ({ slug, ...m }))
    .sort((a, b) => b.piace * 2 + b.riesce - (a.piace * 2 + a.riesce));

  return { aree, valori, materie };
}

// Quanto il profilo di interessi somiglia al codice della carriera. Si guarda la forma del profilo
// (quali aree spiccano rispetto alle altre), non il livello assoluto: chi risponde «poco» a tutto
// ha comunque aree più forti di altre.
function vicinanzaInteressi(p: Profilo, codice: string): number {
  const valori = p.aree.map((a) => a.punteggio);
  const media = valori.reduce((a, b) => a + b, 0) / valori.length;
  const scarto = Math.sqrt(valori.reduce((a, b) => a + (b - media) ** 2, 0) / valori.length);
  if (scarto < 1) return 0.5;
  const z = Object.fromEntries(p.aree.map((a) => [a.area, (a.punteggio - media) / scarto]));
  // Si divide sempre per la somma dei tre pesi: un codice di due lettere non deve partire avvantaggiato.
  let somma = 0;
  [...codice].slice(0, 3).forEach((lettera, i) => {
    const area = LETTERE[lettera];
    if (area) somma += PESI_LETTERE[i] * z[area];
  });
  const f = somma / PESI_LETTERE.reduce((a, b) => a + b, 0);
  return Math.min(1, Math.max(0, (f + 2) / 4));
}

function vicinanzaValori(p: Profilo, valori: string[]): number {
  if (!valori.length) return 0.5;
  const scelte = Object.fromEntries(p.valori.map((v) => [v.slug, v.scelte]));
  return valori.reduce((a, v) => a + (scelte[v] ?? 0) / 4, 0) / valori.length;
}

function vicinanzaMaterie(r: Risposte, materie: string[]): number {
  if (!materie.length) return 0.5;
  return (
    materie.reduce((a, m) => {
      const x = r.materie[m];
      return a + (x == null ? 0.5 : (x.piace * 2 + x.riesce) / 6);
    }, 0) / materie.length
  );
}

export function abbinamenti(
  d: Domande,
  r: Risposte,
  carriere: CarrieraPerIlPercorso[],
  nomiAree: Record<SlugArea, string>,
  quante = 12,
  perSettore = 3,
): Abbinamento[] {
  const p = profilo(d, r);
  const nomeValore = Object.fromEntries(d.valori.map((v) => [v.slug, v.nome]));
  const nomeMateria = Object.fromEntries(d.materie.map((m) => [m.slug, m.nome]));
  const scelte = Object.fromEntries(p.valori.map((v) => [v.slug, v.scelte]));
  const puntiArea = Object.fromEntries(p.aree.map((a) => [a.area, a.punteggio]));
  const forti = new Set(p.aree.slice(0, 2).map((a) => a.area));

  const tutte = carriere
    .map((c) => {
      // Piccolo vantaggio alle carriere con scheda completa: a parità quasi perfetta, meglio quella che
      // mostra anche il primo passo da fare.
      const totale =
        PESI.interessi * vicinanzaInteressi(p, c.codice) +
        PESI.valori * vicinanzaValori(p, c.valori) +
        PESI.materie * vicinanzaMaterie(r, c.materie) +
        (c.scheda ? BONUS_SCHEDA : 0);

      const perche: string[] = [];
      const areaCarriera = [...c.codice].map((l) => LETTERE[l]).find((a) => a && forti.has(a));
      if (areaCarriera && puntiArea[areaCarriera] >= 50) perche.push(`Ti piace ${nomiAree[areaCarriera].toLowerCase()}`);
      const valore = c.valori.filter((v) => (scelte[v] ?? 0) >= 3).sort((a, b) => scelte[b] - scelte[a])[0];
      if (valore) perche.push(`Conta per te: ${nomeValore[valore].charAt(0).toLowerCase()}${nomeValore[valore].slice(1)}`);
      const materia = c.materie.find((m) => {
        const x = r.materie[m];
        return x != null && x.piace === 2;
      });
      if (materia) perche.push(`Materia che ti piace: ${nomeMateria[materia].split(":")[0]}`);

      return { carriera: c, totale, perche };
    })
    .sort((a, b) => b.totale - a.totale);

  // Varietà: al massimo «perSettore» carriere dello stesso settore, così il risultato apre strade diverse.
  const scelti: Abbinamento[] = [];
  const perOgniSettore: Record<string, number> = {};
  for (const x of tutte) {
    if (scelti.length >= quante) break;
    const n = perOgniSettore[x.carriera.settore] ?? 0;
    if (n >= perSettore) continue;
    perOgniSettore[x.carriera.settore] = n + 1;
    scelti.push({ ...x, livello: x.totale >= 0.62 ? "vicina" : "da-esplorare" });
  }
  return scelti;
}

// Quante risposte mancano, per sezione: serve alla barra di avanzamento e a impedire risultati incompleti.
export function mancanti(d: Domande, r: Risposte) {
  return {
    fase: r.fase ? 0 : 1,
    interessi: d.interessi.filter((q) => r.interessi[q.id] == null).length,
    coppie: d.coppie.filter((_, i) => r.coppie[i] == null).length,
    materie: d.materie.filter((m) => !(m.slug in r.materie)).length,
  };
}
