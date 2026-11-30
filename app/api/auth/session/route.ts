import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/server-auth";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
  return NextResponse.json({
    authenticated: true,
    user: {
      salokaId: session.salokaId,
      fullName: session.fullName,
      role: session.role,
      email: session.email,
      developerCompany: session.developerCompany,
    },
  });
}
