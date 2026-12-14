import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { listKpr, reviewKpr } from "@/lib/kpr";
export async function GET() {
  const auth = await requireApiSession(["BANK"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ applications: await listKpr({ bankId: auth.session.bankId || "" }) });
}
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["BANK"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const out = await reviewKpr(body, auth.session.bankId || "", auth.session.salokaId);
  if (!out.ok) return NextResponse.json({ error: Object.values(out.errors)[0], errors: out.errors }, { status: out.status });
  return NextResponse.json({ application: out.data });
}
