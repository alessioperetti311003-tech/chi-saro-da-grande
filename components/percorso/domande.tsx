"use client";

// I modi di rispondere del percorso: cerchi, scelta multipla, duelli, cursori, scelte, coppie,
// classifiche, offerte di lavoro, materie e ricerca di una carriera.
import { useMemo, useState } from "react";
import {
  opzioniClassifica,
  testiDuello,
  type CarrieraPerIlPercorso,
  type Domanda,
  type Domande,
  type Fascia,
  type RispostaMateria,
  type ValoreRisposta,
} from "@/lib/percorso";

export const stileScelta = (scelta: boolean) =>
  scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface-raised text-ink hover:border-ink";

type Props = {
  d: Domande;
  q: Domanda;
  valore: ValoreRisposta | undefined;
  imposta: (v: ValoreRisposta | undefined) => void;
  fascia: Fascia | null;
  duelli: [string, string][];
  sfide: [string, string][];
  carriere: CarrieraPerIlPercorso[];
  offertaMeglio?: string;
  numeroDuello?: number;
};

export function DomandaVista(p: Props) {
  const { q } = p;
  switch (q.tipo) {
    case "likert":
      return (
        <Scheda testo={q.testo}>
          <Cerchi
            etichetta={q.testo}
            opzioni={p.d.likert[q.likert]}
            valore={typeof p.valore === "number" ? p.valore - 1 : undefined}
            onScegli={(v) => p.imposta(v + 1)}
          />
        </Scheda>
      );
    case "multipla":
      return <Multipla {...p} q={q} />;
    case "duello": {
      const coppia = p.duelli[q.indice];
      if (!coppia) return null;
      const testi = testiDuello(p.d, p.duelli, q.indice);
      return (
        <Scheda testo={`Duello ${q.indice + 1} di ${p.d.schemaDuelli.length}`} piccolo>
          <QuestoOQuello
            etichetta={`Duello ${q.indice + 1}`}
            lati={[
              { id: coppia[0], testo: testi[0] },
              { id: coppia[1], testo: testi[1] },
            ]}
            valore={p.valore as string | undefined}
            onScegli={p.imposta}
          />
        </Scheda>
      );
    }
    case "sfida": {
      const coppia = p.sfide[q.indice];
      if (!coppia) return null;
      const c = coppia.map((slug) => p.carriere.find((x) => x.slug === slug)!);
      if (c.some((x) => !x)) return null;
      return (
        <Scheda testo={`Duello tra lavori ${q.indice + 1} di ${p.d.turniSfide.reduce((a, b) => a + b, 0)}`} piccolo>
          <QuestoOQuello
            etichetta={`${c[0].nome} oppure ${c[1].nome}`}
            lati={c.map((x) => ({ id: x.slug, testo: x.nome, sotto: x.inBreve }))}
            valore={p.valore as string | undefined}
            onScegli={p.imposta}
          />
          <button
            type="button"
            aria-pressed={p.valore === "nessuno"}
            onClick={() => p.imposta("nessuno")}
            className={`mt-2 rounded-pill border-2 px-4 py-1.5 text-[14px] font-bold ${stileScelta(p.valore === "nessuno")}`}
          >
            Nessuno dei due
          </button>
        </Scheda>
      );
    }
    case "coppia": {
      const lati = [
        { id: q.a, testo: q.testoA },
        { id: q.b, testo: q.testoB },
      ];
      if (Number(q.id.split("-")[1]) % 2 === 1) lati.reverse();
      return (
        <Scheda>
          <QuestoOQuello etichetta={`${q.testoA} oppure ${q.testoB}`} lati={lati} valore={p.valore as string | undefined} onScegli={p.imposta} />
        </Scheda>
      );
    }
    case "cursore":
      return (
        <Scheda testo={q.testo}>
          <Cursore sinistra={q.sinistra} destra={q.destra} valore={p.valore as number | undefined} onScegli={p.imposta} />
        </Scheda>
      );
    case "scelta":
      return <Scelta q={q} valore={p.valore as string | undefined} imposta={p.imposta} />;
    case "classifica":
      return <Classifica {...p} q={q} />;
    case "offerta":
      return <Offerte d={p.d} q={q} valore={p.valore as string | undefined} imposta={p.imposta} esclusa={q.verso === "peggio" ? p.offertaMeglio : undefined} />;
    case "materia":
      return <Materia d={p.d} q={q} valore={p.valore as RispostaMateria | undefined} presente={p.valore !== undefined} imposta={p.imposta} />;
    case "carriera":
      return (
        <Scheda testo={q.testo}>
          <SceltaCarriere carriere={p.carriere} valore={Array.isArray(p.valore) ? p.valore : []} max={q.max ?? 1} onScegli={p.imposta} />
        </Scheda>
      );
  }
}

