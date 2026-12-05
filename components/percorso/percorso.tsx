"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Fase } from "@/lib/carriere";
import {
  FASCE,
  avanzamento,
  coppieDuelli,
  domandaVisibile,
  pagine as costruisciPagine,
  rispostaValida,
  risposteVuote,
  type CarrieraPerIlPercorso,
  type Domande,
  type Fascia,
  type PrimoPasso,
  type Risposte,
  type Tappa,
  type ValoreRisposta,
} from "@/lib/percorso";
import { DomandaVista, stileScelta } from "@/components/percorso/domande";
import { Risultato, type AreaVista } from "@/components/percorso/risultato";

// Le risposte restano su questo dispositivo (localStorage) finché non le salvi con la tua email.
export const CHIAVE_PERCORSO = "csdg-percorso-v3";
type Stato = { risposte: Risposte; pagina: number; tappe: number[] };

function leggi(versione: string): Stato | null {
  try {
    const x = JSON.parse(localStorage.getItem(CHIAVE_PERCORSO) ?? "null");
    if (x && x.risposte?.versione === versione) return { tappe: [], ...x };
  } catch {}
  return null;
}
function salva(stato: Stato) {
  try {
    localStorage.setItem(CHIAVE_PERCORSO, JSON.stringify(stato));
  } catch {}
}

export type Servizi = { account: boolean; pagamento: boolean; codice?: string | null; fasciaCodice?: Fascia | null };

