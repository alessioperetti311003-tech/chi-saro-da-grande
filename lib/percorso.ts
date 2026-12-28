// Il questionario, versione 5: 100 domande per fascia in quattro parti da 25, su 44 interessi; un solo calcolo e un solo
// tipo di risultato. Si fa in due tempi, tutti e due gratis: 20 domande («breve») per un primo profilo, le altre 80 («resto»)
// per renderlo più preciso. Ogni risposta è collegata alle carriere; l'ultima parte mette a confronto i lavori candidati.
// Funzioni pure, senza accesso a file: il calcolo gira tutto nel browser di chi risponde.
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

export type Fascia = "medie" | "superiori" | "universita" | "lavoro";
export const FASCE: Fascia[] = ["medie", "superiori", "universita", "lavoro"];
export type Dimensione = "squadra" | "mani" | "movimento" | "regole" | "responsabilita";
export const DIMENSIONI: Dimensione[] = ["squadra", "mani", "movimento", "regole", "responsabilita"];

// Quello che una risposta sposta nel calcolo.
export type Effetto = {
  scale?: Record<string, number>; // interessi specifici rafforzati da un comportamento reale
  aree?: Partial<Record<SlugArea, number>>;
  settori?: string[];
  etichette?: string[];
  malusEtichette?: string[];
  formazioni?: string[];
  dimensioni?: Partial<Record<Dimensione, number>>;
  evita?: string[];
  competenza?: string;
  maxAnni?: number; // fin dove si vuole arrivare a studiare, in anni dopo la licenza media
  anni?: number; // titolo che si ha già, in anni dopo la licenza media
  anniLiberi?: number; // quanti anni si possono dedicare a formarsi
  stessoSettore?: number;
  settoreAttuale?: string;
};
export type Opzione = { id: string; testo: string; effetto?: Effetto };

export type Domanda =
  | { id: string; tipo: "likert"; likert: string; testo: string; interesse?: string; effetto?: Effetto }
  | { id: string; tipo: "multipla"; testo: string; sotto: string; min: number; max: number; opzioni: Opzione[]; nessuna?: string }
  | { id: string; tipo: "duello"; indice: number }
  | { id: string; tipo: "sfida"; indice: number }
  | {
      id: string;
      tipo: "cursore";
      testo: string;
      sinistra: string;
      destra: string;
      dimensione?: Dimensione;
      effettoSinistra?: Effetto;
      effettoDestra?: Effetto;
    }
  | { id: string; tipo: "scelta"; stile: "elenco" | "carte" | "tendina"; testo: string; opzioni: Opzione[] }
  | { id: string; tipo: "coppia"; a: string; b: string; testoA: string; testoB: string }
  | { id: string; tipo: "classifica"; fonte: "valori" | "materie" | "competenze"; quanti: number; testo: string; sotto: string }
  | { id: string; tipo: "offerta"; verso: "meglio" | "peggio"; testo: string }
  | { id: string; tipo: "materia"; testo: string; mappa: string[] }
  | { id: string; tipo: "carriera"; testo: string; max?: number; facoltativa?: boolean };

export type PaginaDomande = { parte: number; titolo: string; sotto: string; domande: string[] };
export type DefinizioneFascia = { fase: Fase; nome: string; descrizione: string; pagine: PaginaDomande[] };
export type Scala = { slug: string; area: SlugArea; nome: string; duelli: string[] };
export type Valore = { slug: string; nome: string; frase: string; conta: string };
export type Offerta = { id: string; titolo: string; testo: string; pro: string[]; contro: string[] };
export type Tappa = { soglia: number; titolo: string; testo: string };

export type Domande = {
  versione: string;
  scale: Scala[];
  schemaDuelli: [number, number][];
  turniSfide: number[];
  likert: Record<string, string[]>;
  scalaPiace: string[];
  scalaRiesce: string[];
  valori: Valore[];
  offerte: Offerta[];
  luoghi: { id: string; testo: string }[];
  evitare: { id: string; testo: string }[];
  competenze: { slug: string; nome: string }[];
  materie: { slug: string; nome: string }[];
  parti: { numero: number; nome: string }[];
  tappe: Tappa[];
  domande: Record<string, Domanda>;
  comuni: PaginaDomande[];
  finali: PaginaDomande[];
  fasce: Record<Fascia, DefinizioneFascia>;
};

export type RispostaMateria = { piace: number; riesce: number } | null;
export type ValoreRisposta = number | string | string[] | RispostaMateria;
export type Risposte = {
  versione: string;
  fascia: Fascia | null;
  v: Record<string, ValoreRisposta>; // per id di domanda
  duelli?: [string, string][]; // coppie di interessi fissate quando si arriva ai duelli
  sfide?: { pool: string[]; coppie: [string, string][] }; // duelli tra lavori: candidati e coppie, turno dopo turno
};

export type PrimoPasso = { titolo: string; testo: string };

export type CarrieraPerIlPercorso = {
  slug: string;
  nome: string;
  settore: string;
  codice: string;
  inBreve: string;
  scheda: boolean;
  formazione: string;
  etichette: string[];
  interessi: string[];
  valori: string[];
  materie: string[];
  competenze: string[];
  luoghi: string[];
  modo: Record<Dimensione, number>;
  evitare: string[];
};

export type Profilo = {
  scale: { slug: string; punteggio: number }[]; // 0-100, in ordine decrescente
  aree: { area: SlugArea; punteggio: number }[]; // 0-100, in ordine decrescente
  simili: boolean; // risposte alle attività tutte simili: contano soprattutto scelte e duelli
  valori: { slug: string; punteggio: number }[]; // 0-100, relativo alla persona, in ordine decrescente
  classificaValori: string[];
  luoghi: string[];
  modo: Partial<Record<Dimensione, number>>; // da -2 a 2
  evita: string[];
  materie: { slug: string; punteggio: number; piace: number; riesce: number }[]; // le più forti prima
  competenze: { slug: string; punteggio: number }[]; // 0-1, le più forti prima
};

