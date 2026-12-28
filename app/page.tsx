// La home porta alla consulenza: prima il questionario gratis, poi l'anteprima, poi la videochiamata.
import { CARRIERE_VETRINA, areaDaSlug } from "@/lib/aree";
import { CARRIERE } from "@/lib/carriere";
import { consulenzeAttive, prezzoConsulenzaTesto, profiloInAnteprima, quandoSiApre } from "@/lib/servizi";
import { DURATA } from "@/lib/consulenze";
import { DOMANDE_ANTEPRIMA, DOMANDE_PREPARAZIONE } from "@/lib/offerta";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Illustrazione, Omino, Pulsante } from "@/components/ui";
import { Fascia, Icona } from "@/components/home";
import { ChiTiAscolta, FasiConsulenza, GratisECompreso } from "@/components/offerta";
import { InvitoFisso } from "@/components/invito-fisso";
import { SezioneSocial } from "@/components/social";
import { SITO } from "@/lib/sito";
import { AVVERTENZA_CONSULENZA, AVVERTENZA_QUESTIONARIO } from "@/lib/avvertenza";

export const dynamic = "force-dynamic";

function Titolo({ children, testo }: { children: React.ReactNode; testo?: string }) {
  return (
    <header className="mb-10 max-w-3xl">
      <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">{children}</h2>
      {testo && <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">{testo}</p>}
    </header>
  );
}

export default function Home() {
  const prezzo = prezzoConsulenzaTesto();
  const attive = consulenzeAttive();
  const anteprima = profiloInAnteprima();
  const DOMANDE_FREQUENTI = [
    {
      icona: "euro",
      domanda: "Cosa è gratis e cosa si paga?",
      risposta: anteprima
        ? `Sono gratis il catalogo delle carriere, le prime ${DOMANDE_ANTEPRIMA} domande e l'anteprima del profilo. Si paga solo la consulenza: ${prezzo}, una volta sola, quando la prenoti. Il profilo completo e il PDF sono compresi e si aprono ${quandoSiApre()}.`
        : !attive
          ? "Il catalogo delle carriere, il questionario e il profilo con il PDF sono gratis. Oggi sul sito non si paga niente."
          : `Sono gratis il catalogo delle carriere, il questionario e il profilo, con il PDF. Si paga solo la consulenza: ${prezzo}, una volta sola, quando la prenoti.`,
    },
    {
      icona: "orologio",
      domanda: "Perché ci sono altre domande dopo le prime?",
      risposta: `Le prime ${DOMANDE_ANTEPRIMA} bastano per un primo risultato. Le altre ${DOMANDE_PREPARAZIONE} rendono il profilo più preciso${attive ? `: servono a preparare la videochiamata, così i ${DURATA} minuti si usano per ragionare` : ""}. Ti puoi fermare e riprendere quando vuoi.`,
    },
    {
      icona: "persone",
      domanda: "Ho meno di 18 anni: posso farlo?",
      risposta:
        "Il questionario sì: da 14 anni puoi rispondere da solo, sotto i 14 serve che un genitore sia d'accordo." +
        (attive ? " La consulenza la prenota e la paga un maggiorenne; se partecipa un minorenne, un genitore è presente all'inizio della videochiamata." : ""),
    },
    {
      icona: "bilancia",
      domanda: attive ? "È una consulenza psicologica?" : "È un test psicologico?",
      risposta: !attive ? AVVERTENZA_QUESTIONARIO : `No. ${AVVERTENZA_CONSULENZA} Anche il questionario non è un test psicologico: serve a orientarti tra i lavori.`,
    },
    {
      icona: "segnaposto",
      domanda: "E se devo spostare o annullare?",
      risposta: "Rispondi all'email di conferma: fino a 48 ore prima puoi spostare la consulenza o annullarla con il rimborso completo.",
    },
    {
      icona: "lucchetto",
      domanda: "Che cosa fate con le mie risposte?",
      risposta: "Servono solo a calcolare il profilo e, se la prenoti, a preparare la consulenza. Non le vendiamo e non le usiamo per la pubblicità; puoi cancellare il profilo quando vuoi.",
    },
  ];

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
                {attive
                  ? `Rispondi a ${DOMANDE_ANTEPRIMA} domande e vedi gratis il lavoro più vicino a te. Poi, se vuoi, ne parli ${DURATA} minuti in videochiamata con chi ti aiuta a capire la strada.`
                  : `Rispondi a ${DOMANDE_ANTEPRIMA} domande e vedi gratis i lavori più vicini a te, con il perché di ognuno e il primo passo da fare.`}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Pulsante href="/questionario">Inizia le domande</Pulsante>
                <Pulsante href={attive ? "/consulenza" : "/profilo/esempio"} variante="secondario">
                  {attive ? "Com'è la consulenza" : "Guarda un profilo di esempio"}
                </Pulsante>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[250px] md:max-w-sm">
              <Illustrazione nome="fiero" decorativa={false} className="block h-auto w-full" />
            </div>
          </div>
        </section>

        {attive && (
          <>
        {/* La consulenza, il cuore del sito */}
        <Fascia chiara id="consulenza">
          <Titolo testo={`Leggere una scheda aiuta. Parlarne con qualcuno, con le tue risposte davanti, aiuta a scegliere. Costa ${prezzo}, una volta sola.`}>
            {DURATA} minuti per capire da dove partire
          </Titolo>
          <FasiConsulenza />
          <div className="mt-12">
            <ChiTiAscolta />
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Pulsante href="/consulenza">{attive ? "Guarda i giorni liberi" : "Scopri la consulenza"}</Pulsante>
            <p className="text-[15px] leading-[22px] text-ink-muted">La prenota un maggiorenne. {AVVERTENZA_CONSULENZA}</p>
          </div>
        </Fascia>

        {/* Gratis e compreso */}
        <Fascia id="prezzi">
          <div className="grid items-center gap-10 md:grid-cols-[1fr_1.35fr] md:gap-14">
            <div>
              <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">Cosa è gratis e cosa no</h2>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                Lo sai prima di iniziare. {anteprima ? "L'anteprima resta tua" : "Il profilo resta tuo"} anche se non prenoti niente.
              </p>
              <a href="/profilo/esempio" className="mt-5 inline-block text-[17px] font-extrabold underline">
                Guarda il profilo completo di Luca, una persona inventata
              </a>
            </div>
            <GratisECompreso prezzo={prezzo} />
          </div>
        </Fascia>
          </>
        )}

        {/* Per i genitori */}
        <section id="genitori" className="scroll-mt-16 bg-area-investigativa-soft px-6 py-14 md:py-20">
          <div className="mx-auto grid max-w-5xl items-center gap-8 md:grid-cols-[auto_1fr] md:gap-14">
            <Illustrazione nome="scala" className="h-40 w-auto md:h-60" />
            <div>
              <h2 className="text-[32px] font-extrabold leading-[37px] md:text-[44px] md:leading-[49px]">Se sei un genitore</h2>
              <p className="mt-4 text-[18px] leading-[28px]">
                Ragazze e ragazzi arrivano alla scelta della scuola o dell&apos;università con tante informazioni e poche occasioni per ragionarci.{" "}
                {attive ? "La consulenza" : "Il questionario"} parte da quello che piace a loro e lo collega a percorsi reali, con le fonti ufficiali.
              </p>
              <p className="mt-3 text-[18px] leading-[28px]">
                {attive
                  ? "Se partecipa un minorenne, vi chiediamo di esserci all'inizio della videochiamata. Poi potete restare o lasciare spazio."
                  : "Il profilo si può scaricare in PDF e guardare insieme, con calma. Le scelte restano vostre."}
              </p>
              <a href={attive ? "/consulenza" : "/profilo/esempio"} className="mt-5 inline-block text-[17px] font-extrabold underline">
                {attive ? "Come si svolge la consulenza" : "Guarda un profilo di esempio"}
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
              {DOMANDE_FREQUENTI.filter((d) => attive || d.icona !== "segnaposto").map((d, i) => (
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
              <h2 className="text-[34px] font-extrabold leading-[39px] md:text-[48px] md:leading-[52px]">Si parte da {DOMANDE_ANTEPRIMA} domande</h2>
              <p className="mt-2 text-[19px] leading-[28px]">Dal telefono o dal computer, gratis. Alla fine vedi {anteprima ? "il lavoro più vicino" : "i lavori più vicini"} a te.</p>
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
