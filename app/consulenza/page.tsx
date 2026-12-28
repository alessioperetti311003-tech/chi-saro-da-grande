import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ModuloConsulenza } from "@/components/modulo-consulenza";
import { Illustrazione, Pulsante } from "@/components/ui";
import { caricaProfilo } from "@/lib/profili";
import { DURATA, liberaOrario, orariLiberi } from "@/lib/consulenze";
import { consulenzeAttive, prezzoConsulenzaTesto, profiloInAnteprima } from "@/lib/servizi";
import { AVVERTENZA_CONSULENZA } from "@/lib/avvertenza";

export const metadata: Metadata = { title: "Consulenza di orientamento — Chi Sarò Da Grande", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const COME = [
  { titolo: `${DURATA} minuti su Google Meet`, testo: "Dal computer o dal telefono. Il link arriva via email, con l'invito per il calendario." },
  { titolo: "Si parte dal tuo profilo", testo: "Lavori più vicini, report del questionario parte per parte, dubbi e alternative: si guardano insieme." },
  { titolo: "Si esce con i prossimi passi", testo: "Quali scuole, corsi o esperienze valutare adesso, e con chi parlare per capire di più." },
];

export default async function PaginaConsulenza({ searchParams }: { searchParams: Promise<{ profilo?: string; k?: string; annullata?: string }> }) {
  const { profilo: id, k, annullata } = await searchParams;
  const profilo = id ? await caricaProfilo(id, k) : null;
  if (profilo && annullata) await liberaOrario(annullata, profilo.id);
  const attive = consulenzeAttive();
  const giorni = attive && profilo ? await orariLiberi() : [];

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center gap-6">
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Consulenza di orientamento</p>
              <h1 className="mt-2 text-[32px] font-extrabold leading-[38px] md:text-[42px] md:leading-[48px]">
                Una consulenza di orientamento, a partire dal tuo <span className="evidenzia">profilo</span>
              </h1>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                {prezzoConsulenzaTesto()}, una volta sola{profiloInAnteprima() ? ", con il profilo completo compreso" : ""}. {AVVERTENZA_CONSULENZA} Le scelte restano tue.
              </p>
            </div>
            <Illustrazione nome="idea" className="hidden h-40 w-auto shrink-0 sm:block" />
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-3">
            {COME.map((c) => (
              <li key={c.titolo} className="rounded-md border-2 border-line bg-surface-raised p-5">
                <p className="text-[17px] font-extrabold leading-[23px]">{c.titolo}</p>
                <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{c.testo}</p>
              </li>
            ))}
          </ul>

          {!attive ? (
            <p className="mt-8 rounded-md border-2 border-dashed border-ink-muted p-5 text-[17px]">Le prenotazioni apriranno a breve.</p>
          ) : !profilo ? (
            <div className="mt-8 rounded-md border-2 border-dashed border-ink-muted p-5">
              <p className="text-[17px] leading-[26px]">
                La consulenza parte dal tuo profilo: apri questa pagina dal pulsante «Prenota la consulenza» che trovi nel profilo.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Pulsante href="/profilo">Il mio profilo</Pulsante>
                <Pulsante href="/questionario" variante="secondario">
                  Inizia il questionario
                </Pulsante>
              </div>
            </div>
          ) : (
            <>
              {annullata && <p className="mt-8 font-bold">Pagamento annullato: l&apos;orario è di nuovo libero e non ti è stato addebitato nulla.</p>}
              <ModuloConsulenza
                giorni={giorni}
                profilo={profilo.id}
                chiave={profilo.chiave}
                prezzo={prezzoConsulenzaTesto()}
                prova={!process.env.STRIPE_SECRET_KEY?.startsWith("sk_live")}
              />
            </>
          )}
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
