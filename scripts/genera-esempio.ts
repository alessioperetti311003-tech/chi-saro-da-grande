// Profilo di esempio: genera le risposte coerenti di una persona inventata (Luca, liceo scientifico, volontario in ambulanza, pensa a medicina o psicologia)
// e le salva in data/percorso/esempio.json. Si lancia dalla cartella del progetto con: npx tsx scripts/genera-esempio.ts
import { writeFileSync } from "node:fs";
import { pagine, rispostaValida, coppieDuelli, prossimeSfide, calcola, domandaVisibile, type Risposte } from "../lib/percorso";
import { reportParti } from "../lib/report";
import { DOMANDE, carrierePercorso } from "../lib/percorso-dati";
const d: any = DOMANDE; const car = carrierePercorso();
const T = ["sal", "men", "asc", "cur", "lab", "pen"];
const rank = (s: string) => { const i = T.indexOf(s); return i < 0 ? 99 : i; };
const VAL = ["aiutare", "imparare", "stabilita", "autonomia", "equilibrio", "varieta", "creativita", "guadagno"];
const IDEE = ["medico", "psicologo"];
const PREFERITI = ["medico", "psicologo", "psicoterapeuta", "infermiere"];
const fisse: Record<string, any> = {
  ruolo: "sociale", "s-scuola": "liceo", "s-anni": "5", "s-idea": "si", "s-idea-quale": IDEE,
  luoghi: ["ospedale"], mondi: ["salute-benessere", "scienza-ricerca"], evitare: ["vendere", "incerto"],
  "s-esperienze": ["volontariato", "soccorso"], "valori-ordine": ["aiutare", "imparare", "stabilita"],
  "s-materie-ordine": ["s-bio", "s-chi", "s-fil"], "offerta-meglio": "utile", "offerta-peggio": "soldi",
  "mi-gita": ["pat", "fis"], "mi-volontariato": ["dif"],
  "modo-squadra": 0, "modo-mani": 1, "modo-movimento": 0, "modo-regole": -1, "modo-responsabilita": 1, "s-stile": 1, "s-lontano": 1,
};
const materie: Record<string, any> = { "s-bio": { piace: 2, riesce: 2 }, "s-chi": { piace: 2, riesce: 2 }, "s-fis": { piace: 1, riesce: 2 }, "s-fil": { piace: 2, riesce: 1 },
  "s-mat": { piace: 1, riesce: 2 }, "s-ita": { piace: 1, riesce: 1 }, "s-lin": { piace: 1, riesce: 1 }, "s-sto": { piace: 1, riesce: 1 }, "s-mot": { piace: 1, riesce: 1 },
  "s-inf": { piace: 0, riesce: 1 }, "s-art": { piace: 0, riesce: 1 }, "s-dir": null, "s-lab": null, "s-mus": null };
let r: Risposte = { versione: d.versione, fascia: "superiori", v: {} };
const predefinite: string[] = [];
for (const p of pagine(d, "superiori") as any[]) for (const id of p.domande ?? []) {
  const q: any = d.domande[id];
  if (!domandaVisibile(r, q)) continue;
  if (id in fisse) r.v[id] = fisse[id];
  else if (q.tipo === "duello") { const c = coppieDuelli(d, r); r = { ...r, duelli: c }; const [a, b] = c[q.indice]; r.v[id] = rank(b) < rank(a) ? b : a; }
  else if (q.tipo === "sfida") {
    const s = prossimeSfide(d, r, car); r = { ...r, sfide: s }; const [a, b] = s.coppie[q.indice];
    const voto = (slug: string) => (PREFERITI.includes(slug) ? PREFERITI.indexOf(slug) - 10 : Math.min(...(car.find((c) => c.slug === slug)!.interessi.slice(0, 2).map(rank))));
    r.v[id] = voto(b) < voto(a) ? b : a;
  }
  else if (q.tipo === "likert") r.v[id] = q.likert === "interessi" ? (rank(q.interesse) < 3 ? 5 : rank(q.interesse) < 6 ? 4 : rank(q.interesse) < 99 ? 3 : 2) : 3;
  else if (q.tipo === "cursore") r.v[id] = 0;
  else if (q.tipo === "multipla") {
    const ops = q.opzioni.map((o: any) => ({ id: o.id, k: Math.min(99, ...Object.keys(o.effetto?.scale ?? {}).map(rank)) })).filter((o: any) => o.k < 99).sort((x: any, y: any) => x.k - y.k);
    r.v[id] = ops.length ? ops.slice(0, q.max).map((o: any) => o.id) : [q.opzioni[0].id];
    if (!ops.length) predefinite.push(id);
  }
  else if (q.tipo === "coppia") r.v[id] = VAL.indexOf(q.a) <= VAL.indexOf(q.b) ? q.a : q.b;
  else if (q.tipo === "materia") r.v[id] = id in materie ? materie[id] : { piace: 1, riesce: 1 };
  else if (q.tipo === "scelta") { r.v[id] = q.opzioni[0].id; predefinite.push(id); }
  else if (q.tipo === "classifica") { r.v[id] = q.fonte === "competenze" ? ["curare", "ascoltare", "parlare"] : ["aiutare", "imparare", "stabilita"]; }
  else predefinite.push(id + ":" + q.tipo);
  if (!rispostaValida(d, r, q)) throw new Error(`non valida ${id} ${JSON.stringify(r.v[id])}`);
}
const ris = calcola(d, r, car);
console.log("predefinite:", predefinite.join(", "));
console.log("prime 10:", ris.tutte.slice(0, 10).map((a: any) => `${a.posizione}. ${a.carriera.slug}`).join(" | "));
console.log("idea:", ris.idee.map((a: any) => `${a.carriera.slug} al ${a.posizione}°`));
console.log("interessi:", ris.profilo.scale.slice(0, 6).map((s: any) => `${s.slug} ${s.punteggio}`).join(", "));
for (const x of reportParti(d, r, ris)) console.log(`[${x.numero}] ${x.testo.slice(0, 400)}`);
writeFileSync("data/percorso/esempio.json", JSON.stringify(r, null, 1) + "\n");
