"use client";

import { useMemo } from "react";
import type { Fase } from "@/lib/carriere";
import {
  abbinamenti,
  profilo,
  type CarrieraPerIlPercorso,
  type PrimoPasso,
  type Domande,
  type Risposte,
  type SlugArea,
} from "@/lib/percorso";

export type AreaVista = { slug: string; nome: string; descrizione: string; sfondo: string; testo: string; bordo: string };

const SITUAZIONE: Record<Fase, string> = {
  medie: "Da dove sei, alle medie",
  superiori: "Da dove sei, alle superiori",
  formazione: "Da dove sei, dopo il diploma",
  lavoro: "Da dove sei, se lavori o cambi strada",
};

export function Risultato({
  domande,
  risposte,
  carriere,
  primiPassi,
  nomiAree,
  aree,
  onRicomincia,
}: {
  domande: Domande;
  risposte: Risposte;
  carriere: CarrieraPerIlPercorso[];
  primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>>;
  nomiAree: Record<SlugArea, string>;
  aree: AreaVista[];
  onRicomincia: () => void;
}) {
  const p = useMemo(() => profilo(domande, risposte), [domande, risposte]);
  const lista = useMemo(() => abbinamenti(domande, risposte, carriere, nomiAree), [domande, risposte, carriere, nomiAree]);
  const area = Object.fromEntries(aree.map((a) => [a.slug, a]));
  const valore = Object.fromEntries(domande.valori.map((v) => [v.slug, v]));
  const materia = Object.fromEntries(domande.materie.map((m) => [m.slug, m]));
  const [prima, seconda] = p.aree;
  // Profilo «aperto»: tra l'area più alta e la più bassa ci sono meno di 10 punti.
  const aperto = p.aree[0].punteggio - p.aree[p.aree.length - 1].punteggio < 10;
  const valoriForti = p.valori.filter((v) => v.scelte >= 3).slice(0, 3);
  const valoriPrimi = valoriForti.length ? valoriForti : p.valori.slice(0, 2);
  const ultimo = p.valori[p.valori.length - 1];
  const materieForti = p.materie.filter((m) => m.piace === 2).slice(0, 4);
  const fase = risposte.fase;

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il tuo profilo di orientamento</p>
      {aperto ? (
        <>
          <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
            Il tuo profilo è <span className="evidenzia">aperto</span>
          </h1>
          <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
            Le sei aree ti interessano in modo simile. Succede spesso, e vuol dire che hai tante strade possibili. Per
            questo le carriere qui sotto partono soprattutto da cosa conta per te e dalle materie. È una fotografia di
            oggi: con il tempo può cambiare.
          </p>
        </>
      ) : (
        <>
          <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
            Ti piace soprattutto <span className="evidenzia">{area[prima.area].nome.toLowerCase()}</span>
          </h1>
          <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
            {area[prima.area].descrizione} Subito dopo viene {area[seconda.area].nome.toLowerCase()}. È una fotografia
            di oggi: con il tempo può cambiare, ed è normale.
          </p>
        </>
      )}

      <section className="mt-8" aria-labelledby="titolo-aree">
        <h2 id="titolo-aree" className="text-[22px] font-extrabold">Le sei aree</h2>
        <ul className="mt-4 space-y-3">
          {p.aree.map((a, i) => (
            <li key={a.area}>
              <div className="flex items-baseline justify-between text-[16px]">
                <span className={i < 2 && !aperto ? "font-extrabold" : "font-bold text-ink-muted"}>{area[a.area].nome}</span>
                <span className="text-[14px] text-ink-muted">{a.punteggio}/100</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-pill bg-line" aria-hidden>
                <div className={`h-full rounded-pill ${area[a.area].sfondo}`} style={{ width: `${Math.max(4, a.punteggio)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="titolo-valori">
        <h2 id="titolo-valori" className="text-[22px] font-extrabold">Cosa conta per te nel lavoro</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {valoriPrimi.map((v) => (
            <li key={v.slug} className="rounded-pill border-2 border-ink bg-surface-raised px-4 py-1.5 text-[15px] font-bold">
              {valore[v.slug].nome}
            </li>
          ))}
        </ul>
        {ultimo && ultimo.scelte <= 1 && (
          <p className="mt-3 text-[16px] leading-[24px] text-ink-muted">
            Per ora conta meno: {valore[ultimo.slug].nome.charAt(0).toLowerCase() + valore[ultimo.slug].nome.slice(1)}.
          </p>
        )}
      </section>

      {materieForti.length > 0 && (
        <section className="mt-10" aria-labelledby="titolo-materie">
          <h2 id="titolo-materie" className="text-[22px] font-extrabold">Le materie che ti piacciono</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {materieForti.map((m) => (
              <li key={m.slug} className="rounded-pill border-2 border-line bg-surface-raised px-4 py-1.5 text-[15px] font-bold">
                {materia[m.slug].nome.split(":")[0]}
                {m.riesce === 2 && <span className="font-normal text-ink-muted"> · ti riesce bene</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-10" aria-labelledby="titolo-carriere">
        <h2 id="titolo-carriere" className="text-[22px] font-extrabold">Le carriere che ti somigliano</h2>
        <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
          Sono punti di partenza da esplorare, non una lista da seguire. Ne trovi altre nel{" "}
          <a href="/carriere" className="font-bold text-ink underline">catalogo</a>.
        </p>
        <ol className="mt-5 space-y-4">
          {lista.map(({ carriera, livello, perche }) => {
            const passo = fase ? primiPassi[carriera.slug]?.[fase] : undefined;
            return (
              <li key={carriera.slug} className="rounded-md border-2 border-line bg-surface-raised p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[20px] font-extrabold leading-[26px]">{carriera.nome}</h3>
                  <span className="rounded-pill border-2 border-line px-3 py-0.5 text-[13px] font-bold text-ink-muted">
                    {livello === "vicina" ? "Ti somiglia" : "Da esplorare"}
                  </span>
                </div>
                <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{carriera.inBreve}</p>
                {perche.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[15px] leading-[22px]">
                    {perche.map((x) => (
                      <li key={x} className="flex gap-2">
                        <span aria-hidden className="font-extrabold">·</span>
                        {x}
                      </li>
                    ))}
                  </ul>
                )}
                {passo && fase && (
                  <div className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4">
                    <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{SITUAZIONE[fase]}</p>
                    <p className="mt-1 text-[16px] font-bold leading-[24px]">{passo.titolo}</p>
                    <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{passo.testo}</p>
                  </div>
                )}
                <a
                  href={`/carriere/${carriera.slug}${carriera.scheda ? "#percorso" : ""}`}
                  className="mt-4 inline-block text-[16px] font-extrabold underline"
                >
                  {carriera.scheda ? "Apri la scheda e il percorso" : "Apri la carriera"}
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-10 rounded-md border-2 border-line bg-surface-raised p-5" aria-labelledby="titolo-adesso">
        <h2 id="titolo-adesso" className="text-[22px] font-extrabold">E adesso?</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[24px] text-ink-muted">
          <li>Apri due o tre schede e leggi la giornata tipo: ti ci vedi?</li>
          <li>Parlane con qualcuno che fa uno di questi lavori, o con chi ti conosce bene.</li>
          <li>Rifai il percorso tra qualche mese: vedrai cosa è cambiato.</li>
        </ul>
      </section>

      <div className="mt-8">
        <button
          type="button"
          onClick={onRicomincia}
          className="rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink"
        >
          Ricomincia da capo
        </button>
      </div>
    </div>
  );
}
