"use client";

// Il questionario: fascia, quattro parti con una tappa alla fine di ognuna, poi il profilo.
// Risposte e calcolo restano nel browser: al server non arriva niente.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Fase } from "@/lib/carriere";
import {
  FASCE,
  avanzamento,
  calcola,
  coppieDuelli,
  domandaVisibile,
  pagine as costruisciPagine,
  primeCinque,
  prossimeSfide,
  rispostaValida,
  risposteVuote,
  type CarrieraPerIlPercorso,
  type Domande,
  type Fascia,
  type Pagina,
  type PrimoPasso,
  type Risposte,
  type Tappa,
  type ValoreRisposta,
} from "@/lib/percorso";
import { DomandaVista, stileScelta } from "@/components/percorso/domande";
import { Risultato, type AreaVista } from "@/components/percorso/risultato";
import { reportParti } from "@/lib/report";
import { nuovoId, profiliSalvati, salvaProfilo } from "@/lib/dispositivo";
import { evento } from "@/lib/consenso";
import { Illustrazione } from "@/components/ui";
import { AVVERTENZA_QUESTIONARIO } from "@/lib/avvertenza";

// Le risposte in corso, per fermarsi e riprendere.
const CHIAVE_PERCORSO = "csdg-questionario-v4";
type Stato = { risposte: Risposte; pagina: number; tappe: number[] };

function leggi(chiave: string, versione: string): Stato | null {
  try {
    const x = JSON.parse(localStorage.getItem(chiave) ?? "null");
    if (x && x.risposte?.versione === versione) return { risposte: x.risposte, pagina: x.pagina ?? 0, tappe: x.tappe ?? [] };
  } catch {}
  return null;
}
function scrivi(chiave: string, valore: unknown) {
  try {
    if (valore == null) localStorage.removeItem(chiave);
    else localStorage.setItem(chiave, JSON.stringify(valore));
  } catch {}
}

const serveSfida = (p: Pagina, r: Risposte) =>
  p.tipo === "domande" && p.domande.some((id) => id.startsWith("sfida-") && Number(id.split("-")[1]) >= (r.sfide?.coppie.length ?? 0));