export type Parti = { interessi: number; valori: number; ambiente: number; studi: number; percorso: number };
export type Abbinamento = {
  carriera: CarrieraPerIlPercorso;
  posizione: number; // 1 = la più vicina
  totale: number;
  base: number; // prima di penalità e duelli tra lavori: serve a scegliere i candidati dei duelli
  pallini: 1 | 2 | 3 | 4 | 5;
  parti: Parti; // 0-100 per ogni parte del questionario
  perche: string[];
  avvisi: string[];
};

export type Risultato = {
  profilo: Profilo;
  tutte: Abbinamento[];
  prime: Abbinamento[];
  strade: { scala: string; carriere: Abbinamento[] }[];
  idee: Abbinamento[];
};

const PESI = { interessi: 0.38, aree: 0.06, valori: 0.15, ambiente: 0.13, studi: 0.14, percorso: 0.14 };
// Duelli tra lavori: ogni scelta vale +0,05, ogni volta che un lavoro perde (o «nessuno dei due») -0,03.
const SFIDA_VINTA = 0.05;
const SFIDA_PERSA = 0.03;
// Piccolo vantaggio, solo per gli ex aequo, ai lavori con la scheda completa.
export const BONUS_SCHEDA = 0.004;
const PESI_POSIZIONE = [1, 0.6, 0.35];
// Duelli tra lavori: dodici candidati, presi dai cinque interessi più forti.
const POOL_SFIDE = 12;
const QUOTE_SFIDE = [3, 3, 2, 2, 2];

// Anni di studio dopo la licenza media richiesti, di solito, da ogni livello di formazione.
const ANNI_FORMAZIONE: Record<string, number | null> = {
  qualifica: 3,
  diploma: 5,
  its: 7,
  laurea: 8,
  afam: 8,
  "laurea-magistrale": 10,
  dottorato: 13,
  varia: null,
};
const NOME_FORMAZIONE: Record<string, string> = {
  qualifica: "una qualifica professionale",
  diploma: "il diploma",
  its: "un ITS Academy",
  laurea: "una laurea triennale",
  afam: "un diploma accademico",
  "laurea-magistrale": "una laurea magistrale",
  dottorato: "un dottorato",
};
export const LUOGO_BREVE: Record<string, string> = {
  ufficio: "in ufficio",
  aperto: "all'aperto",
  laboratorio: "in laboratorio",
  ospedale: "in ospedale o in ambulatorio",
  scuola: "a scuola",
  officina: "in bottega, in officina o in cantiere",
  studio: "in uno studio creativo o su un palco",
  pubblico: "tra la gente, in negozi e locali",
  viaggio: "in viaggio",
  casa: "da casa",
  sport: "in palestra o su un campo sportivo",
  cultura: "in un museo, una biblioteca o un archivio",
};
export const MODO_BREVE: Record<Dimensione, [string, string]> = {
  squadra: ["da solo", "in squadra"],
  mani: ["con le mani", "con la testa"],
  movimento: ["sempre nello stesso posto", "sempre in movimento"],
  regole: ["con regole chiare", "con libertà di inventare"],
  responsabilita: ["con poche responsabilità", "con tante responsabilità"],
};
export const EVITA_BREVE: Record<string, string> = {
  routine: "fare sempre le stesse cose",
  scrivania: "stare seduto alla scrivania tutto il giorno",
  turni: "lavorare di notte o nei fine settimana",
  pubblico: "parlare davanti a tante persone",
  studio: "studiare molti anni prima di iniziare",
  incerto: "non sapere quanto guadagnerai",
  fatica: "sporcarti le mani o fare fatica fisica",
  lontano: "stare spesso lontano da casa",
  sangue: "vedere sangue, ferite o malattie",
  vendere: "dover vendere o cercarti i clienti",
};

export function risposteVuote(versione: string): Risposte {
  return { versione, fascia: null, v: {} };
}

const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const limita = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const minuscola = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// --- Pagine e domande di una fascia ----------------------------------------------------------

export type Pagina = { tipo: "fascia" } | ({ tipo: "domande" } & PaginaDomande) | { tipo: "risultato" };

// Le prime 20 domande: le 13 scelte multiple, che coprono tutti i 44 interessi, e le 7 che spostano di più il resto
// del calcolo. Scelte con scripts/prova-breve.ts. A chi lavora servono insieme il titolo e il tempo per formarsi.
export type Tempo = "breve" | "resto";
const BREVI = ["luoghi", "mondi", "con-chi", "evitare", "valori-ordine"];
const BREVI_FASCIA: Record<Fascia, string[]> = {
  medie: ["modo-mani", "m-dopo"],
  superiori: ["modo-mani", "s-anni"],
  universita: ["modo-mani", "u-anni"],
  lavoro: ["l-titolo", "l-tempo"],
};
const diBreve = (fascia: Fascia, id: string) => id.startsWith("mi-") || BREVI.includes(id) || BREVI_FASCIA[fascia].includes(id);

export function pagine(d: Domande, fascia: Fascia | null, tempo: Tempo): Pagina[] {
  if (!fascia) return [{ tipo: "fascia" }];
  const domande = [...d.comuni, ...d.fasce[fascia].pagine, ...d.finali]
    .map((p) => ({ tipo: "domande" as const, ...p, domande: p.domande.filter((id) => diBreve(fascia, id) === (tempo === "breve")) }))
    .filter((p) => p.domande.length > 0);
  return [...(tempo === "breve" ? [{ tipo: "fascia" as const }] : []), ...domande, { tipo: "risultato" }];
}

// Tutte le domande di una fascia, oppure solo quelle di uno dei due tempi.
export function idDomande(d: Domande, fascia: Fascia | null, tempo?: Tempo): string[] {
  if (!fascia) return [];
  const ids = [...d.comuni, ...d.fasce[fascia].pagine, ...d.finali].flatMap((p) => p.domande);
  return tempo ? ids.filter((id) => diBreve(fascia, id) === (tempo === "breve")) : ids;
}

