"use client";

// Banner dei cookie: «Rifiuta» e «Accetta» con lo stesso peso, la X chiude e vale come rifiuto,
// «Personalizza» per scegliere categoria per categoria. Le statistiche si caricano solo dopo il consenso.
import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { apriPreferenze, leggiScelta, salvaScelta, type Scelta } from "@/lib/consenso";

// Indirizzi che non servono a nessuna statistica: link personali dei profili, accesso, pagamento.
// Il profilo di esempio non è privato: si misura come le altre pagine.
const PRIVATI = /^\/(profilo(?!\/esempio(\/|$))|account|accedi|consulenza)(\/|$)/;

export function Cookie() {
  const [scelta, setScelta] = useState<Scelta | null>(null);
  const [aperto, setAperto] = useState(false);
  const [dettagli, setDettagli] = useState(false);
  const [statistiche, setStatistiche] = useState(false);

  useEffect(() => {
    const s = leggiScelta();
    setScelta(s);
    setAperto(!s);
    const riapri = () => {
      const attuale = leggiScelta();
      setStatistiche(!!attuale?.statistiche);
      setDettagli(true);
      setAperto(true);
    };
    const aggiorna = (e: Event) => setScelta((e as CustomEvent<Scelta>).detail);
    window.addEventListener("csdg-preferenze", riapri);
    window.addEventListener("csdg-consenso", aggiorna);
    return () => {
      window.removeEventListener("csdg-preferenze", riapri);
      window.removeEventListener("csdg-consenso", aggiorna);
    };
  }, []);

  const chiudi = (statisticheSi: boolean) => {
    const prima = leggiScelta();
    salvaScelta({ statistiche: statisticheSi });
    // Consenso ritirato dopo averlo dato: si ricarica la pagina, così gli script delle statistiche si fermano subito.
    if (prima?.statistiche && !statisticheSi) window.location.reload();
    setAperto(false);
    setDettagli(false);
  };

  const pulsante = "rounded-pill border-2 border-ink px-5 py-2.5 text-[15px] font-extrabold";

  return (
    <>
      {scelta?.statistiche && (
        <>
          <Analytics
            beforeSend={(e) => {
              const u = new URL(e.url);
              if (PRIVATI.test(u.pathname)) return null;
              u.search = "";
              u.hash = "";
              return { ...e, url: u.toString() };
            }}
          />
          <SpeedInsights beforeSend={(e) => (PRIVATI.test(new URL(e.url).pathname) ? null : e)} />
        </>
      )}
      {aperto && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby="cookie-titolo"
          className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-md border-2 border-ink bg-surface-raised p-5 sm:inset-x-6 sm:bottom-6"
        >
          <button
            type="button"
            onClick={() => chiudi(false)}
            aria-label="Chiudi e continua senza accettare"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-pill text-[22px] font-extrabold leading-none hover:bg-surface"
          >
            ×
          </button>
          <h2 id="cookie-titolo" className="pr-10 text-[18px] font-extrabold">Statistiche e cookie</h2>
          <p className="mt-2 text-[15px] leading-[22px] text-ink-muted">
            Usiamo solo strumenti tecnici per far funzionare il sito. Se sei d&apos;accordo, contiamo anche le visite in forma anonima, senza
            cookie e senza seguirti su altri siti, per capire quali pagine servono di più. Puoi cambiare idea quando vuoi da «Preferenze cookie» in
            fondo alla pagina. <a href="/privacy#cookie" className="font-bold underline">Dettagli</a>
          </p>
          {dettagli && (
            <div className="mt-4 space-y-3 text-[15px] leading-[22px]">
              <div className="rounded-md border-2 border-line bg-surface p-3">
                <p className="font-extrabold">Necessari: sempre attivi</p>
                <p className="text-ink-muted">Risposte in corso, profili aperti, accesso e pagamento. Senza, il sito non funziona.</p>
              </div>
              <label className="flex items-start gap-3 rounded-md border-2 border-line bg-surface p-3">
                <input
                  type="checkbox"
                  checked={statistiche}
                  onChange={(e) => setStatistiche(e.target.checked)}
                  className="mt-1 h-5 w-5 shrink-0 accent-ink"
                />
                <span>
                  <span className="block font-extrabold">Statistiche anonime</span>
                  <span className="text-ink-muted">
                    Vercel Web Analytics e Speed Insights: pagine viste, provenienza e velocità, senza cookie. Se hai meno di 14 anni, chiedi a un
                    genitore.
                  </span>
                </span>
              </label>
              <p className="text-ink-muted">Pubblicità e marketing: non li usiamo.</p>
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => chiudi(false)} className={`${pulsante} bg-surface`}>
              Rifiuta
            </button>
            {dettagli ? (
              <button type="button" onClick={() => chiudi(statistiche)} className={`${pulsante} bg-surface`}>
                Salva le scelte
              </button>
            ) : (
              <button type="button" onClick={() => setDettagli(true)} className={`${pulsante} bg-surface`}>
                Personalizza
              </button>
            )}
            <button type="button" onClick={() => chiudi(true)} className={`${pulsante} bg-surface`}>
              Accetta
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// Il link in fondo a ogni pagina che riapre le scelte.
export function PreferenzeCookie({ className = "hover:text-ink hover:underline", testo = "Preferenze cookie" }: { className?: string; testo?: string }) {
  return (
    <button type="button" onClick={apriPreferenze} className={className}>
      {testo}
    </button>
  );
}
