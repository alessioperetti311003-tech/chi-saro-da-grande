import { Logo } from "@/components/ui";
import { SITO } from "@/lib/sito";
import { IconeSocial } from "@/components/social";
import { PreferenzeCookie } from "@/components/cookie";
import { AVVERTENZA_BREVE } from "@/lib/avvertenza";
import { consulenzeAttive } from "@/lib/servizi";

// Con le prenotazioni spente (CONSULENZA_ATTIVA=0) la consulenza sparisce dal menu e dal piè di pagina.
export function Intestazione() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        <a href="/" aria-label="Chi Sarò Da Grande, vai alla pagina iniziale">
          <Logo />
        </a>
        <nav className="flex items-center gap-2 text-[15px] font-bold sm:gap-5" aria-label="Sezioni">
          {consulenzeAttive() && <a href="/consulenza" className="hidden hover:underline min-[375px]:inline">Consulenza</a>}
          <a href="/carriere" className={`hidden hover:underline ${consulenzeAttive() ? "min-[560px]:inline" : "min-[375px]:inline"}`}>Carriere</a>
          <a href="/profilo" className="flex items-center gap-1.5 whitespace-nowrap rounded-pill border-2 border-line bg-surface-raised px-2.5 py-2 hover:border-ink md:px-3" aria-label="Il mio profilo">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="7" r="3.5" />
              <path d="M5 21 C5 15.5 8 13 12 13 C16 13 19 15.5 19 21" />
            </svg>
            <span className="hidden md:inline">Il mio profilo</span>
          </a>
          <a href="/questionario" className="whitespace-nowrap rounded-pill border-2 border-ink bg-highlight px-3.5 py-2 text-[14px] font-extrabold sm:px-5 sm:text-[15px]">
            <span className="sm:hidden">Inizia</span>
            <span className="hidden sm:inline">Inizia le domande</span>
          </a>
        </nav>
      </div>
    </header>
  );
}

const LINK = [
  { titolo: "Il sito", voci: [["La consulenza", "/consulenza"], ["Il questionario", "/questionario"], ["Carriere", "/carriere"], ["Il mio profilo", "/profilo"], ["Seguici", "/#seguici"], ["Contribuisci", "/contribuisci"]] },
  { titolo: "Regole", voci: [["Privacy e cookie", "/privacy"], ["Condizioni e trasparenza", "/termini"]] },
] as const;

export function PieDiPagina() {
  return (
    <footer className="border-t border-line px-6 py-10">
      <div className="mx-auto grid max-w-5xl gap-8 text-[14px] text-ink-muted md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs leading-[21px]">
            Trova il lavoro che ti somiglia. Dal lavoro che sogni alla strada per arrivarci. Progetto di {SITO.titolare}, {SITO.citta}.
          </p>
          <p className="mt-2">
            <a href={`mailto:${SITO.email}`} className="font-bold underline">{SITO.email}</a>
          </p>
          <IconeSocial />
        </div>
        {LINK.map((g) => (
          <nav key={g.titolo} aria-label={g.titolo}>
            <p className="font-bold uppercase tracking-wider text-[12px]">{g.titolo}</p>
            <ul className="mt-2 space-y-1.5">
              {g.voci.filter(([, href]) => href !== "/consulenza" || consulenzeAttive()).map(([nome, href]) => (
                <li key={href}>
                  <a href={href} className="hover:text-ink hover:underline">{nome}</a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mx-auto mt-8 max-w-5xl text-[13px] text-ink-muted">
        {AVVERTENZA_BREVE}{" "}
        <a href="/termini#orientamento" className="font-bold underline hover:text-ink">Le norme di riferimento</a>
      </p>
      {/* Due comandi, non pagine: il recesso online (art. 54-bis del Codice del consumo) e la revisione delle scelte sui cookie
          (Linee guida del Garante del 10 giugno 2021) devono restare raggiungibili da ogni pagina. */}
      <p className="mx-auto mt-4 flex max-w-5xl flex-wrap gap-x-6 gap-y-2 text-[14px] font-bold text-ink">
        <a href="/termini#recesso" className="underline">Recedere dal contratto qui</a>
        <PreferenzeCookie className="underline" />
      </p>
      <p className="mx-auto mt-2 max-w-5xl text-[13px] text-ink-muted">
        © 2026 Chi Sarò Da Grande{SITO.partitaIva ? ` · ${SITO.titolare}, ${SITO.sede || SITO.citta} · P. IVA ${SITO.partitaIva}` : ""}
      </p>
    </footer>
  );
}
