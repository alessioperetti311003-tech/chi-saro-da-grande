import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Catalogo } from "@/components/catalogo";
import { CARRIERE, SETTORI } from "@/lib/carriere";

export const metadata: Metadata = {
  title: "Carriere — Chi Sarò Da Grande",
  description: "Il catalogo delle carriere: dai mestieri ai lavori nati negli ultimi anni, con il percorso per arrivarci.",
};

export default function PaginaCarriere() {
  const voci = CARRIERE.map(({ slug, nome, altriNomi, settore, codice, tipo, inBreve, scheda, specializzazioni }) => ({
    slug, nome, altriNomi, settore, codice, tipo, inBreve, scheda, specializzazioni: specializzazioni ?? [],
  }));

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-5xl">
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il catalogo</p>
          <h1 className="text-[36px] font-extrabold leading-[42px] md:text-[48px] md:leading-[54px]">
            Scegli la <span className="evidenzia">meta</span>
          </h1>
          <p className="mt-4 max-w-3xl text-[18px] leading-[28px] text-ink-muted">
            Dai mestieri di sempre ai lavori nati da poco. Cerca quello che sogni, oppure lasciati sorprendere da quelli vicini. Le
            schede complete hanno il percorso passo per passo e le fonti ufficiali, e crescono una alla volta.
          </p>
          <div className="mt-8">
            <Catalogo carriere={voci} settori={SETTORI} />
          </div>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
