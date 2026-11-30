import { NextResponse } from "next/server";
import { authenticateServerUser } from "@/lib/server-auth";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/session-token";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = String(body.identifier || "");
    const password = String(body.password || "");
    const rememberMe = Boolean(body.rememberMe);

    const auth = authenticateServerUser(identifier, password);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: 401 });
    }

    const ttl = rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24;
    const token = await signSessionToken(auth.user, ttl);

    const res = NextResponse.json({ user: auth.user });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ttl,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Permintaan login tidak valid." }, { status: 400 });
  }
}
