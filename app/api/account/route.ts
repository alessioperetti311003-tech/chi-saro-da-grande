// Le azioni di chi è entrato con la sua email: uscire, cancellare un profilo, cancellare tutto.
// Chi usa il sito fa da solo: nessuna richiesta di cancellazione da gestire a mano.
import { NextResponse } from "next/server";
import { supabaseAmministratore, supabaseSessione } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  const sb = await supabaseSessione();
  await sb?.auth.signOut({ scope: "local" });
  return NextResponse.json({ ok: true });
}

// Con «id» cancella quel profilo; con «tutto» cancella tutti i profili fatti con quella email e l'account.
export async function DELETE(req: Request) {
  const sb = await supabaseSessione();
  const db = supabaseAmministratore();
  const { data } = sb ? await sb.auth.getUser() : { data: { user: null } };
  const utente = data.user;
  if (!sb || !db || !utente?.email) return NextResponse.json({ ok: false, errore: "Entra di nuovo con la tua email e riprova." }, { status: 401 });
  const corpo = await req.json().catch(() => null);
  const email = utente.email.toLowerCase();
  const fallito = (e: unknown) => {
    console.error("Cancellazione non riuscita", e);
    return NextResponse.json({ ok: false, errore: "Cancellazione non riuscita. Riprova tra un attimo." }, { status: 500 });
  };

  if (corpo?.tutto === true) {
    const perEmail = await db.from("risultati").delete().eq("email", email);
    if (perEmail.error) return fallito(perEmail.error);
    const perUtente = await db.from("risultati").delete().eq("user_id", utente.id);
    if (perUtente.error) return fallito(perUtente.error);
    const account = await db.auth.admin.deleteUser(utente.id);
    if (account.error) return fallito(account.error);
    await sb.auth.signOut({ scope: "local" });
    return NextResponse.json({ ok: true });
  }

  if (typeof corpo?.id !== "string" || !/^[0-9a-f-]{36}$/.test(corpo.id)) return NextResponse.json({ ok: false, errore: "Profilo non trovato." }, { status: 400 });
  const { data: riga, error } = await db.from("risultati").select("id, email, user_id").eq("id", corpo.id).maybeSingle();
  if (error) return fallito(error);
  if (!riga || (riga.user_id !== utente.id && riga.email?.toLowerCase() !== email)) return NextResponse.json({ ok: false, errore: "Profilo non trovato." }, { status: 404 });
  const tolto = await db.from("risultati").delete().eq("id", riga.id);
  return tolto.error ? fallito(tolto.error) : NextResponse.json({ ok: true });
}
