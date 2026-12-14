import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { listNotifications, markNotificationRead } from "@/lib/kpr";
export async function GET() {
  const auth = await requireApiSession(["BANK"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ notifications: await listNotifications(auth.session.bankId || "") });
}
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["BANK"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const ok = await markNotificationRead(String(body.id || ""), auth.session.bankId || "");
  if (!ok) return NextResponse.json({ error: "Notifikasi tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
