// Catalogo delle carriere: tipi, etichette e funzioni per leggere i dati in data/.
// I file JSON si modificano a mano; scripts/valida-dati.mjs li controlla prima di ogni build.
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import settoriJson from "@/data/settori.json";
import carriereJson from "@/data/carriere.json";
import { AREE, type Area } from "@/lib/aree";

export type Formazione = "qualifica" | "diploma" | "its" | "laurea" | "laurea-magistrale" | "dottorato" | "afam" | "varia";
export type Etichetta = "senza-laurea" | "in-proprio" | "digitale" | "green" | "concorso" | "albo";

export type Settore = { slug: string; nome: string; descrizione: string };

export type Carriera = {
  slug: string;
  nome: string;
  altriNomi: string[];
  settore: string;
  codice: string; // lettere RIASEC, provvisorie fino alla taratura del questionario
  formazione: Formazione;
  tipo: "consolidata" | "emergente";
  etichette: Etichetta[];
  inBreve: string;
  scheda: boolean;
  specializzazioni?: string[];
};

// Il percorso segue la situazione di chi legge, non l'età.
export type Fase = "medie" | "superiori" | "formazione" | "lavoro";
export type Tappa = { fase: Fase; titolo: string; testo: string; azioni: string[] };
export type CambioStrada = { riparteDa: Fase; testo: string; azioni: string[] };
export type Fonte = { titolo: string; ente: string; url: string };
// Link per andare oltre la scheda: canali, video, podcast e siti. Solo link, niente contenuti incorporati.
export type Approfondimento = {
  tipo: "canale" | "video" | "podcast" | "sito";
  titolo: string;
  descrizione: string;
  url: string;
  nota?: string; // per esempio: l'autore vende anche corsi
};

export type Scheda = {
  slug: string;
  verificatoIl: string;
  accesso: string;
  cosaFa: string;
  giornataTipo: string;
  doveLavora: string[];
  competenze: { tecniche: string[]; trasversali: string[] };
  valori: string[];
  strade: { nome: string; testo: string }[];
  percorso: Tappa[];
  cambioStrada: CambioStrada;
  momentiDecisivi: { quando: string; cosa: string }[];
  regole: { testo: string; fonte: number }[];
  durataFormazione: string;
  prospettive: string;
  carriereVicine: string[];
  fonti: Fonte[];
  approfondimenti: Approfondimento[];
  grazieA?: string[]; // nomi o nickname di chi ha proposto modifiche approvate
  // Aggiunte di dicembre 2026: soldi e lavoro (i numeri citano una fonte), pro e contro, strade che funzionano, AI.
  soldi?: { guadagno: Voce; costi: Voce; lavoro?: Voce; verificatoIl: string };
  proContro?: { pro: string[]; contro: string[] };
  stradeMigliori?: string[];
  ai?: string;
};

export type Voce = { testo: string; fonte?: number };

export const SETTORI = settoriJson as Settore[];
export const CARRIERE = carriereJson as Carriera[];

// Etichette che mostriamo sempre. "albo", "concorso", "senza-laurea" e la formazione
// riguardano i requisiti: le mostriamo solo nelle schede verificate (regola del progetto).
export const ETICHETTE_PUBBLICHE: Partial<Record<Etichetta, string>> = {
  digitale: "Digitale",
  green: "Green",
  "in-proprio": "Anche in proprio",
};

const LETTERA_AREA: Record<string, string> = {
  R: "realistica",
  I: "investigativa",
  A: "artistica",
  S: "sociale",
  E: "intraprendente",
  C: "convenzionale",
};

export const areeDaCodice = (codice: string): Area[] =>
  codice.split("").map((l) => AREE.find((a) => a.slug === LETTERA_AREA[l])!);

export const settoreDaSlug = (slug: string) => SETTORI.find((s) => s.slug === slug)!;
export const carrieraDaSlug = (slug: string) => CARRIERE.find((c) => c.slug === slug);

export function schedaDaSlug(slug: string): Scheda | null {
  const file = join(process.cwd(), "data", "schede", `${slug}.json`);
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8")) as Scheda;
}

export function dataEstesa(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}
