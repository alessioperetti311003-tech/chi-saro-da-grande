// «Seguici»: la sezione della home e la riga di icone nel piè di pagina.
// Sono semplici link: niente riquadri o script dei social, che traccerebbero chi visita il sito.
import type { ReactNode } from "react";
import { SOCIAL, USCITE } from "@/lib/social";
import { Fascia } from "@/components/home";
import { Omino } from "@/components/ui";

// Segni a tratto nello stile delle altre icone, senza i colori dei social.
const SEGNI: Record<string, ReactNode> = {
  instagram: (
    <>
      <rect x="8" y="8" width="32" height="32" rx="9" />
      <circle cx="24" cy="24" r="7.5" />
      <path d="M33 15 H33.01" />
    </>
  ),
  tiktok: <path d="M26 7 V31 C26 36 22.5 40 18 40 C13.5 40 10 36.5 10 32 C10 27.5 13.5 24 18 24 M26 7 C26 13 31 18 38 18" />,
  youtube: (
    <>
      <rect x="5" y="11" width="38" height="26" rx="8" />
      <path d="M21 19 L29 24 L21 29 Z" fill="currentColor" />
    </>
  ),
  linkedin: (
    <>
      <rect x="7" y="7" width="34" height="34" rx="6" />
      <path d="M16 22 V33 M16 15 H16.01 M23 33 V22 M23 27 C23 24 25 22 28 22 C31 22 33 24 33 27 V33" />
    </>
  ),
};

function Segno({ id, className }: { id: string; className: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {SEGNI[id]}
    </svg>
  );
}

export function SezioneSocial() {
  if (!SOCIAL.length) return null;
  return (
    <Fascia chiara id="seguici">
      <div data-senza-invito className="grid items-center gap-8 rounded-md border-2 border-ink bg-highlight-soft p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12 md:p-10">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">I nostri social</p>
          <h2 className="mt-2 text-[30px] font-extrabold leading-[36px] md:text-[40px] md:leading-[46px]">
            <span className="evidenzia">Seguici</span> sui social
          </h2>
          <p className="mt-3 text-[18px] leading-[28px]">
            Trovi i contenuti di Chi Sarò Da Grande su questi social. Sono gli stessi ovunque: scegli quello che usi di più.
          </p>
          <ul className="mt-5 space-y-1.5 text-[17px] leading-[25px]" aria-label="Quando escono i contenuti">
            {USCITE.map((u) => (
              <li key={u.giorno}>
                <strong className="font-extrabold">{u.giorno}</strong>: {u.cosa}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-end gap-1" aria-hidden>
            <Omino nome="omino-designer" alt="" className="h-24 w-auto md:h-28" />
            <Omino nome="omino-cuoco" alt="" className="h-24 w-auto md:h-28" />
            <Omino nome="omino-medico" alt="" className="h-24 w-auto md:h-28" />
          </div>
        </div>
        <ul className="grid gap-3">
          {SOCIAL.map((s) => (
            <li key={s.id}>
              <a
                href={s.indirizzo}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 rounded-md border-2 border-ink bg-surface-raised p-4 transition-transform hover:-translate-y-0.5"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink bg-surface">
                  <Segno id={s.id} className="h-7 w-7" />
                </span>
                <span className="min-w-0 flex-1 text-[19px] font-extrabold leading-[25px]">{s.nome}</span>
                <span className="shrink-0 text-[15px] font-extrabold underline">
                  Segui<span className="sr-only"> su {s.nome} (si apre in una nuova scheda)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Fascia>
  );
}

export function IconeSocial() {
  if (!SOCIAL.length) return null;
  return (
    <ul className="mt-4 flex flex-wrap gap-2" aria-label="I nostri social">
      {SOCIAL.map((s) => (
        <li key={s.id}>
          <a
            href={s.indirizzo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${s.nome} (si apre in una nuova scheda)`}
            className="flex h-11 w-11 items-center justify-center rounded-pill border-2 border-line bg-surface-raised text-ink transition-colors hover:border-ink"
          >
            <Segno id={s.id} className="h-6 w-6" />
          </a>
        </li>
      ))}
    </ul>
  );
}
