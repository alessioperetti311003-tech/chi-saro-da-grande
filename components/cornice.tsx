import { Logo } from "@/components/ui";
import { SITO } from "@/lib/sito";

export function Intestazione() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <a href="/" aria-label="Chi Sarò Da Grande, vai alla pagina iniziale">
          <Logo />
        </a>
        <nav className="flex items-center gap-3 text-[15px] font-bold sm:gap-5" aria-label="Sezioni">
          <a href="/carriere" className="hidden hover:underline min-[420px]:inline">Carriere</a>
          <a href="/contribuisci" className="hidden hover:underline md:inline">Contribuisci</a>
          <a href="/questionario" className="whitespace-nowrap rounded-pill border-2 border-ink bg-highlight px-4 py-2 text-[14px] font-extrabold sm:px-5 sm:text-[15px]">
            Inizia il questionario
          </a>
        </nav>
      </div>
    </header>
  );
}

const LINK = [
  { titolo: "Il sito", voci: [["Il questionario", "/questionario"], ["Carriere", "/carriere"], ["Contribuisci", "/contribuisci"], ["I miei risultati", "/account"]] },
  { titolo: "Regole", voci: [["Privacy e cookie", "/privacy"], ["Condizioni di vendita e recesso", "/termini"], ["Trasparenza e AI", "/trasparenza"]] },
] as const;

export function PieDiPagina() {
  return (
    <footer className="border-t border-line px-6 py-10">
      <div className="mx-auto grid max-w-5xl gap-8 text-[14px] text-ink-muted md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs leading-[21px]">
            Orientamento dalle medie al lavoro: i lavori che ti somigliano e la strada per arrivarci. Progetto di {SITO.titolare}, {SITO.citta}.
          </p>
          <p className="mt-2">
            <a href={`mailto:${SITO.email}`} className="font-bold underline">{SITO.email}</a>
          </p>
        </div>
        {LINK.map((g) => (
          <nav key={g.titolo} aria-label={g.titolo}>
            <p className="font-bold uppercase tracking-wider text-[12px]">{g.titolo}</p>
            <ul className="mt-2 space-y-1.5">
              {g.voci.map(([nome, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-ink hover:underline">{nome}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-5xl text-[13px] text-ink-muted">© 2026 Chi Sarò Da Grande</p>
    </footer>
  );
}
