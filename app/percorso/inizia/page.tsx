import type { Metadata } from "next";
import { Intestazione } from "@/components/cornice";
import { Percorso } from "@/components/percorso/percorso";
import { AREE } from "@/lib/aree";
import { CARRIERE, schedaDaSlug, type Fase } from "@/lib/carriere";
import type { CarrieraPerIlPercorso, Domande, PrimoPasso, SlugArea } from "@/lib/percorso";
import domandeJson from "@/data/percorso/domande.json";
import abbinamentiJson from "@/data/percorso/abbinamenti.json";

export const metadata: Metadata = {
  title: "Percorso di orientamento — Chi Sarò Da Grande",
};

export default function PaginaInizia() {
  const abbinamenti = abbinamentiJson.carriere as Record<
    string,
    { valori: string[]; materie: string[]; interessi: string[]; competenze: string[] }
  >;
  const carriere: CarrieraPerIlPercorso[] = CARRIERE.map((c) => ({
    slug: c.slug,
    nome: c.nome,
    settore: c.settore,
    codice: c.codice,
    inBreve: c.inBreve,
    scheda: c.scheda,
    formazione: c.formazione,
    etichette: c.etichette,
    interessi: abbinamenti[c.slug]?.interessi ?? [],
    valori: abbinamenti[c.slug]?.valori ?? [],
    materie: abbinamenti[c.slug]?.materie ?? [],
    competenze: abbinamenti[c.slug]?.competenze ?? [],
  }));

  // Per le carriere con scheda completa: il primo passo per ogni situazione, preso dal percorso a ritroso.
  const primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>> = {};
  for (const c of CARRIERE.filter((c) => c.scheda)) {
    const s = schedaDaSlug(c.slug);
    if (!s) continue;
    primiPassi[c.slug] = Object.fromEntries(s.percorso.map((t) => [t.fase, { titolo: t.titolo, testo: t.testo }]));
  }

  const nomiAree = Object.fromEntries(AREE.map((a) => [a.slug, a.nome])) as Record<SlugArea, string>;
  const aree = AREE.map(({ slug, nome, descrizione, sfondo, testo, bordo }) => ({ slug, nome, descrizione, sfondo, testo, bordo }));

  return (
    <>
      <Intestazione />
      <Percorso
        domande={domandeJson as unknown as Domande}
        carriere={carriere}
        primiPassi={primiPassi}
        nomiAree={nomiAree}
        aree={aree}
      />
    </>
  );
}
