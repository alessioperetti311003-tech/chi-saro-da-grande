// Sul sito i nomi delle carriere si scrivono in un solo modo, al maschile generico, per tutte le carriere.
// La ricerca però deve trovare anche le forme femminili: chi cerca «parrucchiera» trova «Acconciatore»,
// chi cerca «avvocata» trova «Avvocato». Le forme si generano con le stesse regole per ogni carriera,
// così nessuna viene trattata in modo diverso. Non vengono mai mostrate.

// Parole dopo cui il nome finisce e inizia il complemento: «tecnico di radiologia» cambia solo «tecnico».
const PREPOSIZIONI = new Set(["di", "del", "della", "dello", "dei", "degli", "delle", "al", "alla", "ai", "per", "in", "con", "da", "a", "sul", "nella", "nel"]);

// Parole che non cambiano al femminile o che non vanno toccate.
const INVARIABILI = new Set(["capo", "cantiere", "elettrauto", "pro", "auto", "web", "smart", "home", "video", "start-upper"]);

// Nomi che restano uguali per intero.
const FRASI_INVARIABILI = new Set(["pubblico ministero"]);

const ECCEZIONI: Record<string, string> = {
  dottore: "dottoressa",
  professore: "professoressa",
  controllore: "controllora",
  revisore: "revisora",
};

// Forme femminili che le regole non ricavano, per carriera.
const IN_PIU: Record<string, string[]> = {
  "assistente-volo": ["hostess"],
};

function parolaAlFemminile(p: string): string {
  if (!/^[a-zàèéìòù-]+$/.test(p) || INVARIABILI.has(p)) return p;
  if (ECCEZIONI[p]) return ECCEZIONI[p];
  if (p.endsWith("tore")) return p.slice(0, -4) + "trice";
  if (p.endsWith("iere") || p.endsWith("cere") || p === "ingegnere") return p.slice(0, -1) + "a";
  if (p.endsWith("o")) return p.slice(0, -1) + "a";
  return p;
}

function fraseAlFemminile(frase: string): string {
  if (FRASI_INVARIABILI.has(frase.toLowerCase())) return frase;
  const fuori: string[] = [];
  let finito = false;
  for (const parola of frase.split(" ")) {
    const bassa = parola.toLowerCase();
    if (!finito && (PREPOSIZIONI.has(bassa) || /^(d|dell|all|nell)'/.test(bassa))) finito = true;
    // Sigle e parole con maiuscole interne (AI, IT, CNC, DPO) restano come sono.
    const sigla = /[A-Z].*[A-Z]/.test(parola) || /\d/.test(parola);
    fuori.push(finito || sigla ? parola : parolaAlFemminile(bassa));
  }
  return fuori.join(" ");
}

export function formeFemminili(slug: string, nomi: string[]): string[] {
  const forme = new Set<string>(IN_PIU[slug] ?? []);
  for (const n of nomi) {
    const f = fraseAlFemminile(n);
    if (f.toLowerCase() !== n.toLowerCase()) forme.add(f.toLowerCase());
  }
  return [...forme];
}
