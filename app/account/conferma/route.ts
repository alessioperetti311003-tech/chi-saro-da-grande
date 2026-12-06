// Arrivo dal link nell'email: si conferma l'accesso e si torna alla pagina giusta.
import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseSessione } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const prossima = u.searchParams.get("prossima") ?? "/account";
  const sicura = prossima.startsWith("/") && !prossima.startsWith("//") ? prossima : "/account";
  const sb = await supabaseSessione();
  const tokenHash = u.searchParams.get("token_hash");
  const codice = u.searchParams.get("code");
  if (sb && tokenHash) {
    const tipo = (u.searchParams.get("type") ?? "magiclink") as EmailOtpType;
    let { error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    if (error && tipo !== "email") ({ error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: "email" }));
    if (!error) return NextResponse.redirect(new URL(sicura, u.origin));
  } else if (sb && codice) {
    const { error } = await sb.auth.exchangeCodeForSession(codice);
    if (!error) return NextResponse.redirect(new URL(sicura, u.origin));
  }
  return NextResponse.redirect(new URL("/accedi?errore=1", u.origin));
}
