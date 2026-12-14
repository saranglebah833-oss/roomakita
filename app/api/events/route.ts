import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { createEvent, listEvents, myRsvpIds } from "@/lib/content";
// Kalender event hanya di dashboard member; developer/admin mengelola event.
export async function GET() {
  const auth = await requireApiSession(["USER", "DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  const all = await listEvents();
  if (auth.session.role === "ADMIN") return NextResponse.json({ events: all });
  if (auth.session.role === "DEVELOPER")
    return NextResponse.json({ events: all.filter((e) => e.organizerId === auth.session.salokaId) });
  const mine = await myRsvpIds(auth.session.salokaId);
  return NextResponse.json({
    events: all.filter((e) => e.status === "DISETUJUI").map((e) => ({ ...e, rsvped: mine.has(e.id) })),
  });
}
export async function POST(request: Request) {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const out = await createEvent(body, {
    role: auth.session.role,
    name: auth.session.developerCompany || auth.session.fullName,
    id: auth.session.salokaId,
    company: auth.session.developerCompany || auth.session.fullName,
  });
  if (!out.ok) return NextResponse.json({ error: "Data event belum valid.", errors: out.errors }, { status: out.status });
  return NextResponse.json({ event: out.data }, { status: 201 });
}
