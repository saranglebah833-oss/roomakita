import { NextResponse } from "next/server";
import {
  calculateTargetProgress,
  getMemberDashboardMetrics,
  getMemberTargetGoal,
  getMemberTargetHistory,
  upsertMemberTargetGoal,
} from "@/lib/target-house";
import { requireApiSession } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireApiSession(["USER"]);
  if ("error" in auth) return auth.error;

  const memberId = auth.session.salokaId;
  const metrics = getMemberDashboardMetrics(memberId);
  const goal = getMemberTargetGoal(memberId);
  const history = getMemberTargetHistory(memberId);
  const progress = calculateTargetProgress(goal, metrics.eligiblePersonalCommission);

  return NextResponse.json({
    memberId,
    goal,
    history,
    metrics,
    progress,
    persistence: "in_memory",
  });
}

export async function POST(request: Request) {
  const auth = await requireApiSession(["USER"]);
  if ("error" in auth) return auth.error;

  try {
    const body = await request.json();
    const {
      propertyId,
      targetHouseName,
      houseType,
      imageUrl,
      targetHousePrice,
    } = body;

    const memberId = auth.session.salokaId;

    if (!targetHouseName || typeof targetHouseName !== "string" || !targetHouseName.trim()) {
      return NextResponse.json({ error: "Nama target rumah wajib diisi." }, { status: 400 });
    }

    const numericPrice = Number(targetHousePrice);
    if (!Number.isFinite(numericPrice) || numericPrice < 1_000_000) {
      return NextResponse.json(
        { error: "Harga target rumah minimal Rp 1.000.000." },
        { status: 400 }
      );
    }

    const { goal, history } = upsertMemberTargetGoal({
      memberId,
      propertyId,
      targetHouseName,
      houseType,
      imageUrl,
      targetHousePrice: numericPrice,
    });

    const metrics = getMemberDashboardMetrics(memberId);
    const progress = calculateTargetProgress(goal, metrics.eligiblePersonalCommission);

    return NextResponse.json({
      success: true,
      goal,
      history,
      progress,
      persistence: "in_memory",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
