import { NextResponse } from "next/server";
import { getProjectById } from "@/lib/developer-projects";
import { listUnits } from "@/lib/units";
import { listVideos } from "@/lib/content";
import { listInspections } from "@/lib/developer-verification";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project || !project.isVerified)
    return NextResponse.json({ error: "Proyek tidak ditemukan atau belum terverifikasi." }, { status: 404 });
  const inspections = (await listInspections(null)).filter((i) => i.projectId === id);
  const latest = inspections[inspections.length - 1] ?? null;
  return NextResponse.json({
    project: {
      ...project,
      units: await listUnits(id),
      videos: await listVideos(id),
      inspection: latest ? { totalScore: latest.totalScore, band: latest.band } : null,
    },
  });
}
