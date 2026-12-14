import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { rsvpEvent } from "@/lib/content";
export async function POST(request: Request) {
  const auth = await requireApiSession(["USER"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const out = await rsvpEvent(String(body.eventId || ""), auth.session.salokaId);
  if (!out.ok) return NextResponse.json({ error: Object.values(out.errors)[0], errors: out.errors }, { status: out.status });
  return NextResponse.json({ event: out.data });
}
