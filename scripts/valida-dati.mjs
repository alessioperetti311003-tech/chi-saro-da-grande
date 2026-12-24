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

  // Soldi e lavoro: i numeri devono citare una fonte; pro e contro, strade e AI sono testi brevi.
  if (s.soldi) {
    if (!s.soldi.guadagno?.testo || !s.soldi.costi?.testo) errore(dove, "soldi: servono guadagno e costi");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s.soldi.verificatoIl ?? "")) errore(dove, "soldi.verificatoIl deve essere una data AAAA-MM-GG");
    for (const k of ["guadagno", "costi", "lavoro"]) {
      const v = s.soldi[k];
      if (!v) continue;
      if (v.fonte !== undefined && (!Number.isInteger(v.fonte) || v.fonte < 1 || v.fonte > s.fonti.length)) errore(dove, `soldi.${k} cita una fonte che non esiste`);
      if (/\d[\d.,]*\s*(€|%)/.test(v.testo) && v.fonte === undefined) errore(dove, `soldi.${k} ha un numero senza fonte`);
    }
  }
  if (s.proContro && (!s.proContro.pro?.length || !s.proContro.contro?.length)) errore(dove, "proContro: servono pro e contro");
  for (const t of [...(s.proContro?.pro ?? []), ...(s.proContro?.contro ?? []), ...(s.stradeMigliori ?? [])])
    if (t.length > 120) errore(dove, `testo troppo lungo: ${t.slice(0, 40)}…`);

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

// Questionario: quattro fasce da 100 domande in quattro parti da 25, abbinamenti con le carriere.
{
  const dove = "percorso/domande.json";
  const d = JSON.parse(readFileSync(join(DATI, "percorso", "domande.json"), "utf8"));
  const AREE_OK = ["realistica", "investigativa", "artistica", "sociale", "intraprendente", "convenzionale"];
  const TIPI = ["likert", "multipla", "duello", "sfida", "cursore", "scelta", "coppia", "classifica", "offerta", "materia", "carriera"];
  const DIMENSIONI = ["squadra", "mani", "movimento", "regole", "responsabilita"];
  const scale = new Set(d.scale.map((s) => s.slug));
  const valori = new Set(d.valori.map((v) => v.slug));
  const materie = new Set(d.materie.map((m) => m.slug));
  const competenze = new Set(d.competenze.map((c) => c.slug));
  const luoghi = new Set(d.luoghi.map((l) => l.id));
  const evitare = new Set(d.evitare.map((e) => e.id));
  for (const s of d.scale) {
    if (!AREE_OK.includes(s.area)) errore(dove, `interesse ${s.slug}: area sconosciuta ${s.area}`);
    if (s.duelli?.length !== 3) errore(dove, `interesse ${s.slug}: servono 3 attività per i duelli`);
  }
  for (const a of AREE_OK) if (!d.scale.some((s) => s.area === a)) errore(dove, `nessun interesse per l'area ${a}`);
  const controllaEffetto = (id, e) => {
    if (!e) return;
    for (const s of Object.keys(e.scale ?? {})) if (!scale.has(s)) errore(dove, `${id}: interesse sconosciuto ${s}`);
    for (const a of Object.keys(e.aree ?? {})) if (!AREE_OK.includes(a)) errore(dove, `${id}: area sconosciuta ${a}`);
    for (const k of Object.keys(e.dimensioni ?? {})) if (!DIMENSIONI.includes(k)) errore(dove, `${id}: dimensione sconosciuta ${k}`);
    for (const x of e.evita ?? []) if (!evitare.has(x)) errore(dove, `${id}: cosa da evitare sconosciuta ${x}`);
    for (const x of e.settori ?? []) if (!settori.some((s) => s.slug === x)) errore(dove, `${id}: settore sconosciuto ${x}`);
    if (e.competenza && !competenze.has(e.competenza)) errore(dove, `${id}: competenza sconosciuta ${e.competenza}`);
  };
  for (const [id, q] of Object.entries(d.domande)) {
    if (q.id !== id) errore(dove, `domanda ${id}: id diverso dalla chiave`);
    if (!TIPI.includes(q.tipo)) errore(dove, `${id}: tipo sconosciuto ${q.tipo}`);
    if (q.tipo === "likert" && !d.likert[q.likert]) errore(dove, `${id}: scala sconosciuta ${q.likert}`);
    if (q.tipo === "likert" && q.interesse && !scale.has(q.interesse)) errore(dove, `${id}: interesse sconosciuto`);
    if (q.tipo === "multipla" && (q.min < 1 || q.max < q.min || q.opzioni.length < q.max + 2)) errore(dove, `${id}: minimo, massimo o opzioni non validi`);
    if (q.tipo === "scelta" && q.opzioni.length < 2) errore(dove, `${id}: servono almeno due opzioni`);
    if (q.tipo === "coppia" && (!valori.has(q.a) || !valori.has(q.b) || q.a === q.b)) errore(dove, `${id}: coppia non valida`);
    if (q.tipo === "cursore" && q.dimensione && !DIMENSIONI.includes(q.dimensione)) errore(dove, `${id}: dimensione sconosciuta`);
    if (q.tipo === "materia" && q.mappa.some((m) => !materie.has(m))) errore(dove, `${id}: materia sconosciuta`);
    if (q.tipo === "multipla" && id === "luoghi" && q.opzioni.some((o) => !luoghi.has(o.id))) errore(dove, `luoghi: opzione sconosciuta`);
    controllaEffetto(id, q.effetto);
    controllaEffetto(id, q.effettoSinistra);
    controllaEffetto(id, q.effettoDestra);
    for (const o of q.opzioni ?? []) controllaEffetto(`${id}/${o.id}`, o.effetto);
  }
  // Ogni interesse ha tre risposte nella prima parte: scelte multiple più, al massimo, un cerchio.
  for (const s of scale) {
    const cerchi = Object.values(d.domande).filter((q) => q.tipo === "likert" && q.interesse === s).length;
    const scelte = Object.values(d.domande).filter((q) => q.id.startsWith("mi-")).flatMap((q) => q.opzioni).filter((o) => o.effetto?.scale?.[s]).length;
    if (cerchi + scelte !== 3 || scelte < 2) errore(dove, `l'interesse ${s} ha ${scelte} scelte multiple e ${cerchi} cerchi: servono 3 risposte, almeno 2 scelte`);
  }
  const volte = {};
  for (const q of Object.values(d.domande).filter((q) => q.tipo === "coppia")) for (const v of [q.a, q.b]) volte[v] = (volte[v] ?? 0) + 1;
  for (const v of valori) if (volte[v] !== 3) errore(dove, `il valore ${v} compare ${volte[v] ?? 0} volte nelle coppie invece di 3`);
  for (const o of d.offerte) for (const v of [...o.pro, ...o.contro]) if (!valori.has(v)) errore(dove, `offerta ${o.id}: valore sconosciuto ${v}`);
  if (d.schemaDuelli.length !== Object.values(d.domande).filter((q) => q.tipo === "duello").length) errore(dove, "duelli e schema non corrispondono");
  const giocate = {};
  for (const c of d.schemaDuelli) for (const x of c) giocate[x] = (giocate[x] ?? 0) + 1;
  if (Object.values(giocate).some((n) => n > 3)) errore(dove, "nello schema dei duelli un interesse gioca più di tre volte: le attività per i duelli sono tre");
  if (d.turniSfide.reduce((a, b) => a + b, 0) !== Object.values(d.domande).filter((q) => q.tipo === "sfida").length) errore(dove, "duelli tra lavori e turni non corrispondono");
  for (const [nome, f] of Object.entries(d.fasce)) {
    if (!FASI.includes(f.fase)) errore(dove, `fascia ${nome}: fase sconosciuta ${f.fase}`);
    const pagine = [...d.comuni, ...f.pagine, ...d.finali];
    const ids = pagine.flatMap((p) => p.domande);
    if (ids.length !== 100) errore(dove, `fascia ${nome}: ${ids.length} domande invece di 100`);
    for (const n of [1, 2, 3, 4]) {
      const quante = pagine.filter((p) => p.parte === n).flatMap((p) => p.domande).length;
      if (quante !== 25) errore(dove, `fascia ${nome}: la parte ${n} ha ${quante} domande, ne servono 25`);
    }
    if (new Set(ids).size !== ids.length) errore(dove, `fascia ${nome}: domande ripetute`);
    for (const id of ids) if (!d.domande[id]) errore(dove, `fascia ${nome}: domanda ${id} non esiste`);
    const multiple = ids.filter((id) => ["multipla", "classifica"].includes(d.domande[id]?.tipo)).length;
    if (multiple < 10) errore(dove, `fascia ${nome}: ${multiple} domande a scelta multipla o classifica, ne servono almeno 10`);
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
    if (!x.luoghi?.length || x.luoghi.length > 3 || x.luoghi.some((l) => !luoghi.has(l))) errore(doveA, `${c.slug}: da 1 a 3 luoghi tra quelli delle domande`);
    if (!x.modo || DIMENSIONI.some((k) => ![-1, 0, 1].includes(x.modo[k]))) errore(doveA, `${c.slug}: modo di lavorare non valido`);
    if (!Array.isArray(x.evitare) || x.evitare.some((e) => !evitare.has(e))) errore(doveA, `${c.slug}: cose da evitare non valide`);
  }
  for (const slug of Object.keys(ab)) if (!carriere.some((c) => c.slug === slug)) errore(doveA, `${slug} non è nel catalogo`);
}

