import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { ModuloAccesso } from "@/components/account";
import { accountAttivi, emailAttive } from "@/lib/servizi";

export const metadata: Metadata = { title: "Entra — Chi Sarò Da Grande" };

export default async function PaginaAccedi({ searchParams }: { searchParams: Promise<{ prossima?: string; errore?: string }> }) {
  const { prossima, errore } = await searchParams;
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-xl">
          <h1 className="text-[32px] font-extrabold leading-[38px]">
            Entra con la tua <span className="evidenzia">email</span>
          </h1>
          <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
            Niente password: ti mandiamo un link, lo apri e sei dentro. Ritrovi tutti i profili fatti con questa email.
          </p>
          {errore && <p className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px]">Il link è scaduto o è già stato usato. Chiedine uno nuovo.</p>}
          {accountAttivi() && emailAttive() ? (
            <ModuloAccesso prossima={prossima?.startsWith("/") ? prossima : "/account"} />
          ) : (
            <p className="mt-6 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
              L&apos;accesso con email sarà attivo a breve. Intanto puoi riaprire il profilo dal link che trovi nell&apos;email.
            </p>
          )}
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
