import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { createInspection, listInspections, validateInspectionInput } from "@/lib/developer-verification";

export async function GET() {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ inspections: await listInspections(null) });
}

// POST: admin input inspeksi rumah untuk proyek API.
// Total + band dihitung server dari 6 skor komponen.
export async function POST(request: Request) {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const result = validateInspectionInput(body);
  if (!result.ok)
    return NextResponse.json({ error: "Skor inspeksi belum lengkap atau tidak valid.", errors: result.errors }, { status: 400 });
  const out = await createInspection(
    result.data.projectId, result.data.scores, result.data.notes, auth.session.salokaId
  );
  if (!out.ok) return NextResponse.json({ error: out.error }, { status: 404 });
  return NextResponse.json({ inspection: out.inspection }, { status: 201 });
}
