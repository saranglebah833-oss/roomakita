import {
  INITIAL_PROPERTIES,
  store,
  DemoUser,
  DemoWalletLedger,
  DemoTransaction,
} from "./data";

export interface TargetHouseGoal {
  id: string;
  memberId: string;
  propertyId?: string;
  targetHouseName: string;
  houseType?: string;
  imageUrl?: string;
  targetHousePrice: number;
  durationMonths: 12;
  startDate: string;
  deadlineDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface TargetHouseHistoryEntry {
  id: string;
  memberId: string;
  action: "CREATED" | "UPDATED" | "ACHIEVED";
  targetHouseName: string;
  targetHousePrice: number;
  timestamp: string;
}

export interface TargetProgress {
  hasTarget: boolean;
  eligiblePersonalCommission: number;
  targetHousePrice: number;
  achievementPercentage: number;
  remainingTarget: number;
  isAchieved: boolean;
}

export interface MonthlyCommissionPoint {
  monthKey: string;
  label: string;
  amount: number;
}

export interface MemberDashboardMetrics {
  memberId: string;
  demoUser: DemoUser | null;
  eligiblePersonalCommission: number;
  pendingEscrowCommission: number;
  completedTransactionsCount: number;
  activeTransactionsCount: number;
  teamMembersCount: number;
  teamDirectCount: number;
  teamDownlineCount: number;
  teamCommissionPotential: number | null;
  monthlyCommissions: MonthlyCommissionPoint[];
  recentLedgers: DemoWalletLedger[];
  recentTransactions: DemoTransaction[];
  isDemoData: boolean;
}

export function calculateTargetProgress(
  goal: TargetHouseGoal | null,
  eligiblePersonalCommission: number
): TargetProgress {
  const safeCommission = Math.max(0, eligiblePersonalCommission);
  if (!goal || goal.targetHousePrice <= 0) {
    return {
      hasTarget: false,
      eligiblePersonalCommission: safeCommission,
      targetHousePrice: 0,
      achievementPercentage: 0,
      remainingTarget: 0,
      isAchieved: false,
    };
  }

  const rawPct = (safeCommission / goal.targetHousePrice) * 100;
  const achievementPercentage = Math.min(100, Math.max(0, Number(rawPct.toFixed(2))));
  const remainingTarget = Math.max(goal.targetHousePrice - safeCommission, 0);
  const isAchieved = safeCommission >= goal.targetHousePrice;

  return {
    hasTarget: true,
    eligiblePersonalCommission: safeCommission,
    targetHousePrice: goal.targetHousePrice,
    achievementPercentage,
    remainingTarget,
    isAchieved,
  };
}

// Map demo login IDs to seeded DemoUser records where applicable
function resolveDemoUser(memberId: string): DemoUser | null {
  const clean = memberId.trim().toLowerCase();
  if (clean === "customer_demo" || clean === "customer@rumahkita.demo") {
    return store.getUser("saloka_rudi") || null;
  }
  return (
    store.users.find(
      (u) => u.salokaId.toLowerCase() === clean || u.id.toLowerCase() === clean
    ) || null
  );
}

function countDownlines(userId: string, visited = new Set<string>()): { direct: number; indirect: number } {
  if (visited.has(userId)) return { direct: 0, indirect: 0 };
  visited.add(userId);
  const directUsers = store.users.filter((u) => u.referrerId === userId);
  let indirect = 0;
  for (const d of directUsers) {
    const sub = countDownlines(d.id, visited);
    indirect += sub.direct + sub.indirect;
  }
  return { direct: directUsers.length, indirect };
}

const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function getMemberDashboardMetrics(memberId: string): MemberDashboardMetrics {
  const clean = memberId.trim().toLowerCase();
  if (clean === "customer_demo" || clean === "andi_pratama" || clean === "andi.pratama@email.com") {
    const refUser = store.users[0];
    return {
      memberId,
      demoUser: refUser ? { ...refUser, fullName: "Andi Pratama" } : null,
      eligiblePersonalCommission: 70_000_000,
      pendingEscrowCommission: 4_750_000,
      completedTransactionsCount: 14,
      activeTransactionsCount: 16,
      teamMembersCount: 128,
      teamDirectCount: 12,
      teamDownlineCount: 116,
      teamCommissionPotential: 28_500_000,
      monthlyCommissions: [
        { monthKey: "2025-07", label: "Jul", amount: 15_000_000 },
        { monthKey: "2025-08", label: "Agu", amount: 22_000_000 },
        { monthKey: "2025-09", label: "Sep", amount: 30_000_000 },
        { monthKey: "2025-10", label: "Okt", amount: 42_000_000 },
        { monthKey: "2025-11", label: "Nov", amount: 55_000_000 },
        { monthKey: "2025-12", label: "Des", amount: 70_000_000 },
      ],
      recentLedgers: store.ledgers.slice(0, 5),
      recentTransactions: store.transactions.slice(0, 5),
      isDemoData: true,
    };
  }

  const demoUser = resolveDemoUser(memberId);

  if (!demoUser) {
    return {
      memberId,
      demoUser: null,
      eligiblePersonalCommission: 0,
      pendingEscrowCommission: 0,
      completedTransactionsCount: 0,
      activeTransactionsCount: 0,
      teamMembersCount: 0,
      teamDirectCount: 0,
      teamDownlineCount: 0,
      teamCommissionPotential: null,
      monthlyCommissions: [],
      recentLedgers: [],
      recentTransactions: [],
      isDemoData: true,
    };
  }

  // Deduplicate ledger entries by id and sum ONLY confirmed/vested personal CREDIT entries
  const seenIds = new Set<string>();
  const userLedgers = store.ledgers.filter((l) => {
    if (l.userId !== demoUser.id || seenIds.has(l.id)) return false;
    seenIds.add(l.id);
    return true;
  });

  const eligiblePersonalCommission = userLedgers
    .filter((l) => l.type === "CREDIT" && l.isVested === true)
    .reduce((sum, l) => sum + l.amountNet, 0);

  const userTransactions = store.transactions.filter((t) => t.buyerId === demoUser.id);
  const completedTransactionsCount = userTransactions.filter(
    (t) => t.currentStage === "AJB_DISBURSE" || t.currentStage === "BAST_KUNCI"
  ).length;

  const { direct, indirect } = countDownlines(demoUser.id);

  // Aggregate real monthly vested CREDIT commissions
  const monthMap = new Map<string, number>();
  for (const l of userLedgers) {
    if (l.type !== "CREDIT" || !l.isVested) continue;
    const d = new Date(l.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    monthMap.set(key, (monthMap.get(key) || 0) + l.amountNet);
  }

  const monthlyCommissions: MonthlyCommissionPoint[] = Array.from(monthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, amount]) => {
      const [y, m] = key.split("-");
      const label = `${MONTH_LABELS[Number(m) - 1] || m} ${y.slice(2)}`;
      return { monthKey: key, label, amount };
    });

