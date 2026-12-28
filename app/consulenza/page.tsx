import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ModuloConsulenza } from "@/components/modulo-consulenza";
import { Illustrazione, Pulsante } from "@/components/ui";
import { caricaProfilo } from "@/lib/profili";
import { DURATA, liberaOrario, orariLiberi } from "@/lib/consulenze";
import { ChiTiAscolta, FasiConsulenza } from "@/components/offerta";
import { consulenzeAttive, prezzoConsulenzaTesto } from "@/lib/servizi";
import { AVVERTENZA_CONSULENZA } from "@/lib/avvertenza";

export const metadata: Metadata = { title: "Consulenza di orientamento — Chi Sarò Da Grande", description: "Quarantacinque minuti in videochiamata per capire quali lavori ti somigliano e quale strada prendere, a partire dalle tue risposte." };
export const dynamic = "force-dynamic";

export default async function PaginaConsulenza({ searchParams }: { searchParams: Promise<{ profilo?: string; k?: string; annullata?: string }> }) {
  const { profilo: id, k, annullata } = await searchParams;
  const profilo = id ? await caricaProfilo(id, k) : null;
  if (annullata) await liberaOrario(annullata, profilo?.id);
  const attive = consulenzeAttive();
  const giorni = attive ? await orariLiberi() : [];

  if (!attive)
    return (
      <>
        <Intestazione />
        <main className="px-6 pb-16 pt-10">
          <div className="mx-auto max-w-xl">
            <h1 className="text-[34px] font-extrabold leading-[40px]">Adesso non si può prenotare</h1>
            <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
              Le prenotazioni della consulenza sono chiuse. Intanto il questionario è aperto e gratuito, come il profilo e il catalogo delle carriere.
            </p>
            <div className="mt-6">
              <Pulsante href="/questionario">Inizia le domande</Pulsante>
            </div>
          </div>
        </main>
        <PieDiPagina />
      </>
    );

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h1 className="text-[40px] font-extrabold leading-[44px] tracking-tight md:text-[58px] md:leading-[61px]">
                Parliamo del tuo <span className="evidenzia">futuro</span>, {DURATA} minuti
              </h1>
              <p className="mt-4 text-[20px] leading-[30px]">
                Una consulenza di orientamento in videochiamata, a partire da quello che piace a te. Si guardano insieme le strade possibili e il primo passo da fare.
              </p>
              <p className="mt-5 text-[34px] font-extrabold leading-[38px]">{prezzoConsulenzaTesto()}</p>
              <p className="text-[16px] text-ink-muted">Una volta sola. Il profilo completo e il PDF sono compresi.</p>
              <div className="mt-6">
                <Pulsante href="#prenota">Scegli giorno e ora</Pulsante>
              </div>
            </div>
            <Illustrazione nome="idea" className="mx-auto h-52 w-auto md:h-80" />
          </div>

          <h2 className="mb-8 mt-14 text-[30px] font-extrabold leading-[35px] md:text-[40px] md:leading-[45px]">Come si svolge</h2>
          <FasiConsulenza />
          <div className="mt-12">
            <ChiTiAscolta illustrazione="fiero" />
          </div>
          <ul className="mt-10 grid gap-x-10 gap-y-4 text-[17px] leading-[26px] md:grid-cols-2">
            <li><strong>Per chi è.</strong> Per chi sceglie le superiori, l&apos;università o il primo lavoro, e per chi vuole cambiare strada.</li>
            <li><strong>Chi prenota.</strong> Un maggiorenne. Se partecipa un minorenne, un genitore è presente all&apos;inizio.</li>
            <li><strong>Quando si paga.</strong> Alla prenotazione, una volta sola, con carta su Stripe.</li>
            <li><strong>Se cambi idea.</strong> Fino a 48 ore prima la sposti o la annulli con il rimborso completo.</li>
            <li><strong>Cosa non è.</strong> {AVVERTENZA_CONSULENZA}</li>
          </ul>
          <div id="prenota" className="scroll-mt-20" />
          <h2 className="mt-14 text-[30px] font-extrabold leading-[35px] md:text-[40px] md:leading-[45px]">Prenota la consulenza</h2>

              {annullata && <p className="mt-8 font-bold">Pagamento annullato: l&apos;orario è di nuovo libero e non ti è stato addebitato nulla.</p>}
              <ModuloConsulenza
                giorni={giorni}
                profilo={profilo?.id}
                chiave={profilo?.chiave}
                prezzo={prezzoConsulenzaTesto()}
                prova={!process.env.STRIPE_SECRET_KEY?.startsWith("sk_live")}
              />
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
