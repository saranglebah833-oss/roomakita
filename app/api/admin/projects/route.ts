import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { listProjects } from "@/lib/developer-projects";
import { projectEligibility, verifyProject } from "@/lib/developer-verification";

// GET: semua proyek API + status syarat verifikasinya (buat UI admin).
export async function GET() {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  const projects = await listProjects("", true);
  const withEligibility = await Promise.all(projects.map(async (p) => {
    const e = await projectEligibility(p);
    return { ...p, eligibility: { eligible: e.eligible, missing: e.missing, latestInspection: e.latestInspection } };
  }));
  return NextResponse.json({ projects: withEligibility });
}

// PATCH: admin verifikasi/cabut verifikasi proyek.
// isVerified=true hanya lolos kalau dokumen developer lolos
// (min 8 + inti wajib) DAN inspeksi terakhir HIJAU (>70).
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const projectId = typeof body.projectId === "string" ? body.projectId.trim() : "";
  if (!projectId) return NextResponse.json({ error: "projectId wajib diisi." }, { status: 400 });
  if (typeof body.isVerified !== "boolean")
    return NextResponse.json({ error: "isVerified harus true atau false." }, { status: 400 });
  const out = await verifyProject(projectId, body.isVerified);
  if (!out.ok)
    return NextResponse.json(
      { error: out.error, missing: out.missing },
      { status: out.missing.length ? 400 : 404 }
    );
  return NextResponse.json({ project: out.project });
}
