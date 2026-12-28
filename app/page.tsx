// La home porta al questionario: cosa si ottiene, come funziona, un profilo di esempio vero, poi catalogo e domande.
import { CARRIERE_VETRINA, areaDaSlug } from "@/lib/aree";
import { CARRIERE } from "@/lib/carriere";
import { DOMANDE_DOPO, DOMANDE_PRIMA, SITO } from "@/lib/sito";
import { DOMANDE, carrierePercorso } from "@/lib/percorso-dati";
import { calcola, type Risposte } from "@/lib/percorso";
import esempio from "@/data/percorso/esempio.json";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Illustrazione, Omino, Pulsante } from "@/components/ui";
import { Fascia, Icona } from "@/components/home";
import { InvitoFisso } from "@/components/invito-fisso";
import { SezioneSocial } from "@/components/social";
import { AVVERTENZA_QUESTIONARIO } from "@/lib/avvertenza";

export const metadata = { alternates: { canonical: "/" } };

const PASSI = [
  {
    titolo: `Rispondi a ${DOMANDE_PRIMA} domande`,
    testo: "Cosa ti piace fare, dove ti vedi, cosa conta per te. Senza registrarti e senza lasciare l'email.",
  },
  {
    titolo: "Leggi il tuo profilo",
    testo: "Vedi subito i lavori più vicini a te, il perché di ognuno e i tuoi interessi più forti. Lo puoi scaricare in PDF.",
  },
  {
    titolo: "Guarda la strada",
    testo: "Ogni lavoro ha una scheda che parte da dove sei: scuole, corsi, concorsi, con le fonti ufficiali.",
  },
];

const DOMANDE_FREQUENTI = [
  {
    icona: "euro",
    domanda: "È davvero tutto gratis?",
    risposta: "Sì: il catalogo delle carriere, il questionario, il profilo completo e il PDF. Sul sito non si compra niente e non c'è pubblicità.",
  },
  {
    icona: "orologio",
    domanda: "Quante domande sono?",
    risposta: `Con ${DOMANDE_PRIMA} domande hai già il profilo. Se vuoi renderlo più preciso ce ne sono altre ${DOMANDE_DOPO}, gratis anche quelle. Ti puoi fermare e riprendere quando vuoi.`,
  },
  {
    icona: "lucchetto",
    domanda: "Che cosa fate con le mie risposte?",
    risposta:
      "Niente: non le riceviamo. Il profilo si calcola nel tuo browser e resta sul tuo dispositivo. Per aprirlo altrove copi il link personale, per tenerlo scarichi il PDF.",
  },
  {
    icona: "bilancia",
    domanda: "È un test psicologico?",
    risposta: `No. ${AVVERTENZA_QUESTIONARIO}`,
  },
  {
    icona: "persone",
    domanda: "Ho meno di 14 anni: posso farlo?",
    risposta: "Sì, perché non ti chiediamo dati personali. Il consiglio è di guardare il profilo insieme a un genitore: è un buon modo per parlarne.",
  },
  {
    icona: "foglio",
    domanda: "Da dove vengono le informazioni sui lavori?",
    risposta: "Da ministeri, università, Ordini professionali e altre fonti ufficiali. Ogni scheda le elenca, con la data in cui le abbiamo controllate.",
  },
];

// I primi tre lavori del profilo di esempio, con il calcolo vero.
function lavoriEsempio() {
  return calcola(DOMANDE, esempio as unknown as Risposte, carrierePercorso()).prime.map((a) => ({ nome: a.carriera.nome, inBreve: a.carriera.inBreve }));
}

