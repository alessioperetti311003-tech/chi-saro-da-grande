"use client";

import { useEffect, useMemo, useState } from "react";
import { AREE } from "@/lib/aree";

type Voce = {
  slug: string;
  nome: string;
  altriNomi: string[];
  settore: string;
  codice: string;
  tipo: "consolidata" | "emergente";
  inBreve: string;
  scheda: boolean;
  specializzazioni: string[];
  cercaAnche: string[];
};
type Settore = { slug: string; nome: string };

const LETTERA: Record<string, string> = { realistica: "R", investigativa: "I", artistica: "A", sociale: "S", intraprendente: "E", convenzionale: "C" };
const AREA_DA_LETTERA = Object.fromEntries(AREE.map((a) => [LETTERA[a.slug], a]));

const normalizza = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function Catalogo({ carriere, settori }: { carriere: Voce[]; settori: Settore[] }) {
  const [cerca, setCerca] = useState("");
  const [settore, setSettore] = useState("");
  const [area, setArea] = useState("");
  const [soloSchede, setSoloSchede] = useState(false);
  const [soloEmergenti, setSoloEmergenti] = useState(false);

  // Permette di arrivare già filtrati, per esempio da /carriere?settore=sport
  useEffect(() => {
    const dalLink = new URLSearchParams(window.location.search).get("settore");
    if (dalLink && settori.some((s) => s.slug === dalLink)) setSettore(dalLink);
  }, [settori]);

  const filtrate = useMemo(() => {
    const q = normalizza(cerca.trim());
    return carriere.filter((c) => {
      if (settore && c.settore !== settore) return false;
      // Un'area conta se è tra le due più forti del codice.
      if (area && !c.codice.slice(0, 2).includes(LETTERA[area])) return false;
      if (soloSchede && !c.scheda) return false;
      if (soloEmergenti && c.tipo !== "emergente") return false;
      if (q && !normalizza([c.nome, ...c.altriNomi, ...c.cercaAnche, ...c.specializzazioni, c.inBreve].join(" ")).includes(q)) return false;
      return true;
    });
  }, [carriere, cerca, settore, area, soloSchede, soloEmergenti]);

  const gruppi = settori
    .map((s) => ({ settore: s, voci: filtrate.filter((c) => c.settore === s.slug).sort((a, b) => a.nome.localeCompare(b.nome, "it")) }))
    .filter((g) => g.voci.length > 0);

  const azzera = () => {
    setCerca("");
    setSettore("");
    setArea("");
    setSoloSchede(false);
    setSoloEmergenti(false);
  };

  return (
    <div>
      <div className="rounded-md border-2 border-line bg-surface-raised p-4 md:p-6">
        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr]">
          <label className="block">
            <span className="mb-1 block text-[13px] font-bold uppercase tracking-wider text-ink-muted">Cerca</span>
            <input
              type="search"
              value={cerca}
              onChange={(e) => setCerca(e.target.value)}
              placeholder="Es. animali, social, start-upper"
              className="w-full rounded-pill border-2 border-line bg-surface px-4 py-2.5 text-[16px] outline-none focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[13px] font-bold uppercase tracking-wider text-ink-muted">Settore</span>
            <select
              value={settore}
              onChange={(e) => setSettore(e.target.value)}
              className="w-full rounded-pill border-2 border-line bg-surface px-4 py-2.5 text-[16px] outline-none focus:border-ink"
            >
              <option value="">Tutti i settori</option>
              {settori.map((s) => (
                <option key={s.slug} value={s.slug}>{s.nome}</option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className="mt-4">
          <legend className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Area di interesse</legend>
          <div className="flex flex-wrap gap-2">
            {AREE.map((a) => {
              const attiva = area === a.slug;
              return (
                <button
                  key={a.slug}
                  type="button"
                  aria-pressed={attiva}
                  onClick={() => setArea(attiva ? "" : a.slug)}
                  className={`rounded-pill border-2 px-3 py-1 text-[14px] font-bold ${attiva ? `${a.sfondo} ${a.testo} ${a.bordo}` : "border-line bg-surface hover:border-ink"}`}
                >
                  {a.nome}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px] font-semibold">
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={soloSchede} onChange={(e) => setSoloSchede(e.target.checked)} className="h-4 w-4 accent-ink" />
            Solo schede complete
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="checkbox" checked={soloEmergenti} onChange={(e) => setSoloEmergenti(e.target.checked)} className="h-4 w-4 accent-ink" />
            Solo lavori emergenti
          </label>
        </div>
      </div>

      <p className="mt-6 text-[15px] font-semibold text-ink-muted" aria-live="polite">
        {filtrate.length === 1 ? "1 carriera" : `${filtrate.length} carriere`}
      </p>

      {gruppi.length === 0 && (
        <div className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-6">
          <p className="text-[17px] font-bold">Nessuna carriera con questi filtri.</p>
          <button type="button" onClick={azzera} className="mt-3 rounded-pill border-2 border-ink px-4 py-1.5 font-bold">
            Togli i filtri
          </button>
        </div>
      )}

      {gruppi.map(({ settore: s, voci }) => (
        <section key={s.slug} className="mt-8" aria-labelledby={`settore-${s.slug}`}>
          <h2 id={`settore-${s.slug}`} className="mb-3 text-[22px] font-extrabold leading-[28px]">{s.nome}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {voci.map((c) => {
              const a = AREA_DA_LETTERA[c.codice[0]];
              return (
                <li key={c.slug}>
                  <a
                    href={`/carriere/${c.slug}`}
                    className="flex h-full flex-col rounded-md border-2 border-line bg-surface-raised p-4 transition-colors hover:border-ink"
                  >
                    <span className="text-[18px] font-extrabold leading-[24px]">{c.nome}</span>
                    <span className="mt-1 flex-1 text-[15px] leading-[22px] text-ink-muted">{c.inBreve}</span>
                    <span className="mt-3 flex flex-wrap gap-1.5">
                      <span className={`${a.sfondo} ${a.testo} rounded-pill px-2.5 py-0.5 text-[12px] font-bold`}>{a.nome}</span>
                      {c.tipo === "emergente" && (
                        <span className="rounded-pill border-2 border-line px-2.5 py-0.5 text-[12px] font-bold">Emergente</span>
                      )}
                      {c.scheda && (
                        <span className="rounded-pill border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold">Scheda completa</span>
                      )}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
