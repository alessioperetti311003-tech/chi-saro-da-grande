import { AREE, CARRIERE_VETRINA, areaDaSlug } from "@/lib/aree";
import { CARRIERE } from "@/lib/carriere";
import { pagamentoObbligatorio, prezzoTesto } from "@/lib/servizi";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Omino, Pulsante, Sezione } from "@/components/ui";

export const dynamic = "force-dynamic";

const TAPPE = [
  { quando: "Alle medie", domanda: "Che superiori scelgo?" },
  { quando: "Dopo il diploma", domanda: "Che università faccio?" },
  { quando: "Dopo gli studi", domanda: "E adesso, che lavoro?" },
  { quando: "Se cambi idea", domanda: "Da dove riparto?" },
];

const PASSI = [
  {
    titolo: "Rispondi al questionario",
    testo:
      "Quattro parti: cosa ti piace fare, come vuoi lavorare, dove sei oggi e una serie di sfide «questo o quello». Le domande cambiano se sei alle medie, alle superiori, all'università o al lavoro.",
  },
  {
    titolo: "Guarda i lavori più vicini a te",
    testo:
      "Ricevi una lista di lavori in ordine. Per ognuno ti spieghiamo perché è lì e quanto si avvicina ai tuoi interessi, a quello che conta per te e al modo in cui vuoi lavorare.",
  },
  {
    titolo: "Scopri la strada per arrivarci",
    testo:
      "Per ogni lavoro vedi il primo passo da fare da dove sei, le scelte che pesano di più, come scuola, università o corsi, e le alternative. Puoi scaricare tutto in PDF.",
  },
];

const MISURA = [
  {
    titolo: "Cosa ti piace fare",
    testo: "Le attività che ti attirano: aggiustare un motore, risolvere un problema di logica, disegnare, ascoltare qualcuno, organizzare un evento.",
  },
  {
    titolo: "Come vuoi lavorare",
    testo: "In ufficio, in ospedale o all'aperto. In squadra o da solo, con le mani o al computer, e quanta responsabilità vuoi avere.",
  },
  {
    titolo: "Cosa conta per te",
    testo: "Quando non puoi avere tutto, cosa metti prima tra guadagno, stabilità, tempo libero, autonomia e aiutare gli altri.",
  },
  {
    titolo: "Dove sei oggi",
    testo: "La scuola o l'università che fai, le materie o le competenze in cui vai bene, le esperienze che hai già, quanti anni vuoi ancora studiare.",
  },
];

