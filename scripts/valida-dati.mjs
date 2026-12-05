// Controlla il catalogo delle carriere prima di ogni build.
// Se trova un errore, stampa cosa non va e ferma la build.
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const DATI = join(process.cwd(), "data");
const leggi = (file) => JSON.parse(readFileSync(join(DATI, file), "utf8"));

const settori = leggi("settori.json");
const carriere = leggi("carriere.json");

const FORMAZIONI = ["qualifica", "diploma", "its", "laurea", "laurea-magistrale", "dottorato", "afam", "varia"];
const ETICHETTE = ["senza-laurea", "in-proprio", "digitale", "green", "concorso", "albo"];
const FASI = ["medie", "superiori", "formazione", "lavoro"];
const PAROLE_VIETATE = [/test psicologic/i, /attitudinal/i, /diagnos/i, /verdett/i];
const TIPI_APPROFONDIMENTO = ["canale", "video", "podcast", "sito"];

const errori = [];
const errore = (dove, msg) => errori.push(`${dove}: ${msg}`);

const slugSettori = new Set(settori.map((s) => s.slug));
const slugCarriere = new Set();

function controllaTesto(dove, valore) {
  const testo = JSON.stringify(valore);
  for (const p of PAROLE_VIETATE) if (p.test(testo)) errore(dove, `contiene una parola vietata (${p.source})`);
}

for (const c of carriere) {
  const dove = `carriera ${c.slug}`;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(c.slug)) errore(dove, "slug non valido");
  if (slugCarriere.has(c.slug)) errore(dove, "slug duplicato");
  slugCarriere.add(c.slug);
  if (!c.nome) errore(dove, "manca il nome");
  if (!slugSettori.has(c.settore)) errore(dove, `settore sconosciuto: ${c.settore}`);
  if (!/^[RIASEC]{2,3}$/.test(c.codice) || new Set(c.codice).size !== c.codice.length)
    errore(dove, `codice di interesse non valido: ${c.codice}`);
  if (!FORMAZIONI.includes(c.formazione)) errore(dove, `formazione sconosciuta: ${c.formazione}`);
  if (!["consolidata", "emergente"].includes(c.tipo)) errore(dove, `tipo sconosciuto: ${c.tipo}`);
  for (const e of c.etichette) if (!ETICHETTE.includes(e)) errore(dove, `etichetta sconosciuta: ${e}`);
  if (!c.inBreve || c.inBreve.length > 160) errore(dove, "inBreve mancante o più lungo di 160 caratteri");
  if (c.specializzazioni !== undefined && (!Array.isArray(c.specializzazioni) || c.specializzazioni.length === 0))
    errore(dove, "specializzazioni deve essere una lista non vuota, oppure non esserci");
  controllaTesto(dove, c);
}

const fileSchede = new Set(readdirSync(join(DATI, "schede")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)));

for (const c of carriere) {
  if (c.scheda && !fileSchede.has(c.slug)) errore(`carriera ${c.slug}`, "scheda: true ma manca data/schede/" + c.slug + ".json");
  if (!c.scheda && fileSchede.has(c.slug)) errore(`carriera ${c.slug}`, "esiste la scheda ma nell'indice scheda è false");
}

