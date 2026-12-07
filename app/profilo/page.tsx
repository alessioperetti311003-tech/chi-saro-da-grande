// «Il mio profilo»: tutti i profili, il report, il PDF e le consulenze in un posto solo.
// Senza accesso mostra i profili aperti su questo dispositivo; con l'email li ritrovi ovunque.
import type { Metadata } from "next";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { CancellaRisultato, Esci, ModuloAccesso } from "@/components/account";
import { ProfiliDispositivo, SchedaProfilo } from "@/components/profilo";
import { Icona } from "@/components/home";
import { supabaseSessione } from "@/lib/supabase/server";
import { riepiloga } from "@/lib/riepilogo-profili";
import { accountAttivi, consulenzeAttive, emailAttive, prezzoConsulenzaTesto } from "@/lib/servizi";

export const metadata: Metadata = {
  title: "Il mio profilo — Chi Sarò Da Grande",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const SCORCIATOIE = [
  {
    href: "/questionario",
    nome: "Rifai il questionario",
    testo: "Le risposte cambiano con te: puoi rifarlo quando vuoi.",
    icona: "cursori",
    tinta: "bg-area-investigativa-soft",
  },
  {
    href: "/carriere",
    nome: "Esplora le carriere",
    testo: "Tutti i lavori, con il percorso per arrivarci.",
    icona: "segnaposto",
    tinta: "bg-area-realistica-soft",
  },
  {
    href: "/contribuisci",
    nome: "Contribuisci",
    testo: "Hai visto un dato da correggere? Segnalalo.",
    icona: "persone",
    tinta: "bg-area-sociale-soft",
  },
];

export default async function PaginaMioProfilo() {
  const sb = await supabaseSessione();
  const { data: u } = sb ? await sb.auth.getUser() : { data: { user: null } };
  const consulenza = {
    attiva: consulenzeAttive(),
    prezzo: prezzoConsulenzaTesto(),
  };
  const righe =
    u.user && sb
      ? ((await sb.from("risultati").select("id, chiave, creato, fascia, versione, sbloccato, risposte").order("creato", { ascending: false })).data ?? [])
      : [];
  const profili = u.user ? await riepiloga(righe, u.user.email) : [];
  const accesso = accountAttivi() && emailAttive();

  return (
    <>
      <Intestazione />
      <main>
        <section className="bg-highlight-soft px-6 pb-10 pt-10">
          <div className="mx-auto max-w-3xl">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-[34px] font-extrabold leading-[40px] md:text-[44px] md:leading-[50px]">
                Il mio <span className="evidenzia">profilo</span>
              </h1>
              {u.user && <Esci />}
            </div>
            <p className="mt-3 max-w-2xl text-[18px] leading-[28px]">
              Qui ritrovi tutto: i lavori più vicini, il report del questionario parte per parte, il PDF e le consulenze.
            </p>
            {u.user && <p className="mt-2 text-[15px] text-ink-muted">Sei entrato come {u.user.email}.</p>}
          </div>
        </section>

        <div className="px-6 pb-16 pt-8">
          <div className="mx-auto max-w-3xl space-y-10">
            {u.user && (
              <section aria-labelledby="titolo-profili">
                <h2 id="titolo-profili" className="mb-3 text-[22px] font-extrabold">
                  I tuoi profili
                </h2>
                {profili.length === 0 ? (
                  <div className="rounded-md border-2 border-dashed border-ink-muted p-5">
                    <p className="text-[17px]">Con questa email non ci sono ancora profili salvati.</p>
                    <a href="/questionario" className="mt-4 inline-block rounded-pill border-2 border-ink bg-highlight px-5 py-2.5 text-[16px] font-extrabold">
                      Inizia il questionario
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {profili.map((p) => (
                      <SchedaProfilo key={p.id} p={p} consulenza={consulenza} azione={<CancellaRisultato id={p.id} />} />
                    ))}
                  </div>
                )}
              </section>
            )}

            <ProfiliDispositivo
              escludi={profili.map((p) => p.id)}
              consulenza={consulenza}
              titolo={u.user ? "Aperti su questo dispositivo" : "I tuoi profili"}
              vuoto={
                u.user ? null : (
                  <section className="rounded-md border-2 border-ink bg-surface-raised p-6">
                    <h2 className="text-[22px] font-extrabold">Non hai ancora un profilo qui</h2>
                    <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
                      Il profilo nasce dal questionario: 75 domande in quattro parti. Se l&apos;hai già fatto, entra con la tua email qui sotto oppure apri il
                      link che ti è arrivato per posta.
                    </p>
                    <a href="/questionario" className="mt-4 inline-block rounded-pill border-2 border-ink bg-highlight px-5 py-2.5 text-[16px] font-extrabold">
                      Inizia il questionario
                    </a>
                  </section>
                )
              }
            />

            {!u.user && (
              <section aria-labelledby="titolo-email" className="rounded-md bg-area-investigativa-soft p-6">
                <h2 id="titolo-email" className="text-[22px] font-extrabold">
                  Ritrova tutto con la tua email
                </h2>
                <p className="mt-2 text-[16px] leading-[24px]">
                  Ti mandiamo un link: lo apri e vedi tutti i profili e le consulenze fatti con quella email, anche da un altro telefono o computer.
                </p>
                {accesso ? (
                  <ModuloAccesso prossima="/profilo" />
                ) : (
                  <p className="mt-4 text-[15px] text-ink-muted">
                    L&apos;accesso con email sarà attivo a breve. Intanto apri il profilo dal link nell&apos;email.
                  </p>
                )}
              </section>
            )}

            <section aria-label="Scorciatoie">
              <ul className="grid gap-3 sm:grid-cols-3">
                {SCORCIATOIE.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className={`flex h-full flex-col gap-2 rounded-md border-2 border-transparent p-4 hover:border-ink ${s.tinta}`}>
                      <Icona nome={s.icona} className="h-8 w-8" />
                      <span className="text-[17px] font-extrabold">{s.nome}</span>
                      <span className="text-[14px] leading-[20px]">{s.testo}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            <p className="text-[14px] leading-[21px] text-ink-muted">
              Questo dispositivo ricorda i profili che apri, solo nel browser, per ritrovarli qui. Chi usa lo stesso dispositivo li può vedere: se non è il tuo,
              usa «Togli da questo dispositivo».
            </p>
          </div>
        </div>
      </main>
      <PieDiPagina />
    </>
  );
}
