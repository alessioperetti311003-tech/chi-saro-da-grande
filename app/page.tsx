import { AREE, CARRIERE_VETRINA, areaDaSlug } from "@/lib/aree";
import { CARRIERE } from "@/lib/carriere";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Omino, Pulsante, Sezione } from "@/components/ui";

const TAPPE = [
  { quando: "Alle medie", domanda: "Che superiori scelgo?" },
  { quando: "Dopo il diploma", domanda: "Che università faccio?" },
  { quando: "Dopo gli studi", domanda: "E adesso, che lavoro?" },
  { quando: "Se cambi idea", domanda: "Da dove riparto?" },
];

const PASSI = [
  {
    titolo: "Fai il percorso",
    testo: "Cento domande, circa mezz'ora, in quattro parti. Le domande cambiano se sei alle medie, alle superiori, all'università o al lavoro.",
  },
  {
    titolo: "Scopri le carriere che ti somigliano",
    testo: "In ordine, ognuna con il suo perché e con quanto ti somiglia parte per parte. Accanto, la carriera a cui pensavi tu.",
  },
  {
    titolo: "Ricevi il tuo percorso a ritroso",
    testo: "Dalla meta a oggi: il primo passo da dove sei, le scelte decisive, le alternative. Tutto anche in PDF.",
  },
];

const MISURA = [
  { titolo: "Cosa ti piace fare", testo: "Ventitré interessi concreti, raccolti in sei aree: dal costruire con le mani al fare impresa." },
  { titolo: "Come vuoi lavorare", testo: "Dove ti vedi, da solo o in squadra, con le mani o con la testa, e le cose che non vorresti mai." },
  { titolo: "Cosa conta per te", testo: "Guadagno, stabilità, autonomia, aiutare gli altri: cosa scegli quando non puoi avere tutto." },
  { titolo: "Il tuo momento", testo: "Materie se vai a scuola, competenze se studi o lavori, e quanti anni vuoi o puoi dedicare a formarti." },
];

const MODI = [
  { nome: "Cerchi", testo: "Quanto ti piacerebbe un'attività, da «per niente» a «molto»." },
  { nome: "Scelte multiple", testo: "Tra otto cose, scegli le tre che senti tue." },
  { nome: "Duelli", testo: "Due attività che ti piacciono: quale scegli? Si adattano alle tue risposte." },
  { nome: "Cursori", testo: "Da solo o in squadra, regole o libertà: tocchi il punto che ti somiglia." },
  { nome: "Questo o quello", testo: "Due cose che contano nel lavoro: a quale rinunceresti meno?" },
  { nome: "Classifica", testo: "Metti in ordine le tre cose più importanti per te." },
  { nome: "Offerte di lavoro", testo: "Cinque proposte con pro e contro: quale accetti, quale rifiuti?" },
  { nome: "La tua idea", testo: "Se hai già un lavoro in mente, lo cerchi nel catalogo e lo ritrovi nel risultato." },
];

const GENITORI = [
  {
    titolo: "Uno strumento di consapevolezza",
    testo: "Non dà etichette e non decide al posto di nessuno: aiuta tuo figlio a conoscersi, con un calcolo spiegato passo per passo.",
  },
  {
    titolo: "Percorsi concreti",
    testo: "Per ogni carriera: scuole, corsi, tempi, momenti decisivi e alternative, con le fonti ufficiali e la data di verifica.",
  },
  {
    titolo: "Acquisti tu, risponde chi fa il percorso",
    testo: "L'acquisto è riservato ai maggiorenni. Ricevi un link personale da mandare a chi farà il percorso: il risultato lo vedete tutti e due.",
  },
  {
    titolo: "Dati al minimo",
    testo: "Niente pubblicità e niente tracciamento. Raccogliamo solo quello che serve al percorso, e si può cancellare quando si vuole.",
  },
];

