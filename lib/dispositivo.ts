// I profili stanno solo su questo dispositivo (localStorage): risposte e risultato non arrivano mai al server.
// Per aprirli altrove c'è il link personale (lib/link-profilo.ts), per conservarli il PDF.
import type { Fascia, Risposte } from "@/lib/percorso";

const CHIAVE_PROFILI = "csdg-profili-v2";
const MASSIMO = 10;

export type ProfiloSalvato = {
  id: string;
  creato: string;
  fascia: Fascia;
  completo: boolean; // ha risposto anche alle altre domande
  versione: string;
  carriere: { slug: string; nome: string }[]; // le prime cinque: si leggono anche se il questionario cambia versione
  risposte: Risposte;
};

export function profiliSalvati(): ProfiloSalvato[] {
  try {
    const lista = JSON.parse(localStorage.getItem(CHIAVE_PROFILI) ?? "[]");
    return Array.isArray(lista) ? lista.filter((p) => typeof p?.id === "string" && p.risposte?.v && Array.isArray(p.carriere)) : [];
  } catch {
    return [];
  }
}

export const profiloSalvato = (id: string | null) => profiliSalvati().find((p) => p.id === id) ?? null;

// Salva o aggiorna un profilo. Restituisce false se il browser non permette di salvare (navigazione privata, memoria piena).
export function salvaProfilo(p: ProfiloSalvato): boolean {
  try {
    const altri = profiliSalvati().filter((x) => x.id !== p.id);
    localStorage.setItem(CHIAVE_PROFILI, JSON.stringify([p, ...altri].slice(0, MASSIMO)));
    return profiloSalvato(p.id) !== null;
  } catch {
    return false;
  }
}

export function cancellaProfilo(id: string) {
  try {
    localStorage.setItem(CHIAVE_PROFILI, JSON.stringify(profiliSalvati().filter((p) => p.id !== id)));
    localStorage.removeItem(chiaveContinua(id));
  } catch {}
}

// Le altre 80 domande in corso di un profilo.
export const chiaveContinua = (id: string) => `csdg-continua-${id}`;

export const nuovoId = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(16).padStart(2, "0")).join("");