  return {
    memberId,
    demoUser,
    eligiblePersonalCommission,
    pendingEscrowCommission: demoUser.pendingEscrow,
    completedTransactionsCount,
    activeTransactionsCount: userTransactions.length,
    teamMembersCount: direct + indirect,
    teamDirectCount: direct,
    teamDownlineCount: indirect,
    // Only report team commission potential if a real downline transaction exists
    teamCommissionPotential: null,
    monthlyCommissions,
    recentLedgers: userLedgers.slice(0, 5),
    recentTransactions: userTransactions.slice(0, 5),
    isDemoData: true,
  };
}

// In-memory store for Target Rumah goals
const defaultProp = INITIAL_PROPERTIES[0];
const refTargetProp = INITIAL_PROPERTIES[1] || defaultProp; // Rumah Tipe 36
const initialStart = "2025-05-01T00:00:00.000Z";
const initialDeadline = "2026-05-01T00:00:00.000Z";

const andiGoal: TargetHouseGoal = {
  id: "goal-andi-01",
  memberId: "customer_demo",
  propertyId: refTargetProp.id,
  targetHouseName: "Rumah Tipe 36",
  houseType: "Tipe Rumah Minimalis • LB 60 m² | LT 96 m²",
  imageUrl: defaultProp.imageUrl,
  targetHousePrice: 200_000_000,
  durationMonths: 12,
  startDate: initialStart,
  deadlineDate: initialDeadline,
  createdAt: initialStart,
  updatedAt: initialStart,
};

