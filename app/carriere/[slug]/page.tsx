import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Pulsante } from "@/components/ui";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { PercorsoARitroso } from "@/components/percorso-a-ritroso";
import { BannerProponi, ElencoApprofondimenti } from "@/components/proponi";
import {
  CARRIERE,
  ETICHETTE_PUBBLICHE,
  areeDaCodice,
  carrieraDaSlug,
  dataEstesa,
  schedaDaSlug,
  settoreDaSlug,
} from "@/lib/carriere";
import { DOMANDE, carrierePercorso } from "@/lib/percorso-dati";
import { EVITA_BREVE, LUOGO_BREVE, MODO_BREVE, DIMENSIONI } from "@/lib/percorso";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return CARRIERE.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = carrieraDaSlug((await params).slug);
  if (!c) return {};
  return { title: `${c.nome} — Chi Sarò Da Grande`, description: c.inBreve };
}

function Blocco({ titolo, id, children }: { titolo: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t-2 border-line py-8">
      <h2 className="mb-4 text-[24px] font-extrabold leading-[30px] md:text-[28px] md:leading-[34px]">{titolo}</h2>
      {children}
    </section>
  );
}

function Elenco({ voci }: { voci: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-[17px] leading-[26px]">
      {voci.map((v) => (
        <li key={v}>{v}</li>
      ))}
    </ul>
  );
}