export default function Home() {
  return (
    <>
      <Intestazione />
      <main>
        {/* Apertura */}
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
                Scopri le carriere che ti somigliano e cosa fare adesso, da dove sei, per arrivarci. Non una tappa alla volta: tutta la
                strada.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Pulsante href="/percorso">Inizia il percorso</Pulsante>
                <Pulsante href="/carriere" variante="secondario">
                  Esplora le carriere
                </Pulsante>
              </div>
              <p className="mt-4 text-[14px] font-semibold text-ink-muted">
                Cento domande, circa mezz&apos;ora. Il percorso è in fase di prova: per ora è gratuito.
              </p>
            </div>
            <div className="mx-auto w-full max-w-[200px] md:max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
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
          <div className="mt-8">
            <Pulsante href="/percorso">Scopri il percorso</Pulsante>
          </div>
        </Sezione>

        {/* Cosa misura */}
        <Sezione id="cosa-misura" occhiello="Cosa guarda il percorso" titolo="Quattro cose, non una">
          <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MISURA.map((p, i) => (
              <div key={p.titolo} className="rounded-md border-2 border-line bg-surface-raised p-5">
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Parte {i + 1}</p>
                <h3 className="mt-1 text-[19px] font-extrabold leading-[25px]">{p.titolo}</h3>
                <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{p.testo}</p>
              </div>
            ))}
          </div>
          <p className="mb-10 max-w-3xl text-[17px] leading-[26px]">
            Ogni risposta pesa sulle carriere: se scegli il guadagno invece della stabilità, se vuoi lavorare all&apos;aperto, se non vuoi
            turni di notte, il risultato cambia. E per ogni carriera ti mostriamo quanto ti somiglia, parte per parte.
          </p>
          <h3 className="text-[24px] font-extrabold leading-[30px]">Gli interessi: sei aree</h3>
          <p className="mb-8 mt-2 max-w-3xl text-[17px] leading-[26px] text-ink-muted">
            Ognuno ha il suo mix: nessuna area è migliore delle altre. Due persone con le stesse aree possono avere valori e modi di lavorare
            molto diversi, ed è per questo che contano tutte e quattro le parti.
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

        {/* Modi di rispondere */}
        <Sezione occhiello="Mezz'ora che scorre" titolo="Otto modi di rispondere">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MODI.map((m) => (
              <div key={m.nome} className="rounded-md border-2 border-line bg-surface-raised p-5">
                <h3 className="text-[18px] font-extrabold">{m.nome}</h3>
                <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{m.testo}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-col items-center gap-5 rounded-md border-2 border-dashed border-ink-muted p-6 sm:flex-row">
            <Omino nome="omino-guida" alt="L'omino guida con la bandierina" className="h-32 w-auto shrink-0" />
            <p className="text-[17px] leading-[26px]">
              Ogni quarto di strada spunta l&apos;omino guida a dirti dove sei arrivato. Le risposte restano sul tuo dispositivo: puoi
              fermarti e riprendere quando vuoi.
            </p>
          </div>
        </Sezione>

        {/* Carriere */}
        <Sezione id="carriere" occhiello="Le carriere" titolo="Un omino per ogni carriera">
          <p className="-mt-4 mb-8 max-w-3xl text-[17px] leading-[26px] text-ink-muted">
            {CARRIERE.length} carriere in {new Set(CARRIERE.map((c) => c.settore)).size} settori. Le schede complete raccontano cosa si fa
            davvero, le strade per arrivarci e cosa conta da dove sei, con le fonti ufficiali.
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {CARRIERE_VETRINA.map((c) => {
              const a = areaDaSlug(c.area);
              const voce = CARRIERE.find((x) => x.slug === c.slug);
              return (
                <a
                  key={c.nome}
                  href={`/carriere/${c.slug}`}
                  className="flex flex-col items-center rounded-md border-2 border-line bg-surface-raised p-4 text-center transition-colors hover:border-ink"
                >
                  <Omino nome={c.omino} alt={`${c.nome}: ${c.oggetti}`} className="h-32 w-auto" />
                  <h3 className="mt-2 text-[18px] font-extrabold">{c.nome}</h3>
                  <span className={`${a.sfondo} ${a.testo} mt-2 rounded-pill px-3 py-0.5 text-[12px] font-bold`}>{a.nome}</span>
                  <p className="mt-3 text-[13px] font-semibold text-ink-muted">{voce?.scheda ? "Scheda completa" : "Apri la pagina"}</p>
                </a>
              );
            })}
            <a
              href="/carriere"
              className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-ink-muted p-4 text-center transition-colors hover:border-ink"
            >
              <Omino nome="omino-base" alt="Un omino senza oggetti: la prossima carriera" className="h-32 w-auto opacity-60" />
              <p className="mt-2 text-[16px] font-extrabold">E molte altre</p>
              <p className="mt-1 text-[13px] font-semibold text-ink-muted">{CARRIERE.length} carriere nel catalogo</p>
            </a>
          </div>
        </Sezione>

        {/* Genitori */}
        <Sezione
          id="genitori"
          occhiello="Per i genitori"
          titolo={
            <>
              Una scelta <span className="evidenzia">informata</span>, presa da chi la vive
            </>
          }
        >
          <div className="grid gap-4 md:grid-cols-2">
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
            <p className="text-[13px] font-bold uppercase tracking-wider text-highlight">Fase di prova</p>
            <h2 className="mt-2 text-[28px] font-extrabold leading-[34px] md:text-[36px] md:leading-[42px]">
              Il percorso è aperto: provalo e dicci com&apos;è andata.
            </h2>
            <p className="mt-3 max-w-2xl text-[17px] leading-[26px] text-on-dark/80">
              Stiamo tarando il calcolo con le prime risposte e completando le schede delle carriere, una per una, solo dopo aver controllato le
              fonti ufficiali. Se fai uno di questi lavori, puoi aiutarci a scriverle.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Pulsante href="/percorso">Inizia il percorso</Pulsante>
              <a
                href="/contribuisci"
                className="inline-flex items-center justify-center rounded-pill border-2 border-on-dark px-6 py-3 text-[17px] font-extrabold text-on-dark"
              >
                Contribuisci alle schede
              </a>
            </div>
          </div>
        </section>
      </main>
      <PieDiPagina />
    </>
  );
}
