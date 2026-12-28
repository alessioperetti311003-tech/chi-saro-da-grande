import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Illustrazione, Pulsante } from "@/components/ui";

export const metadata: Metadata = { title: "Pagina non trovata — Chi Sarò Da Grande" };

export default function NonTrovata() {
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-12">
        <div className="mx-auto flex max-w-2xl flex-col items-start gap-6 sm:flex-row sm:items-center">
          <Illustrazione nome="pensieroso" className="h-40 w-auto shrink-0" />
          <div>
            <h1 className="text-[32px] font-extrabold leading-[38px]">Questa pagina non c&apos;è</h1>
            <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">Il link è sbagliato oppure la pagina è stata tolta. Da qui puoi cercare un lavoro o fare il questionario.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Pulsante href="/questionario">Inizia il questionario</Pulsante>
              <Pulsante href="/carriere" variante="secondario">
                Guarda le carriere
              </Pulsante>
            </div>
          </div>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
