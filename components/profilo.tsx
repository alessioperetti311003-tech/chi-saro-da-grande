"use client";

// «Il mio profilo»: i profili salvati su questo dispositivo, con le scorciatoie a lavori, report e PDF.
import { useEffect, useState } from "react";
import { Icona } from "@/components/home";
import { cancellaProfilo, profiliSalvati, type ProfiloSalvato } from "@/lib/dispositivo";

const dataLunga = (iso: string) => new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });

function Cancella({ onCancella }: { onCancella: () => void }) {
  const [chiede, setChiede] = useState(false);
  const stile = "text-[14px] text-ink-muted underline";
  if (!chiede)
    return (
      <button type="button" className={stile} onClick={() => setChiede(true)}>
        Cancella
      </button>
    );
  return (
    <span className="flex flex-wrap items-center gap-3 text-[14px]">
      Lo cancelli per sempre?
      <button type="button" className="font-extrabold underline" onClick={onCancella}>
        Sì, cancella
      </button>
      <button type="button" className={stile} onClick={() => setChiede(false)}>
        No
      </button>
    </span>
  );
}

function SchedaProfilo({ p, fascia, aggiornato, onCancella }: { p: ProfiloSalvato; fascia: string; aggiornato: boolean; onCancella: () => void }) {
  const base = `/profilo/aperto?p=${p.id}`;
  const tessere = [
    { href: `${base}#lavori`, nome: "I lavori più vicini", icona: "segnaposto" },
    { href: `${base}#report`, nome: "Il report", icona: "cursori" },
    { href: `${base}#pdf`, nome: "PDF e link", icona: "foglio" },
  ];
  return (
    <article className="overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-line px-5 py-3">
        <h3 className="text-[19px] font-extrabold">
          <a href={base} className="hover:underline">
            Profilo del {dataLunga(p.creato)}
          </a>
        </h3>
        <span className="text-[14px] text-ink-muted">{p.completo ? "100 risposte" : "20 risposte"}</span>
      </div>
      <div className="p-5">
        <p className="text-[15px] text-ink-muted">{fascia}</p>
        <p className="mt-2 text-[16px] leading-[24px]">
          <span className="font-bold">I più vicini: </span>
          {p.carriere
            .slice(0, 3)
            .map((c) => c.nome)
            .join(", ")}
        </p>
        {aggiornato ? (
          <ul className="mt-4 grid grid-cols-3 gap-2">
            {tessere.map((t) => (
              <li key={t.nome}>
                <a href={t.href} className="flex h-full flex-col gap-2 rounded-md border-2 border-line bg-surface p-3 text-[15px] font-extrabold leading-[19px] hover:border-ink">
                  <Icona nome={t.icona} className="h-7 w-7" />
                  {t.nome}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[15px] leading-[22px] text-ink-muted">Fatto con una versione precedente del questionario: puoi rifarlo quando vuoi.</p>
        )}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="flex flex-wrap gap-x-5 gap-y-2 text-[16px] font-extrabold">
            <a href={base} className="underline">
              Apri il profilo
            </a>
            {aggiornato && !p.completo && (
              <a href={`/questionario?profilo=${p.id}`} className="underline">
                Continua le domande
              </a>
            )}
          </span>
          <Cancella onCancella={onCancella} />
        </div>
      </div>
    </article>
  );
}

export function ProfiliDispositivo({ versione, fasce, vuoto }: { versione: string; fasce: Record<string, string>; vuoto: React.ReactNode }) {
  const [profili, setProfili] = useState<ProfiloSalvato[] | null>(null);
  useEffect(() => setProfili(profiliSalvati()), []);
  if (profili === null) return <p className="min-h-40 text-[16px] text-ink-muted">Cerco i profili su questo dispositivo…</p>;
  if (!profili.length) return <>{vuoto}</>;
  return (
    <section aria-label="I tuoi profili" className="space-y-4">
      {profili.map((p) => (
        <SchedaProfilo
          key={p.id}
          p={p}
          fascia={fasce[p.fascia] ?? ""}
          aggiornato={p.versione === versione}
          onCancella={() => {
            cancellaProfilo(p.id);
            setProfili(profiliSalvati());
          }}
        />
      ))}
    </section>
  );
}
