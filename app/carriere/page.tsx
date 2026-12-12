import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Catalogo } from "@/components/catalogo";
import { Illustrazione, Pulsante } from "@/components/ui";
import { InvitoCatalogo } from "@/components/invito-questionario";
import { InvitoFisso } from "@/components/invito-fisso";
import { CARRIERE, SETTORI } from "@/lib/carriere";
import { formeFemminili } from "@/lib/femminili";

export const metadata: Metadata = {
  title: "305 lavori e come arrivarci: il catalogo delle carriere — Chi Sarò Da Grande",
  description: "Il catalogo delle carriere: dai mestieri ai lavori nati negli ultimi anni, con il percorso per arrivarci.",
  alternates: { canonical: "/carriere" },
};

export default function PaginaCarriere() {
  const voci = CARRIERE.map(({ slug, nome, altriNomi, settore, codice, tipo, inBreve, scheda, specializzazioni }) => ({
    slug, nome, altriNomi, settore, codice, tipo, inBreve, scheda, specializzazioni: specializzazioni ?? [],
    // Forme femminili solo per la ricerca: sul sito i nomi restano in un'unica forma per tutte le carriere.
    cercaAnche: formeFemminili(slug, [nome, ...altriNomi]),
  }));

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center gap-8">
            <div className="min-w-0 flex-1">
              <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il catalogo</p>
              <h1 className="text-[36px] font-extrabold leading-[42px] md:text-[48px] md:leading-[54px]">
                Scegli la <span className="evidenzia">meta</span>
              </h1>
              <p className="mt-4 max-w-3xl text-[18px] leading-[28px] text-ink-muted">
                Dal lavoro che sogni alla strada per arrivarci. Dai mestieri di sempre ai lavori nati da poco: cerca quello che hai in
                mente, oppure lasciati sorprendere. Ogni scheda ha il percorso passo per passo e le fonti ufficiali, con la data dell'ultima
                verifica.
              </p>
            </div>
            <Illustrazione nome="esploratore" className="hidden h-44 w-auto shrink-0 sm:block" />
          </div>
          <InvitoCatalogo />
          <div className="mt-8">
            <Catalogo carriere={voci} settori={SETTORI} />
          </div>
          <div className="mt-10 flex flex-col gap-4 rounded-md border-2 border-dashed border-ink-muted p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[20px] font-extrabold leading-[26px]">Manca un lavoro, o in una scheda c'è da correggere?</h2>
              <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">Dillo a noi: controlliamo ogni proposta sulle fonti ufficiali prima di pubblicarla.</p>
            </div>
            <Pulsante href="/contribuisci?tipo=nuova-carriera#modulo" variante="secondario">Proponi una carriera</Pulsante>
          </div>
        </div>
      </main>
      <InvitoFisso />
      <PieDiPagina />
    </>
  );
}
