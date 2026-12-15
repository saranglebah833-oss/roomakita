import { NextResponse } from "next/server";
import { getProjectById } from "@/lib/developer-projects";
import { listUnits } from "@/lib/units";
import { listVideos } from "@/lib/content";
import { listInspections } from "@/lib/developer-verification";
import { INSPECTION_COMPONENTS } from "@/lib/verification-rules";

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
      inspection: latest ? {
        totalScore: latest.totalScore, band: latest.band, notes: latest.notes ?? null,
        components: INSPECTION_COMPONENTS.map((c) => ({ label: c.label, score: Number((latest as any)[c.key]) || 0 })),
      } : null,
    },
  });
}
