// Profili social del progetto. Gli indirizzi sono in data/social.json: un social senza indirizzo non compare,
// e senza nessun indirizzo spariscono anche la sezione in home, la voce «Seguici» nel menu e la riga nel piè di pagina.
import DATI from "@/data/social.json";

export type Social = { id: string; nome: string; indirizzo: string; testo: string };

export const SOCIAL: Social[] = DATI.filter((s) => s.indirizzo);