export function Percorso({
  domande,
  carriere,
  primiPassi,
  aree,
  servizi,
}: {
  domande: Domande;
  carriere: CarrieraPerIlPercorso[];
  primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>>;
  aree: AreaVista[];
  servizi: Servizi;
}) {
  const [risposte, setRisposte] = useState<Risposte>(() => risposteVuote(domande.versione));
  const [pagina, setPagina] = useState(0);
  const [tappe, setTappe] = useState<number[]>([]);
  const [tappa, setTappa] = useState<Tappa | null>(null);
  const [pronto, setPronto] = useState(false);
  const cima = useRef<HTMLDivElement>(null);
  const pagine = useMemo(() => costruisciPagine(domande, risposte.fascia), [domande, risposte.fascia]);

  useEffect(() => {
    const s = leggi(domande.versione);
    if (s) {
      // Con un link personale la fascia è quella dell'acquisto.
      if (servizi.fasciaCodice && s.risposte.fascia && s.risposte.fascia !== servizi.fasciaCodice) {
        setRisposte({ ...risposteVuote(domande.versione), fascia: servizi.fasciaCodice });
      } else {
        setRisposte(s.risposte);
        setPagina(s.pagina);
        setTappe(s.tappe);
      }
    } else if (servizi.fasciaCodice) {
      setRisposte((r) => ({ ...r, fascia: servizi.fasciaCodice! }));
    }
    setPronto(true);
  }, [domande.versione, servizi.fasciaCodice]);

  useEffect(() => {
    if (pronto) salva({ risposte, pagina, tappe });
  }, [risposte, pagina, tappe, pronto]);

  const p = pagine[Math.min(pagina, pagine.length - 1)];

  // Le coppie dei duelli si fissano quando si arriva alla loro pagina, così non cambiano tornando indietro.
  useEffect(() => {
    if (p.tipo === "domande" && p.domande.some((id) => id.startsWith("duello-")) && !risposte.duelli)
      setRisposte((r) => ({ ...r, duelli: coppieDuelli(domande, r) }));
  }, [p, risposte.duelli, domande]);

  const vai = (n: number) => {
    setPagina(n);
    setTappa(null);
    cima.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const imposta = (id: string, v: ValoreRisposta | undefined) =>
    setRisposte((r) => {
      const nuove = { ...r.v };
      if (v === undefined) delete nuove[id];
      else nuove[id] = v;
      return { ...r, v: nuove };
    });
  const ricomincia = () => {
    setRisposte({ ...risposteVuote(domande.versione), fascia: servizi.fasciaCodice ?? null });
    setTappe([]);
    vai(0);
  };

  if (!pronto) return <main className="min-h-[60vh]" />;

  const { fatte, totale } = avanzamento(domande, risposte);
  const percento = Math.round((fatte / totale) * 100);

  const avanti = () => {
    const prossima = pagine[pagina + 1];
    if (prossima?.tipo === "domande" && prossima.domande.some((id) => id.startsWith("duello-")) && !risposte.duelli)
      setRisposte((r) => ({ ...r, duelli: coppieDuelli(domande, r) }));
    // Lo stickman compare a ogni quarto di strada, una volta sola.
    const nuova = domande.tappe.filter((t) => percento >= t.soglia && !tappe.includes(t.soglia)).pop();
    if (nuova && p.tipo === "domande") {
      setTappe((x) => [...x, ...domande.tappe.filter((t) => t.soglia <= nuova.soglia && !x.includes(t.soglia)).map((t) => t.soglia)]);
      setTappa(nuova);
      cima.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    vai(pagina + 1);
  };

  if (p.tipo === "risultato") {
    return (
      <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-8">
        <Risultato
          domande={domande}
          risposte={risposte}
          carriere={carriere}
          primiPassi={primiPassi}
          aree={aree}
          servizi={servizi}
          onRicomincia={ricomincia}
        />
      </main>
    );
  }

  if (tappa) {
    return (
      <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-8">
        <SchermataTappa tappa={tappa} tappe={domande.tappe} percento={percento} onContinua={() => vai(pagina + 1)} />
      </main>
    );
  }

  const visibili = p.tipo === "domande" ? p.domande.map((id) => domande.domande[id]).filter((q) => domandaVisibile(risposte, q)) : [];
  const completa = p.tipo === "fascia" ? risposte.fascia != null : visibili.every((q) => rispostaValida(domande, risposte, q));
  const parte = p.tipo === "domande" ? domande.parti.find((x) => x.numero === p.parte) : null;

  return (
    <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-6">
      <div className="mx-auto max-w-2xl">
        {risposte.fascia && p.tipo === "domande" && (
          <div className="mb-6">
            <div className="flex items-baseline justify-between gap-3 text-[14px] font-bold text-ink-muted">
              <span>
                Parte {p.parte} di 4 · {parte?.nome}
              </span>
              <span className="shrink-0">
                {fatte} di {totale}
              </span>
            </div>
            <div className="relative mt-2 h-2 rounded-pill bg-line" aria-hidden>
              <div className="h-full rounded-pill bg-ink transition-all" style={{ width: `${percento}%` }} />
              {[25, 50, 75].map((s) => (
                <span
                  key={s}
                  className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-ink ${percento >= s ? "bg-highlight" : "bg-surface"}`}
                  style={{ left: `${s}%` }}
                />
              ))}
            </div>
          </div>
        )}

        {p.tipo === "fascia" && (
          <section>
            <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[40px] md:leading-[46px]">Dove sei adesso?</h1>
            <p className="mt-2 text-[18px] leading-[28px] text-ink-muted">
              Le domande cambiano in base a dove sei: cento in tutto, circa mezz&apos;ora. Il risultato ha la stessa forma per tutti.
            </p>
            <div role="radiogroup" aria-label="Dove sei adesso" className="mt-6 grid gap-3 sm:grid-cols-2">
              {FASCE.map((f) => {
                const def = domande.fasce[f];
                const scelta = risposte.fascia === f;
                const bloccata = !!servizi.fasciaCodice && servizi.fasciaCodice !== f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={scelta}
                    disabled={bloccata}
                    onClick={() => setRisposte((r) => (r.fascia === f ? r : { ...risposteVuote(domande.versione), fascia: f as Fascia }))}
                    className={`rounded-md border-2 p-5 text-left disabled:opacity-40 ${stileScelta(scelta)}`}
                  >
                    <span className="block text-[20px] font-extrabold leading-[26px]">{def.nome}</span>
                    <span className={`mt-1 block text-[16px] leading-[22px] ${scelta ? "" : "text-ink-muted"}`}>{def.descrizione}</span>
                  </button>
                );
              })}
            </div>
            {risposte.fascia && servizi.codice && (
              <p className="mt-5 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
                Stai usando un link personale. Il risultato lo potrete vedere tu e chi ha acquistato il percorso.
              </p>
            )}
            {risposte.fascia && !servizi.codice && !servizi.pagamento && (
              <p className="mt-5 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
                Il percorso è in fase di prova: per ora non si paga. Le risposte restano su questo dispositivo finché non decidi di
                salvarle.
              </p>
            )}
          </section>
        )}

        {p.tipo === "domande" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">{p.titolo}</h1>
            {p.sotto && p.domande.length > 1 && <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{p.sotto}</p>}
            {p.sotto && p.domande.length === 1 && domande.domande[p.domande[0]].tipo !== "classifica" && (
              <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{p.sotto}</p>
            )}
            <ol className="mt-5 space-y-4">
              {visibili.map((q) => (
                <DomandaVista
                  key={q.id}
                  d={domande}
                  q={q}
                  valore={risposte.v[q.id]}
                  imposta={(v) => imposta(q.id, v)}
                  fascia={risposte.fascia}
                  duelli={risposte.duelli ?? []}
                  carriere={carriere}
                  offertaMeglio={risposte.v["offerta-meglio"] as string | undefined}
                />
              ))}
            </ol>
          </section>
        )}

        <div className="mt-8 flex items-center justify-between gap-3">
          {pagina > 0 ? (
            <button
              type="button"
              onClick={() => vai(pagina - 1)}
              className="rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink"
            >
              Indietro
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            disabled={!completa}
            onClick={avanti}
            className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink disabled:cursor-not-allowed disabled:border-line disabled:bg-line disabled:text-ink-muted"
          >
            {p.tipo === "fascia" ? "Inizia" : pagine[pagina + 1]?.tipo === "risultato" ? "Vedi il tuo profilo" : "Avanti"}
          </button>
        </div>
        {!completa && p.tipo !== "fascia" && <p className="mt-3 text-right text-[14px] text-ink-muted">Rispondi a tutto per andare avanti.</p>}
      </div>
    </main>
  );
}

// L'omino guida spunta a ogni quarto di strada, sul sentiero con le sue bandierine.
function SchermataTappa({ tappa, tappe, percento, onContinua }: { tappa: Tappa; tappe: Tappa[]; percento: number; onContinua: () => void }) {
  return (
    <div className="mx-auto max-w-2xl text-center" role="status" aria-live="polite">
      <div className="relative mx-auto mt-4 max-w-md rounded-md border-2 border-ink bg-surface-raised px-6 py-5">
        <p className="text-[26px] font-extrabold leading-[32px]">{tappa.titolo}</p>
        <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{tappa.testo}</p>
        <span
          aria-hidden
          className="absolute -bottom-[11px] left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-ink bg-surface-raised"
        />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/omini/omino-guida.svg" alt="L'omino guida ti saluta dal sentiero" width={120} height={160} className="tappa-omino mx-auto mt-4 h-40 w-auto" />
      <div className="relative mx-auto mt-2 max-w-md px-4" aria-hidden>
        <div className="sentiero" />
        <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between">
          {[0, ...tappe.map((t) => t.soglia)].map((s) => (
            <span key={s} className={`h-4 w-4 rounded-pill border-2 border-ink ${percento >= s ? "bg-highlight" : "bg-surface"}`} />
          ))}
        </div>
      </div>
      <p className="mt-4 text-[15px] font-bold text-ink-muted">{Math.min(100, percento)}% del percorso</p>
      <button
        type="button"
        onClick={onContinua}
        className="mt-6 rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink"
      >
        {tappa.soglia >= 100 ? "Vedi il tuo profilo" : "Continua"}
      </button>
    </div>
  );
}
