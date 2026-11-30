import { NextResponse } from "next/server";
import { store } from "@/lib/data";
import { validateFourEyesSignoff } from "@/lib/approvals";
import { requireApiSession } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  return NextResponse.json({
    approvals: store.approvals,
  });
}

export async function POST(request: Request) {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  try {
    const body = await request.json();
    const { approvalId, checkerId } = body;

    const approval = store.approvals.find((a) => a.id === approvalId);
    if (!approval) {
      return NextResponse.json(
        { error: "Approval record tidak ditemukan." },
        { status: 404 }
      );
    }

    // Four-Eyes validation: Maker cannot sign as Checker
    const validation = validateFourEyesSignoff(approval.makerId, checkerId);
    if (!validation.isValid) {
      return NextResponse.json(
        { error: validation.errorMessage },
        { status: 403 }
      );
    }

    approval.checkerId = checkerId;
    approval.isApproved = true;

    return NextResponse.json({
      success: true,
      approval,
      message: "Four-Eyes approval sah dan ditandatangani.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