// Le carriere indicate dalla persona come idea (fino a tre).
export function idee(r: Risposte): string[] {
  const v = Object.entries(r.v).find(([k]) => k.endsWith("-idea-quale"))?.[1];
  return Array.isArray(v) ? (v as string[]).slice(0, 3) : typeof v === "string" ? [v] : [];
}

// Le opzioni di una classifica: valori, materie della fascia o competenze.
export function opzioniClassifica(d: Domande, fascia: Fascia | null, q: Extract<Domanda, { tipo: "classifica" }>): Opzione[] {
  if (q.fonte === "valori") return d.valori.map((v) => ({ id: v.slug, testo: v.frase }));
  if (q.fonte === "competenze") return d.competenze.map((c) => ({ id: c.slug, testo: c.nome }));
  return idDomande(d, fascia)
    .map((id) => d.domande[id])
    .filter((x): x is Extract<Domanda, { tipo: "materia" }> => x.tipo === "materia")
    .map((m) => ({ id: m.id, testo: m.testo }));
}

// La domanda «Quale lavoro?» compare solo se la persona ne ha in mente almeno uno.
export const domandaVisibile = (r: Risposte, q: Domanda) =>
  q.tipo !== "carriera" || (r.v[q.id.replace("-quale", "")] ?? "no") !== "no";

export function rispostaValida(d: Domande, r: Risposte, q: Domanda): boolean {
  const v = r.v[q.id];
  switch (q.tipo) {
    case "carriera":
      return true;
    case "materia":
      return q.id in r.v && (v === null || ((v as { piace: number }).piace >= 0 && (v as { riesce: number }).riesce >= 0));
    case "multipla": {
      if (!Array.isArray(v)) return false;
      if (v.length === 1 && v[0] === "nessuna") return true;
      return v.length >= q.min && v.length <= q.max;
    }
    case "classifica":
      return Array.isArray(v) && v.length === q.quanti;
    case "offerta":
      return typeof v === "string" && (q.verso === "meglio" || v !== r.v["offerta-meglio"]);
    case "likert":
    case "cursore":
      return typeof v === "number";
    default:
      return typeof v === "string";
  }
}

export function avanzamento(d: Domande, r: Risposte, tempo?: Tempo, parte?: number) {
  const pagineParte = r.fascia && parte ? [...d.comuni, ...d.fasce[r.fascia].pagine, ...d.finali].filter((p) => p.parte === parte).flatMap((p) => p.domande) : null;
  const ids = idDomande(d, r.fascia, tempo).filter((id) => !pagineParte || pagineParte.includes(id));
  const fatte = ids.filter((id) => {
    const q = d.domande[id];
    if (q.tipo === "carriera") return r.v[id.replace("-quale", "")] != null;
    return rispostaValida(d, r, q);
  }).length;
  return { fatte, totale: ids.length };
}

// Ha risposto a tutto (o a tutte le domande di uno dei due tempi)?
export const finito = (d: Domande, r: Risposte, tempo?: Tempo) => {
  const a = avanzamento(d, r, tempo);
  return a.totale > 0 && a.fatte === a.totale;
};

// --- Interessi ----------------------------------------------------------------------------------

// Le risposte effettive di una persona, con l'effetto di ciascuna.
function effettiScelti(d: Domande, r: Risposte): { id: string; effetto: Effetto; testo: string }[] {
  const out: { id: string; effetto: Effetto; testo: string }[] = [];
  for (const id of idDomande(d, r.fascia)) {
    const q = d.domande[id];
    const v = r.v[id];
    if (q.tipo === "scelta") {
      const o = q.opzioni.find((x) => x.id === v);
      if (o?.effetto) out.push({ id, effetto: o.effetto, testo: o.testo });
    } else if (q.tipo === "multipla" && Array.isArray(v)) {
      for (const o of q.opzioni) if (v.includes(o.id) && o.effetto) out.push({ id, effetto: o.effetto, testo: o.testo });
    } else if (q.tipo === "likert" && q.effetto && typeof v === "number" && v >= 4) {
      out.push({ id, effetto: q.effetto, testo: q.testo });
    } else if (q.tipo === "cursore" && typeof v === "number") {
      if (v <= -1 && q.effettoSinistra) out.push({ id, effetto: q.effettoSinistra, testo: q.sinistra });
      if (v >= 1 && q.effettoDestra) out.push({ id, effetto: q.effettoDestra, testo: q.destra });
    }
  }
  return out;
}

type Grezzi = { slug: string; cerchi: number; scelte: number; extra: number; base: number }[];

// Punteggi degli interessi prima dei duelli: media delle tre risposte di ogni interesse (scelta = 1, non scelta = 0,
// cerchi da 0 a 1), in centesimi, più le esperienze reali (+8 l'una, fino a +16).
function interessiGrezzi(d: Domande, r: Risposte): Grezzi {
  const ids = idDomande(d, r.fascia);
  const punti: Record<string, number[]> = {};
  const voti: Record<string, number[]> = {};
  const scelte: Record<string, number> = {};
  const extra: Record<string, number> = {};
  for (const id of ids) {
    const q = d.domande[id];
    const v = r.v[id];
    if (q.tipo === "likert" && q.interesse && typeof v === "number") {
      (voti[q.interesse] ??= []).push(v);
      (punti[q.interesse] ??= []).push((v - 1) / 4);
    }
    if (q.tipo === "multipla" && id.startsWith("mi-") && Array.isArray(v))
      for (const o of q.opzioni)
        for (const s of Object.keys(o.effetto?.scale ?? {})) {
          const preso = v.includes(o.id);
          (punti[s] ??= []).push(preso ? 1 : 0);
          if (preso) scelte[s] = (scelte[s] ?? 0) + 1;
        }
  }
  for (const e of effettiScelti(d, r)) {
    if (e.id.startsWith("mi-")) continue;
    for (const [s, k] of Object.entries(e.effetto.scale ?? {})) extra[s] = Math.min(16, (extra[s] ?? 0) + 8 * k);
  }
  return d.scale.map((s) => {
    const m = media(punti[s.slug] ?? []);
    const cerchi = Number.isNaN(media(voti[s.slug] ?? [])) ? 50 : ((media(voti[s.slug]) - 1) / 4) * 100;
    return { slug: s.slug, cerchi, scelte: scelte[s.slug] ?? 0, extra: extra[s.slug] ?? 0, base: (Number.isNaN(m) ? 0.5 : m) * 100 + (extra[s.slug] ?? 0) };
  });
}

