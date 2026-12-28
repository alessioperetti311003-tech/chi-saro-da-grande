// Quante domande bastano per un primo profilo? Persone simulate che somigliano a un lavoro del catalogo rispondono a tutte le
// domande, con un po' di rumore; poi si rifà il calcolo tenendo solo una parte delle risposte e si confrontano i risultati.
// Sono simulazioni, non ragazzi veri. Si lancia con: npx tsx scripts/prova-breve.ts [persone per fascia]
import { calcola, coppieDuelli, idDomande, prossimeSfide, type Fascia, type Risposte } from "../lib/percorso";
import { DOMANDE, carrierePercorso } from "../lib/percorso-dati";
const d: any = DOMANDE, car = carrierePercorso(), N = Number(process.argv[2] ?? 150);
let seme = 7; const caso = () => { seme = (seme * 1664525 + 1013904223) >>> 0; return seme / 2 ** 32; };
const gauss = () => Math.sqrt(-2 * Math.log(caso() + 1e-9)) * Math.cos(2 * Math.PI * caso());
const primi = <T,>(xs: T[], f: (x: T) => number, n: number) => xs.map((x) => [f(x), x] as const).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
const lim = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const MI = Object.keys(d.domande).filter((k) => k.startsWith("mi-"));
// Un gruppo di domande per ogni fascia: l'ultima parola cambia da una fascia all'altra.
const ANNI: Record<Fascia, string[]> = { medie: ["m-dopo"], superiori: ["s-anni"], universita: ["u-anni"], lavoro: ["l-titolo", "l-tempo"] };
const PROVE: Record<string, (f: Fascia, ids: string[]) => string[]> = {
  "10 (solo interessi)": () => MI.slice(0, 10),
  "13 (tutti i 44 interessi)": () => MI,
  "15": (f) => [...MI, "valori-ordine", "luoghi"],
  "20": (f) => [...MI, "con-chi", "mondi", "luoghi", "valori-ordine", "evitare", "modo-mani", ANNI[f][0]],
  "20 del sito": (f) => idDomande(d, f, "breve"),
  "20 con 4 sfide": (f) => [...MI, "luoghi", "mondi", "valori-ordine", "sfida-0", "sfida-1", "sfida-2", "sfida-3"].slice(0, 20),
  "25": (f) => [...MI, "con-chi", "mondi", "luoghi", "valori-ordine", "evitare", "modo-mani", "modo-squadra", "modo-movimento", "modo-regole", "modo-responsabilita", "ruolo", ANNI[f][0]],
  "50 (prime due parti)": (f, ids) => ids.slice(0, 50),
  "100": (f, ids) => ids,
};
const esiti: Record<string, number[]> = {};
for (const rumore of [0.25, 0.45]) {
  for (const k of Object.keys(PROVE)) esiti[k] = [0, 0, 0, 0, 0, 0, 0];
  let tot = 0;
  for (const fascia of ["medie", "superiori", "universita", "lavoro"] as Fascia[]) for (let n = 0; n < N; n++) {
    const c = car[Math.floor(caso() * car.length)];
    const gusto: Record<string, number> = Object.fromEntries(d.scale.map((s: any) => [s.slug, caso() * 0.55]));
    c.interessi.slice(0, 3).forEach((s, i) => (gusto[s] = [1, 0.85, 0.75][i]));
    const val: Record<string, number> = Object.fromEntries(d.valori.map((v: any) => [v.slug, (c.valori.includes(v.slug) ? 0.9 : 0.3) + caso() * 0.3]));
    const g = (s: string) => (gusto[s] ?? 0.3) + rumore * gauss() * 0.6;
    const simile = Object.fromEntries(car.map((x) => [x.slug, x.interessi.slice(0, 3).reduce((a, s, i) => a + [1, 0.6, 0.35][i] * gusto[s], 0) / 1.95 + (x.valori.reduce((a, v) => a + val[v], 0) / Math.max(1, x.valori.length)) * 0.3 + (x.slug === c.slug ? 0.1 : 0)]));
    let r: Risposte = { versione: d.versione, fascia, v: {} };
    const ids = idDomande(d, fascia);
    const utile = (e: any = {}) => {
      let u = 0; for (const s of Object.keys(e.scale ?? {})) u += g(s);
      if (e.settori?.includes(c.settore)) u += 1; if (e.formazioni?.includes(c.formazione)) u += 0.8;
      if (e.etichette?.some((x: string) => c.etichette.includes(x))) u += 0.4; if (e.evita) u += e.evita.some((x: string) => c.evitare.includes(x)) ? -1 : 0.4;
      const A: any = { qualifica: 3, diploma: 5, its: 7, laurea: 8, afam: 8, "laurea-magistrale": 10, dottorato: 13 };
      const ric = A[c.formazione]; if (ric && e.maxAnni) u += e.maxAnni >= ric ? 1 - (e.maxAnni - ric) * 0.08 : -1; if (ric && e.anniLiberi != null) u += e.anniLiberi * 0.1;
      if (e.aree) u += c.interessi.some((s) => e.aree[d.scale.find((x: any) => x.slug === s).area]) ? 0.8 : 0;
      return u + rumore * gauss() * 0.5;
    };
    for (const id of ids) {
      const q = d.domande[id]; let v: any;
      if (q.tipo === "likert") v = q.interesse ? Math.round(lim(1 + 4 * g(q.interesse), 1, 5)) : q.effetto?.competenza ? Math.round(lim((c.competenze.includes(q.effetto.competenza) ? 4.3 : 2.7) + gauss() * 0.8, 1, 5)) : utile(q.effetto) > 0.5 ? 4 : 2;
      else if (q.tipo === "multipla") v = id === "luoghi" ? primi(q.opzioni, (o: any) => (c.luoghi.includes(o.id) ? 1 : 0) + rumore * gauss(), 2).map((o: any) => o.id) : primi(q.opzioni, (o: any) => utile(o.effetto), 2).map((o: any) => o.id);
      else if (q.tipo === "cursore") v = q.dimensione ? Math.round(lim((c.modo as any)[q.dimensione] * 2 + gauss() * rumore * 2, -2, 2)) : utile(q.effettoDestra) > utile(q.effettoSinistra) ? 1 : -1;
      else if (q.tipo === "scelta") v = primi(q.opzioni, (o: any) => utile(o.effetto), 1).map((o: any) => o.id)[0];
      else if (q.tipo === "coppia") v = val[q.a] + rumore * gauss() * 0.4 > val[q.b] ? q.a : q.b;
      else if (q.tipo === "classifica" && q.fonte === "valori") v = primi(d.valori, (x: any) => val[x.slug] + rumore * gauss() * 0.4, 3).map((x: any) => x.slug);
      else if (q.tipo === "materia") { const s = q.mappa.some((m: string) => c.materie.includes(m)); v = { piace: Math.round(lim((s ? 1.8 : 0.8) + gauss() * 0.5, 0, 2)), riesce: Math.round(lim((s ? 1.6 : 1) + gauss() * 0.5, 0, 2)) }; }
      else if (q.tipo === "classifica") { const s = q.fonte === "competenze" ? d.competenze.map((x: any) => [x.slug, c.competenze.includes(x.slug)]) : ids.filter((x) => d.domande[x].tipo === "materia").map((x) => [x, d.domande[x].mappa.some((m: string) => c.materie.includes(m))]); v = primi(s, (x: any) => (x[1] ? 1 : 0) + caso(), 3).map((x: any) => x[0]); }
      else if (q.tipo === "offerta") { const o = primi(d.offerte, (o: any) => o.pro.reduce((a: number, p: string) => a + val[p], 0) - o.contro.reduce((a: number, p: string) => a + val[p], 0), 5).map((o: any) => o.id); v = q.verso === "meglio" ? o[0] : o[4]; }
      else if (q.tipo === "duello") { if (!r.duelli) r = { ...r, duelli: coppieDuelli(d, r) }; const [a, b] = r.duelli![q.indice]; v = g(a) > g(b) ? a : b; }
      else continue;
      r.v[id] = v;
    }
    const conSfide = (x: Risposte, quante: number) => { for (let i = 0; i < quante; i++) { if ((x.sfide?.coppie.length ?? 0) <= i) x = { ...x, sfide: prossimeSfide(d, x, car) }; const p = x.sfide!.coppie[i]; if (!p) break; x.v[`sfida-${i}`] = simile[p[0]] + rumore * gauss() * 0.15 > simile[p[1]] ? p[0] : p[1]; } return x; };
    const pieno = conSfide({ ...r, v: { ...r.v } }, 16), tutto = calcola(d, pieno, car).tutte.map((a) => a.carriera.slug);
    const veri = primi(Object.keys(gusto), (s) => gusto[s], 3); tot++;
    for (const [nome, f] of Object.entries(PROVE)) {
      const tieni = new Set(f(fascia, ids)); let x: Risposte = { ...r, v: Object.fromEntries(Object.entries(r.v).filter(([k]) => tieni.has(k))) };
      if (![...tieni].some((k) => k.startsWith("duello"))) x.duelli = undefined;
      x = conSfide(x, [...tieni].filter((k) => k.startsWith("sfida")).length);
      const ris = nome === "100" ? calcola(d, pieno, car) : calcola(d, x, car), o = ris.tutte.map((a) => a.carriera.slug), e = esiti[nome];
      const pos = o.indexOf(c.slug); if (pos === 0) e[0]++; if (pos < 3) e[1]++; if (pos < 10) e[2]++;
      const q = tutto.indexOf(o[0]); if (q === 0) e[3]++; if (q < 3) e[4]++; if (q < 10) e[5]++;
      e[6] += ris.profilo.scale.slice(0, 3).filter((s) => veri.includes(s.slug)).length / 3;
    }
  }
  console.log(`\nRumore ${rumore}, ${tot} persone. Percentuali.`);
  console.log("domande".padEnd(28), "lavoro giusto: 1°  3  10 | il 1° breve nel completo: 1°  3  10 | interessi giusti su 3");
  for (const [k, e] of Object.entries(esiti)) console.log(k.padEnd(28), e.map((x) => String(Math.round((100 * x) / tot)).padStart(4)).join("  "));
}
