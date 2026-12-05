// Proposte di modifica alle schede: valori ammessi e controlli, condivisi tra il modulo e l'API.
// Le proposte non vanno mai online da sole: arrivano in un repository privato e le approva una persona.

export const TIPI_PROPOSTA = [
  { id: "link", nome: "Aggiungo un canale o un video" },
  { id: "correzione", nome: "Correggo un'informazione" },
  { id: "aggiunta", nome: "Aggiungo una parte che manca" },
  { id: "taglio", nome: "Propongo di togliere una parte" },
  { id: "scheda", nome: "Chiedo la scheda completa" },
  { id: "nuova-carriera", nome: "Propongo una nuova carriera" },
] as const;

export type TipoProposta = (typeof TIPI_PROPOSTA)[number]["id"];

export const SEZIONI_SCHEDA = [
  "Come si accede",
  "Cosa fa e giornata tipo",
  "Percorso a ritroso",
  "Strade possibili",
  "Regole e fonti",
  "Competenze e valori",
  "Tempi e prospettive",
  "Per approfondire",
  "Altro",
] as const;

export const RUOLI = [
  "Faccio questo lavoro",
  "Lo sto studiando",
  "Sono un genitore, un insegnante o un orientatore",
  "Sono curioso",
] as const;

export const LIMITI = { testoMin: 20, testoMax: 4000, nomeMax: 40, linkMax: 500 } as const;

// "nuova" è lo slug usato quando la carriera non è ancora nel catalogo.
export const SCHEDA_NUOVA = "nuova";

export type Proposta = {
  scheda: string;
  tipo: TipoProposta;
  sezione: string;
  testo: string;
  link: string;
  ruolo: string;
  nome: string;
  consenso: boolean;
  aperto: number; // quando è stato aperto il modulo, per fermare gli invii automatici troppo veloci
  sitoweb: string; // campo trappola: le persone non lo vedono, i programmi automatici sì
};

// Toglie caratteri di controllo e spazi superflui.
export const pulisci = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "";

export function linkValido(v: string) {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}
