"use client";

import type { ParteReport } from "@/lib/report";

// Le azioni sul profilo: scaricare il PDF e aprire tutti i propri profili.
import { useState } from "react";
import type { Domande, Fascia, Risultato } from "@/lib/percorso";
import type { AreaVista } from "@/components/percorso/risultato";

const pulsante = "rounded-pill border-2 px-5 py-3 text-[16px] font-extrabold disabled:opacity-60";

export function AzioniRisultato({ domande, fascia, ris, aree, report, esempio }: { domande: Domande; fascia: Fascia; ris: Risultato; aree: AreaVista[]; report?: ParteReport[]; esempio?: boolean }) {
  const [pdf, setPdf] = useState<"pronto" | "lavoro" | "errore">("pronto");
  const scarica = async () => {
    setPdf("lavoro");
    try {
      const { scaricaPdf } = await import("@/components/percorso/pdf");
      await scaricaPdf({ domande, fascia, ris, aree, report });
      setPdf("pronto");
    } catch (e) {
      console.error(e);
      setPdf("errore");
    }
  };
  return (
    <div id="pdf" className="mt-6 flex scroll-mt-24 flex-wrap items-center gap-3">
      <button type="button" onClick={scarica} disabled={pdf === "lavoro"} className={`${pulsante} border-ink bg-highlight text-ink`}>
        {pdf === "lavoro" ? "Preparo il PDF…" : "Scarica il PDF"}
      </button>
      {!esempio && (
        <a href="/profilo" className={`${pulsante} border-line bg-surface-raised hover:border-ink`}>
          Tutti i miei profili
        </a>
      )}
      {pdf === "errore" && <p className="w-full text-[15px] text-ink-muted">Il PDF non è partito. Riprova tra un attimo.</p>}
    </div>
  );
}
