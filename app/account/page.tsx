import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { CancellaRisultato, Esci } from "@/components/account";
import { Pulsante } from "@/components/ui";
import { supabaseSessione } from "@/lib/supabase/server";
import { DOMANDE } from "@/lib/percorso-dati";
import type { Fascia } from "@/lib/percorso";

export const metadata: Metadata = { title: "I miei risultati — Chi Sarò Da Grande" };
export const dynamic = "force-dynamic";

export default async function PaginaAccount() {
  const sb = await supabaseSessione();
  if (!sb) redirect("/accedi");
  const { data: u } = await sb.auth.getUser();
  if (!u.user) redirect("/accedi");
  const { data: risultati } = await sb.from("risultati").select("id, fascia, sintesi, sbloccato, creato").order("creato", { ascending: false });
  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-[32px] font-extrabold leading-[38px]">
              I miei <span className="evidenzia">risultati</span>
            </h1>
            <Esci />
          </div>
          <p className="mt-2 text-[16px] text-ink-muted">Sei entrato come {u.user.email}.</p>
          <section className="mt-8">
            {(risultati ?? []).length === 0 ? (
              <div className="rounded-md border-2 border-dashed border-ink-muted p-5">
                <p className="text-[17px]">Con questa email non ci sono ancora profili salvati.</p>
                <div className="mt-4">
                  <Pulsante href="/questionario">Inizia il questionario</Pulsante>
                </div>
              </div>
            ) : (
              <ul className="space-y-3">
                {(risultati ?? []).map((r) => (
                  <li key={r.id} className="rounded-md border-2 border-line bg-surface-raised p-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <a href={`/profilo/${r.id}`} className="text-[19px] font-extrabold underline">
                        Profilo del {new Date(r.creato).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}
                      </a>
                      <CancellaRisultato id={r.id} />
                    </div>
                    <p className="mt-1 text-[15px] text-ink-muted">
                      {DOMANDE.fasce[r.fascia as Fascia]?.nome ?? ""} · il più vicino: {(r.sintesi as { carriere: { nome: string }[] }).carriere[0]?.nome}
                      {r.sbloccato ? "" : " · profilo completo da sbloccare"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
