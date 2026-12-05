/* eslint-disable @next/next/no-img-element */
import { AREE, CARRIERE_VETRINA, areaDaSlug } from "@/lib/aree";
import { CARRIERE } from "@/lib/carriere";
import { Logo, Omino, Pulsante, Sezione } from "@/components/ui";

const TAPPE = [
  { quando: "Alle medie", domanda: "Che superiori scelgo?" },
  { quando: "Dopo il diploma", domanda: "Che università faccio?" },
  { quando: "Dopo gli studi", domanda: "E adesso, che lavoro?" },
  { quando: "Se cambi idea", domanda: "Da dove riparto?" },
];

const PROFILO = [
  { titolo: "Interessi", testo: "Cosa ti piace fare. Sono le sei aree qui sotto." },
  { titolo: "Valori", testo: "Cosa conta per te in un lavoro: autonomia, stabilità, aiutare, creare." },
  { titolo: "Modo di lavorare", testo: "In squadra o da solo, al chiuso o all'aperto, routine o novità." },
  { titolo: "Punti di forza", testo: "Le cose che ti vengono bene e quelle che vuoi allenare." },
];

const PASSI = [
  {
    titolo: "Fai il test",
    testo: "Una ventina di minuti su interessi, valori, stile e punti di forza. La versione breve è gratis.",
  },
  {
    titolo: "Scopri le carriere che ti somigliano",
    testo: "Le più compatibili con te, ognuna con il suo perché, accanto a quelle che sogni.",
  },
  {
    titolo: "Ricevi il tuo percorso a ritroso",
    testo: "Dalla meta a oggi: cosa fare adesso, nei prossimi anni, le scelte decisive e le alternative.",
  },
];

