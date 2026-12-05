import type { ReactNode } from "react";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { SITO } from "@/lib/sito";

// Impaginazione comune delle pagine legali: titolo, data di aggiornamento, sezioni numerate.
export function PaginaLegale({ occhiello, titolo, intro, children }: { occhiello: string; titolo: ReactNode; intro?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <article className="testo-legale mx-auto max-w-3xl">
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">{occhiello}</p>
          <h1 className="text-[34px] font-extrabold leading-[40px] md:text-[42px] md:leading-[48px]">{titolo}</h1>
          <p className="mt-2 text-[14px] font-bold text-ink-muted">Aggiornata il {SITO.aggiornamentoLegale}</p>
          {intro && <div className="mt-5 text-[18px] leading-[28px] text-ink-muted">{intro}</div>}
          <div className="mt-8 space-y-8 text-[16px] leading-[25px]">{children}</div>
        </article>
      </main>
      <PieDiPagina />
    </>
  );
}

export function Parte({ titolo, children }: { titolo: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-[22px] font-extrabold leading-[28px]">{titolo}</h2>
      <div className="mt-2 space-y-3 [&_a]:font-bold [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">{children}</div>
    </section>
  );
}

export function Riquadro({ titolo, children }: { titolo: string; children: ReactNode }) {
  return (
    <div className="rounded-md border-2 border-ink bg-surface-raised p-5">
      <p className="text-[18px] font-extrabold">{titolo}</p>
      <div className="mt-2 space-y-2 text-[16px] leading-[24px] [&_li]:ml-5 [&_li]:list-disc">{children}</div>
    </div>
  );
}
