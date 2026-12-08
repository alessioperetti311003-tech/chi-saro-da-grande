// Consenso ai cookie e agli altri strumenti di tracciamento (Linee guida del Garante del 10 giugno 2021).
// La scelta resta nel browser per sei mesi; se cambiano le categorie si alza VERSIONE e la domanda torna.
// Oggi c'è una sola categoria facoltativa: le statistiche anonime di Vercel. Il marketing è pronto ma vuoto:
// prima di attivarlo si aggiornano la pagina /privacy e la versione.

export const VERSIONE = 1;
const CHIAVE = "csdg-consenso";
const DURATA_MS = 182 * 24 * 60 * 60 * 1000;

export type Scelta = { v: number; statistiche: boolean; marketing: boolean; data: string };

export function leggiScelta(): Scelta | null {
  try {
    const s = JSON.parse(localStorage.getItem(CHIAVE) ?? "null") as Scelta | null;
    if (!s || s.v !== VERSIONE || Date.now() - Date.parse(s.data) > DURATA_MS) return null;
    return s;
  } catch {
    return null;
  }
}

export function salvaScelta(x: { statistiche: boolean; marketing?: boolean }) {
  const s: Scelta = { v: VERSIONE, statistiche: x.statistiche, marketing: x.marketing ?? false, data: new Date().toISOString() };
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(s));
  } catch {
    // Memoria del browser non disponibile: la scelta vale solo per questa visita.
  }
  window.dispatchEvent(new CustomEvent("csdg-consenso", { detail: s }));
  return s;
}

// Riapre il banner (link «Preferenze cookie» in fondo alla pagina).
export const apriPreferenze = () => window.dispatchEvent(new Event("csdg-preferenze"));

// Eventi per le statistiche (questionario iniziato e finito, pagamento avviato, consulenza prenotata).
// Senza consenso lo script non è caricato e la chiamata non fa nulla. Mai dati personali nelle proprietà.
export async function evento(nome: string, proprieta?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined" || !leggiScelta()?.statistiche) return;
  const { track } = await import("@vercel/analytics");
  track(nome, proprieta);
}
