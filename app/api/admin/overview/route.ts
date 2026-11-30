import { NextResponse } from "next/server";
import { getAdminOverview } from "@/lib/role-dashboards";
import { requireApiSession } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;

  return NextResponse.json(getAdminOverview());
}
