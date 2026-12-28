// Accesso con l'email, senza password: il server crea il link con Supabase e lo manda con la posta del sito.
// Così non dipendiamo dal servizio email di Supabase (limitato) e i messaggi hanno il nostro stile.
import { supabaseAmministratore } from "@/lib/supabase/server";
import { inviaEmail, modello } from "@/lib/email";

export const emailValida = (x: unknown): x is string => typeof x === "string" && x.length < 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim());
// Solo pagine di questo sito: niente «//altrosito» né barre rovesciate, che il browser legge come barre.
export const prossimaSicura = (p: string) => (/^\/(?![/\\])/.test(p) ? p : "/profilo");

export async function linkAccesso(email: string, prossima: string, sito: string): Promise<string | null> {
  const db = supabaseAmministratore();
  if (!db) return null;
  const pulita = email.trim().toLowerCase();
  let r = await db.auth.admin.generateLink({ type: "magiclink", email: pulita });
  if (r.error) {
    // Utente nuovo: lo creiamo già confermato e riproviamo.
    await db.auth.admin.createUser({ email: pulita, email_confirm: true });
    r = await db.auth.admin.generateLink({ type: "magiclink", email: pulita });
  }
  const token = r.data?.properties?.hashed_token;
  if (!token) return null;
  return `${sito}/account/conferma?token_hash=${encodeURIComponent(token)}&type=magiclink&prossima=${encodeURIComponent(prossimaSicura(prossima))}`;
}

export async function inviaLinkAccesso(email: string, prossima: string, sito: string) {
  const link = await linkAccesso(email, prossima, sito);
  if (!link) return { ok: false, motivo: "account non attivi" };
  const m = modello({
    titolo: "Il tuo link per entrare",
    paragrafi: ["Premi il pulsante per entrare in Chi Sarò Da Grande. Ritrovi i profili salvati con questa email."],
    pulsante: { testo: "Entra", url: link },
    nota: "Il link vale una volta sola e scade dopo un'ora. Se non l'hai chiesto tu, ignora questa email.",
  });
  return inviaEmail({ a: email.trim(), oggetto: "Il tuo link per entrare in Chi Sarò Da Grande", ...m });
}
