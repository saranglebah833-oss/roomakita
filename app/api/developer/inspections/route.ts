import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { listInspections } from "@/lib/developer-verification";

// Developer lihat hasil inspeksi proyek perusahaannya (read-only).
export async function GET() {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  const company = auth.session.role === "ADMIN"
    ? null
    : auth.session.developerCompany || auth.session.fullName;
  return NextResponse.json({ inspections: await listInspections(company) });
}
