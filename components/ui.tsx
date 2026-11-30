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
      <img src="/brand/logo-marchio.svg" alt="" className={grande ? "h-12 w-12" : "h-10 w-10"} width={160} height={160} />
      <span className={`${testo} font-extrabold tracking-tight`}>
        Chi Sarò
        <br />
        <span className="evidenzia">Da Grande</span>
      </span>
    </span>
  );
}
