import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Integrasi Saloka SSO eksternal belum diaktifkan (OAuth/OIDC belum terkonfigurasi). Silakan masuk menggunakan email/username dan kata sandi.",
    },
    { status: 501 }
  );
}
