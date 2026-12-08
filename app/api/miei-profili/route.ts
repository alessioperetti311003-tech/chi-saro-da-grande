// Riepilogo dei profili ricordati su questo dispositivo: serve il link completo (id e chiave) di ognuno.
import { NextResponse } from "next/server";
import { riepilogoDaChiavi } from "@/lib/riepilogo-profili";
import { consentito, indirizzoDi, troppe } from "@/lib/limiti";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!(await consentito("miei-profili", indirizzoDi(req), 120, 60))) return troppe();
  const corpo = await req.json().catch(() => null);
  const elenco = Array.isArray(corpo?.elenco) ? corpo.elenco : [];
  return NextResponse.json({ profili: await riepilogoDaChiavi(elenco) });
}
