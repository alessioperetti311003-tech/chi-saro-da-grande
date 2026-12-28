import { AREE, CARRIERE_VETRINA, areaDaSlug } from "@/lib/aree";
import { CARRIERE } from "@/lib/carriere";
import { consulenzeAttive, prezzoConsulenzaTesto, profiloInAnteprima } from "@/lib/servizi";
import { DURATA } from "@/lib/consulenze";
import { Intestazione, PieDiPagina } from "@/components/cornice";
import { Illustrazione, Omino, Pulsante, type NomeIllustrazione } from "@/components/ui";
import { Bandierina, Fascia, Icona, Testata } from "@/components/home";
import { InvitoFisso } from "@/components/invito-fisso";
import { SezioneSocial } from "@/components/social";
import { SITO } from "@/lib/sito";
import { AVVERTENZA_BREVE } from "@/lib/avvertenza";

export const dynamic = "force-dynamic";

const TAPPE = [
  { quando: "Alle medie", domanda: "Che superiori scelgo?" },
  { quando: "Dopo il diploma", domanda: "Che università faccio?" },
  { quando: "Dopo gli studi", domanda: "E adesso, che lavoro?" },
  { quando: "Se cambi idea", domanda: "Da dove riparto?" },
];

const PASSI: { titolo: string; testo: string; illustrazione?: NomeIllustrazione; omini: string[] }[] = [
  {
    titolo: "Rispondi al questionario",
    testo: "Cento domande in quattro parti. Alcune cambiano se sei alle medie, alle superiori, all'università o al lavoro.",
    illustrazione: "pensieroso",
    omini: [],
  },
  {
    titolo: "Guarda i lavori più vicini a te",
    testo: "Una lista in ordine. Per ogni lavoro ti diciamo perché è lì e quanto ti somiglia, parte per parte.",
    omini: ["omino-medico", "omino-sviluppatore", "omino-cuoco"],
  },
  {
    titolo: "Scopri la strada per arrivarci",
    testo: "Il primo passo da fare da dove sei, le scelte che pesano di più e le alternative. Anche in PDF.",
    illustrazione: "scala",
    omini: [],
  },
];

// Tinte chiare a rotazione per icone e tappe: un po' di colore, sempre con testo ink.
const TINTE = ["bg-area-sociale-soft", "bg-area-investigativa-soft", "bg-area-intraprendente-soft", "bg-area-realistica-soft"];

const MISURA = [
  { icona: "cuore", titolo: "Cosa ti piace fare", testo: "Le attività che ti attirano: aggiustare un motore, risolvere un problema di logica, disegnare, ascoltare qualcuno." },
  { icona: "cursori", titolo: "Come vuoi lavorare", testo: "In ufficio o all'aperto, con persone, animali o macchine, in squadra o da solo, e quanta responsabilità vuoi." },
  { icona: "bilancia", titolo: "Cosa conta per te", testo: "Quando non puoi avere tutto, cosa metti prima tra guadagno, stabilità, tempo libero, autonomia e aiutare gli altri." },
  { icona: "segnaposto", titolo: "Dove sei oggi", testo: "La scuola o l'università che fai, le materie o le competenze in cui vai bene, quanti anni vuoi ancora studiare." },
];

const PARTI = [
  { nome: "Cosa ti piace fare", testo: "Scegli le attività che senti tue e dai un voto a quelle che ti incuriosiscono: 44 interessi, dai motori alla politica." },
  { nome: "Come vuoi lavorare", testo: "Dove, con chi e in quale settore ti piacerebbe lavorare, e cosa scegli quando non puoi avere tutto." },
  { nome: "Dove sei oggi", testo: "Domande diverse per medie, superiori, università o lavoro, più i lavori che hai già in mente." },
  { nome: "Questo o quello", testo: "Nove sfide tra le attività che ti piacciono di più, poi sedici tra lavori scelti a partire dalle tue risposte." },
];