const targetGoalsMap = new Map<string, TargetHouseGoal>([
  ["customer_demo", andiGoal],
  ["andi_pratama", andiGoal],
  [
    "saloka_sayyid",
    {
      id: "goal-sayyid-01",
      memberId: "saloka_sayyid",
      propertyId: defaultProp.id,
      targetHouseName: defaultProp.title,
      houseType: defaultProp.type,
      imageUrl: defaultProp.imageUrl,
      targetHousePrice: 200_000_000,
      durationMonths: 12,
      startDate: initialStart,
      deadlineDate: initialDeadline,
      createdAt: initialStart,
      updatedAt: initialStart,
    },
  ],
]);

const andiHist: TargetHouseHistoryEntry[] = [
  {
    id: "hist-andi-01",
    memberId: "customer_demo",
    action: "CREATED",
    targetHouseName: "Rumah Tipe 36",
    targetHousePrice: 200_000_000,
    timestamp: initialStart,
  },
];

const targetHistoryMap = new Map<string, TargetHouseHistoryEntry[]>([
  ["customer_demo", andiHist],
  ["andi_pratama", andiHist],
  [
    "saloka_sayyid",
    [
      {
        id: "hist-sayyid-01",
        memberId: "saloka_sayyid",
        action: "CREATED",
        targetHouseName: defaultProp.title,
        targetHousePrice: 200_000_000,
        timestamp: initialStart,
      },
    ],
  ],
]);

export function getMemberTargetGoal(memberId: string): TargetHouseGoal | null {
  return targetGoalsMap.get(memberId.trim().toLowerCase()) || null;
}

export function getMemberTargetHistory(memberId: string): TargetHouseHistoryEntry[] {
  return targetHistoryMap.get(memberId.trim().toLowerCase()) || [];
}

export function upsertMemberTargetGoal(params: {
  memberId: string;
  propertyId?: string;
  targetHouseName: string;
  houseType?: string;
  imageUrl?: string;
  targetHousePrice: number;
}): { goal: TargetHouseGoal; history: TargetHouseHistoryEntry[] } {
  const key = params.memberId.trim().toLowerCase();
  const existing = targetGoalsMap.get(key);
  const now = new Date();
  const startIso = existing ? existing.startDate : now.toISOString();
  const deadline = new Date(startIso);
  deadline.setFullYear(deadline.getFullYear() + 1);

  const goal: TargetHouseGoal = {
    id: existing?.id || `goal-${Date.now()}`,
    memberId: params.memberId,
    propertyId: params.propertyId,
    targetHouseName: params.targetHouseName.trim(),
    houseType: params.houseType?.trim() || "Rumah Tapak",
    imageUrl: params.imageUrl,
    targetHousePrice: Math.max(1_000_000, Math.round(params.targetHousePrice)),
    durationMonths: 12,
    startDate: startIso,
    deadlineDate: deadline.toISOString(),
    createdAt: existing?.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
  };

  targetGoalsMap.set(key, goal);

  const hist = targetHistoryMap.get(key) || [];
  const nextHist: TargetHouseHistoryEntry[] = [
    {
      id: `hist-${Date.now()}`,
      memberId: params.memberId,
      action: existing ? "UPDATED" : "CREATED",
      targetHouseName: goal.targetHouseName,
      targetHousePrice: goal.targetHousePrice,
      timestamp: now.toISOString(),
    },
    ...hist,
  ];
  targetHistoryMap.set(key, nextHist);

  return { goal, history: nextHist };
}
