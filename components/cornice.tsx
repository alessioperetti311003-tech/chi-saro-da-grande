import { Logo } from "@/components/ui";

export function Intestazione() {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-3 sm:px-6">
        <a href="/" aria-label="Chi Sarò Da Grande, vai alla pagina iniziale">
          <Logo />
        </a>
        <nav className="flex gap-4 text-[15px] font-bold sm:gap-5" aria-label="Sezioni">
          <a href="/carriere" className="hover:underline">Carriere</a>
          <a href="/contribuisci" className="hover:underline">Contribuisci</a>
          <a href="/#come-funziona" className="hidden hover:underline sm:inline">Come funziona</a>
          <a href="/#genitori" className="hidden hover:underline sm:inline">Per i genitori</a>
        </nav>
      </div>
    </header>
  );
}

export function PieDiPagina() {
  return (
    <footer className="border-t border-line px-6 py-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 text-[14px] text-ink-muted md:flex-row md:items-center md:justify-between">
        <Logo />
        <p>
          © 2026 Chi Sarò Da Grande · Progetto in sviluppo ·{" "}
          <a href="/contribuisci" className="font-bold underline">Contribuisci alle schede</a>
        </p>
      </div>
    </footer>
  );
}