// Gli interessi più forti prima dei duelli (tanti quanti ne usa lo schema), e le coppie da mettere a confronto.
export function coppieDuelli(d: Domande, r: Risposte): [string, string][] {
  if (r.duelli?.length === d.schemaDuelli.length) return r.duelli;
  const ordine = Object.fromEntries(d.scale.map((s, i) => [s.slug, i]));
  const quanti = Math.max(...d.schemaDuelli.flat()) + 1;
  const primi = interessiGrezzi(d, r)
    .sort((a, b) => b.base - a.base || b.scelte - a.scelte || ordine[a.slug] - ordine[b.slug])
    .slice(0, quanti)
    .map((x) => x.slug);
  return d.schemaDuelli.map(([a, b]) => [primi[a], primi[b]]);
}

// Il testo da mostrare in un duello: ogni interesse usa un'attività diversa ogni volta che compare.
export function testiDuello(d: Domande, coppie: [string, string][], indice: number): [string, string] {
  const scala = Object.fromEntries(d.scale.map((s) => [s.slug, s]));
  const volta = (slug: string) => coppie.slice(0, indice).filter((c) => c.includes(slug)).length;
  const [a, b] = coppie[indice];
  return [scala[a].duelli[volta(a) % scala[a].duelli.length], scala[b].duelli[volta(b) % scala[b].duelli.length]];
}

// --- Profilo -------------------------------------------------------------------------------------

export function profilo(d: Domande, r: Risposte): Profilo {
  const ids = idDomande(d, r.fascia);
  const areaDi = Object.fromEntries(d.scale.map((s) => [s.slug, s.area]));
  const grezzi = interessiGrezzi(d, r);
  const coppie = r.duelli ?? [];
  const vinti: Record<string, number> = {};
  const giocati: Record<string, number> = {};
  coppie.forEach(([a, b], i) => {
    const v = r.v[`duello-${i}`];
    if (typeof v !== "string") return;
    giocati[a] = (giocati[a] ?? 0) + 1;
    giocati[b] = (giocati[b] ?? 0) + 1;
    vinti[v] = (vinti[v] ?? 0) + 1;
  });
  const scale = grezzi
    .map((g) => ({
      slug: g.slug,
      punteggio: Math.round(limita(g.base + 12 * ((vinti[g.slug] ?? 0) - (giocati[g.slug] ?? 0) / 2), 0, 100)),
    }))
    .sort((a, b) => b.punteggio - a.punteggio);
  const basi = grezzi.map((g) => g.base);
  const simili = Math.max(...basi) - Math.min(...basi) < 25;

  const effetti = effettiScelti(d, r);
  const bonusAree: Partial<Record<SlugArea, number>> = {};
  for (const e of effetti) for (const [a, k] of Object.entries(e.effetto.aree ?? {})) bonusAree[a as SlugArea] = (bonusAree[a as SlugArea] ?? 0) + 10 * (k ?? 0);
  const aree = ORDINE_AREE.map((area) => {
    const m = media(scale.filter((s) => areaDi[s.slug] === area).map((s) => s.punteggio));
    return { area, punteggio: Math.round(limita((Number.isNaN(m) ? 50 : m) + (bonusAree[area] ?? 0), 0, 100)) };
  }).sort((a, b) => b.punteggio - a.punteggio);

  // Valori: scelte tra due (+1), classifica (3, 2, 1), offerte (accettata +1,5 ai suoi pro; rifiutata -1 ai pro, +1 ai contro).
  const grezziValori: Record<string, number> = Object.fromEntries(d.valori.map((v) => [v.slug, 0]));
  for (const id of ids) {
    const q = d.domande[id];
    const v = r.v[id];
    if (q.tipo === "coppia" && typeof v === "string" && v in grezziValori) grezziValori[v] += 1;
  }
  const classificaValori = (Array.isArray(r.v["valori-ordine"]) ? r.v["valori-ordine"] : []) as string[];
  classificaValori.forEach((s, i) => s in grezziValori && (grezziValori[s] += 3 - i));
  const offerta = (id: unknown) => d.offerte.find((o) => o.id === id);
  const meglio = offerta(r.v["offerta-meglio"]);
  const peggio = offerta(r.v["offerta-peggio"]);
  for (const s of meglio?.pro ?? []) grezziValori[s] += 1.5;
  for (const s of peggio?.pro ?? []) grezziValori[s] -= 1;
  for (const s of peggio?.contro ?? []) grezziValori[s] += 1;
  const vv = Object.values(grezziValori);
  const [minV, maxV] = [Math.min(...vv), Math.max(...vv)];
  const valori = Object.entries(grezziValori)
    .map(([slug, x]) => ({ slug, punteggio: Math.round(maxV > minV ? ((x - minV) / (maxV - minV)) * 100 : 50) }))
    .sort((a, b) => b.punteggio - a.punteggio);

  // Ambiente: luoghi, modo di lavorare (cursori e risposte collegate), cose da evitare.
  const luoghi = (Array.isArray(r.v["luoghi"]) ? r.v["luoghi"] : []) as string[];
  const modo: Partial<Record<Dimensione, number>> = {};
  for (const id of ids) {
    const q = d.domande[id];
    if (q.tipo === "cursore" && q.dimensione && typeof r.v[id] === "number") modo[q.dimensione] = r.v[id] as number;
  }
  const evita = new Set<string>();
  for (const e of effetti) {
    for (const [k, x] of Object.entries(e.effetto.dimensioni ?? {})) {
      const dim = k as Dimensione;
      modo[dim] = limita((modo[dim] ?? 0) + (x ?? 0), -2, 2);
    }
    for (const x of e.effetto.evita ?? []) evita.add(x);
  }

  // Materie: piace pesa il doppio di riesce; la classifica aggiunge un po' alle prime tre.
  const raccolta: Record<string, { piace: number[]; riesce: number[]; bonus: number }> = {};
  const classifica = (fonte: string) => {
    const id = ids.find((x) => {
      const q = d.domande[x];
      return q.tipo === "classifica" && q.fonte === fonte;
    });
    const v = id ? r.v[id] : undefined;
    return (Array.isArray(v) ? v : []) as string[];
  };
  const ordineMaterie = classifica("materie");
  for (const id of ids) {
    const q = d.domande[id];
    if (q.tipo !== "materia") continue;
    const x = r.v[id] as RispostaMateria | undefined;
    const pos = ordineMaterie.indexOf(id);
    for (const m of q.mappa) {
      raccolta[m] ??= { piace: [], riesce: [], bonus: 0 };
      if (x && x.piace >= 0 && x.riesce >= 0) {
        raccolta[m].piace.push(x.piace);
        raccolta[m].riesce.push(x.riesce);
      }
      if (pos >= 0) raccolta[m].bonus = Math.max(raccolta[m].bonus, [0.3, 0.2, 0.1][pos]);
    }
  }
  const materie = Object.entries(raccolta)
    .filter(([, x]) => x.piace.length > 0)
    .map(([slug, x]) => {
      const piace = media(x.piace);
      const riesce = media(x.riesce);
      return { slug, piace, riesce, punteggio: limita((piace * 2 + riesce) / 6 + x.bonus) };
    })
    .sort((a, b) => b.punteggio - a.punteggio);

  const ordineComp = classifica("competenze");
  const competenze = d.competenze
    .map((c) => {
      const id = ids.find((x) => {
        const q = d.domande[x];
        return q.tipo === "likert" && q.effetto?.competenza === c.slug;
      });
      const voto = id ? r.v[id] : undefined;
      if (typeof voto !== "number") return null;
      const pos = ordineComp.indexOf(c.slug);
      return { slug: c.slug, punteggio: limita((voto - 1) / 4 + (pos >= 0 ? [0.3, 0.2, 0.1][pos] : 0)) };
    })
    .filter((x): x is { slug: string; punteggio: number } => x != null)
    .sort((a, b) => b.punteggio - a.punteggio);

  return { scale, aree, simili, valori, classificaValori, luoghi, modo, evita: [...evita], materie, competenze };
}

