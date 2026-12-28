"use client";

// Un profilo aperto: dalla memoria di questo dispositivo (?p=<id>) oppure dal link personale (#r=<risposte>).
// Tutto succede nel browser: il server consegna solo la pagina vuota, uguale per tutti.
import { useEffect, useState } from "react";
import type { Fase } from "@/lib/carriere";
import { calcola, finito, primeCinque, type CarrieraPerIlPercorso, type Domande, type PrimoPasso, type Risposte, type Risultato as Calcolato } from "@/lib/percorso";
import { reportParti, type ParteReport } from "@/lib/report";
import { nuovoId, profiloSalvato, salvaProfilo, type ProfiloSalvato } from "@/lib/dispositivo";
import { risposteDaLink } from "@/lib/link-profilo";
import { DOMANDE_DOPO, DOMANDE_PRIMA } from "@/lib/sito";
import { Risultato, type AreaVista } from "@/components/percorso/risultato";
import { Pulsante } from "@/components/ui";

type Vista =
  | { tipo: "attesa" }
  | { tipo: "manca"; daLink: boolean }
  | { tipo: "vecchio"; profilo: ProfiloSalvato }
  | { tipo: "aperto"; id: string | null; risposte: Risposte; ris: Calcolato; report: ParteReport[] };

export function ProfiloAperto({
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
  const [vista, setVista] = useState<Vista>({ tipo: "attesa" });
  const [nonSalvato, setNonSalvato] = useState(false);

  useEffect(() => {
    const apri = async () => {
      const daLink = window.location.hash.startsWith("#r=");
      const profilo = daLink ? null : profiloSalvato(new URLSearchParams(window.location.search).get("p"));
      if (profilo && profilo.versione !== domande.versione) return setVista({ tipo: "vecchio", profilo });
      const risposte = daLink ? await risposteDaLink(window.location.hash, domande) : (profilo?.risposte ?? null);
      if (!risposte) return setVista({ tipo: "manca", daLink });
      try {
        const ris = calcola(domande, risposte, carriere);
        setVista({ tipo: "aperto", id: profilo?.id ?? null, risposte, ris, report: reportParti(domande, risposte, ris) });
      } catch {
        // Un link scritto a mano può avere la forma giusta e contenuti impossibili.
        setVista({ tipo: "manca", daLink });
      }
    };
    void apri();
    // Un altro link personale incollato nella stessa scheda cambia solo il cancelletto.
    const cambia = () => window.location.hash.startsWith("#r=") && void apri();
    window.addEventListener("hashchange", cambia);
    return () => window.removeEventListener("hashchange", cambia);
  }, [domande, carriere]);

  if (vista.tipo === "attesa") return <p className="min-h-[60vh] text-center text-[17px] text-ink-muted">Apro il profilo…</p>;

  if (vista.tipo === "manca") {
    return (
      <div className="mx-auto max-w-xl">
        <h1 className="text-[30px] font-extrabold leading-[36px]">Questo profilo non si apre</h1>
        <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">
          {vista.daLink
            ? "Il link è incompleto oppure viene da una versione precedente del questionario. Prova a copiarlo di nuovo per intero."
            : "Non è salvato in questo browser. Se hai il link personale, aprilo; altrimenti puoi rifare il questionario."}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Pulsante href="/questionario">Fai il questionario</Pulsante>
          <Pulsante href="/profilo" variante="secondario">
            I miei profili
          </Pulsante>
        </div>
      </div>
    );
  }

  if (vista.tipo === "vecchio") {
    return (
      <div className="mx-auto max-w-2xl">
        <h1 className="text-[28px] font-extrabold">Il tuo profilo del {new Date(vista.profilo.creato).toLocaleDateString("it-IT")}</h1>
        <p className="mt-2 text-[17px] text-ink-muted">È stato fatto con una versione precedente del questionario. I lavori più vicini erano:</p>
        <ol className="mt-4 list-decimal space-y-1 pl-6 text-[18px] font-bold">
          {vista.profilo.carriere.map((c) => (
            <li key={c.slug}>
              <a href={`/carriere/${c.slug}`} className="underline">
                {c.nome}
              </a>
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <Pulsante href="/questionario">Rifai il questionario</Pulsante>
        </div>
      </div>
    );
  }

  const { id, risposte, ris, report } = vista;
  const completo = finito(domande, risposte);
  const salva = () => {
    const nuovo = nuovoId();
    const ok = salvaProfilo({ id: nuovo, creato: new Date().toISOString(), fascia: risposte.fascia!, completo, versione: domande.versione, carriere: primeCinque(ris), risposte });
    if (!ok) return setNonSalvato(true);
    window.history.replaceState(null, "", `/profilo/aperto?p=${nuovo}`);
    setVista({ ...vista, id: nuovo });
  };

  return (
    <>
      {!id && (
        <section className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-5" aria-label="Profilo aperto da un link">
          <p className="text-[16px] leading-[24px]">
            Hai aperto questo profilo da un link. Se è il tuo, salvalo qui: lo ritrovi in «Il mio profilo»{completo ? "." : " e puoi continuare le domande."}
          </p>
          <button type="button" onClick={salva} className="mt-3 rounded-pill border-2 border-ink bg-surface px-5 py-2.5 text-[16px] font-extrabold">
            Salva su questo dispositivo
          </button>
          {nonSalvato && <p className="mt-2 text-[15px] text-ink-muted">Questo browser non ci lascia salvare: tieni il link.</p>}
        </section>
      )}
      <Risultato domande={domande} risposte={risposte} fascia={risposte.fascia!} ris={ris} report={report} primiPassi={primiPassi} aree={aree} />
      {id && !completo && (
        <section className="mx-auto mt-10 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-6">
          <h2 className="text-[22px] font-extrabold leading-[28px]">Vuoi un profilo più preciso?</h2>
          <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
            Questo nasce da {DOMANDE_PRIMA} risposte. Con altre {DOMANDE_DOPO} domande tiene conto anche di materie, punti di forza e confronti tra lavori. È gratis e ti
            puoi fermare quando vuoi.
          </p>
          <div className="mt-4">
            <Pulsante href={`/questionario?profilo=${id}`}>Continua le domande</Pulsante>
          </div>
        </section>
      )}
      <div className="mx-auto mt-8 flex max-w-3xl flex-wrap gap-3">
        <Pulsante href="/profilo" variante="secondario">
          I miei profili
        </Pulsante>
        <Pulsante href="/questionario" variante="secondario">
          Rifai il questionario
        </Pulsante>
      </div>
    </>
  );
}