export default function Home() {
  const anteprima = profiloInAnteprima();
  const consulenze = consulenzeAttive();
  // In anteprima i passi dicono solo quello che si riceve gratis.
  const passi = anteprima
    ? [
        PASSI[0],
        { ...PASSI[1], titolo: "Guarda il lavoro più vicino a te", testo: "Ti diciamo perché è il primo tra i lavori del catalogo e quali sono i tuoi interessi più forti." },
        { ...PASSI[2], testo: "Nella scheda del lavoro trovi le scelte che pesano di più, le strade possibili e le alternative." },
      ]
    : PASSI;
  const DA_SAPERE = [
    {
      icona: "persone",
      titolo: "Se hai meno di 18 anni",
      testo: consulenze
        ? "Da 14 anni puoi rispondere da solo; sotto i 14 serve che un genitore sia d'accordo. Il link al profilo arriva via email, da guardare anche insieme. La consulenza la prenota solo un adulto."
        : "Da 14 anni puoi rispondere da solo; sotto i 14 serve che un genitore sia d'accordo. Il link al profilo arriva via email, da guardare anche insieme.",
    },
    {
      icona: "foglio",
      titolo: "Cosa non è",
      testo: `${AVVERTENZA_BREVE} Servono a orientarti e non decidono al posto tuo.`,
    },
    {
      icona: "lucchetto",
      titolo: "I tuoi dati",
      testo: "Ti chiediamo solo l'email. Niente pubblicità; le statistiche sulle visite, anonime, solo se le accetti. Puoi cancellare il profilo quando vuoi.",
    },
  ];

  const DOMANDE_FREQUENTI = [
    {
      icona: "orologio",
      domanda: "Quanto ci vuole?",
      risposta: "Sono cento domande in quattro parti. Ti puoi fermare e riprendere in qualsiasi momento: le risposte in corso restano salvate sul tuo dispositivo.",
    },
    {
      icona: "euro",
      domanda: "Cosa è gratis e cosa si paga?",
      risposta: anteprima
        ? `Sono gratis il catalogo delle carriere, il questionario e l'anteprima del profilo. Si paga solo la consulenza di orientamento (${prezzoConsulenzaTesto()}), facoltativa, che comprende il profilo completo.`
        : `Sono gratis il catalogo delle carriere, il questionario e tutto il profilo. Si paga solo la consulenza di orientamento (${prezzoConsulenzaTesto()}), facoltativa.`,
    },
    {
      icona: "segnaposto",
      domanda: "È un modo per dirmi cosa devo fare?",
      risposta:
        "No. Il profilo mette in ordine i lavori più vicini alle tue risposte e spiega il perché. Le scelte restano tue: serve a capire da dove partire e cosa approfondire.",
    },
    {
      icona: "persone",
      domanda: "Ho meno di 18 anni: posso farlo?",
      risposta:
        "Sì. Da 14 anni puoi rispondere da solo; sotto i 14 serve che un genitore sia d'accordo. Pagamenti e prenotazioni li fa un adulto.",
    },
    {
      icona: "lucchetto",
      domanda: "Che cosa fate con le mie risposte?",
      risposta:
        "Servono solo a calcolare il tuo profilo e a mandartelo via email. Non le vendiamo e non le usiamo per la pubblicità; puoi cancellare il profilo quando vuoi.",
    },
    {
      icona: "foglio",
      domanda: "Posso vedere com'è fatto un profilo, prima?",
      risposta: (
        <>
          Sì: c&apos;è il profilo di Luca, una persona inventata, calcolato con il questionario vero.{" "}
          <a href="/profilo/esempio" className="font-bold text-ink underline">
            Guarda l&apos;esempio
          </a>
          .
        </>
      ),
    },
    {
      icona: "bilancia",
      domanda: "Che differenza c'è tra profilo e consulenza?",
      risposta:
        "Il profilo lo leggi da solo, quando vuoi. La consulenza è un colloquio in videochiamata con il tuo profilo davanti, per chi vuole parlarne con qualcuno.",
    },
  ];

  return (
    <>
      <Intestazione />
      <main>
        {/* Apertura */}
        <section className="bg-surface px-6 py-14 md:py-20">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.25fr_1fr]">
            <div>
              <h1 className="text-[46px] font-extrabold leading-[50px] tracking-tight md:text-[64px] md:leading-[66px]">
                Chi Sarò
                <br />
                <span className="evidenzia">Da Grande</span>
              </h1>
              <p className="mt-5 text-[26px] font-extrabold leading-[32px] md:text-[30px] md:leading-[36px]">Trova il lavoro che ti somiglia.</p>
              <p className="mt-3 max-w-xl text-[20px] leading-[30px]">
                Un questionario di orientamento che ti mostra {anteprima ? "il lavoro più vicino" : "i lavori più vicini"} a te e la strada per arrivarci, partendo da dove sei oggi.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Pulsante href="/questionario">Inizia il questionario</Pulsante>
                <Pulsante href="/carriere" variante="secondario">
                  Esplora le carriere
                </Pulsante>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[260px] md:max-w-sm">
              <Illustrazione nome="fiero" decorativa={false} className="h-auto w-full" />
            </div>
          </div>
        </section>

        {/* Perché esiste: le tappe di sempre, poi il contrario */}
        <Fascia chiara>
          <Testata occhiello="Perché esiste" titolo="Di solito si sceglie un pezzo alla volta" />
          <ol className="relative grid gap-6 md:grid-cols-4 md:gap-4">
            <span aria-hidden className="absolute bottom-3 left-[11px] top-3 border-l-[3px] border-dashed border-ink md:hidden" />
            <span aria-hidden className="absolute left-3 right-3 top-[11px] hidden border-t-[3px] border-dashed border-ink md:block" />
            {TAPPE.map((t, i) => (
              <li key={t.quando} className="relative pl-10 md:pl-0 md:pt-10">
                <span
                  aria-hidden
                  className={`absolute left-0 top-0 h-6 w-6 rounded-pill border-[3px] border-ink ${i === TAPPE.length - 1 ? "border-dashed bg-surface-raised" : "bg-surface-raised"}`}
                />
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">{t.quando}</p>
                <p className="mt-1 text-[21px] font-extrabold leading-[27px]">{t.domanda}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-4 rounded-md border-2 border-ink bg-surface p-6 sm:flex-row sm:items-center">
            <Bandierina className="h-12 w-12 shrink-0" />
            <p className="text-[18px] leading-[28px]">
              Ogni volta si guarda solo il tratto successivo. Qui fai il contrario: prima vedi quali lavori ti somigliano, cioè la{" "}
              <strong>meta</strong>, poi quali scuole, corsi ed esperienze servono per arrivarci da dove sei.
            </p>
          </div>
        </Fascia>

        {/* Come funziona */}
        <Fascia id="come-funziona">
          <Testata occhiello="Come funziona" titolo="Tre passi" />
          <ol className="grid gap-4 md:grid-cols-3">
            {passi.map((p, i) => (
              <li key={p.titolo} className="flex flex-col overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
                <div className={`flex h-36 items-end justify-center gap-1 border-b-2 border-line px-4 pt-4 ${["bg-area-investigativa-soft", "bg-area-sociale-soft", "bg-highlight-soft"][i]}`}>
                  {p.illustrazione ? (
                    <Illustrazione nome={p.illustrazione} className="h-32 w-auto" />
                  ) : (
                    p.omini.map((o) => <Omino key={o} nome={o} alt="" className="h-28 w-auto" />)
                  )}
                </div>
                <div className="p-6">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-pill border-2 border-ink bg-highlight text-[18px] font-extrabold">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-[20px] font-extrabold leading-[26px]">{p.titolo}</h3>
                  <p className="mt-2 text-[16px] leading-[25px] text-ink-muted">{p.testo}</p>
                </div>
              </li>
            ))}
          </ol>
        </Fascia>

        {/* Quattro cose */}
        <Fascia chiara id="cosa-guarda">
          <Testata occhiello="Cosa guarda il questionario" titolo="Quattro cose su di te" />
          <div className="grid gap-4 sm:grid-cols-2">
            {MISURA.map((m, i) => (
              <div key={m.titolo} className="flex gap-4 rounded-md border-2 border-line bg-surface p-5">
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-pill border-2 border-ink text-ink ${TINTE[i % TINTE.length]}`}>
                  <Icona nome={m.icona} className="h-8 w-8" />
                </span>
                <div>
                  <h3 className="text-[19px] font-extrabold leading-[25px]">{m.titolo}</h3>
                  <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{m.testo}</p>
                </div>
              </div>
            ))}
          </div>
        </Fascia>

        {/* Sei aree */}
        <Fascia id="aree">
          <Testata
            occhiello="Gli interessi"
            titolo="Sei aree"
            testo="Il questionario misura 44 interessi, raggruppati in sei aree. Quasi tutti hanno due o tre aree forti: il risultato guarda la tua combinazione di interessi, non solo l'area più alta."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AREE.map((a) => (
              <article key={a.slug} className="flex flex-col overflow-hidden rounded-md border-2 border-ink bg-surface-raised">
                <div className={`${a.sfondo} ${a.testo} px-5 py-3`}>
                  <h3 className="text-[22px] font-extrabold leading-[28px]">{a.nome}</h3>
                </div>
                <div className={`flex-1 p-5 ${a.tinta}`}>
                  <p className="text-[16px] leading-[24px]">{a.descrizione}</p>
                  <p className="mt-3 text-[14px] font-semibold text-ink-muted">Per esempio: {a.esempi.join(", ")}</p>
                </div>
              </article>
            ))}
          </div>
        </Fascia>

        {/* Il questionario, parte per parte */}
        <Fascia chiara id="questionario">
          <Testata
            occhiello="Il questionario"
            titolo="Com'è fatto, parte per parte"
            testo="Cento domande in quattro parti da 25, con modi diversi di rispondere: scelte, cerchi, cursori, coppie, classifiche e duelli. Mentre rispondi, le risposte restano sul tuo dispositivo: puoi fermarti e riprendere quando vuoi."
          />
          <ol className="grid gap-6 md:grid-cols-4 md:gap-3">
            {PARTI.map((p, i) => (
              <li key={p.nome}>
                <div className="flex items-center gap-2">
                  <span className="h-3 flex-1 rounded-pill bg-ink" aria-hidden />
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center" aria-hidden>
                    {i === PARTI.length - 1 ? (
                      <Bandierina className="h-8 w-8" />
                    ) : (
                      <span className={`h-5 w-5 rounded-pill border-[3px] border-ink ${TINTE[i % TINTE.length]}`} />
                    )}
                  </span>
                </div>
                <p className="mt-4 text-[13px] font-bold uppercase tracking-wider text-ink-muted">
                  Parte {i + 1} · {(i + 1) * 25}%
                </p>
                <h3 className="mt-1 text-[19px] font-extrabold leading-[25px]">{p.nome}</h3>
                <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{p.testo}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex items-center gap-5 rounded-md bg-highlight-soft p-5">
            <Bandierina className="h-12 w-12 shrink-0" />
            <p className="text-[17px] leading-[26px]">
              Alla fine di ogni parte ti fermi un momento: vedi a che punto sei e cosa ti aspetta dopo.
            </p>
          </div>
        </Fascia>

        {/* Carriere */}
        <Fascia id="carriere">
          <Testata
            occhiello="Le carriere"
            titolo="Un omino per ogni carriera"
            testo={`${CARRIERE.length} lavori in ${new Set(CARRIERE.map((c) => c.settore)).size} settori. Ogni scheda spiega cosa si fa, come ci si arriva, quanto si guadagna e cosa conta da dove sei, con le fonti ufficiali.`}
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {CARRIERE_VETRINA.map((c) => {
              const a = areaDaSlug(c.area);
              const voce = CARRIERE.find((x) => x.slug === c.slug);
              return (
                <a
                  key={c.nome}
                  href={`/carriere/${c.slug}`}
                  className="flex flex-col items-center rounded-md border-2 border-line bg-surface-raised p-4 text-center transition-colors hover:border-ink"
                >
                  <Omino nome={c.omino} alt={`${c.nome}: ${c.oggetti}`} className="h-28 w-auto" />
                  <h3 className="mt-2 text-[18px] font-extrabold leading-[23px]">{c.nome}</h3>
                  <span className={`${a.sfondo} ${a.testo} mt-2 rounded-pill px-3 py-0.5 text-[12px] font-bold`}>{a.nome}</span>
                  {voce?.inBreve && <p className="mt-3 text-[14px] leading-[20px] text-ink-muted">{voce.inBreve}</p>}
                </a>
              );
            })}
            <a
              href="/carriere"
              className="flex flex-col items-center justify-center rounded-md border-2 border-dashed border-ink-muted p-4 text-center transition-colors hover:border-ink"
            >
              <Illustrazione nome="esploratore" className="h-28 w-auto" />
              <p className="mt-2 text-[17px] font-extrabold">E molte altre</p>
              <p className="mt-1 text-[14px] text-ink-muted">Tutto il catalogo, per settore e per area</p>
            </a>
          </div>
        </Fascia>

        <SezioneSocial />

        {/* Quanto costa: prima il profilo, poi, se serve, la consulenza */}
        <Fascia tinta="bg-highlight-soft" id="prezzi">
          <Testata
            occhiello="Quanto costa"
            titolo={anteprima ? "Il questionario è gratis. Si paga solo la consulenza" : "Il profilo è gratis. Si paga solo la consulenza"}
            testo={
              anteprima
                ? "Rispondi e vedi subito un'anteprima del profilo. La consulenza è un passo in più, facoltativo, e comprende il profilo completo."
                : "Rispondi e vedi subito tutto il profilo. La consulenza è un passo in più, del tutto facoltativo."
            }
          />
          <div className="grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr]">
            <div className="flex flex-col rounded-md border-2 border-ink bg-surface-raised p-6">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-pill border-2 border-ink bg-highlight text-[18px] font-extrabold">1</span>
                <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Il punto di partenza</p>
              </div>
              <h3 className="mt-3 text-[22px] font-extrabold leading-[28px]">{anteprima ? "L'anteprima del profilo" : "Il profilo di orientamento"}</h3>
              <p className="mt-1 text-[32px] font-extrabold leading-[38px]">Gratis</p>
              <p className="text-[14px] font-bold text-ink-muted">Alla fine del questionario</p>
              <ul className="mt-4 list-disc space-y-1 pl-5 text-[16px] leading-[24px]">
                {(anteprima
                  ? ["il lavoro più vicino a te, con il perché", "i tuoi interessi più forti", "le schede di tutti i lavori, con la strada per arrivarci"]
                  : [
                      "i lavori più vicini a te, in ordine, con il perché",
                      "il report del questionario, parte per parte",
                      "interessi, valori e modo di lavorare",
                      "il primo passo da fare e il PDF da tenere",
                    ]
                ).map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <div className="mt-auto flex flex-col gap-3 pt-6">
                <div>
                  <Pulsante href="/questionario">Inizia il questionario</Pulsante>
                </div>
                <a href="/profilo/esempio" className="text-[15px] font-bold underline">
                  Guarda un profilo di esempio
                </a>
              </div>
            </div>

            {consulenze && (
              <>
                <div className="flex items-center justify-center gap-2 py-1 md:flex-col md:px-1" aria-hidden>
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-ink-muted">Se non basta</span>
                  <svg viewBox="0 0 48 24" className="h-6 w-12 rotate-90 md:rotate-0" fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12 H40 M30 4 L42 12 L30 20" strokeDasharray="0" />
                  </svg>
                </div>

                <div className="flex flex-col rounded-md border-2 border-dashed border-ink bg-surface-raised p-6">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-pill border-2 border-ink bg-surface-raised text-[18px] font-extrabold">2</span>
                    <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Facoltativa</p>
                  </div>
                  <h3 className="mt-3 text-[22px] font-extrabold leading-[28px]">La consulenza di orientamento</h3>
                  <p className="mt-1 text-[32px] font-extrabold leading-[38px]">{prezzoConsulenzaTesto()}</p>
                  <p className="text-[14px] font-bold text-ink-muted">{DURATA} minuti in videochiamata su Google Meet</p>
                  <Illustrazione nome="idea" className="mt-4 h-32 w-auto self-start" />
                  <p className="mt-4 text-[16px] leading-[24px]">
                    A tu per tu, con il tuo profilo davanti: si guardano i lavori più vicini, i dubbi e le scelte da fare adesso. Si prenota dal
                    profilo.{anteprima && " Il profilo completo e il PDF sono compresi."}
                  </p>
                </div>
              </>
            )}
          </div>
        </Fascia>

        {/* Da sapere, anche per i genitori */}
        <Fascia id="da-sapere">
          <Testata occhiello="Anche per i genitori" titolo="Da sapere prima di iniziare" />
          <div className="grid gap-4 md:grid-cols-3">
            {DA_SAPERE.map((d, i) => (
              <div key={d.titolo} className="rounded-md border-2 border-line bg-surface-raised p-6">
                <span className={`flex h-14 w-14 items-center justify-center rounded-pill border-2 border-ink text-ink ${TINTE[(i + 1) % TINTE.length]}`}>
                  <Icona nome={d.icona} className="h-8 w-8" />
                </span>
                <h3 className="mt-4 text-[19px] font-extrabold leading-[25px]">{d.titolo}</h3>
                <p className="mt-1 text-[16px] leading-[24px] text-ink-muted">{d.testo}</p>
              </div>
            ))}
          </div>
        </Fascia>

        {/* Domande frequenti: i dubbi più comuni prima di iniziare */}
        <Fascia chiara id="domande">
          <div data-senza-invito className="grid gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14">
            <div className="md:sticky md:top-24 md:self-start">
              <p className="text-[13px] font-bold uppercase tracking-wider text-ink-muted">Domande frequenti</p>
              <h2 className="mt-2 text-[30px] font-extrabold leading-[36px] md:text-[40px] md:leading-[46px]">
                Prima di <span className="evidenzia">iniziare</span>
              </h2>
              <p className="mt-3 text-[18px] leading-[28px] text-ink-muted">
                I dubbi che ci arrivano più spesso, dai ragazzi e dai genitori. Tocca una domanda per aprire la risposta.
              </p>
              <div className="mt-6">
                <div className="rounded-md border-2 border-dashed border-ink-muted p-4 text-[15px] leading-[22px] text-ink-muted">
                  Non trovi la tua domanda? Scrivici a{" "}
                  <a href={`mailto:${SITO.email}`} className="font-bold text-ink underline">
                    {SITO.email}
                  </a>
                  .
                </div>
              </div>
              <div className="mt-6">
                <Pulsante href="/questionario">Inizia il questionario</Pulsante>
              </div>
            </div>

            <div className="faq overflow-hidden rounded-md border-2 border-ink bg-surface">
              {DOMANDE_FREQUENTI.map((d, i) => (
                <details key={d.domanda} open={i === 0} className="group border-t-2 border-line first:border-t-0 open:bg-highlight-soft">
                  <summary className="flex cursor-pointer list-none items-center gap-4 px-5 py-4 transition-colors hover:bg-highlight-soft [&::-webkit-details-marker]:hidden">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border-2 border-ink bg-highlight-soft transition-colors group-open:bg-highlight">
                      <Icona nome={d.icona} className="h-6 w-6" />
                    </span>
                    <span className="flex-1 text-[17px] font-extrabold leading-[23px] md:text-[18px] md:leading-[24px]">{d.domanda}</span>
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-pill border-2 border-line bg-surface transition-transform duration-200 group-open:rotate-45 group-open:border-ink"
                      aria-hidden
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round">
                        <path d="M12 5 V19 M5 12 H19" />
                      </svg>
                    </span>
                  </summary>
                  <p className="pb-5 pl-5 pr-5 text-[16px] leading-[25px] text-ink md:pl-[80px] md:pr-14">{d.risposta}</p>
                </details>
              ))}
            </div>
          </div>
        </Fascia>

        {/* Chiusura */}
        <Fascia chiara>
          <div className="flex flex-col items-center gap-8 rounded-md border-2 border-ink bg-surface p-6 text-center md:flex-row md:p-10 md:text-left">
            <Illustrazione nome="gioia" className="h-36 w-auto shrink-0" />
            <div className="flex-1">
              <h2 className="text-[28px] font-extrabold leading-[34px] md:text-[36px] md:leading-[42px]">Il primo passo è il questionario</h2>
              <p className="mt-2 text-[17px] leading-[26px] text-ink-muted">
                Dal telefono o dal computer. Alla fine vedi {anteprima ? "il lavoro più vicino" : "i lavori più vicini"} a te e la strada per arrivarci.
              </p>
            </div>
            <div className="shrink-0">
              <Pulsante href="/questionario">Inizia il questionario</Pulsante>
            </div>
          </div>
        </Fascia>
      </main>
      <InvitoFisso />
      <PieDiPagina />
    </>
  );
}
