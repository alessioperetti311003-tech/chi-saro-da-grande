// Arrivo dal link nell'email: si conferma l'accesso e si torna alla pagina giusta.
import { NextResponse } from "next/server";
import { supabaseSessione } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const codice = u.searchParams.get("code");
  const prossima = u.searchParams.get("prossima") ?? "/account";
  const sicura = prossima.startsWith("/") && !prossima.startsWith("//") ? prossima : "/account";
  const sb = await supabaseSessione();
  if (sb && codice) {
    const { error } = await sb.auth.exchangeCodeForSession(codice);
    if (!error) return NextResponse.redirect(new URL(sicura, u.origin));
  }
  return NextResponse.redirect(new URL("/accedi?errore=1", u.origin));
}