// Scelta di Alessio (8 dicembre 2026): il numero delle carriere è sempre tondo, cioè finisce per 0, 3 o 5.
if (![0, 3, 5].includes(carriere.length % 10)) errore("carriere.json", `le carriere sono ${carriere.length}: il totale deve finire per 0, 3 o 5`);

// Social: indirizzo vuoto (non compare sul sito) oppure un link https al sito giusto.
const DOMINI_SOCIAL = { instagram: "instagram.com", tiktok: "tiktok.com", youtube: "youtube.com", linkedin: "linkedin.com" };
for (const s of JSON.parse(readFileSync(join(DATI, "social.json"), "utf8"))) {
  const dominio = DOMINI_SOCIAL[s.id];
  if (!dominio) { errore("social.json", `social sconosciuto: ${s.id}`); continue; }
  if (s.indirizzo && !new RegExp(`^https://([a-z]+\\.)?${dominio.replace(".", "\\.")}/.+`).test(s.indirizzo)) errore("social.json", `${s.id}: l'indirizzo deve iniziare con https://www.${dominio}/`);
}

if (errori.length) {
  console.error(`\nCatalogo carriere: ${errori.length} errori\n`);
  for (const e of errori) console.error(" - " + e);
  console.error("");
  process.exit(1);
}
console.log(`Catalogo carriere ok: ${carriere.length} carriere, ${settori.length} settori, ${fileSchede.size} schede complete.`);
if (!existsSync(join(DATI, "LEGGIMI.md"))) console.warn("Attenzione: manca data/LEGGIMI.md");