export function Percorso({
  domande,
  carriere,
  primiPassi,
  aree,
}: {
  domande: Domande;
  carriere: CarrieraPerIlPercorso[];
  primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>>;
  aree: AreaVista[];
}) {
  const [risposte, setRisposte] = useState<Risposte>(() => risposteVuote(domande.versione));
  const [pagina, setPagina] = useState(0);
  const [tappe, setTappe] = useState<number[]>([]);
  const [tappa, setTappa] = useState<Tappa | null>(null);
  const [giaFatto, setGiaFatto] = useState(false);
  const [nonSalvato, setNonSalvato] = useState(false);
  const [pronto, setPronto] = useState(false);
  const salvato = useRef(false);
  const cima = useRef<HTMLDivElement>(null);
  const pagine = useMemo(() => costruisciPagine(domande, risposte.fascia), [domande, risposte.fascia]);

  useEffect(() => {
    const s = leggi(CHIAVE_PERCORSO, domande.versione);
    if (s) {
      setRisposte(s.risposte);
      setPagina(s.pagina);
      setTappe(s.tappe);
    }
    setGiaFatto(profiliSalvati().length > 0);
    setPronto(true);
  }, [domande.versione]);

  useEffect(() => {
    if (pronto && !salvato.current) scrivi(CHIAVE_PERCORSO, { risposte, pagina, tappe });
  }, [risposte, pagina, tappe, pronto]);

  const p = pagine[Math.min(pagina, pagine.length - 1)];

  // Coppie dei duelli: si fissano quando si arriva alla loro pagina, così non cambiano tornando indietro.
  useEffect(() => {
    if (p.tipo !== "domande") return;
    if (p.domande.some((id) => id.startsWith("duello-")) && !risposte.duelli) setRisposte((r) => ({ ...r, duelli: coppieDuelli(domande, r) }));
    if (serveSfida(p, risposte)) {
      const nuove = prossimeSfide(domande, risposte, carriere);
      if (nuove.coppie.length > (risposte.sfide?.coppie.length ?? 0)) setRisposte((r) => ({ ...r, sfide: nuove }));
    }
  }, [p, risposte, domande, carriere]);

  // Finito: il profilo si salva su questo dispositivo e si apre la sua pagina. Se il browser non lo permette, si vede qui.
  useEffect(() => {
    if (!pronto || p.tipo !== "risultato" || salvato.current || !risposte.fascia) return;
    const id = nuovoId();
    const ok = salvaProfilo({
      id,
      creato: new Date().toISOString(),
      fascia: risposte.fascia,
      versione: domande.versione,
      carriere: primeCinque(calcola(domande, risposte, carriere)),
      risposte,
    });
    if (!ok) {
      setNonSalvato(true);
      return;
    }
    salvato.current = true;
    scrivi(CHIAVE_PERCORSO, null);
    const misura = evento("Questionario finito", { fascia: risposte.fascia });
    void Promise.race([misura, new Promise((r) => setTimeout(r, 400))]).finally(() => window.location.replace(`/profilo/aperto?p=${id}`));
  }, [p, pronto, risposte, domande, carriere]);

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
      // La stessa offerta non può essere la migliore e la peggiore: se la scelta cambia, la seconda si rifà.
      if (id === "offerta-meglio" && nuove["offerta-peggio"] === v) delete nuove["offerta-peggio"];
      return { ...r, v: nuove };
    });
  const ricomincia = () => {
    setRisposte(risposteVuote(domande.versione));
    setTappe([]);
    setNonSalvato(false);
    vai(0);
  };

  if (!pronto) return <main className="min-h-[60vh]" />;

  const { fatte, totale } = avanzamento(domande, risposte);
  const percento = Math.round((fatte / totale) * 100);

  // La tappa compare alla fine di ogni parte: 25, 50, 75 e 100%.
  const avanti = () => {
    const prossima = pagine[pagina + 1];
    if (p.tipo === "fascia") void evento("Questionario iniziato", { fascia: risposte.fascia ?? "" });
    if (p.tipo === "domande") {
      const fine = !prossima || prossima.tipo !== "domande" || prossima.parte !== p.parte;
      const soglia = p.parte * 25;
      const t = domande.tappe.find((x) => x.soglia === soglia);
      if (fine && t && !tappe.includes(soglia)) {
        setTappe((x) => [...x, soglia]);
        setTappa(t);
        cima.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    vai(pagina + 1);
  };

  if (p.tipo === "risultato") {
    if (!nonSalvato) {
      return (
        <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-12">
          <h1 className="text-center text-[28px] font-extrabold" aria-live="polite">
            Sto preparando il tuo profilo…
          </h1>
        </main>
      );
    }
    const ris = calcola(domande, risposte, carriere);
    return (
      <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-8">
        <p className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-4 text-[16px] leading-[24px]" role="note">
          Questo browser non ci lascia salvare il profilo, forse perché stai navigando in modo privato. Prima di chiudere la pagina, scarica il PDF o copia il
          link personale.
        </p>
        <Risultato
          domande={domande}
          risposte={risposte}
          fascia={risposte.fascia ?? "superiori"}
          ris={ris}
          report={reportParti(domande, risposte, ris)}
          primiPassi={primiPassi}
          aree={aree}
          onRicomincia={ricomincia}
        />
      </main>
    );
  }

  if (tappa) {
    return (
      <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-8">
        <SchermataTappa tappa={tappa} tappe={domande.tappe} onContinua={() => vai(pagina + 1)} />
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
            <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-2 overflow-hidden rounded-pill bg-line">
                  <div
                    className="h-full rounded-pill bg-ink transition-all"
                    style={{ width: `${n < p.parte ? 100 : n > p.parte ? 0 : Math.min(100, Math.max(0, (percento - (n - 1) * 25) * 4))}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {p.tipo === "fascia" && (
          <section>
            <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[40px] md:leading-[46px]">Dove sei adesso?</h1>
            <p className="mt-2 text-[18px] leading-[28px] text-ink-muted">
              L&apos;ultima parte delle domande cambia in base a dove sei. Il profilo finale ha la stessa forma per tutti. È tutto gratis e non serve registrarsi.
            </p>
            <p className="mt-4 rounded-md border-2 border-ink bg-surface-raised p-4 text-[16px] leading-[24px]">{AVVERTENZA_QUESTIONARIO}</p>
            <p className="mt-4 text-[15px] leading-[23px] text-ink-muted">
              Le risposte restano su questo dispositivo: ti puoi fermare e riprendere da qui.{" "}
              {giaFatto && (
                <a href="/profilo" className="font-bold text-ink underline">
                  Hai già un profilo salvato: riaprilo
                </a>
              )}
            </p>
            <div role="radiogroup" aria-label="Dove sei adesso" className="mt-6 grid gap-3 sm:grid-cols-2">
              {FASCE.map((f) => {
                const def = domande.fasce[f];
                const scelta = risposte.fascia === f;
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={scelta}
                    onClick={() => setRisposte((r) => (r.fascia === f ? r : { ...risposteVuote(domande.versione), fascia: f as Fascia }))}
                    className={`rounded-md border-2 p-5 text-left ${stileScelta(scelta)}`}
                  >
                    <span className="block text-[20px] font-extrabold leading-[26px]">{def.nome}</span>
                    <span className={`mt-1 block text-[16px] leading-[22px] ${scelta ? "" : "text-ink-muted"}`}>{def.descrizione}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {p.tipo === "domande" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">{p.titolo}</h1>
            {p.sotto && !(p.domande.length === 1 && domande.domande[p.domande[0]].tipo === "classifica") && (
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
                  sfide={risposte.sfide?.coppie ?? []}
                  carriere={carriere}
                  offertaMeglio={risposte.v["offerta-meglio"] as string | undefined}
                />
              ))}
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

// Alla fine di ogni parte: l'omino che sale i gradini, e all'ultima quello con le braccia alzate.
function SchermataTappa({ tappa, tappe, onContinua }: { tappa: Tappa; tappe: Tappa[]; onContinua: () => void }) {
  return (
    <div className="mx-auto max-w-2xl text-center" role="status" aria-live="polite">
      <div className="relative mx-auto mt-4 max-w-md rounded-md border-2 border-ink bg-surface-raised px-6 py-5">
        <p className="text-[26px] font-extrabold leading-[32px]">{tappa.titolo}</p>
        <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{tappa.testo}</p>
        <span aria-hidden className="absolute -bottom-[11px] left-1/2 h-5 w-5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-ink bg-surface-raised" />
      </div>
      <Illustrazione nome={tappa.soglia >= 100 ? "gioia" : "scala"} className="tappa-omino mx-auto mt-5 h-40 w-auto" />
      <div className="relative mx-auto mt-2 max-w-md px-4" aria-hidden>
        <div className="sentiero" />
        <div className="absolute inset-x-4 top-1/2 flex -translate-y-1/2 justify-between">
          {tappe.map((t) => (
            <span key={t.soglia} className={`h-5 w-5 rounded-pill border-2 border-ink ${tappa.soglia >= t.soglia ? "bg-highlight" : "bg-surface"}`} />
          ))}
        </div>
      </div>
      <div className="mx-auto mt-2 flex max-w-md justify-between px-2 text-[13px] font-bold text-ink-muted" aria-hidden>
        {tappe.map((t, i) => (
          <span key={t.soglia} className="w-12 text-center">
            Parte {i + 1}
          </span>
        ))}
      </div>
      <p className="mt-4 text-[15px] font-bold text-ink-muted">
        Parte {tappe.findIndex((t) => t.soglia === tappa.soglia) + 1} di {tappe.length} completata · {tappa.soglia}%
      </p>
      <button type="button" onClick={onContinua} className="mt-6 rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink">
        {tappa.soglia >= 100 ? "Vedi il tuo profilo" : "Continua"}
      </button>
    </div>
  );
}
