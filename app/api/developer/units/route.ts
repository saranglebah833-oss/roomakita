import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { createUnits, listUnits } from "@/lib/units";
import { getProjectById } from "@/lib/developer-projects";

export async function GET(request: Request) {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  const projectId = new URL(request.url).searchParams.get("projectId") || undefined;
  if (projectId && auth.session.role !== "ADMIN") {
    const p = await getProjectById(projectId);
    const company = auth.session.developerCompany || auth.session.fullName;
    if (!p || p.developerCompany !== company)
      return NextResponse.json({ error: "Perumahan tidak ditemukan untuk perusahaan Anda." }, { status: 404 });
  }
  return NextResponse.json({ units: await listUnits(projectId) });
}
export async function POST(request: Request) {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const company = auth.session.developerCompany || auth.session.fullName;
  const out = await createUnits(body, company, auth.session.role === "ADMIN");
  if (!out.ok) return NextResponse.json({ error: "Data unit belum valid.", errors: out.errors }, { status: out.status });
  return NextResponse.json({ units: out.units }, { status: 201 });
}
