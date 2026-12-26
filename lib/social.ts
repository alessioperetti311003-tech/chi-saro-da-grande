// Profili social del progetto. Gli indirizzi sono in data/social.json: un social senza indirizzo non compare,
// e senza nessun indirizzo spariscono anche la sezione in home, la voce «Seguici» nel menu e la riga nel piè di pagina.
import DATI from "@/data/social.json";

export type Social = { id: string; nome: string; indirizzo: string };

// Gli stessi contenuti escono su tutti i social, negli stessi giorni (scelta di Alessio del 24 dicembre 2026).
export const USCITE = [
  { giorno: "Lunedì", cosa: "un video" },
  { giorno: "Mercoledì", cosa: "un carosello di immagini" },
  { giorno: "Venerdì", cosa: "un video" },
];

export const SOCIAL: Social[] = DATI.filter((s) => s.indirizzo);
