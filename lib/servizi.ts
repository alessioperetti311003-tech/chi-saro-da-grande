// Quali servizi esterni sono collegati. Si accendono da soli quando su Vercel ci sono le variabili giuste:
// nessuna chiave è scritta nel codice. Istruzioni in docs/SERVIZI.md.

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const supabaseChiavePubblica = () =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseChiaveSegreta = () => process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const accountAttivi = () => !!(supabaseUrl() && supabaseChiavePubblica() && supabaseChiaveSegreta());
export const stripeAttivo = () => !!process.env.STRIPE_SECRET_KEY && accountAttivi();
// Cosa si vede del profilo alla fine del questionario. Il profilo non si vende: si paga solo la consulenza (scelta di Alessio
// del 28 dicembre 2026, per il codice ATECO 85.69.01). Per cambiare strada basta questa riga (o PROFILO_ACCESSO su Vercel):
//   "anteprima" → il primo lavoro e gli interessi più forti; il profilo completo è compreso nella consulenza (la scelta di Alessio);
//   "gratis"    → tutto il profilo, subito (il piano B, se il commercialista dice di no).
export type AccessoProfilo = "gratis" | "anteprima";
const ACCESSO_PROFILO: AccessoProfilo = "anteprima";
// L'anteprima vale solo se la consulenza si può prenotare: altrimenti nessuno potrebbe aprire il profilo completo.
export const profiloInAnteprima = () => (process.env.PROFILO_ACCESSO || ACCESSO_PROFILO) === "anteprima" && consulenzeAttive();
// Il profilo si vede tutto se è aperto (sbloccato) oppure quando il sito dà il profilo gratis a tutti.
export const profiloCompleto = (p: { sbloccato: boolean }) => p.sbloccato || !profiloInAnteprima();
// Quando si apre il profilo compreso nella consulenza. Si paga sempre alla prenotazione; per cambiare basta questa riga:
//   "inizio"    → all'ora della consulenza, così chi annulla prima non lo ha ancora visto;
//   "pagamento" → appena la consulenza è pagata.
export type Apertura = "inizio" | "pagamento";
const APERTURA_PROFILO: Apertura = "inizio";
export const aperturaProfilo = (): Apertura => APERTURA_PROFILO;
export const quandoSiApre = () => (aperturaProfilo() === "inizio" ? "all'inizio della consulenza" : "appena prenoti la consulenza");
// Email: SMTP (per esempio Gmail con una password per le app) oppure Resend.
export const smtpAttivo = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
export const emailAttive = () => smtpAttivo() || !!process.env.RESEND_API_KEY;

// Consulenza di orientamento: l'unico servizio a pagamento. Si prenota da /consulenza, anche senza aver fatto il questionario.
export const consulenzeAttive = () => stripeAttivo() && emailAttive() && process.env.CONSULENZA_ATTIVA !== "0";
export const prezzoConsulenzaCentesimi = () => {
  const n = Number(process.env.CONSULENZA_CENTESIMI ?? 2999);
  return Number.isInteger(n) && n >= 100 ? n : 2999;
};
export const prezzoConsulenzaTesto = () =>
  `${(prezzoConsulenzaCentesimi() / 100).toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

// Il sito va nei motori di ricerca solo con SITO_PUBBLICO=1 (robots, sitemap e meta noindex lo seguono).
export const sitoPubblico = () => process.env.SITO_PUBBLICO === "1";

export function indirizzoSito(req?: Request) {
  if (process.env.SITO_URL) return process.env.SITO_URL.replace(/\/$/, "");
  if (req) {
    const u = new URL(req.url);
    const host = req.headers.get("x-forwarded-host") ?? u.host;
    const proto = req.headers.get("x-forwarded-proto") ?? u.protocol.replace(":", "");
    return `${proto}://${host}`;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