function Titolo({ children, testo }: { children: React.ReactNode; testo?: string }) {
  return (
    <header className="mb-10 max-w-3xl">
      <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">{children}</h2>
      {testo && <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">{testo}</p>}
    </header>
  );
}

export default function Home() {
  const luca = lavoriEsempio();

  return (
    <>
      <Intestazione />
      <main>
        {/* Apertura: cosa fa il sito e il primo passo */}
        <section className="bg-highlight-soft px-6 pt-10 md:pt-16">
          <div className="mx-auto grid max-w-5xl items-end gap-8 md:grid-cols-[1.3fr_1fr]">
            <div className="md:pb-20">
              <h1 className="text-[44px] font-extrabold leading-[47px] tracking-tight md:text-[66px] md:leading-[68px]">
                Trova il lavoro che ti <span className="evidenzia">somiglia</span>.
              </h1>
              <p className="mt-5 max-w-xl text-[20px] leading-[30px]">
                Rispondi a {DOMANDE_PRIMA} domande e vedi i lavori più vicini a te, il perché di ognuno e il primo passo da fare. È gratis e non serve
                registrarsi.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Pulsante href="/questionario">Inizia le domande</Pulsante>
                <Pulsante href="/profilo/esempio" variante="secondario">
                  Guarda un profilo di esempio
                </Pulsante>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[250px] md:max-w-sm">
              <Illustrazione nome="fiero" decorativa={false} className="block h-auto w-full" />
            </div>
          </div>
        </section>

        <Fascia chiara id="come-funziona">
          <Titolo>Dalle domande alla strada</Titolo>
          <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
            <span aria-hidden className="absolute bottom-3 left-[11px] top-3 border-l-[3px] border-dashed border-ink md:hidden" />
            <span aria-hidden className="absolute left-3 right-3 top-[11px] hidden border-t-[3px] border-dashed border-ink md:block" />
            {PASSI.map((p, i) => (
              <li key={p.titolo} className="relative pl-10 md:pl-0 md:pt-10">
                <span aria-hidden className={`absolute left-0 top-0 h-6 w-6 rounded-pill border-[3px] border-ink ${i === PASSI.length - 1 ? "bg-highlight" : "bg-surface-raised"}`} />
                <h3 className="text-[21px] font-extrabold leading-[27px]">{p.titolo}</h3>
                <p className="mt-2 text-[16px] leading-[25px] text-ink-muted">{p.testo}</p>
              </li>
            ))}
          </ol>
        </Fascia>

        {/* Un profilo vero, di una persona inventata */}
        <Fascia id="esempio">
          <div className="grid items-center gap-10 md:grid-cols-[1fr_1.2fr] md:gap-14">
            <div>
              <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">Com&apos;è fatto un profilo</h2>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                Luca è una persona inventata: fa il liceo scientifico, è volontario in ambulanza e ha risposto a tutte le domande. Il calcolo è quello vero.
              </p>
              <a href="/profilo/esempio" className="mt-5 inline-block text-[17px] font-extrabold underline">
                Apri il profilo completo di Luca
              </a>
            </div>
            <div className="rounded-md border-2 border-ink bg-surface-raised p-5 md:p-7">
              <p className="text-[15px] font-bold text-ink-muted">I tre lavori più vicini a Luca</p>
              <ol className="mt-3 divide-y-2 divide-line">
                {luca.map((l, i) => (
                  <li key={l.nome} className="flex gap-4 py-4 last:pb-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-ink text-[18px] font-extrabold text-on-dark">{i + 1}</span>
                    <div className="min-w-0">
                      <h3 className="text-[20px] font-extrabold leading-[26px]">{l.nome}</h3>
                      <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{l.inBreve}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Fascia>

        {/* Per i genitori */}
        <section id="genitori" className="scroll-mt-16 bg-area-investigativa-soft px-6 py-14 md:py-20">
          <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-[auto_1fr] md:gap-14">
            <Illustrazione nome="scala" className="h-40 w-auto md:h-60" />
            <div>
              <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">Se sei un genitore</h2>
              <p className="mt-4 text-[18px] leading-[28px]">
                Ragazze e ragazzi arrivano alla scelta della scuola o dell&apos;università con tante informazioni e poche occasioni per ragionarci. Il
                questionario parte da quello che piace a loro e lo collega a percorsi reali, con le fonti ufficiali.
              </p>
              <p className="mt-3 text-[18px] leading-[28px]">
                Il profilo si può scaricare in PDF e guardare insieme, con calma. Non chiediamo dati personali e non vendiamo niente.
              </p>
              <a href="/privacy" className="mt-5 inline-block text-[17px] font-extrabold underline">
                Come trattiamo i dati
              </a>
            </div>
          </div>
        </section>

        {/* Il catalogo */}
        <Fascia chiara id="carriere">
          <Titolo testo="Ogni scheda spiega cosa si fa, come ci si arriva, quanto si guadagna e cosa conta da dove sei, con le fonti ufficiali. Gratis, senza registrarsi.">
            {CARRIERE.length} lavori da guardare da vicino
          </Titolo>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {CARRIERE_VETRINA.slice(0, 7).map((c) => {
              const a = areaDaSlug(c.area);
              return (
                <a
                  key={c.nome}
                  href={`/carriere/${c.slug}`}
                  className="flex flex-col items-center rounded-md border-2 border-line bg-surface-raised p-4 text-center transition-colors hover:border-ink"
                >
                  <Omino nome={c.omino} alt={`${c.nome}: ${c.oggetti}`} className="h-28 w-auto" />
                  <h3 className="mt-2 text-[18px] font-extrabold leading-[23px]">{c.nome}</h3>
                  <span className={`${a.sfondo} ${a.testo} mt-2 rounded-pill px-3 py-0.5 text-[12px] font-bold`}>{a.nome}</span>
                </a>
              );
            })}
            <a
              href="/carriere"
              className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-ink-muted p-4 text-center transition-colors hover:border-ink"
            >
              <p className="text-[18px] font-extrabold">Tutto il catalogo</p>
              <p className="mt-1 text-[14px] text-ink-muted">Per settore e per area</p>
            </a>
          </div>
        </Fascia>

        {/* Domande frequenti */}
        <Fascia id="domande">
          <div data-senza-invito className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
            <div>
              <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">Prima di iniziare</h2>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                Se manca la tua domanda, scrivici a{" "}
                <a href={`mailto:${SITO.email}`} className="font-bold text-ink underline">
                  {SITO.email}
                </a>
                .
              </p>
            </div>
            <div className="faq overflow-hidden rounded-md border-2 border-ink bg-surface">
              {DOMANDE_FREQUENTI.map((d, i) => (
                <details key={d.domanda} open={i === 0} className="group border-t-2 border-line first:border-t-0 open:bg-highlight-soft">
                  <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 transition-colors hover:bg-highlight-soft [&::-webkit-details-marker]:hidden">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border-2 border-ink bg-highlight-soft transition-colors group-open:bg-highlight">
                      <Icona nome={d.icona} className="h-6 w-6" />
                    </span>
                    <span className="flex-1 text-[17px] font-extrabold leading-[23px] md:text-[18px] md:leading-[24px]">{d.domanda}</span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border-2 border-line bg-surface transition-transform duration-200 group-open:rotate-45 group-open:border-ink"
                      aria-hidden
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
                        <path d="M12 5 V19 M5 12 H19" />
                      </svg>
                    </span>
                  </summary>
                  <p className="pb-5 pl-5 pr-5 text-[16px] leading-[25px] text-ink md:pl-[80px] md:pr-14">{d.risposta}</p>
                </details>
              ))}
            </div>
          </div>
        </Fascia>

        <SezioneSocial />

        {/* Chiusura */}
        <section className="border-t border-line bg-highlight px-6 py-12 md:py-16">
          <div className="mx-auto flex max-w-5xl flex-col items-start gap-8 md:flex-row md:items-center">
            <div className="flex-1">
              <h2 className="text-[34px] font-extrabold leading-[39px] md:text-[48px] md:leading-[52px]">Si parte da {DOMANDE_PRIMA} domande</h2>
              <p className="mt-2 text-[19px] leading-[28px]">Dal telefono o dal computer, gratis. Alla fine vedi i lavori più vicini a te.</p>
            </div>
            <a href="/questionario" className="rounded-pill border-2 border-ink bg-surface-raised px-6 py-3 text-[17px] font-extrabold">
              Inizia le domande
            </a>
          </div>
        </section>
      </main>
      <InvitoFisso testo="Inizia le domande" />
      <PieDiPagina />
    </>
  );
}
