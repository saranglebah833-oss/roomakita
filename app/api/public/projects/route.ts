import { NextResponse } from "next/server";
import { listVerifiedProjects } from "@/lib/developer-projects";
import { listUnits } from "@/lib/units";
import { listVideos } from "@/lib/content";

// Katalog publik: hanya proyek API yang sudah terverifikasi.
export async function GET() {
  const projects = await listVerifiedProjects();
  const out = await Promise.all(projects.map(async (p) => ({
    ...p,
    units: await listUnits(p.id),
    videos: await listVideos(p.id),
  })));
  return NextResponse.json({ projects: out });
}
