"use client";

import { useState } from "react";

type Fase = "medie" | "superiori" | "formazione" | "lavoro";
type Tappa = { fase: Fase; titolo: string; testo: string; azioni: string[] };
type CambioStrada = { riparteDa: Fase; testo: string; azioni: string[] };

const ORDINE: Fase[] = ["medie", "superiori", "formazione", "lavoro"];
const ETICHETTA_FASE: Record<Fase, string> = {
  medie: "Alle medie",
  superiori: "Alle superiori",
  formazione: "Dopo il diploma",
  lavoro: "Dopo gli studi",
};

type Situazione = { id: string; etichetta: string; fase: Fase | "cambio" };
const SITUAZIONI: Situazione[] = [
  { id: "medie", etichetta: "Sono alle medie", fase: "medie" },
  { id: "superiori", etichetta: "Sono alle superiori", fase: "superiori" },
  { id: "formazione", etichetta: "Ho il diploma o sto studiando", fase: "formazione" },
  { id: "lavoro", etichetta: "Ho finito di studiare o lavoro", fase: "lavoro" },
  { id: "cambio", etichetta: "Voglio cambiare strada", fase: "cambio" },
];

function Bandierina() {
  return (
    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
      <path d="M4 14V2h8l-2 3 2 3H4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

function SeCambiStrada({ cambio, inEvidenza }: { cambio: CambioStrada; inEvidenza: boolean }) {
  return (
    <div className={`rounded-md border-2 p-5 ${inEvidenza ? "border-ink bg-surface-raised" : "border-dashed border-ink-muted"}`}>
      <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Se cambi strada</p>
      <p className="mt-1 text-[17px] leading-[26px]">{cambio.testo}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-[22px] text-ink-muted">
        {cambio.azioni.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <p className="mt-3 text-[14px] font-semibold">Riparti dalla tappa «{ETICHETTA_FASE[cambio.riparteDa]}».</p>
    </div>
  );
}

// Mostra il percorso dalla meta a dove sei adesso. Non conta l'età: conta da dove parti.
// La scelta resta nella pagina: non viene salvata né inviata da nessuna parte.
export function PercorsoARitroso({ meta, tappe, cambio }: { meta: string; tappe: Tappa[]; cambio: CambioStrada }) {
  const [scelta, setScelta] = useState<string | null>(null);
  const situazione = SITUAZIONI.find((x) => x.id === scelta) ?? null;
  const cambiaStrada = situazione?.fase === "cambio";
  const faseAttuale: Fase | null = situazione ? (cambiaStrada ? cambio.riparteDa : (situazione.fase as Fase)) : null;
  const indiceAttuale = faseAttuale ? ORDINE.indexOf(faseAttuale) : -1;
  const ordinate = [...tappe].sort((x, y) => ORDINE.indexOf(y.fase) - ORDINE.indexOf(x.fase));
  const davanti = faseAttuale ? ordinate.filter((t) => ORDINE.indexOf(t.fase) >= indiceAttuale).length : ordinate.length;

  return (
    <div>
      <fieldset>
        <legend className="text-[17px] font-bold">Dove sei adesso?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {SITUAZIONI.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={scelta === x.id}
              onClick={() => setScelta(scelta === x.id ? null : x.id)}
              className={`rounded-pill border-2 px-3.5 py-1.5 text-[15px] font-bold ${scelta === x.id ? "border-ink bg-ink text-on-dark" : "border-line bg-surface-raised hover:border-ink"}`}
            >
              {x.etichetta}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[15px] text-ink-muted" aria-live="polite">
          {situazione === null
            ? "Fuori corso, in pausa o al secondo tentativo vale lo stesso: qui non conta l'età, conta da dove parti."
            : `Da qui alla meta: ${davanti === 1 ? "1 tappa" : `${davanti} tappe`}.`}
        </p>
      </fieldset>

      {cambiaStrada && (
        <div className="mt-6">
          <SeCambiStrada cambio={cambio} inEvidenza />
        </div>
      )}

      <ol className="relative mt-6">
        <li className="relative pb-6 pl-10">
          <span className="absolute left-0 top-0.5 flex h-7 w-7 items-center justify-center rounded-pill border-2 border-ink bg-highlight" aria-hidden="true">
            <Bandierina />
          </span>
          <span className="absolute bottom-0 left-[13px] top-8 border-l-[3px] border-dashed border-ink" aria-hidden="true" />
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">La meta</p>
          <p className="text-[22px] font-extrabold leading-[28px]">
            <span className="evidenzia">{meta}</span>
          </p>
        </li>

        {ordinate.map((t, i) => {
          const indice = ORDINE.indexOf(t.fase);
          const qui = faseAttuale === t.fase;
          const passata = faseAttuale !== null && indice < indiceAttuale;
          const ultima = i === ordinate.length - 1;
          return (
            <li key={t.fase} className="relative pb-6 pl-10">
              <span
                className={`absolute left-[5px] top-1.5 h-4 w-4 rounded-pill border-2 border-ink ${qui ? "bg-ink" : "bg-surface"}`}
                aria-hidden="true"
              />
              {!ultima && <span className="absolute bottom-0 left-[13px] top-7 border-l-[3px] border-dashed border-line" aria-hidden="true" />}
              <div className={`rounded-md border-2 bg-surface-raised p-4 ${qui ? "border-ink" : "border-line"} ${passata ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{ETICHETTA_FASE[t.fase]}</p>
                  {qui && (
                    <span className="rounded-pill bg-ink px-2.5 py-0.5 text-[12px] font-bold text-on-dark">
                      {cambiaStrada ? "Riparti da qui" : "Sei qui"}
                    </span>
                  )}
                  {passata && <span className="rounded-pill border-2 border-line px-2.5 py-0.5 text-[12px] font-bold">Alle tue spalle</span>}
                </div>
                <h3 className="mt-1 text-[19px] font-extrabold leading-[25px]">{t.titolo}</h3>
                <p className="mt-1 text-[16px] leading-[24px]">{t.testo}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] leading-[22px] text-ink-muted">
                  {t.azioni.map((az) => (
                    <li key={az}>{az}</li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ol>

      {!cambiaStrada && <SeCambiStrada cambio={cambio} inEvidenza={false} />}
    </div>
  );
}