// Il valore che conta meno: solo se uno è davvero in fondo da solo (con 20 domande molti restano alla pari).
export const contaMeno = (p: Profilo): string | null => {
  const [penultimo, ultimo] = p.valori.slice(-2);
  return ultimo && penultimo.punteggio > ultimo.punteggio ? ultimo.slug : null;
};

// Da punteggio z medio degli interessi della carriera a 0-1 e oltre: lineare fino a 1 (z = 2), poi cresce a metà velocità.
// Con 44 interessi chi ha gusti molto netti arriva a z alti: senza il tetto, chi coincide su tre interessi su tre resta davanti
// a chi coincide su due.
function scalaInteressi(z: number): number {
  const x = (z + 1.5) / 3.5;
  return x <= 1 ? Math.max(0, x) : 1 + (x - 1) / 2;
}

// Si guarda la forma del profilo (cosa spicca rispetto al resto), non il livello assoluto.
function punteggiZ(valori: { chiave: string; punteggio: number }[]): Record<string, number> {
  const m = media(valori.map((v) => v.punteggio));
  const scarto = Math.sqrt(media(valori.map((v) => (v.punteggio - m) ** 2)));
  return Object.fromEntries(valori.map((v) => [v.chiave, scarto < 1 ? 0 : (v.punteggio - m) / scarto]));
}

// --- Calcolo delle carriere ----------------------------------------------------------------------

// Esito dei duelli tra lavori: vittorie e duelli giocati per ogni carriera. «Nessuno dei due» conta come sconfitta per entrambi.
export function esitoSfide(r: Risposte): Record<string, { vinte: number; giocate: number }> {
  const out: Record<string, { vinte: number; giocate: number }> = {};
  (r.sfide?.coppie ?? []).forEach(([a, b], i) => {
    const v = r.v[`sfida-${i}`];
    if (typeof v !== "string") return;
    for (const x of [a, b]) {
      out[x] ??= { vinte: 0, giocate: 0 };
      out[x].giocate += 1;
    }
    if (v === a || v === b) out[v].vinte += 1;
  });
  return out;
}

