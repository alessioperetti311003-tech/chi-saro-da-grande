"use client";

import { useState } from "react";

type Tappa = { da: number; a: number; titolo: string; testo: string; azioni: string[] };

const ETA = Array.from({ length: 13 }, (_, i) => 13 + i);

// Mostra il percorso dalla meta all'età di oggi. L'età scelta resta nella pagina:
// non viene salvata né inviata da nessuna parte.
export function PercorsoARitroso({ meta, tappe }: { meta: string; tappe: Tappa[] }) {
  const [eta, setEta] = useState<number | null>(null);
  const ordinate = [...tappe].sort((x, y) => y.da - x.da);
  const davanti = eta === null ? ordinate.length : ordinate.filter((t) => t.a >= eta).length;

  return (
    <div>
      <fieldset>
        <legend className="text-[17px] font-bold">Quanti anni hai?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {ETA.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={eta === n}
              onClick={() => setEta(eta === n ? null : n)}
              className={`h-10 min-w-10 rounded-pill border-2 px-3 text-[15px] font-bold ${eta === n ? "border-ink bg-ink text-on-dark" : "border-line bg-surface-raised hover:border-ink"}`}
            >
              {n === 25 ? "25+" : n}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[15px] text-ink-muted" aria-live="polite">
          {eta === null
            ? "Scegli la tua età: ti mostriamo dove sei sulla strada."
            : `Da qui alla meta: ${davanti === 1 ? "1 tappa" : `${davanti} tappe`}.`}
        </p>
      </fieldset>

      <ol className="relative mt-6">
        <li className="relative pb-6 pl-10">
          <span className="absolute left-0 top-0.5 flex h-7 w-7 items-center justify-center rounded-pill border-2 border-ink bg-highlight text-[13px] font-extrabold" aria-hidden="true">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
              <path d="M4 14V2h8l-2 3 2 3H4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="absolute bottom-0 left-[13px] top-8 border-l-[3px] border-dashed border-ink" aria-hidden="true" />
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">La meta</p>
          <p className="text-[22px] font-extrabold leading-[28px]">
            <span className="evidenzia">{meta}</span>
          </p>
        </li>

        {ordinate.map((t, i) => {
          const qui = eta !== null && eta >= t.da && eta <= t.a;
          const passata = eta !== null && t.a < eta;
          const ultima = i === ordinate.length - 1;
          return (
            <li key={t.da} className="relative pb-6 pl-10">
              <span
                className={`absolute left-[5px] top-1.5 h-4 w-4 rounded-pill border-2 ${qui ? "border-ink bg-ink" : "border-ink bg-surface"}`}
                aria-hidden="true"
              />
              {!ultima && <span className="absolute bottom-0 left-[13px] top-7 border-l-[3px] border-dashed border-line" aria-hidden="true" />}
              <div className={`rounded-md border-2 p-4 ${qui ? "border-ink bg-surface-raised" : "border-line bg-surface-raised"} ${passata ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">
                    {t.a >= 25 ? `Dai ${t.da} anni in su` : `${t.da}–${t.a} anni`}
                  </p>
                  {qui && <span className="rounded-pill bg-ink px-2.5 py-0.5 text-[12px] font-bold text-on-dark">Sei qui</span>}
                  {passata && <span className="rounded-pill border-2 border-line px-2.5 py-0.5 text-[12px] font-bold">Alle tue spalle</span>}
                </div>
                <h3 className="mt-1 text-[19px] font-extrabold leading-[25px]">{t.titolo}</h3>
                <p className="mt-1 text-[16px] leading-[24px]">{t.testo}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-[22px] text-ink-muted">
                  {t.azioni.map((az) => (
                    <li key={az}>{az}</li>
                  ))}
                </ul>
                {passata && (
                  <p className="mt-2 text-[14px] font-semibold">Se qualcosa ti è sfuggito, molte di queste cose si possono recuperare anche dopo.</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
