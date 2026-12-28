import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Risultato } from "@/components/percorso/risultato";
import { ProfiloBloccato } from "@/components/percorso/bloccato";
import { reportParti } from "@/lib/report";
import { Pulsante } from "@/components/ui";
import { DOMANDE, areeVista, carrierePercorso, primiPassi } from "@/lib/percorso-dati";
import { calcola } from "@/lib/percorso";
import { caricaProfilo, sbloccaDaSessione, stripe } from "@/lib/profili";
import { indirizzoSito, prezzoTesto, venditeAperte, emailAttive, consulenzeAttive, prezzoConsulenzaTesto } from "@/lib/servizi";
import { headers } from "next/headers";
import { RicordaProfilo } from "@/components/profilo";

export const metadata: Metadata = { title: "Il tuo profilo — Chi Sarò Da Grande", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PaginaProfilo({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ k?: string; sessione?: string; annullato?: string }>;
}) {
  const { id } = await params;
  const { k, sessione, annullato } = await searchParams;
  const h = await headers();
  const sito = process.env.SITO_URL ?? `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}`;
  const s = stripe();
  if (s && sessione?.startsWith("cs_")) {
    try {
      await sbloccaDaSessione(await s.checkout.sessions.retrieve(sessione), sito || indirizzoSito());
    } catch (e) {
      console.error("Verifica pagamento", e);
    }
  }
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

  const pagato = !!sessione && riga.sbloccato;
  if (!riga.sbloccato) {
    return (
      <>
        <Intestazione />
        <main className="px-6 pb-16 pt-8">
          <RicordaProfilo id={riga.id} chiave={riga.chiave} />
          <ProfiloBloccato
            lavori={carrierePercorso().length}
            blocco={{ id: riga.id, chiave: riga.chiave, prezzo: prezzoTesto(), pagamentiAttivi: venditeAperte(), prova: !process.env.STRIPE_SECRET_KEY?.startsWith("sk_live"), posta: emailAttive(), annullato: !!annullato, email: riga.email }}
          />
        </main>
        <PieDiPagina />
      </>
    );
  }

  const ris = calcola(DOMANDE, riga.risposte, carrierePercorso());
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-8">
        <RicordaProfilo id={riga.id} chiave={riga.chiave} />
        {pagato && (
          <div className="mx-auto mb-8 max-w-3xl rounded-md border-2 border-ink bg-surface-raised p-5" role="status">
            <p className="text-[19px] font-extrabold">Pagamento ricevuto: il profilo è sbloccato.</p>
            <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">
              {emailAttive() ? "Ti abbiamo mandato il link anche via email. " : ""}Puoi riaprirlo quando vuoi da questo link o da «Il mio profilo», in alto nel sito.
            </p>
          </div>
        )}
        <Risultato
          domande={DOMANDE}
          fascia={riga.fascia}
          ris={ris}
          report={reportParti(DOMANDE, riga.risposte, ris)}
          primiPassi={primiPassi()}
          aree={areeVista()}
          consulenza={consulenzeAttive() ? { href: `/consulenza?profilo=${riga.id}&k=${riga.chiave}`, prezzo: prezzoConsulenzaTesto() } : undefined}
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
