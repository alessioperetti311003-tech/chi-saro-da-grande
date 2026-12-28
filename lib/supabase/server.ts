// Client Supabase sul server. «sessione» legge l'utente dai cookie tecnici di accesso;
// «amministratore» usa la chiave segreta e serve solo per operazioni del server (salvataggio, link personali).
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseChiavePubblica, supabaseChiaveSegreta, supabaseUrl } from "@/lib/servizi";

export async function supabaseSessione() {
  if (!supabaseUrl() || !supabaseChiavePubblica()) return null;
  const vaso = await cookies();
  return createServerClient(supabaseUrl(), supabaseChiavePubblica(), {
    cookies: {
      getAll: () => vaso.getAll(),
      setAll: (lista) => {
        try {
          for (const { name, value, options } of lista) vaso.set(name, value, options);
        } catch {
          // Nei componenti server i cookie non si possono scrivere: ci pensa la route di conferma.
        }
      },
    },
  });
}

export function supabaseAmministratore() {
  if (!supabaseUrl() || !supabaseChiaveSegreta()) return null;
  return createClient(supabaseUrl(), supabaseChiaveSegreta(), { auth: { persistSession: false, autoRefreshToken: false } });
}
