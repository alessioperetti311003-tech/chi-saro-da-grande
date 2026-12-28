// Dati del percorso letti sul server: domande, carriere con i loro abbinamenti, primi passi, aree.
import { AREE } from "@/lib/aree";
import { CARRIERE, schedaDaSlug, type Fase } from "@/lib/carriere";
import type { CarrieraPerIlPercorso, Domande, PrimoPasso } from "@/lib/percorso";
import domandeJson from "@/data/percorso/domande.json";
import abbinamentiJson from "@/data/percorso/abbinamenti.json";

export const DOMANDE = domandeJson as unknown as Domande;

type Abbinamento = Omit<CarrieraPerIlPercorso, "slug" | "nome" | "settore" | "codice" | "inBreve" | "scheda" | "formazione" | "etichette">;

export function carrierePercorso(): CarrieraPerIlPercorso[] {
  const ab = abbinamentiJson.carriere as unknown as Record<string, Abbinamento>;
  return CARRIERE.map((c) => ({
    slug: c.slug,
    nome: c.nome,
    settore: c.settore,
    codice: c.codice,
    inBreve: c.inBreve,
    scheda: c.scheda,
    formazione: c.formazione,
    etichette: c.etichette,
    ...ab[c.slug],
  }));
}

// Per le carriere con scheda completa: il primo passo per ogni situazione, preso dal percorso a ritroso.
export function primiPassi(): Record<string, Partial<Record<Fase, PrimoPasso>>> {
  const out: Record<string, Partial<Record<Fase, PrimoPasso>>> = {};
  for (const c of CARRIERE.filter((c) => c.scheda)) {
    const s = schedaDaSlug(c.slug);
    if (s) out[c.slug] = Object.fromEntries(s.percorso.map((t) => [t.fase, { titolo: t.titolo, testo: t.testo }]));
  }
  return out;
}

export const areeVista = () => AREE.map(({ slug, nome, descrizione, sfondo, testo, bordo, tinta }) => ({ slug, nome, descrizione, sfondo, testo, bordo, tinta }));
