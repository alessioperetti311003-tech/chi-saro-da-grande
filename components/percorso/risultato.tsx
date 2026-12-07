"use client";

import type { Fase } from "@/lib/carriere";
import { DIMENSIONI, EVITA_BREVE, LUOGO_BREVE, MODO_BREVE, minuscola, type Abbinamento, type Domande, type Fascia, type PrimoPasso, type Risultato as RisultatoCalcolato } from "@/lib/percorso";
import { AzioniRisultato } from "@/components/percorso/azioni";
import type { ParteReport } from "@/lib/report";
import { LETTERA_AREA } from "@/lib/aree";

export type AreaVista = { slug: string; nome: string; descrizione: string; sfondo: string; testo: string; bordo: string; tinta: string };
export type Blocco = { id: string; chiave: string; prezzo: string; pagamentiAttivi: boolean; prova?: boolean; posta?: boolean; annullato?: boolean; email?: string | null };

const PASSO: Record<Fase, string> = {
  medie: "Il primo passo, dalle medie",
  superiori: "Il primo passo, dalle superiori",
  formazione: "Il primo passo, dopo il diploma",
  lavoro: "Il primo passo, se lavori o cambi strada",
};

export const ADESSO: Record<Fascia, string[]> = {
  medie: [
    "Apri le schede dei primi tre lavori: la parte sulle superiori ti dice quali scuole portano lì.",
    "Vai agli open day delle scuole che ti incuriosiscono, con questi lavori in mente.",
    "Parlane in famiglia: è un punto di partenza, non una decisione già presa.",
  ],
  superiori: [
    "Apri le schede dei primi tre lavori e guarda cosa si fa dopo il diploma.",
    "Cerca gli open day di università e ITS Academy per quei percorsi.",
    "Chiedi a chi fa quei lavori com'è davvero la sua giornata.",
  ],
  universita: [
    "Apri le schede e guarda cosa serve dopo la laurea: tirocini, abilitazioni, esami.",
    "Cerca un tirocinio o un progetto che ti faccia provare una di queste strade.",
    "Scrivi a qualcuno che fa quel lavoro: una chiacchierata vale più di molte ricerche.",
  ],
  lavoro: [
    "Nelle schede, guarda la parte «Se cambi strada»: dice cosa si può riconoscere di quello che sai.",
    "Scegli una strada da provare in piccolo: un corso breve, un progetto, un incontro.",
    "Parla con chi ha fatto un cambio simile al tuo.",
  ],
};

export const NOMI_PARTI = (adulto: boolean) =>
  [
    ["interessi", "Interessi"],
    ["valori", "Valori"],
    ["ambiente", "Modo di lavorare"],
    ["studi", adulto ? "Competenze" : "Materie"],
    ["percorso", "Percorso"],
  ] as const;

function Pallini({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`Quanto ti somiglia: ${n} su 5`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={`h-2.5 w-2.5 rounded-pill border-2 border-ink ${i <= n ? "bg-ink" : "bg-transparent"}`} />
      ))}
    </span>
  );
}

