"use client";

// Il questionario: email, fascia, quattro parti con una tappa alla fine di ognuna, poi il profilo.
import { useEffect, useMemo, useRef, useState } from "react";
import type { Fase } from "@/lib/carriere";
import {
  FASCE,
  avanzamento,
  calcola,
  coppieDuelli,
  domandaVisibile,
  pagine as costruisciPagine,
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
import { ricordaProfilo } from "@/lib/dispositivo";
import { evento } from "@/lib/consenso";
import { Illustrazione } from "@/components/ui";
import { AVVERTENZA_QUESTIONARIO } from "@/lib/avvertenza";

// Le risposte restano su questo dispositivo (localStorage) finché il questionario non è finito.
export const CHIAVE_PERCORSO = "csdg-questionario-v4";
export const CHIAVE_ULTIMO = "csdg-ultimo-profilo";
type Stato = { risposte: Risposte; pagina: number; tappe: number[]; email: string; consenso: boolean; senza?: boolean };

function leggi(versione: string): Stato | null {
  try {
    const x = JSON.parse(localStorage.getItem(CHIAVE_PERCORSO) ?? "null");
    if (x && x.risposte?.versione === versione) return { tappe: [], email: "", consenso: false, ...x };
  } catch {}
  return null;
}
function scrivi(chiave: string, valore: unknown) {
  try {
    if (valore == null) localStorage.removeItem(chiave);
    else localStorage.setItem(chiave, JSON.stringify(valore));
  } catch {}
}

export type Servizi = { account: boolean; email: boolean; utente: string | null };

const serveSfida = (p: Pagina, r: Risposte) =>
  p.tipo === "domande" && p.domande.some((id) => id.startsWith("sfida-") && Number(id.split("-")[1]) >= (r.sfide?.coppie.length ?? 0));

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
  const [email, setEmail] = useState("");
  const [consenso, setConsenso] = useState(false);
  const [senza, setSenza] = useState(false); // senza email: il profilo non si salva, resta su questo dispositivo
  const [emailOk, setEmailOk] = useState(false);
  const [ultimo, setUltimo] = useState<{ id: string; chiave: string } | null>(null);
  const [salvataggio, setSalvataggio] = useState<"" | "invio" | "errore">("");
  const [pronto, setPronto] = useState(false);
  const cima = useRef<HTMLDivElement>(null);
  const pagine = useMemo(() => costruisciPagine(domande, risposte.fascia), [domande, risposte.fascia]);
  const chiediEmail = servizi.account && !servizi.utente;
  const salva = servizi.account && (!senza || !!servizi.utente);

  useEffect(() => {
    const s = leggi(domande.versione);
    if (s) {
      setRisposte(s.risposte);
      setPagina(s.pagina);
      setTappe(s.tappe);
      setEmail(s.email);
      setConsenso(s.consenso);
      setSenza(!!s.senza);
      setEmailOk(!!s.senza || (!!s.email && s.consenso));
    }
    try {
      setUltimo(JSON.parse(localStorage.getItem(CHIAVE_ULTIMO) ?? "null"));
    } catch {}
    setPronto(true);
  }, [domande.versione]);

  useEffect(() => {
    if (pronto) scrivi(CHIAVE_PERCORSO, { risposte, pagina, tappe, email, consenso, senza });
  }, [risposte, pagina, tappe, email, consenso, senza, pronto]);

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

  // Finito: il profilo si salva sul server e si apre la sua pagina.
  useEffect(() => {
    if (!pronto || p.tipo !== "risultato" || !salva || salvataggio) return;
    setSalvataggio("invio");
    fetch("/api/risultati", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ risposte, email }),
      signal: AbortSignal.timeout?.(20_000),
    })
      .then(async (r) => {
        const x = await r.json().catch(() => ({}));
        if (!r.ok || !x.id) throw new Error(x.errore);
        scrivi(CHIAVE_ULTIMO, { id: x.id, chiave: x.chiave });
        ricordaProfilo(x.id, x.chiave);
        scrivi(CHIAVE_PERCORSO, null);
        await Promise.race([evento("Questionario finito", { fascia: risposte.fascia ?? "" }), new Promise((r) => setTimeout(r, 400))]);
        window.location.href = `/profilo/${x.id}?k=${x.chiave}&nuovo=1`;
      })
      .catch(() => setSalvataggio("errore"));
  }, [p, pronto, salva, salvataggio, risposte, email]);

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
      // La stessa offerta non può essere insieme la migliore e la peggiore: la seconda si sceglie di nuovo.
      if (id === "offerta-meglio" && nuove["offerta-peggio"] === v) delete nuove["offerta-peggio"];
      return { ...r, v: nuove };
    });
  const ricomincia = () => {
    setRisposte(risposteVuote(domande.versione));
    setTappe([]);
    setSalvataggio("");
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

  if (chiediEmail && !emailOk) {
    return (
      <main ref={cima} className="scroll-mt-20 px-6 pb-16 pt-8">
        <SchermataEmail
          email={email}
          setEmail={setEmail}
          consenso={consenso}
          setConsenso={setConsenso}
          servizi={servizi}
          ultimo={ultimo}
          onContinua={() => {
            setSenza(false);
            setEmailOk(true);
          }}
          onSenza={() => {
            setEmail("");
            setConsenso(false);
            setSenza(true);
            setEmailOk(true);
          }}
        />
      </main>
    );
  }

  if (p.tipo === "risultato") {
    if (salva && salvataggio !== "errore") {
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
        <div className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-4 text-[16px] leading-[24px]" role="status">
          {salva ? (
            <>
              <p>In questo momento non riusciamo a salvare il profilo né a mandartelo via email. Eccolo qui: scarica il PDF per tenerlo.</p>
              <button type="button" onClick={() => setSalvataggio("")} className="mt-3 rounded-pill border-2 border-ink bg-surface px-5 py-2 text-[15px] font-extrabold">
                Riprova a salvarlo
              </button>
            </>
          ) : (
            <p>Questo profilo resta solo in questo browser: scarica il PDF per tenerlo. Lo rivedi tornando sul questionario, finché non lo ricominci.</p>
          )}
        </div>
        <Risultato
          domande={domande}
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
              L&apos;ultima parte delle domande cambia in base a dove sei. Il profilo finale ha la stessa forma per tutti ed è gratis.
            </p>
            {!chiediEmail && <p className="mt-4 rounded-md border-2 border-ink bg-surface-raised p-4 text-[16px] leading-[24px]">{AVVERTENZA_QUESTIONARIO}</p>}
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

function SchermataEmail({
  email,
  setEmail,
  consenso,
  setConsenso,
  servizi,
  ultimo,
  onContinua,
  onSenza,
}: {
  email: string;
  setEmail: (x: string) => void;
  consenso: boolean;
  setConsenso: (x: boolean) => void;
  servizi: Servizi;
  ultimo: { id: string; chiave: string } | null;
  onContinua: () => void;
  onSenza: () => void;
}) {
  const valida = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[40px] md:leading-[46px]">
        Prima di iniziare, la tua <span className="evidenzia">email</span>
      </h1>
      <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
        {servizi.email
          ? "Alla fine ti mandiamo il profilo a questo indirizzo e lo salviamo: potrai riaprirlo quando vuoi da «Il mio profilo». È tutto gratis e non la usiamo per altro."
          : "Salviamo il profilo con questo indirizzo e alla fine ti diamo il link personale per riaprirlo: conservalo. Non usiamo l'email per altro."}
      </p>
      <p className="mt-4 rounded-md border-2 border-ink bg-surface-raised p-4 text-[16px] leading-[24px]">{AVVERTENZA_QUESTIONARIO}</p>
      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (valida && consenso) onContinua();
        }}
      >
        <label htmlFor="email-inizio" className="block text-[16px] font-bold">
          Email
        </label>
        <input
          id="email-inizio"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nome@esempio.it"
          className="mt-2 w-full rounded-md border-2 border-line bg-surface px-4 py-3 text-[17px] focus:border-ink focus:outline-none"
        />
        <label className="mt-4 flex gap-3 text-[15px] leading-[22px]">
          <input type="checkbox" checked={consenso} onChange={(e) => setConsenso(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-ink)]" />
          <span>
            Ho almeno 14 anni e ho letto l&apos;
            <a href="/privacy" className="font-bold underline">
              informativa privacy
            </a>
            .
          </span>
        </label>
        <button
          type="submit"
          disabled={!valida || !consenso}
          className="mt-6 rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[17px] font-extrabold text-ink disabled:cursor-not-allowed disabled:border-line disabled:bg-line disabled:text-ink-muted"
        >
          Continua
        </button>
      </form>
      <div className="mt-8 rounded-md border-2 border-line bg-surface-raised p-4">
        <p className="text-[16px] font-extrabold">Hai meno di 14 anni, o non vuoi lasciare l&apos;email?</p>
        <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">
          Il questionario e il profilo sono gli stessi. Il profilo però resta solo su questo dispositivo e lo tieni in PDF.
        </p>
        <button type="button" onClick={onSenza} className="mt-3 rounded-pill border-2 border-line bg-surface px-5 py-2.5 text-[15px] font-extrabold hover:border-ink">
          Continua senza email
        </button>
      </div>
      <p className="mt-6 text-[15px] text-ink-muted">
        Hai già fatto il questionario?{" "}
        {ultimo ? (
          <a href={`/profilo/${ultimo.id}?k=${ultimo.chiave}`} className="font-bold text-ink underline">
            Riapri il tuo ultimo profilo
          </a>
        ) : (
          <a href="/profilo" className="font-bold text-ink underline">
            Vai al tuo profilo
          </a>
        )}
        .
      </p>
    </div>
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
