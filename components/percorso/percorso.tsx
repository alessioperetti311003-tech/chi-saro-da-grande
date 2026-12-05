"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Fase } from "@/lib/carriere";
import {
  ORDINE_AREE,
  mancanti,
  risposteVuote,
  type CarrieraPerIlPercorso,
  type PrimoPasso,
  type Domande,
  type Risposte,
  type SlugArea,
} from "@/lib/percorso";
import { Risultato, type AreaVista } from "@/components/percorso/risultato";

// Anteprima: le risposte restano nella scheda del browser (sessionStorage) e spariscono quando la chiudi.
const CHIAVE = "csdg-percorso-anteprima";

type Pagina =
  | { tipo: "situazione" }
  | { tipo: "interessi"; ids: string[] }
  | { tipo: "coppie"; indici: number[] }
  | { tipo: "materie"; slugs: string[] }
  | { tipo: "risultato" };

const a_gruppi = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

function costruisciPagine(d: Domande): Pagina[] {
  // Le attività si alternano tra le aree, così nessuna pagina parla di una sola area.
  const perArea = ORDINE_AREE.map((a) => d.interessi.filter((q) => q.area === a));
  const alternate: string[] = [];
  for (let i = 0; i < Math.max(...perArea.map((x) => x.length)); i++)
    for (const gruppo of perArea) if (gruppo[i]) alternate.push(gruppo[i].id);
  return [
    { tipo: "situazione" },
    ...a_gruppi(alternate, 8).map((ids) => ({ tipo: "interessi" as const, ids })),
    ...a_gruppi(d.coppie.map((_, i) => i), 4).map((indici) => ({ tipo: "coppie" as const, indici })),
    ...a_gruppi(d.materie.map((m) => m.slug), 7).map((slugs) => ({ tipo: "materie" as const, slugs })),
    { tipo: "risultato" },
  ];
}

function leggi(versione: string): { risposte: Risposte; pagina: number } | null {
  try {
    const x = JSON.parse(sessionStorage.getItem(CHIAVE) ?? "null");
    if (x && x.risposte?.versione === versione) return x;
  } catch {}
  return null;
}
function salva(stato: { risposte: Risposte; pagina: number }) {
  try {
    sessionStorage.setItem(CHIAVE, JSON.stringify(stato));
  } catch {}
}

// Scala a cinque punti: cerchi con le parole agli estremi, così sta su qualsiasi schermo.
// La parola della risposta scelta compare sotto, al centro.
function Scala({
  etichetta,
  opzioni,
  valore,
  onScegli,
}: {
  etichetta: string;
  opzioni: string[];
  valore: number | undefined;
  onScegli: (v: number) => void;
}) {
  return (
    <div>
      <div role="radiogroup" aria-label={etichetta} className="flex items-center justify-between gap-2 px-1">
        {opzioni.map((o, i) => {
          const scelta = valore === i;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={scelta}
              aria-label={o}
              title={o}
              onClick={() => onScegli(i)}
              className={`h-11 w-11 shrink-0 rounded-pill border-2 ${
                scelta ? "border-ink bg-ink" : "border-line bg-surface hover:border-ink"
              }`}
            />
          );
        })}
      </div>
      <div className="mt-1.5 grid grid-cols-3 text-[13px] leading-[18px] text-ink-muted" aria-hidden>
        <span>{opzioni[0]}</span>
        <span className="text-center font-bold text-ink">{valore != null ? opzioni[valore] : ""}</span>
        <span className="text-right">{opzioni[opzioni.length - 1]}</span>
      </div>
    </div>
  );
}

