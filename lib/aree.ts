// Le sei aree di interesse (modello di Holland), con i colori del design system.
// Le classi Tailwind sono scritte per intero perché Tailwind le trovi nel codice.

export type Area = {
  slug: string;
  nome: string;
  tecnico: string;
  descrizione: string;
  esempi: string[];
  sfondo: string;
  testo: string;
  bordo: string;
  tinta: string;
};

export const AREE: Area[] = [
  {
    slug: "realistica",
    nome: "Fare e costruire",
    tecnico: "Realistica",
    descrizione: "Ti piace usare le mani e gli strumenti, stare in movimento, vedere un risultato concreto.",
    esempi: ["Poliziotto", "Elettricista", "Ingegnere civile"],
    sfondo: "bg-area-realistica",
    testo: "text-on-dark",
    bordo: "border-area-realistica",
    tinta: "bg-area-realistica-soft",
  },
  {
    slug: "investigativa",
    nome: "Capire e scoprire",
    tecnico: "Investigativa",
    descrizione: "Ti piace fare domande, analizzare, capire come funzionano le cose fino in fondo.",
    esempi: ["Medico", "Biologo", "Data scientist"],
    sfondo: "bg-area-investigativa",
    testo: "text-on-dark",
    bordo: "border-area-investigativa",
    tinta: "bg-area-investigativa-soft",
  },
  {
    slug: "artistica",
    nome: "Creare ed esprimere",
    tecnico: "Artistica",
    descrizione: "Ti piace inventare, disegnare, scrivere, dare forma alle idee a modo tuo.",
    esempi: ["Designer", "Architetto", "Fotografo"],
    sfondo: "bg-area-artistica",
    testo: "text-on-dark",
    bordo: "border-area-artistica",
    tinta: "bg-area-artistica-soft",
  },
  {
    slug: "sociale",
    nome: "Aiutare e insegnare",
    tecnico: "Sociale",
    descrizione: "Ti piace stare con le persone, ascoltarle, spiegare, prenderti cura degli altri.",
    esempi: ["Insegnante", "Infermiere", "Psicologo"],
    sfondo: "bg-area-sociale",
    testo: "text-ink",
    bordo: "border-area-sociale",
    tinta: "bg-area-sociale-soft",
  },
  {
    slug: "intraprendente",
    nome: "Guidare e convincere",
    tecnico: "Intraprendente",
    descrizione: "Ti piace prendere l'iniziativa, organizzare un gruppo, lanciare progetti e venderli.",
    esempi: ["Manager", "Founder di startup", "Avvocato"],
    sfondo: "bg-area-intraprendente",
    testo: "text-on-dark",
    bordo: "border-area-intraprendente",
    tinta: "bg-area-intraprendente-soft",
  },
  {
    slug: "convenzionale",
    nome: "Organizzare e gestire",
    tecnico: "Convenzionale",
    descrizione: "Ti piacciono l'ordine, i numeri, i dati precisi, i processi che funzionano.",
    esempi: ["Commercialista", "Analista finanziario", "Responsabile logistica"],
    sfondo: "bg-area-convenzionale",
    testo: "text-ink",
    bordo: "border-area-convenzionale",
    tinta: "bg-area-convenzionale-soft",
  },
];

// Dalla lettera del codice di interesse (RIASEC) all'area.
export const LETTERA_AREA: Record<string, string> = { R: "realistica", I: "investigativa", A: "artistica", S: "sociale", E: "intraprendente", C: "convenzionale" };

export const areaDaSlug = (slug: string) => AREE.find((a) => a.slug === slug)!;

// Carriere in vetrina: un omino per carriera, con la sua area.
export const CARRIERE_VETRINA = [
  { nome: "Medico", slug: "medico", omino: "omino-medico", area: "investigativa", oggetti: "camice, stetoscopio e cartella clinica" },
  { nome: "Poliziotto", slug: "poliziotto", omino: "omino-poliziotto", area: "realistica", oggetti: "berretto, divisa e distintivo" },
  { nome: "Designer", slug: "designer", omino: "omino-designer", area: "artistica", oggetti: "basco, matita e tavolozza" },
  { nome: "Insegnante", slug: "insegnante", omino: "omino-insegnante", area: "sociale", oggetti: "lavagna, libro aperto e bacchetta" },
  { nome: "Manager", slug: "manager", omino: "omino-manager", area: "intraprendente", oggetti: "giacca, cravatta, valigetta e un grafico che sale" },
  { nome: "Founder di startup", slug: "founder-startup", omino: "omino-startupper", area: "intraprendente", oggetti: "felpa, laptop e una lampadina accesa" },
  { nome: "Commercialista", slug: "commercialista", omino: "omino-commercialista", area: "convenzionale", oggetti: "occhiali, calcolatrice e faldone" },
  { nome: "Psicologo", slug: "psicologo", omino: "omino-psicologo", area: "sociale", oggetti: "quaderno, penna e due nuvolette di dialogo" },
  { nome: "Sviluppatore software", slug: "sviluppatore-software", omino: "omino-sviluppatore", area: "investigativa", oggetti: "cuffie, maglietta con il simbolo del codice e laptop" },
  { nome: "Avvocato", slug: "avvocato", omino: "omino-avvocato", area: "intraprendente", oggetti: "giacca, codice e bilancia della giustizia" },
  { nome: "Cuoco", slug: "cuoco", omino: "omino-cuoco", area: "realistica", oggetti: "cappello, giacca da cuoco e padella" },
];
