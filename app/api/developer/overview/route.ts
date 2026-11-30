import { NextResponse } from "next/server";
import { getDeveloperOverview } from "@/lib/role-dashboards";
import { requireApiSession } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireApiSession(["DEVELOPER", "ADMIN"]);
  if ("error" in auth) return auth.error;

  const company = auth.session.developerCompany || "PT Saloka Graha Perkasa";
  return NextResponse.json(getDeveloperOverview(company));
}
