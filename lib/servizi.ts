// Quali servizi esterni sono collegati. Si accendono da soli quando su Vercel ci sono le variabili giuste:
// nessuna chiave è scritta nel codice. Istruzioni in docs/SERVIZI.md.

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const supabaseChiavePubblica = () =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseChiaveSegreta = () => process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const accountAttivi = () => !!(supabaseUrl() && supabaseChiavePubblica() && supabaseChiaveSegreta());
export const stripeAttivo = () => !!process.env.STRIPE_SECRET_KEY && accountAttivi();
// Il profilo completo si sblocca con il pagamento solo quando PAGAMENTO_ATTIVO=1 (con le chiavi Stripe vere).
// Si compra davvero solo con le chiavi Stripe live. In modalità prova le carte vere vengono rifiutate, quindi il sito dice
// «presto disponibile» e non apre nessun pagamento. STRIPE_PROVA=1 riapre i pagamenti di prova per i controlli: mai in produzione.
export const venditeAperte = () => stripeAttivo() && (/^(sk|rk)_live/.test(process.env.STRIPE_SECRET_KEY ?? "") || process.env.STRIPE_PROVA === "1");
export const pagamentoObbligatorio = () => stripeAttivo() && process.env.PAGAMENTO_ATTIVO === "1";
// Email: SMTP (per esempio Gmail con una password per le app) oppure Resend.
export const smtpAttivo = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
export const emailAttive = () => smtpAttivo() || !!process.env.RESEND_API_KEY;
export const prezzoCentesimi = () => {
  const n = Number(process.env.PREZZO_CENTESIMI ?? 999);
  return Number.isInteger(n) && n >= 100 ? n : 999;
};
export const prezzoTesto = () => `${(prezzoCentesimi() / 100).toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;

// Consulenza di orientamento: si prenota e si paga dopo aver sbloccato il profilo.
export const consulenzeAttive = () => venditeAperte() && emailAttive() && process.env.CONSULENZA_ATTIVA !== "0";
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
