"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Fase } from "@/lib/carriere";
import {
  FASCE,
  avanzamento,
  pagine as costruisciPagine,
  rispostaValida,
  risposteVuote,
  serveSpareggio,
  type CarrieraPerIlPercorso,
  type DomandaFascia,
  type Domande,
  type Fascia,
  type PrimoPasso,
  type Risposte,
  type RispostaMateria,
  type SlugArea,
} from "@/lib/percorso";
import { ANTEPRIMA } from "@/lib/percorso-config";
import { Risultato, type AreaVista } from "@/components/percorso/risultato";

// Anteprima: le risposte restano nella scheda del browser (sessionStorage) e spariscono quando la chiudi.
const CHIAVE = "csdg-percorso-anteprima-v2";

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

const stileScelta = (scelta: boolean) =>
  scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface-raised text-ink hover:border-ink";

// Scala a cinque punti: cerchi con le parole agli estremi, così sta su qualsiasi schermo.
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
              className={`h-11 w-11 shrink-0 rounded-pill border-2 ${scelta ? "border-ink bg-ink" : "border-line bg-surface hover:border-ink"}`}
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

function Tre({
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
      {opzioni.map((o, i) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={valore === i}
          onClick={() => onScegli(i)}
          className={`min-h-12 rounded-sm border-2 px-1 py-1.5 text-[14px] font-bold leading-[16px] ${stileScelta(valore === i)}`}
        >
          {o}
        </button>
      ))}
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
  const [risposte, setRisposte] = useState<Risposte>(() => risposteVuote(domande.versione));
  const [pagina, setPagina] = useState(0);
  const [pronto, setPronto] = useState(false);
  const cima = useRef<HTMLDivElement>(null);
  const conSpareggio = serveSpareggio(domande, risposte);
  const pagine = useMemo(
    () => costruisciPagine(domande, risposte.fascia, conSpareggio),
    [domande, risposte.fascia, conSpareggio],
  );

  useEffect(() => {
    const s = leggi(domande.versione);
    if (s) {
      setRisposte(s.risposte);
      setPagina(s.pagina);
    }
    setPronto(true);
  }, [domande.versione]);

  useEffect(() => {
    if (pronto) salva({ risposte, pagina });
  }, [risposte, pagina, pronto]);

  const vai = (n: number) => {
    setPagina(n);
    cima.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const aggiornaMateria = (id: string, campo: "piace" | "riesce", v: number) =>
    setRisposte((r) => {
      const attuale = (r.extra[id] as RispostaMateria | undefined) ?? { piace: -1, riesce: -1 };
      return { ...r, extra: { ...r.extra, [id]: { ...attuale, [campo]: v } } };
    });
  const imposta = (id: string, v: Risposte["extra"][string] | undefined) =>
    setRisposte((r) => {
      const extra = { ...r.extra };
      if (v === undefined) delete extra[id];
      else extra[id] = v;
      return { ...r, extra };
    });

  if (!pronto) return <main className="min-h-[60vh]" />;

  const p = pagine[Math.min(pagina, pagine.length - 1)];
  const { fatte, totale } = avanzamento(domande, risposte);
  const tutteFascia: DomandaFascia[] = risposte.fascia ? domande.fasce[risposte.fascia].gruppi.flatMap((g) => g.domande) : [];
  const domandaFascia = Object.fromEntries(tutteFascia.map((q) => [q.id, q]));
  const testoInteresse = Object.fromEntries(domande.interessi.map((q) => [q.id, q.testo]));

  const completa =
    p.tipo === "fascia"
      ? risposte.fascia != null
      : p.tipo === "interessi"
        ? p.ids.every((id) => risposte.interessi[id] != null)
        : p.tipo === "spareggio"
          ? (risposte.spareggio?.length ?? 0) >= domande.spareggio.min
        : p.tipo === "coppie"
          ? p.indici.every((i) => risposte.coppie[i] != null)
          : p.tipo === "gruppo"
            ? p.domande.every((id) => rispostaValida(risposte, domandaFascia[id]))
            : true;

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

  const gruppo = p.tipo === "gruppo" && risposte.fascia ? domande.fasce[risposte.fascia].gruppi[p.gruppo] : null;
  const sezione =
    p.tipo === "fascia"
      ? "Da dove parti"
      : p.tipo === "interessi" || p.tipo === "spareggio"
        ? "Cosa ti piace fare"
        : p.tipo === "coppie"
          ? "Cosa conta per te"
          : (gruppo?.titolo ?? "");

  return (
    <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-6">
      <div className="mx-auto max-w-2xl">
        {risposte.fascia && p.tipo !== "fascia" && (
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
                return (
                  <button
                    key={f}
                    type="button"
                    role="radio"
                    aria-checked={scelta}
                    onClick={() => setRisposte((r) => (r.fascia === f ? r : { ...r, fascia: f as Fascia, extra: {} }))}
                    className={`rounded-md border-2 p-5 text-left ${stileScelta(scelta)}`}
                  >
                    <span className="block text-[20px] font-extrabold leading-[26px]">{def.nome}</span>
                    <span className={`mt-1 block text-[16px] leading-[22px] ${scelta ? "" : "text-ink-muted"}`}>{def.descrizione}</span>
                  </button>
                );
              })}
            </div>
            {risposte.fascia && (
              <p className="mt-5 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
                {domande.fasce[risposte.fascia].pagaGenitore
                  ? "L'acquisto è riservato ai maggiorenni: chiama un genitore o un tutore, che ti accompagna nel pagamento. Se hai già 18 anni, puoi farlo tu."
                  : "L'acquisto lo fai tu, con la conferma di avere almeno 18 anni."}
                {ANTEPRIMA && " In questa anteprima non si paga."}
              </p>
            )}
          </section>
        )}

        {p.tipo === "interessi" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">Quanto ti piacerebbe…</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">Non conta se lo sai già fare: conta quanto ti piacerebbe.</p>
            <ol className="mt-5 space-y-4">
              {p.ids.map((id) => (
                <li key={id} className="rounded-md border-2 border-line bg-surface-raised p-4">
                  <p className="mb-3 text-[17px] font-bold leading-[24px]">{testoInteresse[id]}</p>
                  <Scala
                    etichetta={testoInteresse[id]}
                    opzioni={domande.scalaInteressi}
                    valore={risposte.interessi[id] != null ? risposte.interessi[id] - 1 : undefined}
                    onScegli={(v) => setRisposte((r) => ({ ...r, interessi: { ...r.interessi, [id]: v + 1 } }))}
                  />
                </li>
              ))}
            </ol>
          </section>
        )}

        {p.tipo === "spareggio" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">{domande.spareggio.titolo}</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{domande.spareggio.testo}</p>
            <p className="mt-4 text-[15px] font-bold" aria-live="polite">
              {risposte.spareggio?.length ?? 0} di {domande.spareggio.max} scelte
              {(risposte.spareggio?.length ?? 0) < domande.spareggio.min ? ` (almeno ${domande.spareggio.min})` : ""}
            </p>
            <ul className="mt-4 space-y-2">
              {domande.scale.map((s) => {
                const attivita = domande.interessi.find((q) => q.scala === s.slug)!;
                const scelta = risposte.spareggio?.includes(s.slug) ?? false;
                const piene = (risposte.spareggio?.length ?? 0) >= domande.spareggio.max;
                return (
                  <li key={s.slug}>
                    <button
                      type="button"
                      aria-pressed={scelta}
                      disabled={!scelta && piene}
                      onClick={() =>
                        setRisposte((r) => {
                          const attuali = r.spareggio ?? [];
                          const nuove = attuali.includes(s.slug)
                            ? attuali.filter((x) => x !== s.slug)
                            : attuali.length < domande.spareggio.max
                              ? [...attuali, s.slug]
                              : attuali;
                          return { ...r, spareggio: nuove };
                        })
                      }
                      className={`block w-full rounded-md border-2 px-4 py-3 text-left text-[16px] font-bold leading-[22px] disabled:opacity-50 ${stileScelta(scelta)}`}
                    >
                      {attivita.testo}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {p.tipo === "coppie" && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">Nel lavoro, per te conta di più…</h1>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
              Contano tutte e due, lo sappiamo. Scegli quella a cui rinunceresti meno.
            </p>
            <ol className="mt-5 space-y-4">
              {p.indici.map((i) => {
                const c = domande.coppie[i];
                const lati = [
                  { slug: c.a, testo: c.testoA },
                  { slug: c.b, testo: c.testoB },
                ];
                if (i % 2 === 1) lati.reverse();
                return (
                  <li key={i} className="rounded-md border-2 border-line bg-surface-raised p-4">
                    <div role="radiogroup" aria-label={`Scelta ${i + 1}`} className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr]">
                      {lati.flatMap((l, k) => {
                        const scelta = risposte.coppie[i] === l.slug;
                        const bottone = (
                          <button
                            key={l.slug}
                            type="button"
                            role="radio"
                            aria-checked={scelta}
                            onClick={() => setRisposte((r) => ({ ...r, coppie: { ...r.coppie, [i]: l.slug } }))}
                            className={`min-h-16 rounded-md border-2 p-3 text-left text-[16px] font-bold leading-[22px] ${
                              scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface hover:border-ink"
                            }`}
                          >
                            {l.testo}
                          </button>
                        );
                        return k === 0
                          ? [
                              bottone,
                              <span key="oppure" aria-hidden className="text-center text-[14px] font-bold text-ink-muted">
                                oppure
                              </span>,
                            ]
                          : [bottone];
                      })}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        )}

        {p.tipo === "gruppo" && gruppo && (
          <section>
            <h1 className="text-[28px] font-extrabold leading-[34px]">{gruppo.titolo}</h1>
            {gruppo.sottotitolo && <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{gruppo.sottotitolo}</p>}
            <ol className="mt-5 space-y-4">
              {p.domande.map((id) => {
                const q = domandaFascia[id];
                if (q.tipo === "carriera" && (risposte.extra[id.replace("-quale", "")] ?? "no") === "no") return null;
                return (
                  <li key={id} className="rounded-md border-2 border-line bg-surface-raised p-4">
                    <p className="mb-3 text-[17px] font-bold leading-[24px]">{q.testo}</p>
                    {q.tipo === "likert" && (
                      <Scala
                        etichetta={q.testo}
                        opzioni={domande.scaleLikert[q.scala]}
                        valore={typeof risposte.extra[id] === "number" ? (risposte.extra[id] as number) - 1 : undefined}
                        onScegli={(v) => imposta(id, v + 1)}
                      />
                    )}
                    {q.tipo === "scelta" && (
                      <div role="radiogroup" aria-label={q.testo} className="space-y-2">
                        {q.opzioni.map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            role="radio"
                            aria-checked={risposte.extra[id] === o.id}
                            onClick={() => imposta(id, o.id)}
                            className={`block w-full rounded-md border-2 px-4 py-3 text-left text-[16px] font-bold leading-[22px] ${stileScelta(risposte.extra[id] === o.id)}`}
                          >
                            {o.testo}
                          </button>
                        ))}
                      </div>
                    )}
                    {q.tipo === "materia" && (
                      <Materia
                        domande={domande}
                        id={id}
                        nome={q.testo}
                        valore={risposte.extra[id] as RispostaMateria | undefined}
                        presente={id in risposte.extra}
                        imposta={imposta}
                        aggiorna={aggiornaMateria}
                      />
                    )}
                    {q.tipo === "carriera" && (
                      <SceltaCarriera
                        carriere={carriere}
                        valore={typeof risposte.extra[id] === "string" ? (risposte.extra[id] as string) : undefined}
                        onScegli={(slug) => imposta(id, slug)}
                      />
                    )}
                  </li>
                );
              })}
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
            onClick={() => vai(pagina + 1)}
            className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink disabled:cursor-not-allowed disabled:border-line disabled:bg-line disabled:text-ink-muted"
          >
            {p.tipo === "fascia" ? "Inizia" : pagine[pagina + 1]?.tipo === "risultato" ? "Vedi il tuo profilo" : "Avanti"}
          </button>
        </div>
        {!completa && p.tipo !== "fascia" && (
          <p className="mt-3 text-right text-[14px] text-ink-muted">Rispondi a tutto per andare avanti.</p>
        )}
      </div>
    </main>
  );
}

function Materia({
  domande,
  id,
  nome,
  valore,
  presente,
  imposta,
  aggiorna,
}: {
  domande: Domande;
  id: string;
  nome: string;
  valore: RispostaMateria | undefined;
  presente: boolean;
  imposta: (id: string, v: Risposte["extra"][string] | undefined) => void;
  aggiorna: (id: string, campo: "piace" | "riesce", v: number) => void;
}) {
  const nonStudiata = presente && valore === null;
  const attuale = valore ?? { piace: -1, riesce: -1 };
  return (
    <>
      {!nonStudiata && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[14px] font-bold text-ink-muted">Ti piace?</p>
            <Tre
              etichetta={`${nome}: ti piace?`}
              opzioni={domande.scalaPiace}
              valore={attuale.piace >= 0 ? attuale.piace : undefined}
              onScegli={(v) => aggiorna(id, "piace", v)}
            />
          </div>
          <div>
            <p className="mb-1.5 text-[14px] font-bold text-ink-muted">Ti riesce?</p>
            <Tre
              etichetta={`${nome}: ti riesce?`}
              opzioni={domande.scalaRiesce}
              valore={attuale.riesce >= 0 ? attuale.riesce : undefined}
              onScegli={(v) => aggiorna(id, "riesce", v)}
            />
          </div>
        </div>
      )}
      <label className="mt-3 flex items-center gap-2 text-[15px] text-ink-muted">
        <input
          type="checkbox"
          checked={nonStudiata}
          onChange={(e) => imposta(id, e.target.checked ? null : undefined)}
          className="h-5 w-5 accent-[var(--color-ink)]"
        />
        Non c&apos;è nella mia scuola, o non l&apos;ho ancora studiata
      </label>
    </>
  );
}

// Ricerca nel catalogo: il nome scelto diventa lo slug della carriera.
function SceltaCarriera({
  carriere,
  valore,
  onScegli,
}: {
  carriere: CarrieraPerIlPercorso[];
  valore: string | undefined;
  onScegli: (slug: string | undefined) => void;
}) {
  const nomi = useMemo(() => [...carriere].sort((a, b) => a.nome.localeCompare(b.nome, "it")), [carriere]);
  const scelta = carriere.find((c) => c.slug === valore);
  const [testo, setTesto] = useState(scelta?.nome ?? "");
  return (
    <div>
      <input
        type="text"
        list="elenco-carriere"
        value={testo}
        placeholder="Per esempio: veterinario"
        aria-label="Cerca una carriera"
        onChange={(e) => {
          setTesto(e.target.value);
          const trovata = carriere.find((c) => c.nome.toLowerCase() === e.target.value.trim().toLowerCase());
          onScegli(trovata?.slug);
        }}
        className="w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
      />
      <datalist id="elenco-carriere">
        {nomi.map((c) => (
          <option key={c.slug} value={c.nome} />
        ))}
      </datalist>
      <p className="mt-2 text-[14px] text-ink-muted">
        {scelta ? `Trovata: ${scelta.nome}. Nel risultato ti diciamo quanto è vicina.` : "Facoltativa: se non la trovi, vai pure avanti."}
      </p>
    </div>
  );
}
