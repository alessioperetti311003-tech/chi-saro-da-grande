import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { CopiaLink } from "@/components/acquisto";
import { registraAcquisto, stripe } from "@/lib/acquisti";
import { headers } from "next/headers";

export const metadata: Metadata = { title: "Acquisto completato — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default async function PaginaFatto({ searchParams }: { searchParams: Promise<{ sessione?: string }> }) {
  const { sessione } = await searchParams;
  const s = stripe();
  const h = await headers();
  const sito = process.env.SITO_URL ?? `https://${h.get("host")}`;
  let acquisto = null;
  if (s && sessione?.startsWith("cs_")) {
    try {
      acquisto = await registraAcquisto(await s.checkout.sessions.retrieve(sessione), sito);
    } catch {
      acquisto = null;
    }
  }
  const link = acquisto ? `${sito}/percorso/inizia?codice=${acquisto.codice}` : "";
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-2xl">
          {acquisto ? (
            <>
              <h1 className="text-[32px] font-extrabold leading-[38px]">
                Fatto: il percorso è <span className="evidenzia">pronto</span>
              </h1>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                {acquisto.per_altri
                  ? "Questo è il link personale da mandare a tuo figlio o a tua figlia. Lo trovi anche nell'email che ti abbiamo appena mandato."
                  : "Questo è il tuo link personale. Lo trovi anche nell'email che ti abbiamo appena mandato."}
              </p>
              <CopiaLink link={link} />
              <p className="mt-6 text-[15px] leading-[22px] text-ink-muted">
                Il link funziona da qualsiasi dispositivo. Alla fine del percorso il risultato resta salvato nel link: potrete riaprirlo quando
                volete. Chi ha il link vede il risultato, quindi tienilo per voi.
              </p>
            </>
          ) : (
            <>
              <h1 className="text-[32px] font-extrabold leading-[38px]">Stiamo controllando il pagamento</h1>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                Se hai pagato, tra pochi minuti ricevi un&apos;email con il link personale. Se non arriva, scrivici: risolviamo subito.
              </p>
            </>
          )}
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
