// Quali servizi esterni sono collegati. Si accendono da soli quando su Vercel ci sono le variabili giuste:
// nessuna chiave è scritta nel codice. Istruzioni in docs/SERVIZI.md.

export const supabaseUrl = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const supabaseChiavePubblica = () =>
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseChiaveSegreta = () => process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const accountAttivi = () => !!(supabaseUrl() && supabaseChiavePubblica() && supabaseChiaveSegreta());
// Email: SMTP (per esempio Gmail con una password per le app) oppure Resend.
export const smtpAttivo = () => !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
export const emailAttive = () => smtpAttivo() || !!process.env.RESEND_API_KEY;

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
