// Il percorso di orientamento, versione 2: quattro questionari da 100 domande (uno per fascia),
// un solo calcolo e un solo tipo di risultato.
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

export type Fascia = "medie" | "superiori" | "universita" | "lavoro";
export const FASCE: Fascia[] = ["medie", "superiori", "universita", "lavoro"];

export type Scala = { slug: string; area: SlugArea; nome: string };
export type Domanda = { id: string; scala: string; testo: string };
export type Valore = { slug: string; nome: string; breve: string };
export type Coppia = { a: string; b: string; testoA: string; testoB: string };
export type Opzione = {
  id: string;
  testo: string;
  maxAnni?: number; // fin dove si vuole arrivare a studiare, in anni dopo la licenza media
  anni?: number; // titolo che si ha già, in anni dopo la licenza media
  anniLiberi?: number; // quanti anni si possono dedicare a formarsi
  settori?: string[];
  bonusEtichetta?: string;
  malusEtichetta?: string;
  bonusScala?: string;
  bonusFormazione?: string;
};
export type DomandaFascia =
  | { id: string; tipo: "materia"; testo: string; mappa: string[] }
  | { id: string; tipo: "likert"; scala: string; testo: string }
  | { id: string; tipo: "scelta"; testo: string; opzioni: Opzione[] }
  | { id: string; tipo: "carriera"; testo: string; facoltativa?: boolean };
export type Gruppo = { titolo: string; sottotitolo: string; domande: DomandaFascia[] };
export type DefinizioneFascia = { fase: Fase; nome: string; descrizione: string; pagaGenitore: boolean; gruppi: Gruppo[] };

export type Domande = {
  versione: string;
  scale: Scala[];
  interessi: Domanda[];
  scalaInteressi: string[];
  scaleLikert: Record<string, string[]>;
  scalaPiace: string[];
  scalaRiesce: string[];
  valori: Valore[];
  coppie: Coppia[];
  competenze: { slug: string; nome: string }[];
  materie: { slug: string; nome: string }[];
  fasce: Record<Fascia, DefinizioneFascia>;
  spareggio: { titolo: string; testo: string; min: number; max: number };
};

export type RispostaMateria = { piace: number; riesce: number } | null;
export type RispostaFascia = number | string | RispostaMateria;
export type Risposte = {
  versione: string;
  fascia: Fascia | null;
  interessi: Record<string, number>; // 1-5
  coppie: Record<number, string>; // slug del valore scelto
  extra: Record<string, RispostaFascia>; // risposte della fascia, per id di domanda
  spareggio?: string[]; // interessi scelti nello spareggio, se le risposte erano tutte simili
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
};

export type Profilo = {
  scale: { slug: string; punteggio: number }[]; // 0-100, in ordine decrescente
  aree: { area: SlugArea; punteggio: number }[]; // 0-100, in ordine decrescente
  aperto: boolean; // interessi tutti simili tra loro
  spareggio: boolean; // lo spareggio è servito ed è stato usato
  valori: { slug: string; scelte: number }[]; // 0-3, in ordine decrescente
  materie: { slug: string; piace: number; riesce: number }[]; // le più forti prima
  competenze: { slug: string; voto: number }[]; // 1-5, le più forti prima
};

export type Abbinamento = {
  carriera: CarrieraPerIlPercorso;
  posizione: number; // 1 = la più vicina
  totale: number; // 0-1
  pallini: 1 | 2 | 3 | 4 | 5;
  perche: string[];
  avviso?: string;
};

export type Risultato = {
  profilo: Profilo;
  tutte: Abbinamento[];
  prime: Abbinamento[];
  strade: { scala: string; carriere: Abbinamento[] }[];
  idea?: Abbinamento;
};

const PESI_SCUOLA = { specifici: 0.45, aree: 0.15, valori: 0.15, materie: 0.15, contesto: 0.1 };
const PESI_ADULTI = { specifici: 0.45, aree: 0.15, valori: 0.15, competenze: 0.15, contesto: 0.1 };
export const BONUS_SCHEDA = 0.01;
const PESI_POSIZIONE = [1, 0.6, 0.35];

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