export function calcola(d: Domande, r: Risposte, carriere: CarrieraPerIlPercorso[], senzaSfide = false): Risultato {
  const p = profilo(d, r);
  const sfide = senzaSfide ? {} : esitoSfide(r);
  const adulto = r.fascia === "universita" || r.fascia === "lavoro";
  const ids = idDomande(d, r.fascia);
  const zScale = punteggiZ(p.scale.map((s) => ({ chiave: s.slug, punteggio: s.punteggio })));
  const zAree = punteggiZ(p.aree.map((a) => ({ chiave: a.area, punteggio: a.punteggio })));
  const valore = Object.fromEntries(p.valori.map((v) => [v.slug, v.punteggio / 100]));
  const materia = Object.fromEntries(p.materie.map((m) => [m.slug, m]));
  const competenza = Object.fromEntries(p.competenze.map((c) => [c.slug, c.punteggio]));
  const contaValore = Object.fromEntries(d.valori.map((v) => [v.slug, v.conta]));
  const nomeMateria = Object.fromEntries(d.materie.map((m) => [m.slug, m.nome]));
  const nomeCompetenza = Object.fromEntries(d.competenze.map((c) => [c.slug, c.nome]));
  const effetti = effettiScelti(d, r).map((e) => e.effetto);
  const primo = <K extends keyof Effetto>(k: K) => effetti.find((e) => e[k] != null)?.[k];
  const maxAnni = primo("maxAnni") as number | undefined;
  const anniTitolo = primo("anni") as number | undefined;
  const anniLiberi = primo("anniLiberi") as number | undefined;
  const settoreAttuale = primo("settoreAttuale") as string | undefined;
  const stessoSettore = primo("stessoSettore") as number | undefined;
  const sommaPesi = PESI_POSIZIONE.reduce((a, b) => a + b, 0);
  const duelli = r.duelli ?? [];
  const vintiDuelli = duelli
    .map((c, i) => ({ vinto: r.v[`duello-${i}`] as string | undefined, i }))
    .filter((x): x is { vinto: string; i: number } => typeof x.vinto === "string");
  const testoDuello = (i: number) => {
    const [a, b] = testiDuello(d, duelli, i);
    return r.v[`duello-${i}`] === duelli[i][0] ? a : b;
  };
  const sceltiMulti: { scala: string; testo: string }[] = [];
  for (const id of ids)
    if (id.startsWith("mi-")) {
      const q = d.domande[id];
      const v = r.v[id];
      if (q.tipo === "multipla" && Array.isArray(v))
        for (const o of q.opzioni) if (v.includes(o.id)) for (const s of Object.keys(o.effetto?.scale ?? {})) sceltiMulti.push({ scala: s, testo: o.testo });
    }
  const cerchi = ids.map((id) => d.domande[id]).filter((q): q is Extract<Domanda, { tipo: "likert" }> => q.tipo === "likert" && !!q.interesse);

  const calcolate = carriere.map((c) => {
    // 1. Interessi specifici: il cuore del calcolo. Un codice con meno voci non parte avvantaggiato.
    let somma = 0;
    c.interessi.slice(0, 3).forEach((s, i) => (somma += PESI_POSIZIONE[i] * (zScale[s] ?? 0)));
    const interessi = scalaInteressi(somma / sommaPesi);
    let sommaAree = 0;
    [...c.codice].slice(0, 3).forEach((l, i) => (sommaAree += [3, 2, 1][i] * (zAree[LETTERE[l]] ?? 0)));
    const aree = limita((sommaAree / 6 + 2) / 4);

    // 2. Valori: quanto contano, per la persona, i valori tipici di questo lavoro.
    const valori = c.valori.length ? media(c.valori.map((v) => valore[v] ?? 0.5)) : 0.5;

    // 3. Ambiente: luoghi di lavoro e modo di lavorare.
    const luoghi = p.luoghi.length ? (c.luoghi.some((l) => p.luoghi.includes(l)) ? 1 : 0.3) : 0.5;
    const dims = DIMENSIONI.filter((k) => p.modo[k] != null);
    const modo = dims.length ? media(dims.map((k) => 1 - Math.abs((p.modo[k] as number) / 2 - (c.modo[k] ?? 0)) / 2)) : 0.5;
    const ambiente = 0.4 * luoghi + 0.6 * modo;

    // 4. Studi: materie a scuola, competenze per chi studia all'università o lavora.
    const studi = adulto
      ? c.competenze.length
        ? media(c.competenze.map((k) => competenza[k] ?? 0.5))
        : 0.5
      : c.materie.length
        ? media(c.materie.map((m) => materia[m]?.punteggio ?? 0.5))
        : 0.5;

    // 5. Percorso: quanto la strada è realistica rispetto a quello che la persona ha detto.
    let percorso = 0.5;
    let penalita = 0;
    const avvisi: string[] = [];
    const perche: string[] = [];
    const richiesti = ANNI_FORMAZIONE[c.formazione] ?? null;
    if (richiesti != null && maxAnni != null) {
      if (richiesti <= maxAnni) percorso += 0.15;
      else {
        penalita += Math.min(0.12, 0.04 * (richiesti - maxAnni));
        avvisi.push(`Di solito richiede ${NOME_FORMAZIONE[c.formazione]}: più anni di studio di quelli che hai indicato.`);
      }
    }
    if (richiesti != null && anniTitolo != null && anniLiberi != null) {
      const mancano = Math.max(0, richiesti - anniTitolo);
      if (mancano <= anniLiberi) percorso += mancano === 0 ? 0.2 : 0.12;
      else {
        penalita += Math.min(0.2, 0.06 * (mancano - anniLiberi));
        avvisi.push(`Di solito richiede ${NOME_FORMAZIONE[c.formazione]}: più tempo di formazione di quello che hai indicato.`);
      }
    }
    let formazioneOk = false;
    for (const e of effetti) {
      if (e.settori?.includes(c.settore)) percorso += 0.15;
      if (e.etichette?.some((x) => c.etichette.includes(x))) percorso += 0.12;
      if (e.malusEtichette?.some((x) => c.etichette.includes(x))) percorso -= 0.1;
      if (e.formazioni?.includes(c.formazione)) {
        percorso += 0.12;
        formazioneOk = true;
      }
    }
    if (settoreAttuale && stessoSettore != null && c.settore === settoreAttuale) percorso += stessoSettore;
    percorso = limita(percorso);

    // Cose da evitare: ogni cosa che la persona non vuole e che qui capita spesso fa scendere la carriera.
    const evitareQui = [...c.evitare, ...(richiesti != null && richiesti >= 10 ? ["studio"] : [])];
    const pesano = p.evita.filter((x) => evitareQui.includes(x));
    if (pesano.length) {
      penalita += Math.min(0.15, 0.05 * pesano.length);
      avvisi.push(`Hai detto che non vorresti ${pesano.map((x) => EVITA_BREVE[x]).join(" né ")}: qui capita spesso.`);
    }

    const totale =
      PESI.interessi * interessi +
      PESI.aree * aree +
      PESI.valori * valori +
      PESI.ambiente * ambiente +
      PESI.studi * studi +
      PESI.percorso * percorso;

    // Il perché: una riga per ogni parte che va nella direzione di questa carriera, con le risposte vere.
    const v = c.valori.filter((x) => (valore[x] ?? 0) >= 0.6).sort((a, b) => valore[b] - valore[a])[0];
    if (v)
      perche.push(
        p.classificaValori[0] === v
          ? `Per te conta ${contaValore[v]}: è al primo posto nella tua classifica`
          : `Per te conta ${contaValore[v]}, e questo lavoro va in quella direzione`,
      );
    const luogo = c.luoghi.find((l) => p.luoghi.includes(l));
    const dimForte = DIMENSIONI.find((k) => Math.abs(p.modo[k] ?? 0) === 2 && Math.sign(p.modo[k] ?? 0) === c.modo[k]);
    if (luogo) perche.push(`Ti vedi a lavorare ${LUOGO_BREVE[luogo]}`);
    else if (dimForte) perche.push(`Ti piace lavorare ${MODO_BREVE[dimForte][(p.modo[dimForte] ?? 0) > 0 ? 1 : 0]}`);
    if (adulto) {
      const k = c.competenze.filter((x) => (competenza[x] ?? 0) >= 0.75).sort((a, b) => competenza[b] - competenza[a])[0];
      if (k) perche.push(`Ti senti capace di: ${minuscola(nomeCompetenza[k])}`);
    } else {
      const m = c.materie.find((x) => materia[x] && materia[x].piace >= 1.5);
      if (m) perche.push(`Materia che ti piace: ${nomeMateria[m]}`);
    }
    if (formazioneOk && !avvisi.length) perche.push("Il tipo di studi va d'accordo con quello che hai indicato");

    // Candidati per la riga sugli interessi: duelli vinti, poi attività amate, poi scelte multiple.
    const candidati: { chiave: string; testo: string }[] = [];
    for (const x of vintiDuelli)
      if (c.interessi.includes(x.vinto) && (zScale[x.vinto] ?? 0) >= 0.3)
        candidati.push({ chiave: `d${x.i}`, testo: `Tra due attività hai scelto «${minuscola(testoDuello(x.i))}»` });
    for (const q of cerchi
      .filter((q) => c.interessi.includes(q.interesse!) && ((r.v[q.id] as number) ?? 0) >= 4 && (zScale[q.interesse!] ?? 0) >= 0.5)
      .sort((x, y) => ((r.v[y.id] as number) ?? 0) - ((r.v[x.id] as number) ?? 0)))
      candidati.push({ chiave: q.id, testo: `Hai risposto «${d.likert.interessi[(r.v[q.id] as number) - 1]}» a «${q.testo}»` });
    for (const x of sceltiMulti)
      if (c.interessi.includes(x.scala) && (zScale[x.scala] ?? 0) >= 0.3)
        candidati.push({ chiave: `m${x.scala}${x.testo}`, testo: `Hai scelto «${minuscola(x.testo)}»` });

    const parti: Parti = {
      interessi: Math.round(limita((PESI.interessi * interessi + PESI.aree * aree) / (PESI.interessi + PESI.aree)) * 100),
      valori: Math.round(valori * 100),
      ambiente: Math.round(ambiente * 100),
      studi: Math.round(studi * 100),
      percorso: Math.round(limita(percorso - penalita) * 100),
    };
    // Duelli tra lavori: la scelta diretta della persona sposta la carriera in classifica.
    const es = sfide[c.slug];
    const bonusSfide = es ? SFIDA_VINTA * es.vinte - SFIDA_PERSA * (es.giocate - es.vinte) : 0;
    if (es && es.vinte > 0)
      candidati.unshift({
        chiave: `s${c.slug}`,
        testo: es.vinte === es.giocate ? `Nei duelli tra lavori l'hai scelto ogni volta (${es.vinte} su ${es.giocate})` : `Nei duelli tra lavori l'hai scelto ${es.vinte} ${es.vinte === 1 ? "volta" : "volte"} su ${es.giocate}`,
      });
    return { carriera: c, totale: totale - penalita + bonusSfide + (c.scheda ? BONUS_SCHEDA : 0), base: totale, parti, perche, avvisi, candidati };
  });

  calcolate.sort((a, b) => b.totale - a.totale);
  // Soglie dei pallini: provvisorie, da tarare con le prime risposte vere.
  const pallini = (t: number): Abbinamento["pallini"] => (t >= 0.85 ? 5 : t >= 0.77 ? 4 : t >= 0.69 ? 3 : t >= 0.61 ? 2 : 1);
  // Per le prime carriere si usano risposte diverse, così il perché non si ripete uguale.
  const usate = new Set<string>();
  const tutte: Abbinamento[] = calcolate.map(({ candidati, ...x }, i) => {
    const sfida = candidati[0]?.chiave.startsWith("s") ? candidati[0] : undefined;
    const q = candidati.find((y) => !y.chiave.startsWith("s") && !usate.has(y.chiave)) ?? candidati.find((y) => !y.chiave.startsWith("s"));
    if (q && i < 3) usate.add(q.chiave);
    const righe = [sfida?.testo, q?.testo, ...x.perche].filter((y): y is string => !!y);
    return { ...x, perche: righe.slice(0, 4), posizione: i + 1, pallini: pallini(x.totale) };
  });

  const prime = tutte.slice(0, 3);
  // Le altre strade: dalla quarta alla ventesima carriera, raggruppate per interesse principale.
  const gruppi = new Map<string, Abbinamento[]>();
  for (const a of tutte.slice(3, 20)) {
    const s = a.carriera.interessi[0];
    if (!gruppi.has(s)) gruppi.set(s, []);
    gruppi.get(s)!.push(a);
  }
  const strade = [...gruppi.entries()].map(([scala, lista]) => ({ scala, carriere: lista.slice(0, 3) })).slice(0, 3);

  const scelteIdee = idee(r)
    .map((slug) => tutte.find((a) => a.carriera.slug === slug))
    .filter((a): a is Abbinamento => !!a);

  return { profilo: p, tutte, prime, strade, idee: scelteIdee };
}

