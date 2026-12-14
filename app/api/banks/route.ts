import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { BANKS } from "@/lib/kpr";
export async function GET() {
  const auth = await requireApiSession(["USER", "ADMIN"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({ banks: BANKS });
}
