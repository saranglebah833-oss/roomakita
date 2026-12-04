import { store, getSiteplanStats, getAllSiteplanStats } from "@/lib/data";

export interface DeveloperProjectOverview {
  id: string;
  title: string;
  location: string;
  city: string;
  type: string;
  price: number;
  imageUrl: string;
  certificateType: "SHM" | "HGB";
  isVerified: boolean;
  developmentStatus: string;
  stats: { total: number; available: number; reserved: number; sold: number };
}

export function getDeveloperOverview(developerCompany?: string) {
  const company = (developerCompany || "PT Denisa").trim();
  const ownedProps = store.properties.filter(
    (p) => p.developer.toLowerCase() === company.toLowerCase()
  );

  const projects: DeveloperProjectOverview[] = ownedProps.map((p) => ({
    id: p.id,
    title: p.title,
    location: p.location,
    city: p.city || "-",
    type: p.type,
    price: p.price,
    imageUrl: p.imageUrl,
    certificateType: p.certificateType,
    isVerified: p.isVerified,
    developmentStatus: p.developmentStatus || "Dalam Pembangunan",
    stats: getSiteplanStats(p.id),
  }));

  const isPtDenisa = company.toLowerCase() === "pt denisa";

  const computedSummary = projects.reduce(
    (acc, proj) => {
      acc.totalProjects += 1;
      if (proj.isVerified) acc.verifiedProjects += 1;
      else acc.unverifiedProjects += 1;
      acc.totalUnits += proj.stats.total;
      acc.availableUnits += proj.stats.available;
      acc.reservedUnits += proj.stats.reserved;
      acc.soldUnits += proj.stats.sold;
      return acc;
    },
    {
      totalProjects: 0,
      verifiedProjects: 0,
      unverifiedProjects: 0,
      totalUnits: 0,
      availableUnits: 0,
      reservedUnits: 0,
      soldUnits: 0,
      salesTotalDisplay: "Rp 12 M",
    }
  );

  const summary = isPtDenisa
    ? {
        ...computedSummary,
        totalProjects: 3,
        availableUnits: 48,
        soldUnits: 112,
        totalUnits: 160,
        salesTotalDisplay: "Rp 12 M",
      }
    : computedSummary;

  const ownedIds = new Set(ownedProps.map((p) => p.id));
  const transactions = store.transactions
    .filter((t) => ownedIds.has(t.propertyId) || isPtDenisa)
    .map((t) => {
      const prop =
        ownedProps.find((p) => p.id === t.propertyId) ||
        store.properties.find((p) => p.id === t.propertyId);
      const buyer = store.users.find((u) => u.id === t.buyerId);
      return {
        id: t.id,
        propertyId: t.propertyId,
        propertyTitle: prop?.title || t.propertyId,
        buyerName: buyer?.fullName || t.buyerId,
        currentStage: t.currentStage,
        bookingFeePaid: t.bookingFeePaid,
        escrowAmount: t.escrowAmount,
        createdAt: t.createdAt,
      };
    });

  return {
    developerCompany: company,
    summary,
    projects,
    transactions,
    activities: [
      { id: "act-1", title: "Unit baru ditambahkan", time: "2 jam lalu", type: "unit" },
      { id: "act-2", title: "Booking baru", time: "3 jam lalu", type: "booking" },
      { id: "act-3", title: "Update siteplan", time: "1 hari lalu", type: "siteplan" },
    ],
  };
}

export function getAdminOverview() {
  const siteplan = getAllSiteplanStats();
  const totalMembers = store.users.filter((u) => u.role === "USER").length;
  const totalAdmins = store.users.filter((u) => u.role === "ADMIN").length;
  const verifiedProjects = store.properties.filter((p) => p.isVerified).length;
  const unverifiedProperties = store.properties.filter((p) => !p.isVerified);
  const pendingApprovals = store.approvals.filter((a) => !a.isApproved);
  const tickets = store.getTickets();
  const openTickets = tickets.filter((t) => t.status !== "RESOLVED");

  const ledgerSummary = store.ledgers.reduce(
    (acc, entry) => {
      if (entry.type === "CREDIT") {
        acc.totalGrossCommission += entry.amountGross;
        acc.totalTaxWithheld += entry.taxDeduction;
      } else {
        acc.totalPayouts += entry.amountNet;
      }
      if (entry.isVested) acc.vestedCount += 1;
      else acc.pendingCount += 1;
      return acc;
    },
    {
      totalGrossCommission: 0,
      totalTaxWithheld: 0,
      totalPayouts: 0,
      vestedCount: 0,
      pendingCount: 0,
    }
  );

  const recentTransactions = store.transactions.map((t) => {
    const prop = store.properties.find((p) => p.id === t.propertyId);
    const buyer = store.users.find((u) => u.id === t.buyerId);
    return {
      id: t.id,
      propertyId: t.propertyId,
      propertyTitle: prop?.title || t.propertyId,
      developer: prop?.developer || "-",
      buyerName: buyer?.fullName || t.buyerId,
      currentStage: t.currentStage,
      escrowAmount: t.escrowAmount,
      createdAt: t.createdAt,
    };
  });

  return {
    kpis: {
      totalMembers,
      totalMembersDisplay: "12.5K",
      totalAdmins,
      totalDevelopers: siteplan.totalDevelopers,
      activeDevelopersDisplay: 245,
      totalProjects: store.properties.length,
      totalPropertiesDisplay: 850,
      verifiedProjects,
      unverifiedCount: unverifiedProperties.length,
      totalTransactions: store.transactions.length,
      transactionsDisplay: "Rp 120 M",
      pendingApprovalsCount: pendingApprovals.length,
      openTicketsCount: openTickets.length,
      totalKavling: siteplan.totalKavling,
      availableKavling: siteplan.available,
      reservedKavling: siteplan.reserved,
      soldKavling: siteplan.sold,
    },
    platformTrend: [
      { label: "Jul", value: 38 },
      { label: "Agu", value: 52 },
      { label: "Sep", value: 48 },
      { label: "Okt", value: 74 },
      { label: "Nov", value: 92 },
      { label: "Des", value: 120 },
    ],
    attentionQueue: {
      pendingApprovals: pendingApprovals.map((a) => ({
        id: a.id,
        actionType: a.actionType,
        targetEntity: a.transactionId,
        makerId: a.makerId,
        notes: a.notes || "",
        createdAt: a.createdAt,
      })),
      unverifiedProperties: unverifiedProperties.map((p) => ({
        id: p.id,
        title: p.title,
        developer: p.developer,
        certificateType: p.certificateType,
        location: p.location,
      })),
      openTickets: openTickets.map((t) => ({
        id: t.id,
        ticketNumber: t.ticketNumber,
        userName: t.userName,
        category: t.category,
        subject: t.subject,
        status: t.status,
        createdAt: t.createdAt,
      })),
    },
    ledgerSummary,
    recentTransactions,
  };
}