export default async function PaginaCarriera({ params }: Props) {
  const { slug } = await params;
  const c = carrieraDaSlug(slug);
  if (!c) notFound();
  const settore = settoreDaSlug(c.settore);
  const aree = areeDaCodice(c.codice);
  const s = c.scheda ? schedaDaSlug(c.slug) : null;
  const etichette = c.etichette.map((e) => ETICHETTE_PUBBLICHE[e]).filter(Boolean) as string[];
  const vicine = (s?.carriereVicine ?? [])
    .map((v) => carrieraDaSlug(v))
    .filter((v): v is NonNullable<typeof v> => Boolean(v));
  const tutte = carrierePercorso();
  const ab = tutte.find((x) => x.slug === c.slug);
  const nomeScala = Object.fromEntries(DOMANDE.scale.map((x) => [x.slug, x.nome]));
  const nomeValore = Object.fromEntries(DOMANDE.valori.map((x) => [x.slug, x.nome]));
  const nomeMateria = Object.fromEntries(DOMANDE.materie.map((x) => [x.slug, x.nome]));
  const nomeCompetenza = Object.fromEntries(DOMANDE.competenze.map((x) => [x.slug, x.nome]));
  const maiuscola = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const simili = ab
    ? tutte
        .filter((x) => x.slug !== c.slug && x.interessi?.[0] === ab.interessi?.[0])
        .map((x) => ({ x, comuni: x.interessi.filter((i) => ab.interessi.includes(i)).length + (x.settore === c.settore ? 1 : 0) }))
        .sort((a, b) => b.comuni - a.comuni || Number(b.x.scheda) - Number(a.x.scheda))
        .slice(0, 6)
        .map((v) => CARRIERE.find((y) => y.slug === v.x.slug)!)
    : [];
  const stessoSettore = CARRIERE.filter((x) => x.settore === c.settore && x.slug !== c.slug)
    .sort((a, b) => Number(b.scheda) - Number(a.scheda))
    .slice(0, 6);

  return (
    <>
      <Intestazione />
      <main className="px-6 pb-16 pt-8">
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Sei in" className="text-[14px] font-semibold text-ink-muted">
            <a href="/carriere" className="underline">Carriere</a>
            <span aria-hidden="true"> / </span>
            <a href={`/carriere?settore=${settore.slug}`} className="underline">{settore.nome}</a>
          </nav>

          <header className={`-mx-6 mt-3 px-6 py-6 sm:mx-0 sm:rounded-md ${aree[0]?.tinta ?? "bg-highlight-soft"}`}>
          <h1 className="text-[36px] font-extrabold leading-[42px] md:text-[48px] md:leading-[54px]">{c.nome}</h1>
          {c.altriNomi.length > 0 && (
            <p className="mt-1 text-[15px] font-semibold text-ink-muted">Si dice anche: {c.altriNomi.slice(0, 5).join(", ")}</p>
          )}
          <p className="mt-4 text-[19px] leading-[29px]">{c.inBreve}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {aree.map((a) => (
              <span key={a.slug} className={`${a.sfondo} ${a.testo} rounded-pill px-3 py-1 text-[13px] font-bold`}>{a.nome}</span>
            ))}
            {c.tipo === "emergente" && <span className="rounded-pill border-2 border-ink px-3 py-1 text-[13px] font-bold">Lavoro emergente</span>}
            {etichette.map((e) => (
              <span key={e} className="rounded-pill border-2 border-line px-3 py-1 text-[13px] font-bold">{e}</span>
            ))}
          </div>
          <p className="mt-2 text-[13px] text-ink-muted">
            I colori indicano le aree di interesse più vicine a questo lavoro. Sono una stima: la affiniamo con le risposte al questionario.
          </p>
          </header>

          {c.specializzazioni && (
            <div className="mt-6">
              <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Ci si può specializzare in</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {c.specializzazioni.map((sp) => (
                  <li key={sp} className="rounded-pill border-2 border-line bg-surface-raised px-3 py-1 text-[14px] font-semibold">{sp}</li>
                ))}
              </ul>
            </div>
          )}

          {s ? (
            <>
              <div className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-5">
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Come si accede</p>
                <p className="mt-1 text-[17px] leading-[26px]">{s.accesso}</p>
              </div>

              <Blocco titolo="Cosa fa">
                <p className="text-[17px] leading-[27px]">{s.cosaFa}</p>
                <h3 className="mt-6 text-[19px] font-extrabold">Una giornata tipo</h3>
                <p className="mt-2 text-[17px] leading-[27px]">{s.giornataTipo}</p>
              </Blocco>

              <Blocco titolo="Il tuo percorso a ritroso" id="percorso">
                <p className="mb-5 text-[17px] leading-[26px] text-ink-muted">
                  Partiamo dalla meta e torniamo indietro fino a dove sei. Ogni tappa ti dice cosa conta in quel momento.
                </p>
                <PercorsoARitroso meta={c.nome} tappe={s.percorso} cambio={s.cambioStrada} />
              </Blocco>

              <Blocco titolo="Le strade possibili">
                <div className="grid gap-3 sm:grid-cols-2">
                  {s.strade.map((st) => (
                    <div key={st.nome} className="rounded-md border-2 border-line bg-surface-raised p-4">
                      <h3 className="text-[18px] font-extrabold leading-[24px]">{st.nome}</h3>
                      <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{st.testo}</p>
                    </div>
                  ))}
                </div>
              </Blocco>

              <Blocco titolo="I momenti decisivi">
                <ol className="space-y-3">
                  {s.momentiDecisivi.map((m) => (
                    <li key={m.quando} className="rounded-md bg-surface-raised p-4 ring-2 ring-line">
                      <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{m.quando}</p>
                      <p className="mt-1 text-[17px] leading-[26px]">{m.cosa}</p>
                    </li>
                  ))}
                </ol>
              </Blocco>

              <Blocco titolo="Cosa dicono le regole">
                <ul className="space-y-3 text-[17px] leading-[26px]">
                  {s.regole.map((r) => (
                    <li key={r.testo} className="border-l-4 border-ink pl-4">
                      {r.testo}{" "}
                      <a href={`#fonte-${r.fonte}`} className="text-[14px] font-bold underline" aria-label={`Fonte ${r.fonte}`}>
                        [{r.fonte}]
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-[15px] text-ink-muted">Le regole cambiano: prima di una scelta importante controlla sempre la fonte ufficiale.</p>
              </Blocco>

              <Blocco titolo="Dove lavora e cosa conta">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-[19px] font-extrabold">Dove lavora</h3>
                    <Elenco voci={s.doveLavora} />
                  </div>
                  <div>
                    <h3 className="mb-2 text-[19px] font-extrabold">Ti piacerà se per te contano</h3>
                    <Elenco voci={s.valori} />
                  </div>
                </div>
              </Blocco>

              <Blocco titolo="Competenze">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 text-[19px] font-extrabold">Tecniche</h3>
                    <Elenco voci={s.competenze.tecniche} />
                  </div>
                  <div>
                    <h3 className="mb-2 text-[19px] font-extrabold">Trasversali</h3>
                    <Elenco voci={s.competenze.trasversali} />
                  </div>
                </div>
              </Blocco>

              <Blocco titolo="Tempi e prospettive">
                <h3 className="text-[19px] font-extrabold">Quanto dura la formazione</h3>
                <p className="mt-1 text-[17px] leading-[26px]">{s.durataFormazione}</p>
                <h3 className="mt-5 text-[19px] font-extrabold">Prospettive</h3>
                <p className="mt-1 text-[17px] leading-[26px]">{s.prospettive}</p>
              </Blocco>

              {s.soldi && (
                <Blocco titolo="Soldi e lavoro" id="soldi">
                  {(
                    [
                      ["Quanto si guadagna", s.soldi.guadagno],
                      ["Quanto costa formarsi", s.soldi.costi],
                      ["Quanto si trova lavoro", s.soldi.lavoro],
                    ] as const
                  ).map(([titolo, v]) =>
                    v ? (
                      <div key={titolo} className="mb-5 last:mb-0">
                        <h3 className="text-[19px] font-extrabold">{titolo}</h3>
                        <p className="mt-1 text-[17px] leading-[26px]">
                          {v.testo}
                          {v.fonte && (
                            <a href="#fonti" className="ml-1 text-[14px] font-bold text-ink-muted underline">
                              [fonte {v.fonte}]
                            </a>
                          )}
                        </p>
                      </div>
                    ) : null,
                  )}
                  <p className="mt-4 text-[15px] text-ink-muted">
                    Medie e minimi sono un riferimento: il guadagno vero dipende da zona, contratto ed esperienza. Dati verificati il{" "}
                    {new Date(s.soldi.verificatoIl).toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" })}.
                  </p>
                </Blocco>
              )}

              {s.proContro && (
                <Blocco titolo="Pro e contro">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <h3 className="mb-2 text-[19px] font-extrabold">Cosa piace</h3>
                      <Elenco voci={s.proContro.pro} />
                    </div>
                    <div>
                      <h3 className="mb-2 text-[19px] font-extrabold">Cosa pesa</h3>
                      <Elenco voci={s.proContro.contro} />
                    </div>
                  </div>
                </Blocco>
              )}

              {s.stradeMigliori && (
                <Blocco titolo="Cosa aiuta ad arrivarci">
                  <Elenco voci={s.stradeMigliori} />
                </Blocco>
              )}

              {s.ai && (
                <Blocco titolo="E l'intelligenza artificiale?">
                  <p className="text-[17px] leading-[26px]">{s.ai}</p>
                </Blocco>
              )}

              <Blocco titolo="Per approfondire" id="approfondire">
                <ElencoApprofondimenti voci={s.approfondimenti} slug={c.slug} />
              </Blocco>

              {vicine.length > 0 && (
                <Blocco titolo="Carriere vicine">
                  <ul className="flex flex-wrap gap-2">
                    {vicine.map((v) => (
                      <li key={v.slug}>
                        <a href={`/carriere/${v.slug}`} className="inline-block rounded-pill border-2 border-line bg-surface-raised px-4 py-1.5 text-[15px] font-bold hover:border-ink">
                          {v.nome}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Blocco>
              )}

              <Blocco titolo="Fonti" id="fonti">
                <ol className="space-y-2 text-[15px] leading-[22px]">
                  {s.fonti.map((f, i) => (
                    <li key={f.url} id={`fonte-${i + 1}`} className="scroll-mt-24">
                      <span className="font-bold">[{i + 1}]</span>{" "}
                      <a href={f.url} className="underline" target="_blank" rel="noopener noreferrer">{f.titolo}</a>
                      <span className="text-ink-muted"> · {f.ente}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-[14px] font-semibold text-ink-muted">Informazioni verificate il {dataEstesa(s.verificatoIl)}. I testi della scheda sono nostri.</p>
                <p className="mt-2 text-[14px] text-ink-muted">
                  Le norme e i numeri cambiano: se noti un dato non aggiornato o una piccola imprecisione,{" "}
                  <a href={`/contribuisci?scheda=${c.slug}&tipo=correzione#modulo`} className="font-bold text-ink underline">
                    proponi una correzione
                  </a>
                  . Ogni proposta viene controllata prima di andare online.
                </p>
                {s.grazieA && s.grazieA.length > 0 && (
                  <p className="mt-2 text-[14px] text-ink-muted">Hanno contribuito a questa scheda: {s.grazieA.join(", ")}. Grazie.</p>
                )}
              </Blocco>

              <BannerProponi slug={c.slug} completa />
            </>
          ) : (
            <>
              {ab && (
                <Blocco titolo="Com'è questo lavoro, in breve" id="in-breve">
                  <dl className="grid gap-4 sm:grid-cols-2">
                    {ab.interessi?.length > 0 && (
                      <div className="rounded-md border-2 border-line bg-surface-raised p-4">
                        <dt className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Piace a chi ama</dt>
                        <dd className="mt-1 text-[17px] leading-[25px]">{ab.interessi.map((i) => nomeScala[i]).filter(Boolean).join(", ")}</dd>
                      </div>
                    )}
                    {ab.luoghi?.length > 0 && (
                      <div className="rounded-md border-2 border-line bg-surface-raised p-4">
                        <dt className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Dove si lavora</dt>
                        <dd className="mt-1 text-[17px] leading-[25px]">{maiuscola(ab.luoghi.map((l) => LUOGO_BREVE[l] ?? l).join(", "))}</dd>
                      </div>
                    )}
                    {DIMENSIONI.some((k) => ab.modo?.[k]) && (
                      <div className="rounded-md border-2 border-line bg-surface-raised p-4">
                        <dt className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Come si lavora</dt>
                        <dd className="mt-1 text-[17px] leading-[25px]">
                          {maiuscola(DIMENSIONI.filter((k) => ab.modo[k]).map((k) => MODO_BREVE[k][ab.modo[k] > 0 ? 1 : 0]).join(", "))}
                        </dd>
                      </div>
                    )}
                    {ab.valori?.length > 0 && (
                      <div className="rounded-md border-2 border-line bg-surface-raised p-4">
                        <dt className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Cosa dà, di solito</dt>
                        <dd className="mt-1 text-[17px] leading-[25px]">{ab.valori.map((v) => nomeValore[v]).filter(Boolean).join(", ")}</dd>
                      </div>
                    )}
                    {ab.evitare?.length > 0 && (
                      <div className="rounded-md border-2 border-line bg-surface-raised p-4">
                        <dt className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Cosa capita spesso</dt>
                        <dd className="mt-1 text-[17px] leading-[25px]">{maiuscola(ab.evitare.map((e) => EVITA_BREVE[e] ?? e).join(", "))}</dd>
                      </div>
                    )}
                    {(ab.materie?.length > 0 || ab.competenze?.length > 0) && (
                      <div className="rounded-md border-2 border-line bg-surface-raised p-4">
                        <dt className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Materie e capacità utili</dt>
                        <dd className="mt-1 text-[17px] leading-[25px]">
                          {[...ab.materie.map((m) => nomeMateria[m]), ...ab.competenze.map((k) => nomeCompetenza[k]?.toLowerCase())].filter(Boolean).join(", ")}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <p className="mt-4 text-[14px] leading-[21px] text-ink-muted">
                    Sono le caratteristiche che usiamo per confrontare questo lavoro con le risposte al questionario: una nostra stima, non una
                    descrizione ufficiale. Se fai questo lavoro e qualcosa non torna, proponi una correzione.
                  </p>
                </Blocco>
              )}

              <div className="mt-8 rounded-md border-2 border-dashed border-ink-muted p-6">
                <h2 className="text-[22px] font-extrabold leading-[28px]">Scheda completa in preparazione</h2>
                <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
                  La giornata tipo, il percorso passo per passo, i requisiti, quanto si guadagna e le fonti li pubblichiamo solo dopo averli
                  controllati su fonti ufficiali. Completiamo prima le schede dei lavori che escono più spesso nei profili.
                </p>
              </div>

              {simili.length > 0 && (
                <Blocco titolo="Lavori vicini, con interessi simili">
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {simili.map((v) => (
                      <li key={v.slug}>
                        <a href={`/carriere/${v.slug}`} className="block h-full rounded-md border-2 border-line bg-surface-raised p-4 hover:border-ink">
                          <span className="block text-[17px] font-extrabold">{v.nome}</span>
                          <span className="mt-1 block text-[15px] leading-[22px] text-ink-muted">{v.inBreve}</span>
                          {v.scheda && <span className="mt-2 inline-block rounded-pill border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold">Scheda completa</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Blocco>
              )}
              {stessoSettore.length > 0 && (
                <Blocco titolo={`Altre carriere in ${settore.nome}`}>
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {stessoSettore.map((v) => (
                      <li key={v.slug}>
                        <a href={`/carriere/${v.slug}`} className="block h-full rounded-md border-2 border-line bg-surface-raised p-4 hover:border-ink">
                          <span className="block text-[17px] font-extrabold">{v.nome}</span>
                          <span className="mt-1 block text-[15px] leading-[22px] text-ink-muted">{v.inBreve}</span>
                          {v.scheda && <span className="mt-2 inline-block rounded-pill border-2 border-ink px-2.5 py-0.5 text-[12px] font-bold">Scheda completa</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                </Blocco>
              )}

              <BannerProponi slug={c.slug} completa={false} />
            </>
          )}

          <section className="mt-8 rounded-md border-2 border-ink bg-surface-raised p-6">
            <h2 className="text-[22px] font-extrabold leading-[28px]">Questa strada fa per te?</h2>
            <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
              Il questionario confronta i tuoi interessi, quello che conta per te e il modo in cui vuoi lavorare con questo e con gli altri
              lavori del catalogo. Se lo hai già in mente, puoi indicarlo: lo ritrovi tra le sfide e nel risultato.
            </p>
            <div className="mt-4">
              <Pulsante href="/questionario">Inizia il questionario</Pulsante>
            </div>
          </section>

          <div className="mt-6">
            <a href="/carriere" className="inline-flex items-center rounded-pill border-2 border-line bg-surface-raised px-5 py-2.5 text-[16px] font-extrabold hover:border-ink">
              Torna al catalogo
            </a>
          </div>
        </article>
      </main>
      <PieDiPagina />
    </>
  );
}