for (const slug of fileSchede) {
  const dove = `scheda ${slug}`;
  if (!slugCarriere.has(slug)) { errore(dove, "non c'è nell'indice"); continue; }
  const s = JSON.parse(readFileSync(join(DATI, "schede", slug + ".json"), "utf8"));
  if (s.slug !== slug) errore(dove, "lo slug interno non coincide con il nome del file");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s.verificatoIl ?? "")) errore(dove, "verificatoIl deve essere una data AAAA-MM-GG");
  for (const campo of ["accesso", "cosaFa", "giornataTipo", "durataFormazione", "prospettive"])
    if (!s[campo]) errore(dove, `manca ${campo}`);
  for (const campo of ["doveLavora", "valori", "strade", "percorso", "momentiDecisivi", "regole", "carriereVicine", "fonti"])
    if (!Array.isArray(s[campo]) || s[campo].length === 0) errore(dove, `${campo} deve essere una lista non vuota`);
  if (!s.competenze?.tecniche?.length || !s.competenze?.trasversali?.length) errore(dove, "competenze incomplete");

  (s.fonti ?? []).forEach((f, i) => {
    if (!f.titolo || !f.ente) errore(dove, `fonte ${i + 1} senza titolo o ente`);
    if (!/^https:\/\//.test(f.url ?? "")) errore(dove, `fonte ${i + 1} senza indirizzo https`);
  });
  (s.regole ?? []).forEach((r, i) => {
    if (!Number.isInteger(r.fonte) || r.fonte < 1 || r.fonte > (s.fonti?.length ?? 0))
      errore(dove, `la regola ${i + 1} non cita una fonte esistente`);
  });
  for (const v of s.carriereVicine ?? []) if (!slugCarriere.has(v)) errore(dove, `carriera vicina sconosciuta: ${v}`);

  // Approfondimenti: solo link noti o ufficiali e rilevanti. Può essere vuoto: meglio nessun link che uno debole.
  const app = s.approfondimenti;
  if (!Array.isArray(app)) errore(dove, "approfondimenti deve essere una lista, anche vuota");
  const visti = new Set();
  (app ?? []).forEach((a, i) => {
    const n = `approfondimento ${i + 1}`;
    if (!TIPI_APPROFONDIMENTO.includes(a.tipo)) errore(dove, `${n}: tipo sconosciuto (${a.tipo})`);
    if (!a.titolo || !a.descrizione) errore(dove, `${n}: servono titolo e descrizione`);
    if (a.descrizione && a.descrizione.length > 140) errore(dove, `${n}: descrizione più lunga di 140 caratteri`);
    if (!/^https:\/\//.test(a.url ?? "")) errore(dove, `${n}: indirizzo non https`);
    if (visti.has(a.url)) errore(dove, `${n}: link ripetuto`);
    visti.add(a.url);
    if (a.nota !== undefined && typeof a.nota !== "string") errore(dove, `${n}: la nota deve essere un testo`);
  });
  if (s.grazieA !== undefined && (!Array.isArray(s.grazieA) || s.grazieA.some((g) => typeof g !== "string" || !g.trim() || g.length > 40)))
    errore(dove, "grazieA deve essere una lista di nomi di al massimo 40 caratteri");

  // Il percorso segue la situazione, non l'età: una tappa per fase, in quest'ordine.
  const fasi = (s.percorso ?? []).map((t) => t.fase);
  if (fasi.join(",") !== FASI.join(",")) errore(dove, `il percorso deve avere le fasi ${FASI.join(", ")} in quest'ordine`);
  for (const t of s.percorso ?? []) if (!t.titolo || !t.testo || !t.azioni?.length) errore(dove, `tappa ${t.fase} incompleta`);
  const cs = s.cambioStrada;
  if (!cs || !FASI.includes(cs.riparteDa) || !cs.testo || !cs.azioni?.length)
    errore(dove, "manca cambioStrada completo (riparteDa, testo, azioni)");
  controllaTesto(dove, s);
}

// Percorso di orientamento: domande (quattro questionari da 100) e abbinamenti con le carriere.
{
  const dove = "percorso/domande.json";
  const d = JSON.parse(readFileSync(join(DATI, "percorso", "domande.json"), "utf8"));
  const AREE_OK = ["realistica", "investigativa", "artistica", "sociale", "intraprendente", "convenzionale"];
  const scale = new Set(d.scale.map((s) => s.slug));
  for (const s of d.scale) if (!AREE_OK.includes(s.area)) errore(dove, `interesse ${s.slug}: area sconosciuta ${s.area}`);
  for (const a of AREE_OK) if (!d.scale.some((s) => s.area === a)) errore(dove, `nessun interesse per l'area ${a}`);
  const ids = new Set();
  for (const q of d.interessi) {
    if (ids.has(q.id)) errore(dove, `domanda ${q.id} ripetuta`);
    ids.add(q.id);
    if (!scale.has(q.scala)) errore(dove, `domanda ${q.id}: interesse sconosciuto ${q.scala}`);
  }
  for (const s of scale) {
    const n = d.interessi.filter((q) => q.scala === s).length;
    if (n !== 3) errore(dove, `l'interesse ${s} ha ${n} domande invece di 3`);
  }
  const valori = new Set(d.valori.map((v) => v.slug));
  const volte = {};
  const viste = new Set();
  for (const c of d.coppie) {
    if (!valori.has(c.a) || !valori.has(c.b) || c.a === c.b) errore(dove, `coppia non valida: ${c.a} / ${c.b}`);
    const chiave = [c.a, c.b].sort().join("|");
    if (viste.has(chiave)) errore(dove, `coppia ripetuta: ${c.a} / ${c.b}`);
    viste.add(chiave);
    volte[c.a] = (volte[c.a] ?? 0) + 1;
    volte[c.b] = (volte[c.b] ?? 0) + 1;
  }
  for (const v of valori) if (volte[v] !== 3) errore(dove, `il valore ${v} compare ${volte[v] ?? 0} volte nelle coppie invece di 3`);
  const materie = new Set(d.materie.map((m) => m.slug));
  const competenze = new Set(d.competenze.map((c) => c.slug));
  for (const [nome, f] of Object.entries(d.fasce)) {
    if (!FASI.includes(f.fase)) errore(dove, `fascia ${nome}: fase sconosciuta ${f.fase}`);
    const domande = f.gruppi.flatMap((g) => g.domande);
    const totale = d.interessi.length + d.coppie.length + domande.length;
    if (totale !== 100) errore(dove, `fascia ${nome}: ${totale} domande invece di 100`);
    for (const q of domande) {
      if (q.tipo === "materia" && q.mappa.some((m) => !materie.has(m))) errore(dove, `${q.id}: materia sconosciuta`);
      if (q.tipo === "likert" && !d.scaleLikert[q.scala]) errore(dove, `${q.id}: scala sconosciuta ${q.scala}`);
      if (q.tipo === "likert" && q.id.startsWith("comp-") && !competenze.has(q.id.slice(5))) errore(dove, `${q.id}: competenza sconosciuta`);
      if (q.tipo === "scelta" && (!q.opzioni || q.opzioni.length < 2)) errore(dove, `${q.id}: servono almeno due opzioni`);
    }
  }
  controllaTesto(dove, d);

  const doveA = "percorso/abbinamenti.json";
  const ab = JSON.parse(readFileSync(join(DATI, "percorso", "abbinamenti.json"), "utf8")).carriere;
  for (const c of carriere) {
    const x = ab[c.slug];
    if (!x) { errore(doveA, `manca la carriera ${c.slug}`); continue; }
    if (!x.interessi?.length || x.interessi.length > 3 || x.interessi.some((s) => !scale.has(s))) errore(doveA, `${c.slug}: da 1 a 3 interessi tra quelli delle domande`);
    if (!x.valori?.length || x.valori.length > 3 || x.valori.some((v) => !valori.has(v))) errore(doveA, `${c.slug}: da 1 a 3 valori tra quelli delle domande`);
    if (!x.materie?.length || x.materie.length > 4 || x.materie.some((m) => !materie.has(m))) errore(doveA, `${c.slug}: da 1 a 4 materie tra quelle delle domande`);
    if (!Array.isArray(x.competenze) || x.competenze.some((k) => !competenze.has(k))) errore(doveA, `${c.slug}: competenze non valide`);
  }
  for (const slug of Object.keys(ab)) if (!carriere.some((c) => c.slug === slug)) errore(doveA, `${slug} non è nel catalogo`);
}

if (errori.length) {
  console.error(`\nCatalogo carriere: ${errori.length} errori\n`);
  for (const e of errori) console.error(" - " + e);
  console.error("");
  process.exit(1);
}
console.log(`Catalogo carriere ok: ${carriere.length} carriere, ${settori.length} settori, ${fileSchede.size} schede complete.`);
if (!existsSync(join(DATI, "LEGGIMI.md"))) console.warn("Attenzione: manca data/LEGGIMI.md");
