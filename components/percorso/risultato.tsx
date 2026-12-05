"use client";

import { useMemo } from "react";
import type { Fase } from "@/lib/carriere";
import {
  calcola,
  minuscola,
  type Abbinamento,
  type CarrieraPerIlPercorso,
  type Domande,
  type Fascia,
  type PrimoPasso,
  type Risposte,
  type SlugArea,
} from "@/lib/percorso";

export type AreaVista = { slug: string; nome: string; descrizione: string; sfondo: string; testo: string; bordo: string };

const PASSO: Record<Fase, string> = {
  medie: "Il primo passo, dalle medie",
  superiori: "Il primo passo, dalle superiori",
  formazione: "Il primo passo, dopo il diploma",
  lavoro: "Il primo passo, se lavori o cambi strada",
};

const ADESSO: Record<Fascia, string[]> = {
  medie: [
    "Apri le schede delle prime tre: la tappa delle superiori ti dice quali scuole portano lì.",
    "Vai agli open day delle scuole che ti incuriosiscono, con queste carriere in mente.",
    "Parlane in famiglia: è un punto di partenza, non una decisione già presa.",
  ],
  superiori: [
    "Apri le schede delle prime tre e guarda cosa si fa dopo il diploma.",
    "Cerca gli open day di università e ITS Academy per quei percorsi.",
    "Chiedi a chi fa quei lavori com'è davvero la loro giornata.",
  ],
  universita: [
    "Apri le schede e guarda cosa serve dopo la laurea: tirocini, abilitazioni, esami.",
    "Cerca un tirocinio o un progetto che ti faccia provare una di queste strade.",
    "Scrivi a qualcuno che fa quel lavoro: una chiacchierata vale più di molte ricerche.",
  ],
  lavoro: [
    "Nelle schede, guarda la parte «Se cambi strada»: dice cosa si può riconoscere di quello che sai.",
    "Scegli una strada da provare in piccolo: un corso breve, un progetto, un incontro.",
    "Parla con chi ha fatto un cambio simile al tuo.",
  ],
};

