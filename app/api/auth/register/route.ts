import { NextResponse } from "next/server";
import { registerServerUser } from "@/lib/server-auth";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/session-token";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName || "");
    const email = String(body.email || "");
    const salokaId = String(body.salokaId || email.split("@")[0] || "");
    const password = String(body.password || "");
    const rawRole = String(body.role || "USER").toUpperCase();
    const role = rawRole === "DEVELOPER" ? "DEVELOPER" : "USER";
    const developerCompany = body.developerCompany ? String(body.developerCompany) : undefined;

    const reg = registerServerUser({
      fullName,
      email,
      salokaId,
      password,
      role,
      developerCompany,
    });

    if (!reg.ok) {
      return NextResponse.json({ error: reg.error }, { status: 400 });
    }

    const ttl = 60 * 60 * 24;
    const token = await signSessionToken(reg.user, ttl);

    const res = NextResponse.json({ user: reg.user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ttl,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Permintaan registrasi tidak valid." }, { status: 400 });
  }
}
