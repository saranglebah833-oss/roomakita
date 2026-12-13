import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { listVerifications, reviewDocument } from "@/lib/developer-verification";
import { DOC_TYPES } from "@/lib/verification-rules";

export async function GET() {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ verifications: await listVerifications() });
}

// PATCH: admin setujui/tolak satu dokumen. Tolak wajib pakai catatan.
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const company = typeof body.developerCompany === "string" ? body.developerCompany.trim() : "";
  const docType = typeof body.docType === "string" ? body.docType.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (!company) return NextResponse.json({ error: "developerCompany wajib diisi." }, { status: 400 });
  if (!DOC_TYPES.includes(docType)) return NextResponse.json({ error: "Jenis dokumen tidak valid." }, { status: 400 });
  if (typeof body.approve !== "boolean")
    return NextResponse.json({ error: "approve harus true (setujui) atau false (tolak)." }, { status: 400 });
  if (!body.approve && !note)
    return NextResponse.json({ error: "Catatan penolakan wajib diisi supaya developer tahu yang harus diperbaiki." }, { status: 400 });
  const out = await reviewDocument(company, docType, body.approve, note || null, auth.session.salokaId);
  if (!out.ok) return NextResponse.json({ error: out.error }, { status: 404 });
  return NextResponse.json({ verification: out.verification });
}