function Pallini({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Quanto ti somiglia: ${n} su 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-pill border-2 border-ink ${i <= n ? "bg-ink" : "bg-transparent"}`} />
      ))}
    </span>
  );
}

function Perche({ a }: { a: Abbinamento }) {
  return (
    <>
      {a.perche.length > 0 && (
        <ul className="mt-3 space-y-1 text-[15px] leading-[22px]">
          {a.perche.map((x) => (
            <li key={x} className="flex gap-2">
              <span aria-hidden className="font-extrabold">
                ·
              </span>
              {x}
            </li>
          ))}
        </ul>
      )}
      {a.avviso && <p className="mt-3 text-[15px] leading-[22px] text-ink-muted">{a.avviso}</p>}
    </>
  );
}

export function Risultato({
  domande,
  risposte,
  carriere,
  primiPassi,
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
  const ris = useMemo(() => calcola(domande, risposte, carriere), [domande, risposte, carriere]);
  const fascia = risposte.fascia ?? "superiori";
  const fase = domande.fasce[fascia].fase;
  const area = Object.fromEntries(aree.map((a) => [a.slug, a]));
  const scala = Object.fromEntries(domande.scale.map((s) => [s.slug, s]));
  const valore = Object.fromEntries(domande.valori.map((v) => [v.slug, v]));
  const nomeMateria = Object.fromEntries(domande.materie.map((m) => [m.slug, m.nome]));
  const nomeCompetenza = Object.fromEntries(domande.competenze.map((c) => [c.slug, c.nome]));
  const p = ris.profilo;
  const [uno, due, tre] = ris.prime;
  // A pari punteggio, il titolo nomina l'interesse che guida la prima carriera, così titolo ed elenco vanno d'accordo.
  const pariMerito = p.scale.filter((s) => s.punteggio >= p.scale[0].punteggio - 4).map((s) => s.slug);
  const primoInteresse = scala[uno.carriera.interessi.find((s) => pariMerito.includes(s)) ?? p.scale[0].slug];
  const valoriForti = p.valori.filter((v) => v.scelte >= 2).slice(0, 3);
  const ultimo = p.valori[p.valori.length - 1];
  const adulto = fascia === "universita" || fascia === "lavoro";

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il tuo profilo di orientamento</p>
      {p.aperto ? (
        <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
          Il tuo profilo è <span className="evidenzia">aperto</span>
        </h1>
      ) : (
        <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
          Ti piace soprattutto <span className="evidenzia">{minuscola(primoInteresse.nome)}</span>
        </h1>
      )}
      <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
        {p.aperto
          ? "Gli interessi sono simili tra loro: hai tante strade possibili, e il risultato si appoggia di più su valori e "
          : `Le carriere più vicine a te: ${uno.carriera.nome}, ${due.carriera.nome} e ${tre.carriera.nome}. `}
        {p.aperto ? (adulto ? "competenze." : "materie.") : "È una fotografia di oggi: con il tempo può cambiare, ed è normale."}
      </p>

      {p.spareggio && (
        <p className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
          Avevi dato punteggi molto simili a quasi tutte le attività. Per distinguere abbiamo usato quelle che hai scelto
          nell&apos;ultima domanda sugli interessi: se vuoi un risultato più preciso, rifai il percorso pensando a quanto ti
          piacerebbe davvero ogni attività.
        </p>
      )}

      <section className="mt-8" aria-labelledby="titolo-prime">
        <h2 id="titolo-prime" className="text-[24px] font-extrabold">
          Le tre più vicine
        </h2>
        <ol className="mt-4 space-y-4">
          {ris.prime.map((a) => {
            const passo = primiPassi[a.carriera.slug]?.[fase];
            return (
              <li key={a.carriera.slug} className="rounded-md border-2 border-ink bg-surface-raised p-5">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-ink text-[20px] font-extrabold text-on-dark">
                    {a.posizione}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[22px] font-extrabold leading-[28px]">{a.carriera.nome}</h3>
                    <div className="mt-1 flex items-center gap-2 text-[13px] font-bold text-ink-muted">
                      <Pallini n={a.pallini} /> Quanto ti somiglia
                    </div>
                    <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">{a.carriera.inBreve}</p>
                    <Perche a={a} />
                    {passo && (
                      <div className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4">
                        <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{PASSO[fase]}</p>
                        <p className="mt-1 text-[16px] font-bold leading-[24px]">{passo.titolo}</p>
                        <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{passo.testo}</p>
                      </div>
                    )}
                    <a
                      href={`/carriere/${a.carriera.slug}${a.carriera.scheda ? "#percorso" : ""}`}
                      className="mt-4 inline-block text-[16px] font-extrabold underline"
                    >
                      {a.carriera.scheda ? "Apri la scheda e il percorso" : "Apri la carriera"}
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {ris.idea && (
        <section className="mt-10" aria-labelledby="titolo-idea">
          <h2 id="titolo-idea" className="text-[24px] font-extrabold">
            La carriera a cui pensavi
          </h2>
          <div className="mt-4 rounded-md border-2 border-line bg-surface-raised p-5">
            <h3 className="text-[20px] font-extrabold">{ris.idea.carriera.nome}</h3>
            <p className="mt-1 text-[16px] leading-[24px]">
              {ris.idea.posizione <= 3
                ? "È tra le tre più vicine a te."
                : `È al ${ris.idea.posizione}° posto su ${ris.tutte.length}.`}{" "}
              <span className="text-ink-muted">
                {ris.idea.posizione <= 20
                  ? "Le tue risposte vanno nella stessa direzione."
                  : "Le tue risposte oggi puntano altrove: vale la pena capire che cosa ti attira di questo lavoro."}
              </span>
            </p>
            <Perche a={ris.idea} />
            <a href={`/carriere/${ris.idea.carriera.slug}`} className="mt-4 inline-block text-[16px] font-extrabold underline">
              Apri la carriera
            </a>
          </div>
        </section>
      )}

      <section className="mt-10" aria-labelledby="titolo-strade">
        <h2 id="titolo-strade" className="text-[24px] font-extrabold">
          Altre strade vicine
        </h2>
        <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
          Raggruppate per quello che le accomuna, in ordine. Ne trovi altre nel{" "}
          <a href="/carriere" className="font-bold text-ink underline">
            catalogo
          </a>
          .
        </p>
        <div className="mt-4 space-y-5">
          {ris.strade.map((s) => (
            <div key={s.scala} className="rounded-md border-2 border-line bg-surface-raised p-5">
              <h3 className="text-[18px] font-extrabold">{scala[s.scala].nome}</h3>
              <ol className="mt-3 divide-y-2 divide-line">
                {s.carriere.map((a) => (
                  <li key={a.carriera.slug} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="w-8 shrink-0 text-[16px] font-extrabold text-ink-muted">{a.posizione}.</span>
                    <div className="min-w-0 flex-1">
                      <a href={`/carriere/${a.carriera.slug}`} className="text-[17px] font-extrabold underline">
                        {a.carriera.nome}
                      </a>
                      <p className="mt-0.5 text-[15px] leading-[22px] text-ink-muted">{a.carriera.inBreve}</p>
                      {a.avviso && <p className="mt-1 text-[14px] leading-[20px] text-ink-muted">{a.avviso}</p>}
                    </div>
                    <Pallini n={a.pallini} />
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10" aria-labelledby="titolo-interessi">
        <h2 id="titolo-interessi" className="text-[24px] font-extrabold">
          I tuoi interessi più forti
        </h2>
        <ul className="mt-4 space-y-3">
          {p.scale.slice(0, 6).map((s) => {
            const a = area[scala[s.slug].area];
            return (
              <li key={s.slug}>
                <div className="flex items-baseline justify-between text-[16px]">
                  <span className="font-bold">{scala[s.slug].nome}</span>
                  <span className="text-[14px] text-ink-muted">{s.punteggio}/100</span>
                </div>
                <div className="mt-1 h-3 overflow-hidden rounded-pill bg-line" aria-hidden>
                  <div className={`h-full rounded-pill ${a.sfondo}`} style={{ width: `${Math.max(4, s.punteggio)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
        <h3 className="mt-8 text-[18px] font-extrabold">Le sei aree</h3>
        <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
          {p.aree.map((a) => (
            <li key={a.area} className="text-[15px]">
              <div className="flex items-baseline justify-between">
                <span className="font-bold">{area[a.area].nome}</span>
                <span className="text-[13px] text-ink-muted">{a.punteggio}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-pill bg-line" aria-hidden>
                <div className={`h-full rounded-pill ${area[a.area].sfondo}`} style={{ width: `${Math.max(4, a.punteggio)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10" aria-labelledby="titolo-valori">
        <h2 id="titolo-valori" className="text-[24px] font-extrabold">
          Cosa conta per te nel lavoro
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {(valoriForti.length ? valoriForti : p.valori.slice(0, 2)).map((v) => (
            <li key={v.slug} className="rounded-pill border-2 border-ink bg-surface-raised px-4 py-1.5 text-[15px] font-bold">
              {valore[v.slug].nome}
            </li>
          ))}
        </ul>
        {ultimo && ultimo.scelte === 0 && (
          <p className="mt-3 text-[16px] leading-[24px] text-ink-muted">Per ora conta meno: {minuscola(valore[ultimo.slug].nome)}.</p>
        )}
      </section>

      {adulto
        ? p.competenze.filter((c) => c.voto >= 4).length > 0 && (
            <section className="mt-10" aria-labelledby="titolo-competenze">
              <h2 id="titolo-competenze" className="text-[24px] font-extrabold">
                Quello che sai fare meglio
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.competenze
                  .filter((c) => c.voto >= 4)
                  .slice(0, 4)
                  .map((c) => (
                    <li key={c.slug} className="rounded-pill border-2 border-line bg-surface-raised px-4 py-1.5 text-[15px] font-bold">
                      {nomeCompetenza[c.slug]}
                    </li>
                  ))}
              </ul>
            </section>
          )
        : p.materie.filter((m) => m.piace >= 1.5).length > 0 && (
            <section className="mt-10" aria-labelledby="titolo-materie">
              <h2 id="titolo-materie" className="text-[24px] font-extrabold">
                Le materie che ti piacciono
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.materie
                  .filter((m) => m.piace >= 1.5)
                  .slice(0, 4)
                  .map((m) => (
                    <li key={m.slug} className="rounded-pill border-2 border-line bg-surface-raised px-4 py-1.5 text-[15px] font-bold">
                      {nomeMateria[m.slug]}
                      {m.riesce >= 1.5 && <span className="font-normal text-ink-muted"> · ti riesce bene</span>}
                    </li>
                  ))}
              </ul>
            </section>
          )}

      <section className="mt-10 rounded-md border-2 border-line bg-surface-raised p-5" aria-labelledby="titolo-adesso">
        <h2 id="titolo-adesso" className="text-[22px] font-extrabold">
          E adesso?
        </h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[24px] text-ink-muted">
          {ADESSO[fascia].map((x) => (
            <li key={x}>{x}</li>
          ))}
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
