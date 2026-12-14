import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { createVideo, listVideos } from "@/lib/content";
export async function GET() {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  const company = auth.session.role === "ADMIN" ? undefined : auth.session.developerCompany || auth.session.fullName;
  return NextResponse.json({ videos: await listVideos(undefined, company) });
}
export async function POST(request: Request) {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const company = auth.session.developerCompany || auth.session.fullName;
  const out = await createVideo(body, company, auth.session.salokaId, auth.session.role === "ADMIN");
  if (!out.ok) return NextResponse.json({ error: "Data video belum valid.", errors: out.errors }, { status: out.status });
  return NextResponse.json({ video: out.data }, { status: 201 });
}
