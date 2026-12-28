// Dati del sito usati nelle pagine legali, nel piè di pagina e per i motori di ricerca.
export const SITO = {
  nome: "Chi Sarò Da Grande",
  titolare: "Alessio Peretti",
  citta: "Genova",
  email: "chisarodagrande@gmail.com",
  aggiornamentoLegale: "28 dicembre 2026",
};

// Il questionario si fa in due tempi (scelta di Alessio del 28 dicembre 2026), tutti e due gratis: quali domande vengono prima
// è scritto in lib/percorso.ts. Perché 20: vedi scripts/prova-breve.ts.
export const DOMANDE_PRIMA = 20;
export const DOMANDE_DOPO = 80;

// Il sito va nei motori di ricerca solo con SITO_PUBBLICO=1 (robots, sitemap e meta noindex lo seguono).
export const sitoPubblico = () => process.env.SITO_PUBBLICO === "1";

// L'indirizzo del sito: SITO_URL quando c'è un dominio proprio, altrimenti quello di produzione su Vercel.
export function indirizzoSito() {
  if (process.env.SITO_URL) return process.env.SITO_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