// --- Duelli tra lavori --------------------------------------------------------------------------

// Dodici candidati: le idee della persona, poi le carriere migliori per i cinque interessi più forti (3, 3, 2, 2, 2),
// poi le prime in classifica. Si guarda il punteggio prima delle penalità: se un lavoro ha i turni di notte ma ti piace
// tutto il resto, nel duello decidi tu. Così si sfidano strade diverse tra loro, non dieci varianti dello stesso lavoro.
export function candidatiSfide(d: Domande, r: Risposte, carriere: CarrieraPerIlPercorso[]): string[] {
  const calcolo = calcola(d, r, carriere, true);
  const perBase = [...calcolo.tutte].sort((a, b) => b.base - a.base);
  const pool: string[] = idee(r).filter((s) => carriere.some((c) => c.slug === s));
  const aggiungi = (slug: string) => pool.length < POOL_SFIDE && !pool.includes(slug) && pool.push(slug);
  calcolo.profilo.scale.slice(0, QUOTE_SFIDE.length).forEach((x, k) => {
    const quanti = QUOTE_SFIDE[k];
    const lista = perBase.filter((a) => a.carriera.interessi[0] === x.slug && !pool.includes(a.carriera.slug));
    const riserva = perBase.filter((a) => a.carriera.interessi.slice(0, 2).includes(x.slug) && !pool.includes(a.carriera.slug));
    for (const a of (lista.length >= quanti ? lista : [...lista, ...riserva]).slice(0, quanti)) aggiungi(a.carriera.slug);
  });
  for (const a of perBase) aggiungi(a.carriera.slug);
  const base = calcolo;
  // In ordine di classifica, con le idee comunque dentro.
  const pos = Object.fromEntries(base.tutte.map((a) => [a.carriera.slug, a.posizione]));
  return pool.sort((a, b) => pos[a] - pos[b]);
}