export function risposteVuote(versione: string): Risposte {
  return { versione, fascia: null, interessi: {}, coppie: {}, extra: {} };
}

const media = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
export const minuscola = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function domandeFascia(d: Domande, fascia: Fascia | null): DomandaFascia[] {
  return fascia ? d.fasce[fascia].gruppi.flatMap((g) => g.domande) : [];
}

function opzioneScelta(d: Domande, r: Risposte, id: string): Opzione | undefined {
  const q = domandeFascia(d, r.fascia).find((x) => x.id === id);
  if (!q || q.tipo !== "scelta") return undefined;
  return q.opzioni.find((o) => o.id === r.extra[id]);
}

export function profilo(d: Domande, r: Risposte): Profilo {
  const areaDi = Object.fromEntries(d.scale.map((s) => [s.slug, s.area]));
  const punteggio = (voti: number[]) => {
    const m = media(voti);
    return Number.isNaN(m) ? 50 : Math.round(((m - 1) / 4) * 100);
  };
  const voti = (filtro: (q: Domanda) => boolean) =>
    d.interessi.filter(filtro).map((q) => r.interessi[q.id]).filter((v) => v != null);

  const grezze = d.scale.map((s) => ({ slug: s.slug, punteggio: punteggio(voti((q) => q.scala === s.slug)) }));
  const ampiezza = (xs: { punteggio: number }[]) => Math.max(...xs.map((x) => x.punteggio)) - Math.min(...xs.map((x) => x.punteggio));
  // Risposte tutte simili (per esempio «Molto» a tutto): senza spareggio non si può distinguere.
  // Con lo spareggio, gli interessi non scelti scendono di 30 punti, così quelli scelti emergono.
  const usaSpareggio = ampiezza(grezze) < 25 && (r.spareggio?.length ?? 0) > 0;
  const scale = grezze
    .map((s) => (usaSpareggio && !r.spareggio!.includes(s.slug) ? { ...s, punteggio: Math.max(0, s.punteggio - 30) } : s))
    .sort((a, b) => b.punteggio - a.punteggio);
  const aree = ORDINE_AREE.map((area) => {
    const m = media(scale.filter((s) => areaDi[s.slug] === area).map((s) => s.punteggio));
    return { area, punteggio: Number.isNaN(m) ? 50 : Math.round(m) };
  }).sort((a, b) => b.punteggio - a.punteggio);
  const aperto = ampiezza(scale) < 25;

  const conta: Record<string, number> = Object.fromEntries(d.valori.map((v) => [v.slug, 0]));
  for (const scelto of Object.values(r.coppie)) if (scelto in conta) conta[scelto] += 1;
  const valori = Object.entries(conta)
    .map(([slug, scelte]) => ({ slug, scelte }))
    .sort((a, b) => b.scelte - a.scelte);

  // Le materie della fascia (per esempio «Scienze» alle medie) si traducono nelle materie del catalogo.
  const raccolta: Record<string, { piace: number[]; riesce: number[] }> = {};
  for (const q of domandeFascia(d, r.fascia)) {
    if (q.tipo !== "materia") continue;
    const x = r.extra[q.id] as RispostaMateria | undefined;
    if (!x || x.piace < 0 || x.riesce < 0) continue;
    for (const m of q.mappa) {
      raccolta[m] ??= { piace: [], riesce: [] };
      raccolta[m].piace.push(x.piace);
      raccolta[m].riesce.push(x.riesce);
    }
  }
  const materie = Object.entries(raccolta)
    .map(([slug, x]) => ({ slug, piace: media(x.piace), riesce: media(x.riesce) }))
    .sort((a, b) => b.piace * 2 + b.riesce - (a.piace * 2 + a.riesce));

  const competenze = d.competenze
    .map((c) => ({ slug: c.slug, voto: r.extra[`comp-${c.slug}`] }))
    .filter((c): c is { slug: string; voto: number } => typeof c.voto === "number")
    .sort((a, b) => b.voto - a.voto);

  return { scale, aree, aperto, spareggio: usaSpareggio, valori, materie, competenze };
}

