"use client";

// Le azioni sul profilo: scaricare il PDF e copiare il link personale, per conservarlo o aprirlo altrove.
import { useState } from "react";
import type { ParteReport } from "@/lib/report";
import type { Domande, Fascia, Risposte, Risultato } from "@/lib/percorso";
import type { AreaVista } from "@/components/percorso/risultato";
import { linkProfilo } from "@/lib/link-profilo";

const pulsante = "rounded-pill border-2 px-5 py-3 text-[16px] font-extrabold disabled:opacity-60";

export function AzioniRisultato({ domande, fascia, ris, aree, report, risposte }: { domande: Domande; fascia: Fascia; ris: Risultato; aree: AreaVista[]; report?: ParteReport[]; risposte?: Risposte }) {
  const [pdf, setPdf] = useState<"pronto" | "lavoro" | "errore">("pronto");
  const [link, setLink] = useState<{ indirizzo: string; copiato: boolean } | null>(null);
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
  const copia = async () => {
    if (!risposte) return;
    const indirizzo = await linkProfilo(risposte);
    const copiato = await navigator.clipboard?.writeText(indirizzo).then(
      () => true,
      () => false,
    );
    setLink({ indirizzo, copiato: !!copiato });
  };
  return (
    <div id="pdf" className="mt-6 scroll-mt-32">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={scarica} disabled={pdf === "lavoro"} className={`${pulsante} border-ink bg-highlight text-ink`}>
          {pdf === "lavoro" ? "Preparo il PDF…" : "Scarica il PDF"}
        </button>
        {risposte && (
          <button type="button" onClick={copia} className={`${pulsante} border-line bg-surface-raised hover:border-ink`}>
            Copia il link personale
          </button>
        )}
      </div>
      <div aria-live="polite">
        {pdf === "errore" && <p className="mt-3 text-[15px] text-ink-muted">Il PDF non è partito. Riprova tra un attimo.</p>}
        {link && (
          <div className="mt-3">
            <p className="text-[15px] font-bold">{link.copiato ? "Link copiato." : "Copia questo link:"}</p>
            <input
              readOnly
              value={link.indirizzo}
              onFocus={(e) => e.target.select()}
              aria-label="Link personale al profilo"
              className="mt-1 w-full rounded-md border-2 border-line bg-surface-raised px-3 py-2 text-[14px] text-ink-muted"
            />
          </div>
        )}
      </div>
      {risposte && (
        <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">
          Il profilo sta solo in questo browser, che dopo un po&apos; può cancellarlo: tieni il PDF o il link. Con il link lo apri anche da un altro
          dispositivo. Contiene le tue risposte: chi lo ha può vedere il profilo.
        </p>
      )}
    </div>
  );
}
