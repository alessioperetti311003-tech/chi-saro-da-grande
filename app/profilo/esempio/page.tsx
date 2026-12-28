// Profilo di esempio: una persona inventata, con risposte date da noi e il calcolo vero del questionario.
// Serve a far vedere com'è fatto un profilo prima di pagare. Le risposte sono in data/percorso/esempio.json:
// dopo ogni modifica al questionario si rigenerano (docs/PERCORSO.md, «Profilo di esempio»).
import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Risultato } from "@/components/percorso/risultato";
import { reportParti } from "@/lib/report";
import { Pulsante } from "@/components/ui";
import { NotaPrezzo } from "@/components/invito-questionario";
import { InvitoFisso } from "@/components/invito-fisso";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { calcola, type Risposte } from "@/lib/percorso";
import esempio from "@/data/percorso/esempio.json";

export const metadata: Metadata = {
  title: "Un profilo di orientamento di esempio — Chi Sarò Da Grande",
  description: "Com'è fatto il profilo di orientamento: l'esempio di una persona inventata, calcolato con il questionario vero.",
  robots: { index: false, follow: true },
};

export default function ProfiloEsempio() {
  const risposte = esempio as unknown as Risposte;
  const ris = calcola(DOMANDE, risposte, carrierePercorso());
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-8">
        <div className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-5" role="note">
          <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Profilo di esempio</p>
          <p className="mt-1 text-[19px] font-extrabold leading-[26px]">Luca è una persona inventata.</p>
          <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">
            Ha risposto a tutte le 100 domande. Fa il quarto anno di liceo scientifico, è volontario in ambulanza e pensa a medicina o a psicologia. Le risposte le abbiamo date noi; il calcolo è quello vero
            del questionario. Il tuo profilo sarà diverso, perché parte dalle tue risposte.
          </p>
        </div>
        <Risultato
          domande={DOMANDE}
          fascia={risposte.fascia ?? "superiori"}
          ris={ris}
          report={reportParti(DOMANDE, risposte, ris)}
          primiPassi={primiPassi()}
          aree={areeVista()}
          esempio
        />
        <section data-senza-invito className="mx-auto mt-10 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-6">
          <h2 className="text-[24px] font-extrabold leading-[30px]">E il tuo, come viene?</h2>
          <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
            Si comincia da 20 domande, gratis: il risultato parte da quello che piace a te, da quello che conta per te e da come vuoi lavorare.
          </p>
          <div className="mt-4 flex flex-col gap-3">
            <div>
              <Pulsante href="/questionario">Inizia il questionario</Pulsante>
            </div>
            <NotaPrezzo esempio={false} />
          </div>
        </section>
      </main>
      <InvitoFisso testo="Fai il tuo questionario" />
      <PieDiPagina />
    </>
  );
}
