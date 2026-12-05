import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Pulsante } from "@/components/ui";
import { pagamentoObbligatorio, prezzoTesto } from "@/lib/servizi";

export const metadata: Metadata = {
  title: "Il percorso di orientamento — Chi Sarò Da Grande",
  description: "Cento domande, circa mezz'ora, per capire cosa ti piace, come vuoi lavorare, cosa conta per te e quali carriere ti somigliano.",
};
export const dynamic = "force-dynamic";

const PARTI = [
  {
    titolo: "Cosa ti piace fare",
    domande: 60,
    testo: "46 attività concrete a cui dai un voto, 6 scelte multiple e 8 duelli tra le cose che ti piacciono di più. I duelli si adattano alle tue risposte.",
    minuti: "circa 15 minuti",
  },
  {
    titolo: "Come vuoi lavorare",
    domande: 7,
    testo: "Dove ti vedi, quattro cursori sul modo di lavorare, che parte prendi in un gruppo e le cose che non vorresti mai.",
    minuti: "circa 3 minuti",
  },
  {
    titolo: "Cosa conta per te",
    domande: 11,
    testo: "Otto scelte tra due cose che contano nel lavoro, la tua classifica delle tre più importanti e cinque offerte di lavoro da accettare o rifiutare.",
    minuti: "circa 4 minuti",
  },
  {
    titolo: "Il tuo momento",
    domande: 22,
    testo: "Domande diverse per chi è alle medie, alle superiori, all'università o al lavoro: materie o competenze, esperienze, tempi e possibilità.",
    minuti: "circa 8 minuti",
  },
];

const PESI = [
  ["Interessi", "46%", "I ventitré interessi specifici e le sei aree. Contano la forma del tuo profilo, cioè cosa spicca rispetto al resto, e i duelli."],
  ["Valori", "16%", "Quanto contano per te i valori tipici di ogni lavoro: guadagno, stabilità, autonomia, aiutare, creatività, tempo per te, imparare, varietà."],
  ["Modo di lavorare", "14%", "I posti in cui ti vedi e i quattro cursori, confrontati con dove e come si lavora davvero in ogni carriera."],
  ["Materie o competenze", "12%", "Le materie che ti piacciono e ti riescono se vai a scuola, le competenze se studi all'università o lavori."],
  ["Percorso", "12%", "Quanto la strada è realistica da dove sei: anni di studio, tipo di scuola, tempo per formarti, settore in cui lavori."],
] as const;

export default function PaginaPercorso() {
  const aPagamento = pagamentoObbligatorio();
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-3xl">
          <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il percorso</p>
          <h1 className="text-[36px] font-extrabold leading-[42px] md:text-[48px] md:leading-[54px]">
            Cento domande per <span className="evidenzia">conoscerti</span> meglio
          </h1>
          <p className="mt-4 text-[18px] leading-[28px] text-ink-muted">
            È un percorso di consapevolezza: ti aiuta a vedere cosa ti piace, come vuoi lavorare, cosa conta per te e quali carriere ti
            somigliano. Non decide al posto tuo. Alla fine trovi il tuo profilo e, per ogni carriera vicina, da dove partire adesso.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Pulsante href={aPagamento ? "/acquista" : "/percorso/inizia"}>{aPagamento ? `Acquista il percorso, ${prezzoTesto()}` : "Inizia il percorso"}</Pulsante>
          </div>
          <p className="mt-3 text-[15px] text-ink-muted">
            {aPagamento
              ? "Hai già un link personale? Aprilo dall'email che hai ricevuto."
              : "Il percorso è in fase di prova: per ora è gratuito. Le risposte restano sul tuo dispositivo, puoi fermarti e riprendere."}
          </p>

          <h2 className="mt-12 text-[26px] font-extrabold">Quattro parti, otto modi di rispondere</h2>
          <ol className="mt-5 space-y-4">
            {PARTI.map((p, i) => (
              <li key={p.titolo} className="flex gap-4 rounded-md border-2 border-line bg-surface-raised p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border-2 border-ink text-[17px] font-extrabold">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[20px] font-extrabold leading-[26px]">
                    {p.titolo} <span className="text-[15px] font-bold text-ink-muted">· {p.domande} domande</span>
                  </h3>
                  <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{p.testo}</p>
                  <p className="mt-1 text-[14px] font-bold text-ink-muted">{p.minuti}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[16px] leading-[24px] text-ink-muted">
            A ogni quarto di strada spunta l&apos;omino guida a dirti a che punto sei.
          </p>

          <div className="mt-8 rounded-md border-2 border-line bg-surface-raised p-5">
            <h2 className="text-[20px] font-extrabold">Cosa ricevi</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[24px] text-ink-muted">
              <li>Le tre carriere più vicine, in ordine, con il perché, quanto ti somigliano parte per parte e il primo passo da dove sei.</li>
              <li>Altre strade vicine, raggruppate per quello che le accomuna, e la posizione della carriera a cui pensavi.</li>
              <li>I tuoi interessi più forti, le sei aree, cosa conta per te e come vuoi lavorare.</li>
              <li>Il report in PDF con la grafica del sito, da scaricare e tenere.</li>
            </ul>
          </div>

          <section id="come-calcoliamo" className="mt-12 scroll-mt-24">
            <h2 className="text-[26px] font-extrabold">Il calcolo spiegato</h2>
            <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">
              Ogni carriera del catalogo ha i suoi interessi, valori, luoghi e modo di lavorare, le materie o competenze che servono e il
              tipo di studi che chiede. Le tue risposte si confrontano con ciascuna carriera, parte per parte, con questi pesi:
            </p>
            <dl className="mt-5 space-y-3">
              {PESI.map(([nome, peso, testo]) => (
                <div key={nome} className="grid grid-cols-[4rem_1fr] gap-3 rounded-md border-2 border-line bg-surface-raised p-4">
                  <dt className="text-[22px] font-extrabold">{peso}</dt>
                  <dd>
                    <span className="block text-[17px] font-extrabold">{nome}</span>
                    <span className="mt-0.5 block text-[15px] leading-[22px] text-ink-muted">{testo}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-[16px] leading-[24px] text-ink-muted">
              <li>
                Se una carriera chiede più anni di studio di quelli che hai indicato, scende in classifica senza sparire, e te lo diciamo.
              </li>
              <li>Ogni cosa che non vorresti mai e che in quel lavoro capita spesso lo fa scendere un po&apos;, fino a un massimo.</li>
              <li>
                Se dai lo stesso voto a quasi tutte le attività, contano di più le scelte multiple e i duelli, dove bisogna scegliere per forza.
              </li>
              <li>I pallini dicono quanto una carriera ti somiglia, da uno a cinque. Le soglie sono provvisorie: le tariamo con le prime risposte.</li>
              <li>
                Il calcolo non usa l&apos;intelligenza artificiale: segue regole fisse, uguali per tutti, scritte qui. Non è una valutazione
                psicologica.
              </li>
            </ul>
          </section>

          <div className="mt-10">
            <Pulsante href={aPagamento ? "/acquista" : "/percorso/inizia"}>{aPagamento ? "Acquista il percorso" : "Inizia il percorso"}</Pulsante>
          </div>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
