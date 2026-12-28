// Profili social del progetto. Gli indirizzi sono in data/social.json: un social senza indirizzo non compare,
// e senza nessun indirizzo spariscono anche la sezione in home, la voce «Seguici» nel menu e la riga nel piè di pagina.
import DATI from "@/data/social.json";

export type Social = { id: string; nome: string; indirizzo: string };

// Gli stessi contenuti escono ogni giorno su tutti i social (scelta di Alessio del 28 dicembre 2026).
// Prima della data di inizio la home dice «Dal 4 gennaio», poi la scritta sparisce da sola.
const INIZIO = new Date("2027-01-04T00:00:00+01:00").getTime();
export const quandoEscono = () => (Date.now() < INIZIO ? "Dal 4 gennaio, ogni giorno" : "Ogni giorno");
export const USCITE = "un video, un carosello di immagini e un altro video";

export const SOCIAL: Social[] = DATI.filter((s) => s.indirizzo);