// Si guarda la forma del profilo (cosa spicca rispetto al resto), non il livello assoluto:
// chi risponde «poco» a tutto ha comunque interessi più forti di altri.
function punteggiZ(valori: { chiave: string; punteggio: number }[]): Record<string, number> {
  const m = media(valori.map((v) => v.punteggio));
  const scarto = Math.sqrt(media(valori.map((v) => (v.punteggio - m) ** 2)));
  return Object.fromEntries(valori.map((v) => [v.chiave, scarto < 1 ? 0 : (v.punteggio - m) / scarto]));
}

export function calcola(d: Domande, r: Risposte, carriere: CarrieraPerIlPercorso[]): Risultato {
  const p = profilo(d, r);
  const adulto = r.fascia === "universita" || r.fascia === "lavoro";
  const zScale = punteggiZ(p.scale.map((s) => ({ chiave: s.slug, punteggio: s.punteggio })));
  const zAree = punteggiZ(p.aree.map((a) => ({ chiave: a.area, punteggio: a.punteggio })));
  const scelte = Object.fromEntries(p.valori.map((v) => [v.slug, v.scelte]));
  const materia = Object.fromEntries(p.materie.map((m) => [m.slug, m]));
  const competenza = Object.fromEntries(p.competenze.map((c) => [c.slug, c.voto]));
  const nomeValore = Object.fromEntries(d.valori.map((v) => [v.slug, v.nome]));
  const nomeMateria = Object.fromEntries(d.materie.map((m) => [m.slug, m.nome]));
  const nomeCompetenza = Object.fromEntries(d.competenze.map((c) => [c.slug, c.nome]));
  const opzioni = domandeFascia(d, r.fascia)
    .filter((q) => q.tipo === "scelta")
    .map((q) => opzioneScelta(d, r, q.id))
    .filter((o): o is Opzione => o != null);
  const maxAnni = opzioni.find((o) => o.maxAnni != null)?.maxAnni;
  const anniTitolo = opzioni.find((o) => o.anni != null)?.anni;
  const anniLiberi = opzioni.find((o) => o.anniLiberi != null)?.anniLiberi;
  const sommaPesi = PESI_POSIZIONE.reduce((a, b) => a + b, 0);

  const calcolate = carriere.map((c) => {
    // Interessi specifici: il cuore del calcolo. Un codice con meno voci non parte avvantaggiato.
    let somma = 0;
    c.interessi.slice(0, 3).forEach((s, i) => (somma += PESI_POSIZIONE[i] * (zScale[s] ?? 0)));
    const specifici = Math.min(1, Math.max(0, (somma / sommaPesi + 1.5) / 3.5));

    let sommaAree = 0;
    [...c.codice].slice(0, 3).forEach((l, i) => (sommaAree += [3, 2, 1][i] * (zAree[LETTERE[l]] ?? 0)));
    const aree = Math.min(1, Math.max(0, (sommaAree / 6 + 2) / 4));

    const valori = c.valori.length ? media(c.valori.map((v) => (scelte[v] ?? 0) / 3)) : 0.5;
    const materie = c.materie.length
      ? media(c.materie.map((m) => (materia[m] ? (materia[m].piace * 2 + materia[m].riesce) / 6 : 0.5)))
      : 0.5;
    const comp = c.competenze.length
      ? media(c.competenze.map((k) => (competenza[k] != null ? (competenza[k] - 1) / 4 : 0.5)))
      : 0.5;

    // Contesto: quanto la strada è realistica rispetto a quello che la persona ha detto.
    // Una strada che chiede molti più anni di quelli indicati scende in classifica, senza sparire:
    // chi va a scuola può cambiare idea (penalità leggera), chi lavora ha vincoli più concreti.
    let contesto = 0.5;
    let penalita = 0;
    let avviso: string | undefined;
    const richiesti = ANNI_FORMAZIONE[c.formazione] ?? null;
    if (richiesti != null && maxAnni != null) {
      if (richiesti <= maxAnni) contesto += 0.15;
      else {
        penalita = Math.min(0.12, 0.04 * (richiesti - maxAnni));
        avviso = `Di solito richiede ${NOME_FORMAZIONE[c.formazione]}: più anni di studio di quelli che hai indicato.`;
      }
    }
    if (richiesti != null && anniTitolo != null && anniLiberi != null) {
      const mancano = Math.max(0, richiesti - anniTitolo);
      if (mancano <= anniLiberi) contesto += mancano === 0 ? 0.2 : 0.12;
      else {
        penalita = Math.min(0.2, 0.06 * (mancano - anniLiberi));
        avviso = `Di solito richiede ${NOME_FORMAZIONE[c.formazione]}: più tempo di formazione di quello che hai indicato.`;
      }
    }
    for (const o of opzioni) {
      if (o.settori?.includes(c.settore)) contesto += 0.15;
      if (o.bonusEtichetta && c.etichette.includes(o.bonusEtichetta)) contesto += 0.15;
      if (o.malusEtichetta && c.etichette.includes(o.malusEtichetta)) contesto -= 0.1;
      if (o.bonusScala && c.interessi.includes(o.bonusScala)) contesto += 0.1;
      if (o.bonusFormazione && c.formazione === o.bonusFormazione) contesto += 0.15;
    }
    contesto = Math.min(1, Math.max(0, contesto));

    const totale = adulto
      ? PESI_ADULTI.specifici * specifici +
        PESI_ADULTI.aree * aree +
        PESI_ADULTI.valori * valori +
        PESI_ADULTI.competenze * comp +
        PESI_ADULTI.contesto * contesto
      : PESI_SCUOLA.specifici * specifici +
        PESI_SCUOLA.aree * aree +
        PESI_SCUOLA.valori * valori +
        PESI_SCUOLA.materie * materie +
        PESI_SCUOLA.contesto * contesto;

    // Il perché parte dalle risposte vere della persona.
    // Le attività che la persona ha amato di più tra quelle legate alla carriera: la prima libera va nel perché.
    const candidati = d.interessi
      .filter((q) => c.interessi.includes(q.scala) && (r.interessi[q.id] ?? 0) >= 4 && (zScale[q.scala] ?? 0) >= 0.5)
      .sort((x, y) => (r.interessi[y.id] ?? 0) - (r.interessi[x.id] ?? 0) || (zScale[y.scala] ?? 0) - (zScale[x.scala] ?? 0));
    const perche: string[] = [];
    const valore = c.valori.filter((v) => (scelte[v] ?? 0) >= 2).sort((a, b) => scelte[b] - scelte[a])[0];
    if (valore) perche.push(`Per te conta: ${minuscola(nomeValore[valore])}`);
    if (adulto) {
      const k = c.competenze.filter((x) => (competenza[x] ?? 0) >= 4).sort((a, b) => competenza[b] - competenza[a])[0];
      if (k) perche.push(`Ti senti capace di: ${minuscola(nomeCompetenza[k])}`);
    } else {
      const m = c.materie.find((x) => materia[x] && materia[x].piace >= 1.5);
      if (m) perche.push(`Materia che ti piace: ${nomeMateria[m]}`);
    }

    return { carriera: c, totale: totale - penalita + (c.scheda ? BONUS_SCHEDA : 0), perche, avviso, candidati };
  });

  calcolate.sort((a, b) => b.totale - a.totale);
  const pallini = (t: number): Abbinamento["pallini"] => (t >= 0.72 ? 5 : t >= 0.65 ? 4 : t >= 0.58 ? 3 : t >= 0.5 ? 2 : 1);
  // Per le prime carriere si usano attività diverse, così il perché non si ripete uguale.
  const usate = new Set<string>();
  const tutte: Abbinamento[] = calcolate.map(({ candidati, ...x }, i) => {
    const q = candidati.find((y) => !usate.has(y.id)) ?? candidati[0];
    if (q && i < 3) usate.add(q.id);
    const perche = q ? [`Hai risposto «${d.scalaInteressi[r.interessi[q.id] - 1]}» a «${q.testo}»`, ...x.perche] : x.perche;
    return { ...x, perche, posizione: i + 1, pallini: pallini(x.totale) };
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

  const sceltaIdea = Object.entries(r.extra).find(([k]) => k.endsWith("-idea-quale"))?.[1];
  const idea = typeof sceltaIdea === "string" ? tutte.find((a) => a.carriera.slug === sceltaIdea) : undefined;

  return { profilo: p, tutte, prime, strade, idea };
}

// Le pagine del questionario per una fascia: attività alternate tra gli interessi, poi valori,
// poi le domande della fascia, un gruppo per pagina (le materie a sette per volta).
export type Pagina =
  | { tipo: "fascia" }
  | { tipo: "interessi"; ids: string[] }
  | { tipo: "spareggio" }
  | { tipo: "coppie"; indici: number[] }
  | { tipo: "gruppo"; gruppo: number; domande: string[] }
  | { tipo: "risultato" };

const aGruppi = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

// Lo spareggio serve quando tutte le attività hanno una risposta e gli interessi sono tutti simili.
export function serveSpareggio(d: Domande, r: Risposte): boolean {
  if (d.interessi.some((q) => r.interessi[q.id] == null)) return false;
  return profilo(d, { ...r, spareggio: undefined }).aperto;
}

export function pagine(d: Domande, fascia: Fascia | null, conSpareggio = false): Pagina[] {
  if (!fascia) return [{ tipo: "fascia" }];
  const perScala = d.scale.map((s) => d.interessi.filter((q) => q.scala === s.slug));
  const alternate: string[] = [];
  for (let i = 0; i < 3; i++) for (const g of perScala) if (g[i]) alternate.push(g[i].id);
  const gruppi = d.fasce[fascia].gruppi.flatMap((g, i) =>
    aGruppi(
      g.domande.map((q) => q.id),
      g.domande.every((q) => q.tipo === "materia") ? 7 : 12,
    ).map((domande) => ({ tipo: "gruppo" as const, gruppo: i, domande })),
  );
  return [
    { tipo: "fascia" },
    ...aGruppi(alternate, 7).map((ids) => ({ tipo: "interessi" as const, ids })),
    ...(conSpareggio ? [{ tipo: "spareggio" as const }] : []),
    ...aGruppi(
      d.coppie.map((_, i) => i),
      4,
    ).map((indici) => ({ tipo: "coppie" as const, indici })),
    ...gruppi,
    { tipo: "risultato" },
  ];
}

// Una domanda della fascia ha una risposta valida? La carriera è facoltativa.
export function rispostaValida(r: Risposte, q: DomandaFascia): boolean {
  const v = r.extra[q.id];
  if (q.tipo === "materia")
    return q.id in r.extra && (v === null || ((v as { piace: number; riesce: number }).piace >= 0 && (v as { piace: number; riesce: number }).riesce >= 0));
  if (q.tipo === "carriera") return true;
  return v != null;
}

export function avanzamento(d: Domande, r: Risposte) {
  const extra = domandeFascia(d, r.fascia);
  const totale = d.interessi.length + d.coppie.length + extra.length;
  const fatte =
    d.interessi.filter((q) => r.interessi[q.id] != null).length +
    d.coppie.filter((_, i) => r.coppie[i] != null).length +
    extra.filter((q) => (q.tipo === "carriera" ? r.extra[q.id.replace("-quale", "")] != null : rispostaValida(r, q))).length;
  return { fatte, totale };
}
