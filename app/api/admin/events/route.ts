import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/server-auth";
import { reviewEvent } from "@/lib/content";
export async function PATCH(request: Request) {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  let body: Record<string, unknown>;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Body permintaan harus JSON yang valid." }, { status: 400 }); }
  const action = String(body.action || "").toUpperCase();
  const note = typeof body.reviewNote === "string" ? body.reviewNote.trim() : "";
  if (!["APPROVE", "REJECT"].includes(action))
    return NextResponse.json({ error: "Pilih Approve atau Reject." }, { status: 400 });
  if (action === "REJECT" && !note)
    return NextResponse.json({ error: "Alasan penolakan wajib diisi." }, { status: 400 });
  const event = await reviewEvent(String(body.id || ""), action === "APPROVE", note);
  if (!event) return NextResponse.json({ error: "Event tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ event });
}
