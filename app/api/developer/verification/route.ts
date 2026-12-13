import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { getVerification, listVerifications, submitDocument, validateDocInput } from "@/lib/developer-verification";
import { docProgress } from "@/lib/verification-rules";

// GET: developer = verifikasi perusahaannya; ADMIN = semua perusahaan.
export async function GET() {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  if (auth.session.role === "ADMIN")
    return NextResponse.json({ verifications: await listVerifications() });
  const company = auth.session.developerCompany || auth.session.fullName;
  const verification = await getVerification(company);
  return NextResponse.json({
    verification,
    progress: verification?.progress ?? docProgress([]),
    developerCompany: company,
  });
}

// PUT: developer kirim/perbarui satu dokumen (status jadi MENUNGGU).
// Company selalu dari session, bukan body.
export async function PUT(request: Request) {
  const auth = await requireApiSession(["DEVELOPER"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const result = validateDocInput(body);
  if (!result.ok)
    return NextResponse.json({ error: "Dokumen belum lengkap atau tidak valid.", errors: result.errors }, { status: 400 });
  const company = auth.session.developerCompany || auth.session.fullName;
  const out = await submitDocument(company, auth.session.salokaId, result.data);
  if (!out.ok) return NextResponse.json({ error: out.error }, { status: 409 });
  return NextResponse.json({ verification: out.verification });
}
