import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Pulsante } from "@/components/ui";
import { stripe } from "@/lib/profili";
import { confermaDaSessione, daPreparare, profiloDi, quando, type RigaConsulenza } from "@/lib/consulenze";
import { linkPreparazione, linkProfilo } from "@/lib/profili";
import { indirizzoSito, profiloInAnteprima, quandoSiApre } from "@/lib/servizi";
import { DOMANDE_ANTEPRIMA, DOMANDE_PREPARAZIONE } from "@/lib/offerta";

export const metadata: Metadata = { title: "Consulenza prenotata — Chi Sarò Da Grande", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ConsulenzaFatta({ searchParams }: { searchParams: Promise<{ id?: string; sessione?: string }> }) {
  const { id, sessione } = await searchParams;
  let c: RigaConsulenza | null = null;
  let pagata = false;
  const s = stripe();
  if (s && sessione?.startsWith("cs_")) {
    try {
      const sess = await s.checkout.sessions.retrieve(sessione);
      if (sess.metadata?.consulenzaId === id) {
        pagata = sess.payment_status === "paid";
        c = await confermaDaSessione(sess, indirizzoSito());
      }
    } catch (e) {
      console.error("Verifica consulenza", e);
    }
  }
  const profilo = c ? await profiloDi(c) : null;
  const prepara = profilo ? (daPreparare(profilo) ? linkPreparazione("", profilo) : null) : c ? `/questionario?consulenza=${c.id}` : null;
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-2xl">
          {c ? (
            <>
              <h1 className="text-[32px] font-extrabold leading-[38px]">
                Consulenza <span className="evidenzia">confermata</span>
              </h1>
              <p className="mt-4 text-[19px] font-bold leading-[28px]">{quando(c.inizio)}, ora italiana, {c.durata} minuti.</p>
              <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">
                Ti abbiamo mandato un&apos;email a {c.email} con il link alla videochiamata e l&apos;invito da aggiungere al calendario. Per spostare o
                annullare, rispondi a quell&apos;email: fino a 48 ore prima il rimborso è completo.
              </p>
              <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-6">
                <h2 className="text-[24px] font-extrabold leading-[30px]">{prepara ? "Adesso preparati" : "È tutto pronto"}</h2>
                <p className="mt-2 text-[17px] leading-[26px]">
                  {profilo
                    ? prepara && `Rispondi alle altre ${DOMANDE_PREPARAZIONE} domande quando vuoi, anche in più volte: la videochiamata parte da lì. `
                    : `Rispondi alle domande del questionario: prima ${DOMANDE_ANTEPRIMA}, poi le altre ${DOMANDE_PREPARAZIONE}, anche in più volte. Se partecipa un'altra persona, risponde lei: il link è anche nell'email. `}
                  {profiloInAnteprima() && `Il profilo completo si apre ${quandoSiApre()}.`}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {prepara && <Pulsante href={prepara}>{profilo ? "Continua le domande" : "Inizia le domande"}</Pulsante>}
                  {profilo && (
                    <Pulsante href={linkProfilo("", profilo)} variante="secondario">
                      Il tuo profilo
                    </Pulsante>
                  )}
                </div>
              </section>
              {c.video && (
                <a href={c.video} className="mt-6 inline-block text-[17px] font-extrabold underline">
                  Link alla videochiamata
                </a>
              )}
            </>
          ) : pagata ? (
            <>
              <h1 className="text-[30px] font-extrabold leading-[36px]">Pagamento ricevuto</h1>
              <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">
                L&apos;orario scelto nel frattempo è stato preso da qualcun altro. Ti scriviamo entro un giorno per fissarne un altro; se nessuno ti va
                bene, ti rimborsiamo per intero.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[30px] font-extrabold leading-[36px]">Prenotazione non completata</h1>
              <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">
                Non risulta un pagamento per questa consulenza. Se hai pagato e vedi questo messaggio, scrivici: controlliamo subito.
              </p>
            </>
          )}
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