function Opzioni({
  etichetta,
  opzioni,
  valore,
  onScegli,
}: {
  etichetta: string;
  opzioni: string[];
  valore: number | undefined;
  onScegli: (v: number) => void;
}) {
  return (
    <div role="radiogroup" aria-label={etichetta} className="grid grid-cols-3 gap-1.5">
      {opzioni.map((o, i) => {
        const scelta = valore === i;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={scelta}
            onClick={() => onScegli(i)}
            className={`min-h-12 rounded-sm border-2 px-1 py-1.5 text-[13px] font-bold leading-[16px] sm:text-[14px] ${
              scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface-raised text-ink hover:border-ink"
            }`}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

export function Percorso({
  domande,
  carriere,
  primiPassi,
  nomiAree,
  aree,
}: {
  domande: Domande;
  carriere: CarrieraPerIlPercorso[];
  primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>>;
  nomiAree: Record<SlugArea, string>;
  aree: AreaVista[];
}) {
  const pagine = useMemo(() => costruisciPagine(domande), [domande]);
  const [risposte, setRisposte] = useState<Risposte>(() => risposteVuote(domande.versione));
  const [pagina, setPagina] = useState(0);
  const [pronto, setPronto] = useState(false);
  const cima = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = leggi(domande.versione);
    if (s) {
      setRisposte(s.risposte);
      setPagina(Math.min(s.pagina, pagine.length - 1));
    }
    setPronto(true);
  }, [domande.versione, pagine.length]);

  useEffect(() => {
    if (pronto) salva({ risposte, pagina });
  }, [risposte, pagina, pronto]);

  const vai = (n: number) => {
    setPagina(n);
    cima.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const p = pagine[pagina];
  const m = mancanti(domande, risposte);
  const totale = 1 + domande.interessi.length + domande.coppie.length + domande.materie.length;
  const fatte = totale - (m.fase + m.interessi + m.coppie + m.materie);

  const completa =
    p.tipo === "situazione"
      ? risposte.fase != null
      : p.tipo === "interessi"
        ? p.ids.every((id) => risposte.interessi[id] != null)
        : p.tipo === "coppie"
          ? p.indici.every((i) => risposte.coppie[i] != null)
          : p.tipo === "materie"
            ? p.slugs.every((s) => s in risposte.materie && (risposte.materie[s] === null || (risposte.materie[s]!.piace >= 0 && risposte.materie[s]!.riesce >= 0)))
            : true;

  const testoDomanda = Object.fromEntries(domande.interessi.map((q) => [q.id, q.testo]));
  const valore = Object.fromEntries(domande.valori.map((v) => [v.slug, v]));
  const materia = Object.fromEntries(domande.materie.map((x) => [x.slug, x]));

  if (!pronto) return <main className="min-h-[60vh]" />;

  if (p.tipo === "risultato") {
    return (
      <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-8">
        <Risultato
          domande={domande}
          risposte={risposte}
          carriere={carriere}
          primiPassi={primiPassi}
          nomiAree={nomiAree}
          aree={aree}
          onRicomincia={() => {
            setRisposte(risposteVuote(domande.versione));
            vai(0);
          }}
        />
      </main>
    );
  }

  const sezione =
    p.tipo === "situazione" ? "Da dove parti" : p.tipo === "interessi" ? "Cosa ti piace fare" : p.tipo === "coppie" ? "Cosa conta per te" : "Le materie";

  return (
    <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <div className="flex items-baseline justify-between text-[14px] font-bold text-ink-muted">
            <span>{sezione}</span>
            <span>
              {fatte} di {totale}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-pill bg-line" aria-hidden>
            <div className="h-full rounded-pill bg-ink transition-all" style={{ width: `${(fatte / totale) * 100}%` }} />
          </div>
        </div>

        {p.tipo === "situazione" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">Dove sei adesso?</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
              Serve a mostrarti, alla fine, il primo passo giusto per te.
            </p>
            <div role="radiogroup" aria-label="Dove sei adesso" className="mt-5 space-y-2">
              {domande.situazioni.map((s) => {
                const scelta = risposte.fase === s.fase;
                return (
                  <button
                    key={s.fase}
                    type="button"
                    role="radio"
                    aria-checked={scelta}
                    onClick={() => setRisposte((r) => ({ ...r, fase: s.fase }))}
                    className={`block w-full rounded-md border-2 p-4 text-left text-[17px] font-bold ${
                      scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface-raised hover:border-ink"
                    }`}
                  >
                    {s.nome}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {p.tipo === "interessi" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">Quanto ti piacerebbe…</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">Non conta se lo sai già fare: conta quanto ti piacerebbe.</p>
            <ol className="mt-5 space-y-4">
              {p.ids.map((id) => (
                <li key={id} className="rounded-md border-2 border-line bg-surface-raised p-4">
                  <p className="mb-3 text-[17px] font-bold leading-[24px]">{testoDomanda[id]}</p>
                  <Scala
                    etichetta={testoDomanda[id]}
                    opzioni={domande.scalaInteressi}
                    valore={risposte.interessi[id] != null ? risposte.interessi[id] - 1 : undefined}
                    onScegli={(v) => setRisposte((r) => ({ ...r, interessi: { ...r.interessi, [id]: v + 1 } }))}
                  />
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.tipo === "coppie" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">Nel lavoro, per te conta di più…</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
              Contano tutte e due, lo sappiamo. Scegli quella a cui rinunceresti meno.
            </p>
            <ol className="mt-5 space-y-4">
              {p.indici.map((i) => (
                <li key={i} className="rounded-md border-2 border-line bg-surface-raised p-4">
                  <div role="radiogroup" aria-label={`Scelta ${i + 1}`} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
                    {domande.coppie[i].flatMap((_, lato) => {
                      // Il lato si alterna, così lo stesso valore non sta sempre a sinistra.
                      const v = valore[domande.coppie[i][i % 2 === 0 ? lato : 1 - lato]];
                      const scelta = risposte.coppie[i] === v.slug;
                      const bottone = (
                        <button
                          key={v.slug}
                          type="button"
                          role="radio"
                          aria-checked={scelta}
                          onClick={() => setRisposte((r) => ({ ...r, coppie: { ...r.coppie, [i]: v.slug } }))}
                          className={`min-h-16 rounded-md border-2 p-3 text-left text-[16px] font-bold leading-[22px] ${
                            scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface hover:border-ink"
                          }`}
                        >
                          {v.nome}
                        </button>
                      );
                      return lato === 0
                        ? [bottone, <span key="oppure" aria-hidden className="text-center text-[14px] font-bold text-ink-muted">oppure</span>]
                        : [bottone];
                    })}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.tipo === "materie" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">Le materie</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
              Pensa alla scuola di adesso o a quella che hai fatto. Se una materia non l&apos;hai ancora studiata, dillo.
            </p>
            <ol className="mt-5 space-y-4">
              {p.slugs.map((s) => {
                const r = risposte.materie[s];
                const nonStudiata = s in risposte.materie && r === null;
                const imposta = (campo: "piace" | "riesce", v: number) =>
                  setRisposte((x) => {
                    const attuale = x.materie[s] ?? { piace: -1, riesce: -1 };
                    return { ...x, materie: { ...x.materie, [s]: { ...attuale, [campo]: v } } };
                  });
                return (
                  <li key={s} className="rounded-md border-2 border-line bg-surface-raised p-4">
                    <p className="text-[17px] font-bold leading-[24px]">{materia[s].nome}</p>
                    {!nonStudiata && (
                      <div className="mt-3 space-y-3">
                        <div>
                          <p className="mb-1.5 text-[14px] font-bold text-ink-muted">Ti piace?</p>
                          <Opzioni
                            etichetta={`${materia[s].nome}: ti piace?`}
                            opzioni={domande.scalaPiace}
                            valore={r && r.piace >= 0 ? r.piace : undefined}
                            onScegli={(v) => imposta("piace", v)}
                          />
                        </div>
                        <div>
                          <p className="mb-1.5 text-[14px] font-bold text-ink-muted">Ti riesce?</p>
                          <Opzioni
                            etichetta={`${materia[s].nome}: ti riesce?`}
                            opzioni={domande.scalaRiesce}
                            valore={r && r.riesce >= 0 ? r.riesce : undefined}
                            onScegli={(v) => imposta("riesce", v)}
                          />
                        </div>
                      </div>
                    )}
                    <label className="mt-3 flex items-center gap-2 text-[15px] text-ink-muted">
                      <input
                        type="checkbox"
                        checked={nonStudiata}
                        onChange={(e) => {
                          const segna = e.target.checked;
                          setRisposte((x) => {
                            const materie = { ...x.materie };
                            if (segna) materie[s] = null;
                            else delete materie[s];
                            return { ...x, materie };
                          });
                        }}
                        className="h-5 w-5 accent-[var(--color-ink)]"
                      />
                      Non l&apos;ho ancora studiata
                    </label>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          {pagina > 0 ? (
            <button type="button" onClick={() => vai(pagina - 1)} className="rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink">
              Indietro
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            disabled={!completa}
            onClick={() => vai(pagina + 1)}
            className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink disabled:cursor-not-allowed disabled:border-line disabled:bg-line disabled:text-ink-muted"
          >
            {pagine[pagina + 1]?.tipo === "risultato" ? "Vedi il tuo profilo" : "Avanti"}
          </button>
        </div>
        {!completa && <p className="mt-3 text-right text-[14px] text-ink-muted">Rispondi a tutto per andare avanti.</p>}
      </div>
    </main>
  );
}