// Le coppie dei duelli tra lavori fino al prossimo turno: 1° turno a semi (1-6, 2-7, …), poi abbinamenti per risultato
// senza ripetere una sfida già fatta, infine i primi quattro.
export function prossimeSfide(d: Domande, r: Risposte, carriere: CarrieraPerIlPercorso[]): NonNullable<Risposte["sfide"]> {
  const turni = d.turniSfide;
  if (!r.sfide) {
    const pool = candidatiSfide(d, r, carriere);
    const meta = Math.floor(pool.length / 2);
    const coppie = Array.from({ length: Math.min(turni[0], meta) }, (_, i) => [pool[i], pool[i + meta]] as [string, string]);
    return { pool, coppie };
  }
  const { pool, coppie } = r.sfide;
  const giocate = coppie.length;
  const fineTurno = turni.reduce<number[]>((acc, t) => [...acc, (acc.at(-1) ?? 0) + t], []);
  const turno = fineTurno.findIndex((f) => f > giocate);
  if (turno < 0 || coppie.some((_, i) => typeof r.v[`sfida-${i}`] !== "string")) return r.sfide;
  const esito = esitoSfide(r);
  const giaFatte = new Set(coppie.map(([a, b]) => [a, b].sort().join("|")));
  const ordine = [...pool].sort(
    (a, b) => (esito[b]?.vinte ?? 0) - (esito[a]?.vinte ?? 0) || (esito[a]?.giocate ?? 0) - (esito[b]?.giocate ?? 0) || pool.indexOf(a) - pool.indexOf(b),
  );
  const quanti = turni[turno];
  const lista = turno === turni.length - 1 ? ordine.slice(0, quanti * 2) : ordine;
  const nuove: [string, string][] = [];
  const liberi = [...lista];
  while (nuove.length < quanti && liberi.length >= 2) {
    const a = liberi.shift()!;
    const j = liberi.findIndex((b) => !giaFatte.has([a, b].sort().join("|")));
    const b = liberi.splice(j >= 0 ? j : 0, 1)[0];
    nuove.push([a, b]);
  }
  return { pool, coppie: [...coppie, ...nuove] };
}

// Le prime cinque carriere, per l'elenco dei profili.
export const primeCinque = (ris: Risultato) => ris.tutte.slice(0, 5).map((a) => ({ slug: a.carriera.slug, nome: a.carriera.nome }));

// Controllo delle risposte che arrivano da un link: forma, domande e tipi noti. Chiunque può scrivere un link a mano.
export function risposteValide(d: Domande, x: unknown): x is Risposte {
  if (!x || typeof x !== "object") return false;
  const r = x as Risposte;
  const testi = (v: unknown, max: number): v is string[] => Array.isArray(v) && v.length <= max && v.every((y) => typeof y === "string" && y.length <= 60);
  const coppie = (v: unknown) => Array.isArray(v) && v.length <= 20 && v.every((c) => testi(c, 2) && c.length === 2);
  const scale = new Set(d.scale.map((s) => s.slug));
  return (
    r.versione === d.versione &&
    FASCE.includes(r.fascia as Fascia) &&
    !!r.v &&
    typeof r.v === "object" &&
    Object.entries(r.v).every(([k, v]) => {
      if (!Object.hasOwn(d.domande, k)) return false;
      if (v === null) return d.domande[k].tipo === "materia";
      if (typeof v === "number") return Number.isFinite(v) && Math.abs(v) <= 10;
      if (typeof v === "string") return v.length <= 60;
      if (Array.isArray(v)) return testi(v, 20);
      return typeof v === "object" && [0, 1, 2].includes(v.piace) && [0, 1, 2].includes(v.riesce);
    }) &&
    (r.duelli === undefined || (coppie(r.duelli) && r.duelli.flat().every((s) => scale.has(s)))) &&
    (r.sfide === undefined || (!!r.sfide && testi(r.sfide.pool, 20) && coppie(r.sfide.coppie)))
  );
}