function PartiCarriera({ a, adulto }: { a: Abbinamento; adulto: boolean }) {
  return (
    <div className="mt-4">
      <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Quanto ti somiglia, parte per parte</p>
      <dl className="mt-2 grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
        {NOMI_PARTI(adulto).map(([k, nome]) => (
          <div key={k} className="grid grid-cols-[8.5rem_1fr_2.2rem] items-center gap-2 text-[14px]">
            <dt className="font-bold">{nome}</dt>
            <dd className="h-2 overflow-hidden rounded-pill bg-line" aria-hidden>
              <div className="h-full rounded-pill bg-ink" style={{ width: `${Math.max(4, a.parti[k])}%` }} />
            </dd>
            <dd className="text-right text-ink-muted">{a.parti[k]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Perche({ a }: { a: Abbinamento }) {
  return (
    <>
      {a.perche.length > 0 && (
        <ul className="mt-3 space-y-1 text-[15px] leading-[22px]">
          {a.perche.map((x) => (
            <li key={x} className="flex gap-2">
              <span aria-hidden className="font-extrabold">
                ·
              </span>
              {x}
            </li>
          ))}
        </ul>
      )}
      {a.avvisi.map((x) => (
        <p key={x} className="mt-2 text-[15px] leading-[22px] text-ink-muted">
          {x}
        </p>
      ))}
    </>
  );
}

export function Risultato({
  domande,
  fascia,
  ris,
  primiPassi,
  aree,
  report,
  consulenza,
  onRicomincia,
}: {
  domande: Domande;
  fascia: Fascia;
  ris: RisultatoCalcolato;
  primiPassi: Record<string, Partial<Record<Fase, PrimoPasso>>>;
  aree: AreaVista[];
  report?: ParteReport[];
  consulenza?: { href: string; prezzo: string };
  onRicomincia?: () => void;
}) {
  const fase = domande.fasce[fascia].fase;
  const area = Object.fromEntries(aree.map((a) => [a.slug, a]));
  const scala = Object.fromEntries(domande.scale.map((s) => [s.slug, s]));
  const valore = Object.fromEntries(domande.valori.map((v) => [v.slug, v]));
  const nomeMateria = Object.fromEntries(domande.materie.map((m) => [m.slug, m.nome]));
  const nomeCompetenza = Object.fromEntries(domande.competenze.map((c) => [c.slug, c.nome]));
  const p = ris.profilo;
  const uno = ris.prime[0];
  const pariMerito = p.scale.filter((s) => s.punteggio >= p.scale[0].punteggio - 4).map((s) => s.slug);
  const primoInteresse = scala[uno.carriera.interessi.find((s) => pariMerito.includes(s)) ?? p.scale[0].slug];
  const adulto = fascia === "universita" || fascia === "lavoro";
  const modo = DIMENSIONI.filter((k) => p.modo[k] != null && p.modo[k] !== 0);

  const interessi = (
    <section id="interessi" className="mt-10 scroll-mt-32" aria-labelledby="titolo-interessi">
      <h2 id="titolo-interessi" className="text-[24px] font-extrabold">
        I tuoi interessi più forti
      </h2>
      <ul className="mt-4 space-y-3">
        {p.scale.slice(0, 6).map((s) => (
          <li key={s.slug}>
            <div className="flex items-baseline justify-between text-[16px]">
              <span className="font-bold">{scala[s.slug].nome}</span>
              <span className="text-[14px] text-ink-muted">{s.punteggio}/100</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-pill bg-line" aria-hidden>
              <div className={`h-full rounded-pill ${area[scala[s.slug].area].sfondo}`} style={{ width: `${Math.max(4, s.punteggio)}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <h3 className="mt-8 text-[18px] font-extrabold">Le sei aree</h3>
      <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
        {p.aree.map((a) => (
          <li key={a.area} className="text-[15px]">
            <div className="flex items-baseline justify-between">
              <span className="font-bold">{area[a.area].nome}</span>
              <span className="text-[13px] text-ink-muted">{a.punteggio}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-pill bg-line" aria-hidden>
              <div className={`h-full rounded-pill ${area[a.area].sfondo}`} style={{ width: `${Math.max(4, a.punteggio)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <p className="mb-2 text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il tuo profilo di orientamento</p>
      <h1 className="text-[32px] font-extrabold leading-[38px] md:text-[44px] md:leading-[50px]">
        Ti piace soprattutto <span className="evidenzia">{minuscola(primoInteresse.nome)}</span>
      </h1>
      <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
        {`I lavori più vicini a te: ${ris.prime.map((a) => a.carriera.nome).join(", ")}. È una fotografia di oggi: con il tempo può cambiare, ed è normale.`}
      </p>
      {p.simili && (
        <p className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
          Alle attività hai dato risposte molto simili tra loro: per distinguere hanno contato soprattutto i duelli.
        </p>
      )}

      <nav aria-label="Vai a" className="sticky top-[65px] z-10 -mx-6 mt-6 overflow-x-auto border-b border-line bg-surface/95 px-6 py-2 backdrop-blur">
        <ul className="flex gap-2 whitespace-nowrap text-[14px] font-extrabold">
          {[
            ["#lavori", "I lavori più vicini", "bg-highlight-soft"],
            ...(report?.length ? [["#report", "Il report", "bg-area-investigativa-soft"]] : []),
            ["#interessi", "Interessi e aree", "bg-area-realistica-soft"],
            ["#pdf", "Il PDF", "bg-area-sociale-soft"],
            ...(consulenza ? [["#consulenza", "Consulenza", "bg-area-intraprendente-soft"]] : []),
          ].map(([href, nome, tinta]) => (
            <li key={href}>
              <a href={href} className={`inline-block rounded-pill border-2 border-transparent px-3 py-1.5 hover:border-ink ${tinta}`}>
                {nome}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <AzioniRisultato domande={domande} fascia={fascia} ris={ris} aree={aree} report={report} />

      <section id="lavori" className="mt-8 scroll-mt-32" aria-labelledby="titolo-prime">
        <h2 id="titolo-prime" className="text-[24px] font-extrabold">
          I tre lavori più vicini
        </h2>
        <ol className="mt-4 space-y-4">
          {ris.prime.map((a) => {
            const passo = primiPassi[a.carriera.slug]?.[fase];
            const ac = area[LETTERA_AREA[a.carriera.codice[0]]];
            return (
              <li key={a.carriera.slug} className="overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
                <div className={`h-2 ${ac?.sfondo ?? "bg-ink"}`} aria-hidden />
                <div className="flex items-start gap-4 p-5">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-[20px] font-extrabold ${ac ? `${ac.sfondo} ${ac.testo}` : "bg-ink text-on-dark"}`}>
                    {a.posizione}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[22px] font-extrabold leading-[28px]">{a.carriera.nome}</h3>
                    {ac && <span className={`mt-1 inline-block rounded-pill px-2.5 py-0.5 text-[13px] font-bold ${ac.tinta}`}>{ac.nome}</span>}
                    <div className="mt-1 flex items-center gap-2 text-[13px] font-bold text-ink-muted">
                      <Pallini n={a.pallini} /> Quanto ti somiglia
                    </div>
                    <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">{a.carriera.inBreve}</p>
                    <Perche a={a} />
                    <PartiCarriera a={a} adulto={adulto} />
                    {passo && (
                      <div className="mt-4 rounded-md border-2 border-dashed border-ink-muted p-4">
                        <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{PASSO[fase]}</p>
                        <p className="mt-1 text-[16px] font-bold leading-[24px]">{passo.titolo}</p>
                        <p className="mt-1 text-[15px] leading-[22px] text-ink-muted">{passo.testo}</p>
                      </div>
                    )}
                    <a
                      href={`/carriere/${a.carriera.slug}${a.carriera.scheda ? "#percorso" : ""}`}
                      className="mt-4 inline-block text-[16px] font-extrabold underline"
                    >
                      {a.carriera.scheda ? "Apri la scheda e il percorso" : "Apri la pagina del lavoro"}
                    </a>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {report && report.length > 0 && (
        <section id="report" className="mt-10 scroll-mt-32" aria-labelledby="titolo-report">
          <h2 id="titolo-report" className="text-[24px] font-extrabold">
            Il report del questionario
          </h2>
          <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
            Cosa è emerso in ognuna delle quattro parti, a partire dalle tue risposte. I colori sono quelli delle tue aree più forti.
          </p>
          <div className="mt-4 space-y-3">
            {report.map((r, i) => {
              const ar = area[[...p.aree].sort((x, y) => y.punteggio - x.punteggio)[i % 4]?.area];
              return (
                <article key={r.numero} className={`flex gap-4 rounded-md p-5 ${ar?.tinta ?? "bg-surface-raised"}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-pill text-[18px] font-extrabold ${ar ? `${ar.sfondo} ${ar.testo}` : "bg-ink text-on-dark"}`}>
                    {r.numero}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Parte {r.numero}</p>
                    <h3 className="text-[19px] font-extrabold leading-[25px]">{r.titolo}</h3>
                    <p className="mt-2 text-[16px] leading-[25px]">{r.testo}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {(
        <>
          {ris.idee.length > 0 && (
            <section className="mt-10" aria-labelledby="titolo-idea">
              <h2 id="titolo-idea" className="text-[24px] font-extrabold">
                {ris.idee.length > 1 ? "I lavori a cui pensavi" : "Il lavoro a cui pensavi"}
              </h2>
              <ul className="mt-4 space-y-3">
                {ris.idee.map((a) => (
                  <li key={a.carriera.slug} className="rounded-md border-2 border-line bg-surface-raised p-5">
                    <h3 className="text-[20px] font-extrabold">{a.carriera.nome}</h3>
                    <p className="mt-1 text-[16px] leading-[24px]">
                      {a.posizione <= 3 ? "È tra i tre più vicini a te." : `È al ${a.posizione}° posto su ${ris.tutte.length}.`}{" "}
                      <span className="text-ink-muted">
                        {a.posizione <= 20 ? "Le tue risposte vanno nella stessa direzione." : "Le tue risposte oggi puntano altrove: vale la pena capire cosa ti attira di questo lavoro."}
                      </span>
                    </p>
                    <Perche a={a} />
                    <a href={`/carriere/${a.carriera.slug}`} className="mt-3 inline-block text-[16px] font-extrabold underline">
                      Apri la pagina del lavoro
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10" aria-labelledby="titolo-strade">
            <h2 id="titolo-strade" className="text-[24px] font-extrabold">
              Altre strade vicine
            </h2>
            <p className="mt-2 text-[16px] leading-[24px] text-ink-muted">
              Raggruppate per quello che hanno in comune, in ordine. Ne trovi altre nel{" "}
              <a href="/carriere" className="font-bold text-ink underline">
                catalogo
              </a>
              .
            </p>
            <div className="mt-4 space-y-5">
              {ris.strade.map((s) => (
                <div key={s.scala} className="overflow-hidden rounded-md border-2 border-line bg-surface-raised">
                  <h3 className={`flex items-center gap-2 px-5 py-3 text-[18px] font-extrabold ${area[scala[s.scala].area]?.tinta ?? ""}`}>
                    <span className={`h-3 w-3 rounded-pill ${area[scala[s.scala].area]?.sfondo ?? "bg-ink"}`} aria-hidden />
                    {scala[s.scala].nome}
                  </h3>
                  <ol className="divide-y-2 divide-line px-5 py-3">
                    {s.carriere.map((a) => (
                      <li key={a.carriera.slug} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="w-8 shrink-0 text-[16px] font-extrabold text-ink-muted">{a.posizione}.</span>
                        <div className="min-w-0 flex-1">
                          <a href={`/carriere/${a.carriera.slug}`} className="text-[17px] font-extrabold underline">
                            {a.carriera.nome}
                          </a>
                          <p className="mt-0.5 text-[15px] leading-[22px] text-ink-muted">{a.carriera.inBreve}</p>
                        </div>
                        <Pallini n={a.pallini} />
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>

          {interessi}

          <section className="mt-10" aria-labelledby="titolo-valori">
            <h2 id="titolo-valori" className="text-[24px] font-extrabold">
              Cosa conta per te nel lavoro
            </h2>
            <ol className="mt-3 flex flex-wrap gap-2">
              {p.valori.slice(0, 3).map((v, i) => (
                <li key={v.slug} className="rounded-pill border-2 border-ink bg-highlight-soft px-4 py-1.5 text-[15px] font-bold">
                  {i + 1}. {valore[v.slug].nome}
                </li>
              ))}
            </ol>
            <p className="mt-3 text-[16px] leading-[24px] text-ink-muted">Per ora conta meno: {minuscola(valore[p.valori[p.valori.length - 1].slug].nome)}.</p>
          </section>

          <section className="mt-10" aria-labelledby="titolo-modo">
            <h2 id="titolo-modo" className="text-[24px] font-extrabold">
              Come vuoi lavorare
            </h2>
            {p.luoghi.length > 0 && (
              <p className="mt-3 text-[16px] leading-[24px]">
                <span className="font-bold">Dove: </span>
                {p.luoghi.map((l) => LUOGO_BREVE[l]).join(", ")}.
              </p>
            )}
            {modo.length > 0 && (
              <p className="mt-2 text-[16px] leading-[24px]">
                <span className="font-bold">Come: </span>
                {modo.map((k) => `${Math.abs(p.modo[k]!) === 2 ? "" : "un po' "}${MODO_BREVE[k][p.modo[k]! > 0 ? 1 : 0]}`).join(", ")}.
              </p>
            )}
            {p.evita.length > 0 && (
              <p className="mt-2 text-[16px] leading-[24px]">
                <span className="font-bold">Meglio evitare: </span>
                {p.evita.map((e) => EVITA_BREVE[e]).join(", ")}.
              </p>
            )}
          </section>

          {(adulto ? p.competenze.filter((c) => c.punteggio >= 0.75) : p.materie.filter((m) => m.piace >= 1.5)).length > 0 && (
            <section className="mt-10" aria-labelledby="titolo-studi">
              <h2 id="titolo-studi" className="text-[24px] font-extrabold">
                {adulto ? "Quello che sai fare meglio" : "Le materie che ti piacciono"}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {(adulto
                  ? p.competenze.filter((c) => c.punteggio >= 0.75).slice(0, 4).map((c) => nomeCompetenza[c.slug])
                  : p.materie.filter((m) => m.piace >= 1.5).slice(0, 4).map((m) => nomeMateria[m.slug])
                ).map((x) => (
                  <li key={x} className="rounded-pill border-2 border-line bg-highlight-soft px-4 py-1.5 text-[15px] font-bold">
                    {x}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-10 rounded-md bg-area-realistica-soft p-5" aria-labelledby="titolo-adesso">
            <h2 id="titolo-adesso" className="text-[22px] font-extrabold">
              E adesso?
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[16px] leading-[24px]">
              {ADESSO[fascia].map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </section>

          {consulenza && (
            <section id="consulenza" className="mt-10 scroll-mt-32 rounded-md border-2 border-ink bg-highlight-soft p-6" aria-labelledby="titolo-consulenza">
              <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il passo successivo</p>
              <h2 id="titolo-consulenza" className="mt-1 text-[24px] font-extrabold leading-[30px]">
                Una consulenza di orientamento, in videochiamata
              </h2>
              <p className="mt-2 text-[16px] leading-[24px]">
                45 minuti a tu per tu su Google Meet, a partire da questo profilo e dal report: si guardano insieme i lavori più vicini, i dubbi e le scelte da
                fare adesso, con le strade concrete per arrivarci.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <a href={consulenza.href} className="rounded-pill border-2 border-ink bg-highlight px-6 py-3 text-[16px] font-extrabold">
                  Prenota la consulenza, {consulenza.prezzo}
                </a>
                <span className="text-[14px] text-ink-muted">Facoltativa. Scegli giorno e ora: il link alla videochiamata arriva via email.</span>
              </div>
            </section>
          )}

          <p className="mt-8 text-[15px] leading-[22px] text-ink-muted">
            Come leggiamo le risposte: ogni parte del questionario pesa su ogni lavoro, gli interessi più di tutto, e i duelli tra lavori
            spostano la classifica.
          </p>
        </>
      )}

      {onRicomincia && (
        <div className="mt-8">
          <button type="button" onClick={onRicomincia} className="rounded-pill border-2 border-line bg-surface-raised px-5 py-3 text-[16px] font-extrabold hover:border-ink">
            Rifai il questionario
          </button>
        </div>
      )}
    </div>
  );
}
