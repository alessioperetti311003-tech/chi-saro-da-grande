// Pezzi grafici della home: fasce con lo stesso stacco, intestazioni uguali, icone a tratto.
import type { ReactNode } from "react";

// Ogni sezione è una fascia a tutta larghezza con lo stesso spazio sopra e sotto.
// Le fasce si alternano tra fondo chiaro e bianco, così lo stacco è sempre uguale e si vede.
// Con «tinta» la fascia prende un fondo colorato chiaro (per esempio bg-highlight-soft).
export function Fascia({ id, chiara = false, tinta, children }: { id?: string; chiara?: boolean; tinta?: string; children: ReactNode }) {
  return (
    <section id={id} className={`scroll-mt-16 border-t border-line px-6 py-14 md:py-20 ${tinta ?? (chiara ? "bg-surface-raised" : "bg-surface")}`}>
      <div className="mx-auto max-w-5xl">{children}</div>
    </section>
  );
}

export function Testata({ occhiello, titolo, testo }: { occhiello: string; titolo: ReactNode; testo?: ReactNode }) {
  return (
    <header className="mb-10 max-w-3xl">
      <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{occhiello}</p>
      <h2 className="mt-2 text-[30px] font-extrabold leading-[36px] md:text-[40px] md:leading-[46px]">{titolo}</h2>
      {testo && <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">{testo}</p>}
    </header>
  );
}

// Icone a tratto, nello stile degli omini: linee ink spesse, angoli arrotondati.
const ICONE: Record<string, ReactNode> = {
  cuore: <path d="M24 40 C10 31 6 24 6 18 C6 12 10.5 8 16 8 C19.5 8 22.5 10 24 13 C25.5 10 28.5 8 32 8 C37.5 8 42 12 42 18 C42 24 38 31 24 40 Z" />,
  cursori: (
    <>
      <path d="M8 14 H40 M8 24 H40 M8 34 H40" />
      <circle cx="16" cy="14" r="4" className="fill-surface-raised" />
      <circle cx="31" cy="24" r="4" className="fill-surface-raised" />
      <circle cx="22" cy="34" r="4" className="fill-surface-raised" />
    </>
  ),
  orologio: (
    <>
      <circle cx="24" cy="24" r="17" />
      <path d="M24 14 V24 L31 29" />
    </>
  ),
  bilancia: <path d="M24 8 V40 M14 40 H34 M10 14 H38 M10 14 L5 27 H15 Z M38 14 L33 27 H43 Z" />,
  segnaposto: (
    <>
      <path d="M24 42 C24 42 10 29 10 19 C10 11 16.5 6 24 6 C31.5 6 38 11 38 19 C38 29 24 42 24 42 Z" />
      <circle cx="24" cy="19" r="5" />
    </>
  ),
  euro: (
    <>
      <circle cx="24" cy="24" r="17" />
      <path d="M30 16.5 C28.5 15.5 26.8 15 25 15 C20 15 16.5 19 16.5 24 C16.5 29 20 33 25 33 C26.8 33 28.5 32.5 30 31.5 M13 21.5 H25 M13 26.5 H24" />
    </>
  ),
  persone: (
    <>
      <circle cx="17" cy="12" r="5" />
      <path d="M17 17 V31 M17 31 L12 42 M17 31 L22 42 M10 23 H24" />
      <circle cx="33" cy="21" r="4" />
      <path d="M33 25 V34 M33 34 L29.5 42 M33 34 L36.5 42 M28 29 H38" />
    </>
  ),
  foglio: (
    <>
      <path d="M12 6 H30 L37 13 V42 H12 Z" />
      <path d="M18 20 H31 M18 27 H31 M18 34 H26" />
    </>
  ),
  lucchetto: (
    <>
      <rect x="10" y="21" width="28" height="20" rx="3" />
      <path d="M16 21 V15 C16 10.5 19.5 7 24 7 C28.5 7 32 10.5 32 15 V21 M24 29 V33" />
    </>
  ),
};

export function Icona({ nome, className = "h-7 w-7" }: { nome: keyof typeof ICONE | string; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {ICONE[nome]}
    </svg>
  );
}

// La bandierina gialla della meta, come nel logo.
export function Bandierina({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path d="M12 44 V6" stroke="var(--color-ink)" strokeWidth={4} strokeLinecap="round" />
      <path d="M12 7 L40 17 L12 27 Z" fill="var(--color-highlight)" stroke="var(--color-ink)" strokeWidth={3.5} strokeLinejoin="round" />
    </svg>
  );
}
