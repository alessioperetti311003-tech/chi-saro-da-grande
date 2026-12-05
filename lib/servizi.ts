// Quali servizi esterni sono collegati. Si accendono da soli quando su Vercel ci sono le variabili giuste:
// nessuna chiave è scritta nel codice.
//
// Supabase (account e risultati salvati), dal Marketplace di Vercel:
//   NEXT_PUBLIC_SUPABASE_URL
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY oppure NEXT_PUBLIC_SUPABASE_ANON_KEY
//   SUPABASE_SECRET_KEY oppure SUPABASE_SERVICE_ROLE_KEY (solo sul server)
// Stripe (pagamenti), dal Marketplace di Vercel: STRIPE_SECRET_KEY; facoltativa STRIPE_WEBHOOK_SECRET
// Pagamento obbligatorio per fare il percorso: PAGAMENTO_ATTIVO=1 (finché manca, il percorso è gratuito in prova)
// Email (Resend): RESEND_API_KEY e EMAIL_MITTENTE, per esempio "Chi Sarò Da Grande <ciao@chisarodagrande.it>"
// Prezzo in centesimi: PREZZO_CENTESIMI (predefinito 1900)

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseChiavePubblica = () =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseChiaveSegreta = () => process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const accountAttivi = () => !!(supabaseUrl() && supabaseChiavePubblica());
export const archivioAttivo = () => accountAttivi() && !!supabaseChiaveSegreta();
export const stripeAttivo = () => !!process.env.STRIPE_SECRET_KEY && archivioAttivo();
export const pagamentoObbligatorio = () => stripeAttivo() && process.env.PAGAMENTO_ATTIVO === "1";
export const emailAttive = () => !!process.env.RESEND_API_KEY && !!process.env.EMAIL_MITTENTE;
export const prezzoCentesimi = () => {
  const n = Number(process.env.PREZZO_CENTESIMI ?? 1900);
  return Number.isInteger(n) && n >= 100 ? n : 1900;
};
export const prezzoTesto = () => `${(prezzoCentesimi() / 100).toLocaleString("it-IT", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;

export function indirizzoSito(req?: Request) {
  if (process.env.SITO_URL) return process.env.SITO_URL.replace(/\/$/, "");
  if (req) {
    const u = new URL(req.url);
    return `${u.protocol}//${u.host}`;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}
