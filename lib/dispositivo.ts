// I profili aperti su questo dispositivo: solo nel browser (localStorage), per ritrovarli da «Il mio profilo»
// senza entrare con l'email. Niente di questo arriva al server finché non si apre la pagina del profilo.
export const CHIAVE_PROFILI = "csdg-profili";
export const CHIAVE_ULTIMO = "csdg-ultimo-profilo";
export type ProfiloRicordato = { id: string; chiave: string; visto: string };

export function profiliRicordati(): ProfiloRicordato[] {
  try {
    const lista = JSON.parse(localStorage.getItem(CHIAVE_PROFILI) ?? "[]") as ProfiloRicordato[];
    const ultimo = JSON.parse(localStorage.getItem(CHIAVE_ULTIMO) ?? "null") as { id: string; chiave: string } | null;
    if (ultimo && !lista.some((p) => p.id === ultimo.id)) lista.push({ ...ultimo, visto: "" });
    return lista.filter((p) => typeof p?.id === "string" && typeof p?.chiave === "string").slice(0, 10);
  } catch {
    return [];
  }
}

export function ricordaProfilo(id: string, chiave: string) {
  try {
    const altri = profiliRicordati().filter((p) => p.id !== id);
    localStorage.setItem(CHIAVE_PROFILI, JSON.stringify([{ id, chiave, visto: new Date().toISOString() }, ...altri].slice(0, 10)));
  } catch {}
}

export function dimenticaProfilo(id: string) {
  try {
    localStorage.setItem(CHIAVE_PROFILI, JSON.stringify(profiliRicordati().filter((p) => p.id !== id)));
    const ultimo = JSON.parse(localStorage.getItem(CHIAVE_ULTIMO) ?? "null");
    if (ultimo?.id === id) localStorage.removeItem(CHIAVE_ULTIMO);
  } catch {}
}
