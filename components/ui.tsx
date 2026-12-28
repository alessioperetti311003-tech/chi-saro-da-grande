/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";

export function Pulsante({
  href,
  children,
  variante = "principale",
}: {
  href: string;
  children: ReactNode;
  variante?: "principale" | "secondario";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-pill px-6 py-3 text-[17px] font-extrabold transition-transform hover:-translate-y-0.5";
  const stile =
    variante === "principale"
      ? "bg-highlight text-ink border-2 border-ink"
      : "bg-surface-raised text-ink border-2 border-line hover:border-ink";
  return (
    <a href={href} className={`${base} ${stile}`}>
      {children}
    </a>
  );
}

export function Omino({ nome, alt, className = "" }: { nome: string; alt: string; className?: string }) {
  return <img src={`/brand/omini/${nome}.svg`} alt={alt} className={className} width={120} height={160} />;
}

// Le sei illustrazioni del marchio, ognuna con il suo momento (regole in CLAUDE.md).
const ILLUSTRAZIONI = {
  fiero: { w: 408, h: 413, alt: "Un omino in piedi sulla collina, con le mani sui fianchi e il sole alle spalle" },
  pensieroso: { w: 356, h: 405, alt: "Un omino seduto su una pila di libri pensa, con un punto di domanda accanto" },
  scala: { w: 448, h: 398, alt: "Un omino sale di corsa dei gradini verso una stella" },
  esploratore: { w: 420, h: 379, alt: "Un omino con lo zaino guarda lontano con il binocolo" },
  idea: { w: 374, h: 418, alt: "Un omino alza il dito: sopra di lui si accende una lampadina" },
  gioia: { w: 400, h: 396, alt: "Un omino con le braccia alzate in cima alla collina, con il sole alle spalle" },
} as const;
export type NomeIllustrazione = keyof typeof ILLUSTRAZIONI;

export function Illustrazione({ nome, decorativa = true, className = "" }: { nome: NomeIllustrazione; decorativa?: boolean; className?: string }) {
  const i = ILLUSTRAZIONI[nome];
  return <img src={`/brand/illustrazioni/${nome}.svg`} alt={decorativa ? "" : i.alt} className={className} width={i.w} height={i.h} />;
}

export function Sezione({
  id,
  occhiello,
  titolo,
  children,
}: {
  id?: string;
  occhiello?: string;
  titolo: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 px-6 py-12 md:py-20">
      <div className="mx-auto max-w-5xl">
        {occhiello && (
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">{occhiello}</p>
        )}
        <h2 className="mb-8 text-[28px] font-extrabold leading-[34px] md:text-[40px] md:leading-[46px]">{titolo}</h2>
        {children}
      </div>
    </section>
  );
}

export function Logo({ grande = false }: { grande?: boolean }) {
  const testo = grande ? "text-[20px] leading-[21px]" : "text-[17px] leading-[18px]";
  return (
    <span className="inline-flex items-center gap-2">
      <img src="/brand/marchio.svg" alt="" className={grande ? "h-12 w-12" : "h-10 w-10"} width={160} height={160} />
      <span className={`${testo} whitespace-nowrap font-extrabold tracking-tight`}>
        Chi Sarò
        <br />
        <span className="evidenzia">Da Grande</span>
      </span>
    </span>
  );
}