export default function Home() {
  const pagamento = pagamentoObbligatorio();
  return (
    <>
      <Intestazione />
      <main>
        {/* Apertura: cos'è il sito, l'omino, il sentiero e la meta */}
        <section className="px-6 pb-12 pt-10 md:pb-20 md:pt-16">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.25fr_1fr]">
            <div>
              <h1 className="text-[46px] font-extrabold leading-[50px] tracking-tight md:text-[64px] md:leading-[66px]">
                Chi Sarò
                <br />
                <span className="evidenzia">Da Grande</span>
              </h1>
              <p className="mt-6 max-w-xl text-[20px] leading-[30px]">
                Un questionario di orientamento che ti mostra i lavori più vicini a te e la strada per arrivarci, partendo da dove sei oggi.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Pulsante href="/questionario">Inizia il questionario</Pulsante>
                <Pulsante href="/carriere" variante="secondario">
                  Esplora le carriere
                </Pulsante>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[220px] md:max-w-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-marchio.svg"
                alt="Un omino con lo zaino cammina sul sentiero tratteggiato verso la bandierina della meta"
                className="w-full"
                width={160}
                height={160}
              />
            </div>
          </div>
        </section>

        {/* Il problema */}
        <Sezione occhiello="Perché esiste" titolo="Di solito si sceglie un pezzo alla volta">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
            A ogni passaggio si decide guardando solo il tratto successivo, e spesso senza sapere dove porta. Qui fai il contrario: prima vedi
            quali lavori ti somigliano, poi quali scuole, corsi ed esperienze servono per arrivarci da dove sei.
          </p>
        </Sezione>

        {/* Come funziona */}
        <Sezione id="come-funziona" occhiello="Come funziona" titolo="Tre passi">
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

        {/* Cosa guarda */}
        <Sezione id="cosa-guarda" occhiello="Cosa guarda il questionario" titolo="Quattro cose su di te">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {MISURA.map((p) => (
              <div key={p.titolo} className="rounded-md border-2 border-line bg-surface-raised p-5">
                <h3 className="text-[19px] font-extrabold leading-[25px]">{p.titolo}</h3>
                <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">{p.testo}</p>
              </div>
            ))}
          </div>

          <h3 className="mt-14 text-[30px] font-extrabold leading-[36px] md:text-[40px] md:leading-[46px]">Gli interessi: sei aree</h3>
          <p className="mb-8 mt-3 max-w-3xl text-[18px] leading-[28px] text-ink-muted">
            Le attività che ti piacciono si raggruppano in sei aree. Quasi tutti ne hanno due o tre forti: il risultato guarda la tua
            combinazione, non solo l&apos;area più alta.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AREE.map((a) => (
              <article key={a.slug} className="overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
                <div className={`${a.sfondo} ${a.testo} px-5 py-3`}>
                  <h4 className="text-[22px] font-extrabold leading-[28px]">{a.nome}</h4>
                </div>
                <div className="p-5">
                  <p className="text-[16px] leading-[24px]">{a.descrizione}</p>
                  <p className="mt-3 text-[14px] font-semibold text-ink-muted">Per esempio: {a.esempi.join(", ")}</p>
                </div>
              </article>
            ))}
          </div>
        </Sezione>

        {/* Il questionario */}
        <Sezione occhiello="Il questionario" titolo="Com'è fatto">
          <div className="flex flex-col items-center gap-6 rounded-md border-2 border-line bg-surface-raised p-6 sm:flex-row">
            <Omino nome="omino-guida" alt="L'omino guida con la bandierina" className="h-32 w-auto shrink-0" />
            <div className="space-y-3 text-[17px] leading-[26px]">
              <p>
                Le domande sono di otto tipi diversi, dalle scelte multiple alle classifiche. Nell&apos;ultima parte le sfide «questo o quello»
                si adattano a quello che hai risposto prima.
              </p>
              <p>A ogni quarto di strada l&apos;omino guida ti mostra a che punto sei.</p>
              <p className="text-ink-muted">
                Mentre rispondi, le risposte restano sul tuo dispositivo: puoi fermarti e riprendere quando vuoi.
              </p>
            </div>
          </div>
        </Sezione>

        {/* Carriere */}
        <Sezione id="carriere" occhiello="Le carriere" titolo="Un omino per ogni carriera">
          <p className="-mt-4 mb-8 max-w-3xl text-[17px] leading-[26px] text-ink-muted">
            {CARRIERE.length} lavori in {new Set(CARRIERE.map((c) => c.settore)).size} settori. Le schede complete spiegano cosa si fa, come ci si
            arriva e cosa conta da dove sei, con le fonti ufficiali.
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
                  <Omino nome={c.omino} alt={`${c.nome}: ${c.oggetti}`} className="h-28 w-auto" />
                  <h3 className="mt-2 text-[18px] font-extrabold leading-[23px]">{c.nome}</h3>
                  <span className={`${a.sfondo} ${a.testo} mt-2 rounded-pill px-3 py-0.5 text-[12px] font-bold`}>{a.nome}</span>
                  {voce?.inBreve && <p className="mt-3 text-[14px] leading-[20px] text-ink-muted">{voce.inBreve}</p>}
                </a>
              );
            })}
            <a
              href="/carriere"
              className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-ink-muted p-4 text-center transition-colors hover:border-ink"
            >
              <Omino nome="omino-base" alt="" className="h-28 w-auto opacity-60" />
              <p className="mt-2 text-[17px] font-extrabold">E molte altre</p>
              <p className="mt-1 text-[14px] text-ink-muted">Tutto il catalogo, per settore e per area</p>
            </a>
          </div>
        </Sezione>

        {/* Genitori */}
        <Sezione id="genitori" occhiello="Per i genitori" titolo="Se chi risponde è minorenne">
          <div className="max-w-3xl space-y-3 rounded-md bg-surface-raised p-6 text-[17px] leading-[26px] ring-2 ring-line">
            <p>
              {pagamento
                ? `Il questionario è gratuito. Il profilo completo costa ${prezzoTesto()}, una volta sola, e lo può sbloccare solo un adulto: il link arriva via email a chi ha risposto.`
                : "Il questionario è pensato per chi deve scegliere. Il risultato arriva via email a chi ha risposto, con un link personale da guardare insieme."}
            </p>
            <p className="text-ink-muted">
              Raccogliamo solo l&apos;email, niente pubblicità e niente tracciamento. Il profilo non è una valutazione psicologica: è uno spunto per
              parlarne.
            </p>
          </div>
        </Sezione>

        {/* Chiusura */}
        <section className="px-6 pb-16">
          <div className="mx-auto flex max-w-5xl flex-col gap-6 rounded-md bg-ink px-6 py-10 text-on-dark md:flex-row md:items-center md:justify-between md:px-12">
            <div>
              <h2 className="text-[28px] font-extrabold leading-[34px] md:text-[36px] md:leading-[42px]">Da dove parti tu?</h2>
              <p className="mt-2 max-w-xl text-[17px] leading-[26px] text-on-dark/80">
                Rispondi alle domande e guarda quali lavori ti somigliano e come arrivarci.
              </p>
            </div>
            <div className="shrink-0">
              <Pulsante href="/questionario">Inizia il questionario</Pulsante>
            </div>
          </div>
        </section>
      </main>
      <PieDiPagina />
    </>
  );
}