function Scheda({ testo, piccolo, children }: { testo?: string; piccolo?: boolean; children: React.ReactNode }) {
  return (
    <li className="rounded-md border-2 border-line bg-surface-raised p-4">
      {testo &&
        (piccolo ? (
          <p className="mb-3 text-[13px] font-bold uppercase tracking-wider text-ink-muted">{testo}</p>
        ) : (
          <p className="mb-3 text-[17px] font-bold leading-[24px]">{testo}</p>
        ))}
      {children}
    </li>
  );
}

// Scala a cinque punti: cerchi con le parole agli estremi, così sta su qualsiasi schermo.
export function Cerchi({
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
              className={`h-11 w-11 shrink-0 rounded-pill border-2 transition-transform active:scale-90 ${scelta ? "border-ink bg-ink" : "border-line bg-surface hover:border-ink"}`}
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

function QuestoOQuello({
  etichetta,
  lati,
  valore,
  onScegli,
}: {
  etichetta: string;
  lati: { id: string; testo: string; sotto?: string }[];
  valore: string | undefined;
  onScegli: (v: string) => void;
}) {
  return (
    <div role="radiogroup" aria-label={etichetta} className="grid items-stretch gap-2 sm:grid-cols-[1fr_auto_1fr]">
      {lati.flatMap((l, k) => {
        const scelta = valore === l.id;
        const bottone = (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={scelta}
            onClick={() => onScegli(l.id)}
            className={`min-h-16 rounded-md border-2 p-3 text-left text-[16px] font-bold leading-[22px] transition-transform active:scale-[0.98] ${
              scelta ? "border-ink bg-ink text-on-dark" : "border-line bg-surface hover:border-ink"
            }`}
          >
            {l.testo}
            {l.sotto && <span className={`mt-1 block text-[14px] font-normal leading-[20px] ${scelta ? "" : "text-ink-muted"}`}>{l.sotto}</span>}
          </button>
        );
        return k === 0
          ? [
              bottone,
              <span key="oppure" aria-hidden className="self-center text-center text-[14px] font-bold text-ink-muted">
                oppure
              </span>,
            ]
          : [bottone];
      })}
    </div>
  );
}

// Cinque punti su un sentiero tratteggiato, tra due poli.
function Cursore({
  sinistra,
  destra,
  valore,
  onScegli,
}: {
  sinistra: string;
  destra: string;
  valore: number | undefined;
  onScegli: (v: number) => void;
}) {
  const posizioni = [-2, -1, 0, 1, 2];
  const nomi = [`Molto: ${sinistra}`, `Un po': ${sinistra}`, "Tutti e due", `Un po': ${destra}`, `Molto: ${destra}`];
  return (
    <div>
      <div className="grid grid-cols-2 gap-3 text-[15px] font-bold leading-[20px]">
        <span>{sinistra}</span>
        <span className="text-right">{destra}</span>
      </div>
      <div className="relative mt-3 px-1">
        <div className="sentiero absolute left-6 right-6 top-1/2 -translate-y-1/2" aria-hidden />
        <div role="radiogroup" aria-label={`${sinistra} oppure ${destra}`} className="relative flex items-center justify-between">
          {posizioni.map((x, i) => {
            const scelta = valore === x;
            const grande = Math.abs(x) === 2;
            return (
              <button
                key={x}
                type="button"
                role="radio"
                aria-checked={scelta}
                aria-label={nomi[i]}
                title={nomi[i]}
                onClick={() => onScegli(x)}
                className={`flex h-11 w-11 items-center justify-center rounded-pill`}
              >
                <span
                  className={`block rounded-pill border-2 transition-all ${grande ? "h-9 w-9" : x === 0 ? "h-6 w-6" : "h-7 w-7"} ${
                    scelta ? "border-ink bg-highlight" : "border-ink bg-surface-raised hover:bg-line"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-2 h-5 text-center text-[14px] font-bold" aria-live="polite">
        {valore != null ? nomi[posizioni.indexOf(valore)] : ""}
      </p>
    </div>
  );
}

function Multipla({ q, valore, imposta }: Props & { q: Extract<Domanda, { tipo: "multipla" }> }) {
  const scelte = Array.isArray(valore) ? valore : [];
  const nessuna = scelte.length === 1 && scelte[0] === "nessuna";
  const piene = !nessuna && scelte.length >= q.max;
  const cambia = (id: string) => {
    if (nessuna) return imposta([id]);
    if (scelte.includes(id)) return imposta(scelte.filter((x) => x !== id));
    if (scelte.length < q.max) imposta([...scelte, id]);
  };
  return (
    <li>
      <p className="text-[15px] font-bold" aria-live="polite">
        {nessuna ? "Nessuna" : `${scelte.length} di ${q.max}`}
        <span className="font-normal text-ink-muted">{!nessuna && scelte.length < q.min ? ` · almeno ${q.min}` : ""}</span>
      </p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {q.opzioni.map((o) => {
          const scelta = scelte.includes(o.id);
          return (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={scelta}
                disabled={!scelta && piene}
                onClick={() => cambia(o.id)}
                className={`flex h-full min-h-14 w-full items-center gap-3 rounded-md border-2 px-4 py-3 text-left text-[16px] font-bold leading-[22px] transition-transform active:scale-[0.98] disabled:opacity-45 ${stileScelta(scelta)}`}
              >
                <span
                  aria-hidden
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-sm border-2 text-[14px] ${scelta ? "border-on-dark bg-highlight text-ink" : "border-line"}`}
                >
                  {scelta && (
                    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                      <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                {o.testo}
              </button>
            </li>
          );
        })}
      </ul>
      {q.nessuna && (
        <button
          type="button"
          aria-pressed={nessuna}
          onClick={() => imposta(nessuna ? [] : ["nessuna"])}
          className={`mt-3 rounded-pill border-2 px-4 py-2 text-[15px] font-bold ${stileScelta(nessuna)}`}
        >
          {q.nessuna}
        </button>
      )}
    </li>
  );
}

function Scelta({
  q,
  valore,
  imposta,
}: {
  q: Extract<Domanda, { tipo: "scelta" }>;
  valore: string | undefined;
  imposta: (v: string | undefined) => void;
}) {
  if (q.stile === "tendina")
    return (
      <Scheda testo={q.testo}>
        <select
          aria-label={q.testo}
          value={valore ?? ""}
          onChange={(e) => imposta(e.target.value || undefined)}
          className="w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
        >
          <option value="">Scegli…</option>
          {q.opzioni.map((o) => (
            <option key={o.id} value={o.id}>
              {o.testo}
            </option>
          ))}
        </select>
      </Scheda>
    );
  return (
    <Scheda testo={q.stile === "carte" ? undefined : q.testo}>
      <div role="radiogroup" aria-label={q.testo} className={q.stile === "carte" ? "grid gap-2 sm:grid-cols-2" : "space-y-2"}>
        {q.opzioni.map((o) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={valore === o.id}
            onClick={() => imposta(o.id)}
            className={`block w-full rounded-md border-2 px-4 text-left text-[16px] font-bold leading-[22px] transition-transform active:scale-[0.98] ${
              q.stile === "carte" ? "min-h-20 py-4" : "py-3"
            } ${stileScelta(valore === o.id)}`}
          >
            {o.testo}
          </button>
        ))}
      </div>
    </Scheda>
  );
}

// Tocca le voci in ordine: 1, 2, 3. Toccando una voce già scelta la togli e le altre scalano.
function Classifica({ d, q, valore, imposta, fascia }: Props & { q: Extract<Domanda, { tipo: "classifica" }> }) {
  const opzioni = opzioniClassifica(d, fascia, q);
  const ordine = Array.isArray(valore) ? valore : [];
  const tocca = (id: string) => {
    if (ordine.includes(id)) imposta(ordine.filter((x) => x !== id));
    else if (ordine.length < q.quanti) imposta([...ordine, id]);
  };
  return (
    <li>
      <p className="text-[17px] font-bold leading-[24px]">{q.testo}</p>
      <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{q.sotto}</p>
      <ul className="mt-4 space-y-2">
        {opzioni.map((o) => {
          const pos = ordine.indexOf(o.id);
          const piene = ordine.length >= q.quanti;
          return (
            <li key={o.id}>
              <button
                type="button"
                aria-pressed={pos >= 0}
                aria-label={pos >= 0 ? `${o.testo}: al posto ${pos + 1}` : o.testo}
                disabled={pos < 0 && piene}
                onClick={() => tocca(o.id)}
                className={`flex w-full items-center gap-3 rounded-md border-2 px-4 py-3 text-left text-[16px] font-bold leading-[22px] transition-transform active:scale-[0.98] disabled:opacity-45 ${stileScelta(pos >= 0)}`}
              >
                <span
                  aria-hidden
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border-2 text-[16px] font-extrabold ${
                    pos >= 0 ? "border-highlight bg-highlight text-ink" : "border-line"
                  }`}
                >
                  {pos >= 0 ? pos + 1 : ""}
                </span>
                {o.testo}
              </button>
            </li>
          );
        })}
      </ul>
    </li>
  );
}

function Offerte({
  d,
  q,
  valore,
  imposta,
  esclusa,
}: {
  d: Domande;
  q: Extract<Domanda, { tipo: "offerta" }>;
  valore: string | undefined;
  imposta: (v: string) => void;
  esclusa?: string;
}) {
  return (
    <li>
      <p className="text-[19px] font-extrabold leading-[26px]">{q.testo}</p>
      <div role="radiogroup" aria-label={q.testo} className="mt-3 grid gap-2 sm:grid-cols-2">
        {d.offerte.map((o) => {
          const scelta = valore === o.id;
          const fuori = esclusa === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={scelta}
              disabled={fuori}
              onClick={() => imposta(o.id)}
              className={`rounded-md border-2 p-4 text-left transition-transform active:scale-[0.98] disabled:opacity-40 ${
                scelta ? (q.verso === "meglio" ? "border-ink bg-highlight" : "border-ink bg-ink text-on-dark") : "border-line bg-surface-raised hover:border-ink"
              }`}
            >
              <span className="block text-[17px] font-extrabold">{o.titolo}</span>
              <span className={`mt-1 block text-[15px] leading-[21px] ${scelta && q.verso === "peggio" ? "" : "text-ink-muted"}`}>{o.testo}</span>
              {fuori && <span className="mt-1 block text-[13px] font-bold">La accetteresti</span>}
            </button>
          );
        })}
      </div>
    </li>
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

function Materia({
  d,
  q,
  valore,
  presente,
  imposta,
}: {
  d: Domande;
  q: Extract<Domanda, { tipo: "materia" }>;
  valore: RispostaMateria | undefined;
  presente: boolean;
  imposta: (v: ValoreRisposta | undefined) => void;
}) {
  const nonStudiata = presente && valore === null;
  const attuale = valore ?? { piace: -1, riesce: -1 };
  return (
    <Scheda testo={q.testo}>
      {!nonStudiata && (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-[14px] font-bold text-ink-muted">Ti piace?</p>
            <Tre
              etichetta={`${q.testo}: ti piace?`}
              opzioni={d.scalaPiace}
              valore={attuale.piace >= 0 ? attuale.piace : undefined}
              onScegli={(v) => imposta({ ...attuale, piace: v })}
            />
          </div>
          <div>
            <p className="mb-1.5 text-[14px] font-bold text-ink-muted">Ti riesce?</p>
            <Tre
              etichetta={`${q.testo}: ti riesce?`}
              opzioni={d.scalaRiesce}
              valore={attuale.riesce >= 0 ? attuale.riesce : undefined}
              onScegli={(v) => imposta({ ...attuale, riesce: v })}
            />
          </div>
        </div>
      )}
      <label className="mt-3 flex items-center gap-2 text-[15px] text-ink-muted">
        <input
          type="checkbox"
          checked={nonStudiata}
          onChange={(e) => imposta(e.target.checked ? null : undefined)}
          className="h-5 w-5 accent-[var(--color-ink)]"
        />
        Non c&apos;è nella mia scuola, o non l&apos;ho ancora studiata
      </label>
    </Scheda>
  );
}

// Ricerca nel catalogo: si cercano fino a «max» carriere, anche con altri nomi o al femminile.
function SceltaCarriere({
  carriere,
  valore,
  max,
  onScegli,
}: {
  carriere: CarrieraPerIlPercorso[];
  valore: string[];
  max: number;
  onScegli: (slug: string[]) => void;
}) {
  const nomi = useMemo(() => [...carriere].sort((a, b) => a.nome.localeCompare(b.nome, "it")), [carriere]);
  const [testo, setTesto] = useState("");
  const scelte = valore.map((s) => carriere.find((c) => c.slug === s)).filter((c): c is CarrieraPerIlPercorso => !!c);
  return (
    <div>
      {scelte.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {scelte.map((c) => (
            <li key={c.slug}>
              <button
                type="button"
                onClick={() => onScegli(valore.filter((x) => x !== c.slug))}
                className="rounded-pill border-2 border-ink bg-highlight px-3 py-1 text-[15px] font-bold"
                aria-label={`Togli ${c.nome}`}
              >
                {c.nome} <span aria-hidden>×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {scelte.length < max && (
        <input
          type="text"
          list="elenco-carriere"
          value={testo}
          placeholder="Per esempio: veterinario"
          aria-label="Cerca un lavoro"
          onChange={(e) => {
            const t = e.target.value;
            const trovata = carriere.find((c) => c.nome.toLowerCase() === t.trim().toLowerCase());
            if (trovata && !valore.includes(trovata.slug)) {
              onScegli([...valore, trovata.slug]);
              setTesto("");
            } else setTesto(t);
          }}
          className="w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
        />
      )}
      <datalist id="elenco-carriere">
        {nomi.map((c) => (
          <option key={c.slug} value={c.nome} />
        ))}
      </datalist>
      <p className="mt-2 text-[14px] text-ink-muted">
        {scelte.length ? `Li mettiamo nei duelli tra lavori. Puoi sceglierne fino a ${max}.` : "Facoltativa: se non lo trovi, vai pure avanti."}
      </p>
    </div>
  );
}
