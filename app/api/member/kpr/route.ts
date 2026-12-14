import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { bookUnit, listKpr, submitKpr } from "@/lib/kpr";
export async function GET() {
  const auth = await requireApiSession(["USER"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ applications: await listKpr({ memberId: auth.session.salokaId }) });
}
export async function POST(request: Request) {
  const auth = await requireApiSession(["USER"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const out = await bookUnit(String(body.unitId || ""), {
    id: auth.session.salokaId, name: auth.session.fullName, email: auth.session.email,
  });
  if (!out.ok) return NextResponse.json({ error: Object.values(out.errors)[0], errors: out.errors }, { status: out.status });
  return NextResponse.json({ application: out.data }, { status: 201 });
}
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["USER"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const out = await submitKpr(body, auth.session.salokaId);
  if (!out.ok) return NextResponse.json({ error: "Berkas/pilihan bank belum lengkap.", errors: out.errors }, { status: out.status });
  return NextResponse.json({ application: out.data });
}
