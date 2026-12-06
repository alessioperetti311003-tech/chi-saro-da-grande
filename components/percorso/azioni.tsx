"use client";

// Le azioni sul profilo: scaricare il PDF e, se il profilo non è ancora sbloccato, il pagamento.
import { useState } from "react";
import type { Domande, Fascia, Risultato } from "@/lib/percorso";
import type { AreaVista, Blocco } from "@/components/percorso/risultato";

const pulsante = "rounded-pill border-2 px-5 py-3 text-[16px] font-extrabold disabled:opacity-60";

export function AzioniRisultato({ domande, fascia, ris, aree }: { domande: Domande; fascia: Fascia; ris: Risultato; aree: AreaVista[] }) {
  const [pdf, setPdf] = useState<"pronto" | "lavoro" | "errore">("pronto");
  const scarica = async () => {
    setPdf("lavoro");
    try {
      const { scaricaPdf } = await import("@/components/percorso/pdf");
      await scaricaPdf({ domande, fascia, ris, aree });
      setPdf("pronto");
    } catch (e) {
      console.error(e);
      setPdf("errore");
    }
  };
  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" onClick={scarica} disabled={pdf === "lavoro"} className={`${pulsante} border-ink bg-highlight text-ink`}>
        {pdf === "lavoro" ? "Preparo il PDF…" : "Scarica il PDF"}
      </button>
      <a href="/account" className={`${pulsante} border-line bg-surface-raised hover:border-ink`}>
        I miei risultati
      </a>
      {pdf === "errore" && <p className="w-full text-[15px] text-ink-muted">Il PDF non è partito. Riprova tra un attimo.</p>}
    </div>
  );
}

// Il riquadro per sbloccare il profilo completo. Acquisto riservato ai maggiorenni.
export function Sblocca({ blocco }: { blocco: Blocco }) {
  const [maggiorenne, setMaggiorenne] = useState(false);
  const [condizioni, setCondizioni] = useState(false);
  const [recesso, setRecesso] = useState(false);
  const [stato, setStato] = useState("");
  const pronto = maggiorenne && condizioni && recesso;
  const paga = async () => {
    setStato("invio");
    const r = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: blocco.id, chiave: blocco.chiave, email: blocco.email, maggiorenne, condizioni, recesso }),
    });
    const x = await r.json().catch(() => ({}));
    if (r.ok && x.url) window.location.href = x.url;
    else setStato(x.errore ?? "Il pagamento non è partito. Riprova tra un attimo.");
  };
  return (
    <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-5" aria-labelledby="titolo-sblocca">
      <h2 id="titolo-sblocca" className="text-[24px] font-extrabold leading-[30px]">
        Il profilo completo, <span className="evidenzia">{blocco.prezzo}</span>
      </h2>
      <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">Una volta sola, niente abbonamenti. Dentro trovi:</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[24px]">
        <li>i lavori più vicini a te in ordine, con il perché di ognuno e quanto ti somigliano parte per parte;</li>
        <li>il primo passo da fare adesso, da dove sei, e le altre strade vicine;</li>
        <li>dove si trovano i lavori a cui pensavi, cosa conta per te e come vuoi lavorare;</li>
        <li>il report in PDF da scaricare e tenere.</li>
      </ul>
      {blocco.annullato && <p className="mt-3 text-[15px] font-bold">Pagamento annullato: non ti è stato addebitato nulla.</p>}
      {!blocco.pagamentiAttivi ? (
        <p className="mt-4 text-[15px] text-ink-muted">I pagamenti non sono ancora attivi. Riprova più tardi.</p>
      ) : (
        <div className="mt-4 space-y-3 text-[15px] leading-[22px]">
          <p className="rounded-md border-2 border-dashed border-ink-muted p-3 text-ink-muted">
            L&apos;acquisto è riservato ai maggiorenni. Se hai meno di 18 anni, a sbloccare il profilo deve essere un adulto:{" "}
            {blocco.posta ? "il link di questa pagina è anche nell'email che hai ricevuto." : "il link di questa pagina si può aprire da qualsiasi dispositivo."}
          </p>
          <label className="flex gap-3">
            <input type="checkbox" checked={maggiorenne} onChange={(e) => setMaggiorenne(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
            <span>Ho almeno 18 anni.</span>
          </label>
          <label className="flex gap-3">
            <input type="checkbox" checked={condizioni} onChange={(e) => setCondizioni(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
            <span>
              Ho letto le <a href="/termini" className="font-bold underline">condizioni di vendita</a> e l&apos;
              <a href="/privacy" className="font-bold underline">informativa privacy</a>.
            </span>
          </label>
          <label className="flex gap-3">
            <input type="checkbox" checked={recesso} onChange={(e) => setRecesso(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
            <span>Voglio vedere subito il profilo completo e so che, una volta sbloccato, perdo il diritto di recesso di 14 giorni.</span>
          </label>
          <button type="button" onClick={paga} disabled={!pronto || stato === "invio"} className={`${pulsante} border-ink bg-highlight text-ink disabled:border-line disabled:bg-line disabled:text-ink-muted`}>
            {stato === "invio" ? "Ti porto al pagamento…" : `Sblocca il profilo, ${blocco.prezzo}`}
          </button>
          {stato && stato !== "invio" && <p className="text-ink-muted">{stato}</p>}
          <p className="text-[13px] text-ink-muted">Il pagamento avviene su Stripe: i dati della carta non passano da questo sito.</p>
          {blocco.prova && (
            <p className="rounded-md border-2 border-dashed border-ink-muted p-3 text-[14px] font-bold">
              Pagamenti in modalità prova: nessun addebito reale.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
