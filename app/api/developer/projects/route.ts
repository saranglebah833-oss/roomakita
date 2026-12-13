import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { createProject, listProjects, validateProjectInput } from "@/lib/developer-projects";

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