const GENITORI = [
  {
    titolo: "Uno strumento di consapevolezza",
    testo: "Non dà etichette: aiuta tuo figlio a conoscersi, con un metodo spiegato passo per passo.",
  },
  {
    titolo: "Percorsi concreti",
    testo: "Per ogni carriera: scuole, corsi, tempi, momenti decisivi e alternative, con le fonti ufficiali.",
  },
  {
    titolo: "Sceglie lui, sceglie lei",
    testo: "Aiutiamo tuo figlio a scegliere con più informazioni. Non scegliamo al posto suo.",
  },
];

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <a href="#" aria-label="Chi Sarò Da Grande, torna all'inizio">
            <Logo />
          </a>
          <nav className="hidden gap-6 text-[15px] font-bold md:flex" aria-label="Sezioni">
            <a href="#come-funziona" className="hover:underline">Come funziona</a>
            <a href="#aree" className="hover:underline">Il profilo</a>
            <a href="/carriere" className="hover:underline">Carriere</a>
            <a href="#genitori" className="hover:underline">Per i genitori</a>
          </nav>
          <a href="#come-funziona" className="rounded-pill border-2 border-ink bg-highlight px-4 py-1.5 text-[14px] font-extrabold md:hidden">
            Come funziona
          </a>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="px-6 pb-12 pt-10 md:pb-20 md:pt-16">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <p className="mb-5 inline-block rounded-pill border-2 border-line bg-surface-raised px-4 py-1.5 text-[13px] font-bold">
                Dalle medie al primo lavoro, e quando cambi idea
              </p>
              <h1 className="text-[48px] font-extrabold leading-[52px] tracking-tight md:text-[64px] md:leading-[66px]">
                Parti dalla <span className="evidenzia">fine</span>.
              </h1>
              <p className="mt-5 max-w-xl text-[19px] leading-[29px] text-ink-muted">
                Scegli il lavoro che sogni e scopri cosa fare adesso, da dove sei, per arrivarci. Non una tappa alla volta:
                tutta la strada.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Pulsante href="#come-funziona">Scopri come funziona</Pulsante>
                <Pulsante href="/carriere" variante="secondario">Esplora le carriere</Pulsante>
              </div>
              <p className="mt-4 text-[14px] font-semibold text-ink-muted">Il test arriva nel 2027. Intanto guardati intorno.</p>
            </div>
            <div className="mx-auto w-full max-w-[200px] md:max-w-sm">
              <img src="/brand/logo-marchio.svg" alt="Un omino parte dal sentiero tratteggiato verso la sua meta" className="w-full" width={160} height={160} />
            </div>
          </div>
        </section>

        {/* Il problema */}
        <Sezione occhiello="Il problema" titolo="Oggi l'orientamento ti fa scegliere a tappe">
          <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TAPPE.map((t, i) => (
              <div
                key={t.quando}
                className={`rounded-md border-2 p-6 ${i === TAPPE.length - 1 ? "border-dashed border-ink-muted" : "border-line bg-surface-raised"}`}
              >
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{t.quando}</p>
                <p className="mt-2 text-[22px] font-extrabold leading-[28px]">{t.domanda}</p>
              </div>
            ))}
          </div>
          <div className="sentiero my-8" aria-hidden="true" />
          <p className="max-w-3xl text-[19px] leading-[29px]">
            Ogni volta qualcuno ti guarda un pezzo di strada, e se cambi idea si ricomincia da capo. Noi partiamo dalla{" "}
            <span className="evidenzia font-extrabold">meta</span> e ti mostriamo il percorso intero, da dove sei oggi al lavoro che vuoi
            fare. Non conta quanti anni hai: conta da dove parti.
          </p>
        </Sezione>

        {/* Come funziona */}
        <Sezione id="come-funziona" occhiello="Come funziona" titolo="Tre passi, dalla meta a oggi">
          <ol className="grid gap-4 md:grid-cols-3">
            {PASSI.map((p, i) => (
              <li key={p.titolo} className="rounded-md border-2 border-ink bg-surface-raised p-6">
                <span className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-pill bg-highlight text-[20px] font-extrabold">
                  {i + 1}
                </span>
                <h3 className="text-[20px] font-bold leading-[26px]">{p.titolo}</h3>
                <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{p.testo}</p>
              </li>
            ))}
          </ol>
        </Sezione>

        {/* Le sei aree */}
        <Sezione id="aree" occhiello="Il tuo profilo" titolo="Il test guarda quattro cose, non una">
          <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROFILO.map((p, i) => (
              <div key={p.titolo} className="rounded-md border-2 border-line bg-surface-raised p-5">
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{i + 1}</p>
                <h3 className="mt-1 text-[19px] font-extrabold leading-[25px]">{p.titolo}</h3>
                <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{p.testo}</p>
              </div>
            ))}
          </div>
          <h3 className="text-[24px] font-extrabold leading-[30px]">Gli interessi: sei aree</h3>
          <p className="mb-8 mt-2 max-w-3xl text-[17px] leading-[26px] text-ink-muted">
            Ognuno ha il suo mix: nessuna area è migliore delle altre. Due persone con le stesse aree possono avere valori e modi di
            lavorare molto diversi, ed è per questo che contano tutte e quattro le cose.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AREE.map((a) => (
              <article key={a.slug} className="overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
                <div className={`${a.sfondo} ${a.testo} px-5 py-3`}>
                  <p className="text-[13px] font-bold uppercase tracking-wider">Area {a.tecnico.toLowerCase()}</p>
                  <h3 className="text-[22px] font-extrabold leading-[28px]">{a.nome}</h3>
                </div>
                <div className="p-5">
                  <p className="text-[16px] leading-[24px]">{a.descrizione}</p>
                  <p className="mt-3 text-[14px] font-semibold text-ink-muted">Per esempio: {a.esempi.join(", ")}</p>
                </div>
              </article>
            ))}
          </div>
        </Sezione>

        {/* Carriere */}
        <Sezione id="carriere" occhiello="Le carriere" titolo="Un omino per ogni carriera">
          <p className="-mt-4 mb-8 max-w-3xl text-[17px] leading-[26px] text-ink-muted">
            Ogni carriera ha la sua pagina. Le schede complete raccontano cosa si fa davvero, le strade per arrivarci e cosa conta da dove sei, con le fonti ufficiali.
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {CARRIERE_VETRINA.map((c) => {
              const a = areaDaSlug(c.area);
              const voce = CARRIERE.find((x) => x.slug === c.slug);
              return (
                <a key={c.nome} href={`/carriere/${c.slug}`} className="flex flex-col items-center rounded-md border-2 border-line bg-surface-raised p-4 text-center transition-colors hover:border-ink">
                  <Omino nome={c.omino} alt={`${c.nome}: ${c.oggetti}`} className="h-32 w-auto" />
                  <h3 className="mt-2 text-[18px] font-extrabold">{c.nome}</h3>
                  <span className={`${a.sfondo} ${a.testo} mt-2 rounded-pill px-3 py-0.5 text-[12px] font-bold`}>{a.nome}</span>
                  <p className="mt-3 text-[13px] font-semibold text-ink-muted">{voce?.scheda ? "Scheda completa" : "Apri la pagina"}</p>
                </a>
              );
            })}
            <a href="/carriere" className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-ink-muted p-4 text-center transition-colors hover:border-ink">
              <Omino nome="omino-base" alt="Un omino senza oggetti: la prossima carriera" className="h-32 w-auto opacity-60" />
              <p className="mt-2 text-[16px] font-extrabold">E molte altre</p>
              <p className="mt-1 text-[13px] font-semibold text-ink-muted">{CARRIERE.length} carriere nel catalogo</p>
            </a>
          </div>
        </Sezione>

        {/* Genitori */}
        <Sezione id="genitori" occhiello="Per i genitori" titolo={<>Una scelta <span className="evidenzia">informata</span>, presa da chi la vive</>}>
          <div className="grid gap-4 md:grid-cols-3">
            {GENITORI.map((g) => (
              <div key={g.titolo} className="rounded-md bg-surface-raised p-6 ring-2 ring-line">
                <h3 className="text-[20px] font-bold leading-[26px]">{g.titolo}</h3>
                <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">{g.testo}</p>
              </div>
            ))}
          </div>
        </Sezione>

        {/* Chiusura */}
        <section className="px-6 pb-16">
          <div className="mx-auto max-w-5xl rounded-md bg-ink px-6 py-10 text-on-dark md:px-12">
            <p className="text-[13px] font-bold uppercase tracking-wider text-highlight">Stiamo costruendo la strada</p>
            <h2 className="mt-2 text-[28px] font-extrabold leading-[34px] md:text-[36px] md:leading-[42px]">
              Il test arriva nel 2027. Il catalogo delle carriere cresce già adesso.
            </h2>
            <p className="mt-3 max-w-2xl text-[17px] leading-[26px] text-on-dark/80">
              Ogni scheda completa esce solo dopo aver controllato le fonti ufficiali. Se fai uno di questi lavori, o conosci un canale che lo
              racconta bene, puoi aiutarci a scriverle.
            </p>
            <div className="mt-6">
              <Pulsante href="/contribuisci">Contribuisci alle schede</Pulsante>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-6 py-8">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 text-[14px] text-ink-muted md:flex-row md:items-center md:justify-between">
          <Logo />
          <p>© 2026 Chi Sarò Da Grande · Progetto in sviluppo</p>
        </div>
      </footer>
    </>
  );
}
