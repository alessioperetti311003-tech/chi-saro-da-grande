"use client";

// «Il mio profilo»: le schede dei profili salvati, con le scorciatoie a lavori, report, PDF e consulenza.
import { useEffect, useState } from "react";
import { Icona } from "@/components/home";
import { dimenticaProfilo, profiliRicordati, ricordaProfilo } from "@/lib/dispositivo";
import type { ProfiloRiepilogo } from "@/lib/riepilogo-profili";

export type InfoConsulenza = { attiva: boolean; prezzo: string };

const dataLunga = (iso: string) => new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
const quando = (iso: string) =>
  new Date(iso).toLocaleString("it-IT", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" });

export function SchedaProfilo({ p, consulenza, azione }: { p: ProfiloRiepilogo; consulenza: InfoConsulenza; azione?: React.ReactNode }) {
  const base = `/profilo/${p.id}?k=${p.chiave}`;
  const prossima = p.consulenze.find((c) => c.futura);
  const tessere = [
    { href: `${base}#lavori`, nome: "I lavori più vicini", icona: "segnaposto" },
    { href: `${base}#report`, nome: "Il report", icona: "cursori" },
    { href: `${base}#pdf`, nome: "Il PDF", icona: "foglio" },
    ...(consulenza.attiva && !prossima
      ? [{ href: `/consulenza?profilo=${p.id}&k=${p.chiave}`, nome: `Consulenza, ${consulenza.prezzo}`, icona: "persone" }]
      : []),
  ];
  return (
    <article className="overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line px-5 py-3">
        <h3 className="text-[19px] font-extrabold">
          <a href={base} className="hover:underline">
            Profilo del {dataLunga(p.creato)}
          </a>
        </h3>
        <span className="rounded-pill border-2 border-ink px-3 py-1 text-[13px] font-extrabold">
          {p.completo ? "Completo" : "Anteprima"}
        </span>
      </div>
      <div className="p-5">
        <p className="text-[15px] text-ink-muted">{p.fascia}</p>
        {!p.aggiornato ? (
          <p className="mt-2 text-[16px] leading-[24px]">Fatto con una versione precedente del questionario: lo apri per vedere i lavori di allora, o lo rifai.</p>
        ) : p.completo ? (
          <>
            {p.carriere.length > 0 && (
              <p className="mt-2 text-[16px] leading-[24px]">
                <span className="font-bold">I più vicini: </span>
                {p.carriere.join(", ")}
              </p>
            )}
            <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {tessere.map((t) => (
                <li key={t.nome}>
                  <a href={t.href} className="flex h-full flex-col gap-2 rounded-md border-2 border-line bg-surface p-3 text-[15px] font-extrabold leading-[19px] hover:border-ink">
                    <Icona nome={t.icona} className="h-7 w-7" />
                    {t.nome}
                  </a>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="mt-3">
            {p.carriere.length > 0 && (
              <p className="text-[16px] leading-[24px]">
                <span className="font-bold">Il più vicino: </span>
                {p.carriere[0]}
              </p>
            )}
            <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{p.consulenze.length ? "Il profilo completo si apre con la consulenza prenotata." : `Il profilo completo è compreso nella consulenza, ${consulenza.prezzo}.`}</p>
          </div>
        )}
        {p.consulenze.length > 0 && (
          <ul className="mt-4 space-y-2">
            {p.consulenze.map((c) => (
              <li key={c.inizio} className="flex flex-wrap items-center gap-3 rounded-md border-2 border-line bg-surface px-4 py-3 text-[15px]">
                <span>
                  <span className="font-extrabold">Consulenza</span> {c.futura ? "di" : "fatta"} {quando(c.inizio)}
                </span>
                {c.futura && c.video && (
                  <a href={c.video} target="_blank" rel="noopener noreferrer" className="rounded-pill border-2 border-ink bg-surface-raised px-4 py-1.5 text-[14px] font-extrabold">
                    Entra su Google Meet
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="flex flex-wrap gap-x-5 gap-y-2 text-[16px] font-extrabold">
            <a href={base} className="underline">
              Apri il profilo
            </a>
            {p.daPreparare && (
              <a href={`/questionario?profilo=${p.id}&k=${p.chiave}`} className="underline">
                Continua le domande
              </a>
            )}
          </span>
          {azione}
        </div>
      </div>
    </article>
  );
}

// Sulla pagina di un profilo: lo ricorda su questo dispositivo, per ritrovarlo in «Il mio profilo».
export function RicordaProfilo({ id, chiave }: { id: string; chiave: string }) {
  useEffect(() => ricordaProfilo(id, chiave), [id, chiave]);
  return null;
}

// I profili aperti su questo dispositivo, con il loro stato aggiornato.
export function ProfiliDispositivo({ escludi = [], consulenza, titolo, vuoto }: { escludi?: string[]; consulenza: InfoConsulenza; titolo?: string; vuoto?: React.ReactNode }) {
  const [profili, setProfili] = useState<ProfiloRiepilogo[] | null>(null);
  useEffect(() => {
    const elenco = profiliRicordati().filter((p) => !escludi.includes(p.id));
    if (!elenco.length) return setProfili([]);
    fetch("/api/miei-profili", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ elenco }) })
      .then((r) => r.json())
      .then((x) => setProfili(x.profili ?? []))
      .catch(() => setProfili([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (profili === null) return <p className="text-[16px] text-ink-muted">Cerco i profili aperti su questo dispositivo…</p>;
  if (!profili.length) return <>{vuoto ?? null}</>;
  return (
    <section>
      {titolo && <h2 className="mb-3 text-[22px] font-extrabold">{titolo}</h2>}
      <div className="space-y-4">
        {profili.map((p) => (
          <SchedaProfilo
            key={p.id}
            p={p}
            consulenza={consulenza}
            azione={
              <button
                type="button"
                className="text-[14px] text-ink-muted underline"
                onClick={() => {
                  dimenticaProfilo(p.id);
                  setProfili((x) => (x ?? []).filter((y) => y.id !== p.id));
                }}
              >
                Togli da questo dispositivo
              </button>
            }
          />
        ))}
      </div>
    </section>
  );
}
