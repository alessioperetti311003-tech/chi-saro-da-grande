"use client";

import type { Fase } from "@/lib/carriere";
import type { CarrieraPerIlPercorso, Domande, PrimoPasso, Risposte } from "@/lib/percorso";
import { Risultato, type AreaVista } from "@/components/percorso/risultato";

// Un risultato già salvato (nell'account o nel link personale), riaperto da qualsiasi dispositivo.
export function RisultatoSalvato(p: {
  domande: Domande;
  risposte: Risposte;
  carriere: CarrieraPerIlPercorso[];
  primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>>;
  aree: AreaVista[];
  rifai?: string;
}) {
  return (
    <>
      <Risultato {...p} servizi={{ account: false, pagamento: false }} salvato />
      {p.rifai && (
        <div className="mx-auto mt-8 max-w-3xl">
          <a href={p.rifai} className="inline-block rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink">
            Rifai il percorso
          </a>
        </div>
      )}
    </>
  );
}
