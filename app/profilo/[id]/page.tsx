import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Risultato } from "@/components/percorso/risultato";
import { AnteprimaProfilo } from "@/components/percorso/anteprima";
import { reportParti } from "@/lib/report";
import { Pulsante } from "@/components/ui";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { calcola } from "@/lib/percorso";
import { daPreparare, quando } from "@/lib/consulenze";
import { DOMANDE_ANTEPRIMA, DOMANDE_PREPARAZIONE } from "@/lib/offerta";
import { caricaProfilo, eOrganizzatore } from "@/lib/profili";
import { consulenzeAttive, prezzoConsulenzaTesto, profiloCompleto, quandoSiApre } from "@/lib/servizi";
import { RicordaProfilo } from "@/components/profilo";

export const metadata: Metadata = { title: "Il tuo profilo — Chi Sarò Da Grande", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PaginaProfilo({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string; o?: string }>;
}) {
  const { id } = await params;
  const { k, o } = await searchParams;
  const riga = await caricaProfilo(id, k);

  if (!riga) {
    return (
      <>
        <Intestazione />
        <main className="px-6 pb-16 pt-10">
          <div className="mx-auto max-w-xl">
            <h1 className="text-[30px] font-extrabold leading-[36px]">Questo profilo non si apre</h1>
            <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">
              Il link è incompleto oppure il profilo è di un altro account. Apri il link dall&apos;email che hai ricevuto, oppure entra con la tua
              email.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Pulsante href={`/accedi?prossima=${encodeURIComponent(`/profilo/${id}`)}`}>Entra con la tua email</Pulsante>
            </div>
          </div>
        </main>
        <PieDiPagina />
      </>
    );
  }

  if (riga.versione !== DOMANDE.versione) {
    return (
      <>
        <Intestazione />
        <main className="px-6 pb-16 pt-10">
          <div className="mx-auto max-w-2xl">
            <h1 className="text-[28px] font-extrabold">Il tuo profilo del {new Date(riga.creato).toLocaleDateString("it-IT")}</h1>
            <p className="mt-2 text-[17px] text-ink-muted">È stato fatto con una versione precedente del questionario. I lavori più vicini erano:</p>
            <ol className="mt-4 list-decimal space-y-1 pl-6 text-[18px] font-bold">
              {riga.sintesi.carriere.map((c) => (
                <li key={c.slug}>
                  <a href={`/carriere/${c.slug}`} className="underline">
                    {c.nome}
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <Pulsante href="/questionario">Rifai il questionario</Pulsante>
            </div>
          </div>
        </main>
        <PieDiPagina />
      </>
    );
  }

  const ris = calcola(DOMANDE, riga.risposte, carrierePercorso());
  const prenota = `/consulenza?profilo=${riga.id}&k=${riga.chiave}`;
  const organizzatore = eOrganizzatore(riga.id, o);
  const continua = daPreparare(riga) ? `/questionario?profilo=${riga.id}&k=${riga.chiave}` : null;
  if (!profiloCompleto(riga) && !organizzatore) {
    // Al browser arriva solo quello che si vede: il primo lavoro e i tre interessi più forti.
    const scale = Object.fromEntries(DOMANDE.scale.map((s) => [s.slug, s.nome]));
    const primo = ris.prime[0];
    return (
      <>
        <Intestazione />
        <main className="px-6 pb-16 pt-8">
          <RicordaProfilo id={riga.id} chiave={riga.chiave} />
          <AnteprimaProfilo
            lavori={carrierePercorso().length}
            primo={{ nome: primo.carriera.nome, slug: primo.carriera.slug, inBreve: primo.carriera.inBreve, perche: primo.perche }}
            interessi={ris.profilo.scale.slice(0, 3).map((s) => scale[s.slug])}
            consulenza={{ href: prenota, prezzo: prezzoConsulenzaTesto() }}
            quandoSiApre={quandoSiApre()}
            prenotata={riga.prenotata ? { quando: quando(riga.prenotata.inizio), continua } : null}
          />
        </main>
        <PieDiPagina />
      </>
    );
  }

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-8">
        {organizzatore ? (
          <p className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-dashed border-ink-muted p-4 text-[16px] leading-[24px]">
            Vista di chi tiene la consulenza: non inoltrare questo link. {continua ? `Per ora ci sono le prime ${DOMANDE_ANTEPRIMA} risposte.` : "Ha risposto a tutte le domande."}
          </p>
        ) : (
          <>
            <RicordaProfilo id={riga.id} chiave={riga.chiave} />
            {continua && (
              <section className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-5">
                <h2 className="text-[20px] font-extrabold">Rendi il profilo più preciso</h2>
                <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">
                  Nasce dalle prime {DOMANDE_ANTEPRIMA} risposte. Con le altre {DOMANDE_PREPARAZIONE} si aggiorna: ti puoi fermare e riprendere quando vuoi.
                </p>
                <div className="mt-4">
                  <Pulsante href={continua}>Continua le domande</Pulsante>
                </div>
              </section>
            )}
          </>
        )}
        <Risultato
          domande={DOMANDE}
          fascia={riga.fascia}
          ris={ris}
          report={reportParti(DOMANDE, riga.risposte, ris)}
          primiPassi={primiPassi()}
          aree={areeVista()}
          consulenza={consulenzeAttive() && !organizzatore && !riga.prenotata ? { href: prenota, prezzo: prezzoConsulenzaTesto() } : undefined}
        />
        <div className="mx-auto mt-8 max-w-3xl">
          <a href="/questionario" className="inline-block rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink">
            Rifai il questionario
          </a>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
