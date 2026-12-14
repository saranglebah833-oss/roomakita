import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { createProject, getProjectById, listProjects, updateProjectSiteplan, validateProjectInput } from "@/lib/developer-projects";
import { checkImageList } from "@/lib/units";

export async function GET() {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  const company = auth.session.developerCompany || auth.session.fullName;
  const projects = await listProjects(company, auth.session.role === "ADMIN");
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 });
  }

  const result = validateProjectInput(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: "Data proyek belum lengkap atau tidak valid.", errors: result.errors },
      { status: 400 }
    );
  }

  // developerCompany & createdBy selalu dari session, bukan dari body,
  // supaya developer tidak bisa upload atas nama perusahaan lain.
  const company = auth.session.developerCompany || auth.session.fullName;
  const project = await createProject(result.data, company, auth.session.salokaId);
  return NextResponse.json({ project }, { status: 201 });
}

// PATCH: developer upload/ganti foto siteplan proyeknya (bukan drawing).
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const id = typeof body.id === "string" ? body.id.trim() : "";
  const project = id ? await getProjectById(id) : null;
  if (!project) return NextResponse.json({ error: "Perumahan tidak ditemukan." }, { status: 404 });
  const company = auth.session.developerCompany || auth.session.fullName;
  if (auth.session.role !== "ADMIN" && project.developerCompany !== company)
    return NextResponse.json({ error: "Perumahan ini bukan milik perusahaan Anda." }, { status: 403 });
  const errors: Record<string, string> = {};
  const images = checkImageList(body.siteplanImage ? [body.siteplanImage] : [], "siteplanImage", errors, 1);
  if (!images.length && !errors.siteplanImage) errors.siteplanImage = "Foto siteplan wajib diisi.";
  if (Object.keys(errors).length)
    return NextResponse.json({ error: "Foto siteplan belum valid.", errors }, { status: 400 });
  const updated = await updateProjectSiteplan(id, images[0]);
  return NextResponse.json({ project: updated });
}
