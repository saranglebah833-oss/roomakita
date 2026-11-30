"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  Building2,
  FileCheck2,
  Ticket,
  Landmark,
  ArrowUpRight,
  AlertTriangle,
  Receipt,
} from "lucide-react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";

interface AdminOverviewResponse {
  dataMode: "DEMO";
  kpis: {
    totalMembers: number;
    totalAdmins: number;
    totalDevelopers: number;
    totalProjects: number;
    verifiedProjects: number;
    unverifiedCount: number;
    totalTransactions: number;
    pendingApprovalsCount: number;
    openTicketsCount: number;
    totalKavling: number;
    availableKavling: number;
    reservedKavling: number;
    soldKavling: number;
  };
  attentionQueue: {
    pendingApprovals: {
      id: string;
      actionType: string;
      targetEntity: string;
      makerId: string;
      notes: string;
      createdAt: string;
    }[];
    unverifiedProperties: {
      id: string;
      title: string;
      developer: string;
      certificateType: string;
      location: string;
    }[];
    openTickets: {
      id: string;
      ticketNumber: string;
      userName: string;
      category: string;
      subject: string;
      status: string;
      createdAt: string;
    }[];
  };
  ledgerSummary: {
    totalGrossCommission: number;
    totalTaxWithheld: number;
    totalPayouts: number;
    vestedCount: number;
    pendingCount: number;
  };
  recentTransactions: {
    id: string;
    propertyId: string;
    propertyTitle: string;
    developer: string;
    buyerName: string;
    currentStage: string;
    escrowAmount: number;
    createdAt: string;
  }[];
}

export default function AdminControlCenterPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = getAuthSession();
    const role = s?.role || "ADMIN";
    fetch(`/api/admin/overview?role=${role}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .finally(() => setLoading(false));
  }, []);

  const k = data?.kpis;
  const q = data?.attentionQueue;
  const ledger = data?.ledgerSummary;

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-4">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-xl px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-[#0A2540] tracking-tight">
                Admin Control Center
              </h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#0A2540] text-white">
                Platform Governance
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5">
              Pusat kendali lintas peran: persetujuan Four-Eyes, verifikasi legalitas developer, kepatuhan CoreTax, dan tiket CS.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <Link
              href="/approvals"
              className="px-3 py-2 rounded-lg bg-[#0A2540] hover:bg-[#13385E] text-white text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Approval & Four-Eyes
            </Link>
            <Link
              href="/coretax"
              className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0A2540] transition-colors"
            >
              Komisi & CoreTax
            </Link>
          </div>
        </header>

        {/* 4 Platform KPIs */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <AdminKpi
            label="Member Terdaftar"
            value={loading ? "..." : `${k?.totalMembers ?? 0} Akun`}
            sub={loading ? "Memuat..." : `${k?.totalAdmins ?? 0} admin aktif`}
            icon={<Users className="w-4 h-4 text-[#005CE6]" />}
          />
          <AdminKpi
            label="Developer & Proyek"
            value={loading ? "..." : `${k?.totalDevelopers ?? 0} Developer`}
            sub={
              loading
                ? "Memuat..."
                : `${k?.verifiedProjects ?? 0}/${k?.totalProjects ?? 0} proyek terverifikasi`
            }
            icon={<Building2 className="w-4 h-4 text-[#16A34A]" />}
          />
          <AdminKpi
            label="Transaksi & Kavling"
            value={loading ? "..." : `${k?.totalTransactions ?? 0} Transaksi`}
            sub={
              loading
                ? "Memuat..."
                : `${k?.availableKavling ?? 0} tersedia • ${k?.soldKavling ?? 0} terjual`
            }
            icon={<Landmark className="w-4 h-4 text-[#0A2540]" />}
          />
          <AdminKpi
            label="Antrean Tindak Lanjut"
            value={
              loading
                ? "..."
                : `${(k?.pendingApprovalsCount ?? 0) + (k?.unverifiedCount ?? 0) + (k?.openTicketsCount ?? 0)} Item`
            }
            sub={
              loading
                ? "Memuat..."
                : `${k?.pendingApprovalsCount ?? 0} approval • ${k?.openTicketsCount ?? 0} tiket`
            }
            icon={<AlertTriangle className="w-4 h-4 text-[#D97706]" />}
          />
        </section>

        {/* Governance & Financial Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Prioritized Attention Queue */}
          <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0A2540]">Antrean Perhatian Platform</h2>
                <p className="text-[11px] text-[#64748B]">
                  Item prioritas yang membutuhkan tindakan Checker/Admin
                </p>
              </div>
              <Link
                href="/approvals"
                className="text-xs font-semibold text-[#005CE6] hover:underline inline-flex items-center gap-1"
              >
                Buka Antrean <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-[#E2E8F0] text-xs">
              {/* Pending Four-Eyes Approvals */}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0A2540] flex items-center gap-1.5">
                    <FileCheck2 className="w-3.5 h-3.5 text-[#005CE6]" />
                    Persetujuan Four-Eyes ({q?.pendingApprovals.length ?? 0})
                  </span>
                  <Link href="/approvals" className="text-[11px] font-semibold text-[#005CE6] hover:underline">
                    Review →
                  </Link>
                </div>
                {!q?.pendingApprovals.length ? (
                  <p className="text-[11px] text-[#64748B]">Semua pengajuan Four-Eyes telah ditandatangani.</p>
                ) : (
                  q.pendingApprovals.slice(0, 3).map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0A2540] truncate">
                          {a.actionType} — {a.targetEntity}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          Maker: {a.makerId} {a.notes ? `• ${a.notes}` : ""}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-[10px] font-semibold shrink-0">
                        Pending Checker
                      </span>
                    </div>
                  ))
                )}
              </div>

              {/* Unverified Developer Properties */}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0A2540] flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#D97706]" />
                    Properti Menunggu Verifikasi Sertifikat ({q?.unverifiedProperties.length ?? 0})
                  </span>
                  <Link href="/properties" className="text-[11px] font-semibold text-[#005CE6] hover:underline">
                    Verifikasi →
                  </Link>
                </div>
                {!q?.unverifiedProperties.length ? (
                  <p className="text-[11px] text-[#64748B]">Seluruh proyek properti telah terverifikasi.</p>
                ) : (
                  q.unverifiedProperties.slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0A2540] truncate">{p.title}</p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {p.developer} • {p.location} ({p.certificateType})
                        </p>
                      </div>
                      <Link
                        href="/properties"
                        className="px-2.5 py-1 rounded bg-white border border-[#E2E8F0] hover:border-[#005CE6] text-[11px] font-semibold text-[#0A2540] shrink-0"
                      >
                        Periksa
                      </Link>
                    </div>
                  ))
                )}
              </div>

              {/* Open CS Support Tickets */}
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0A2540] flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[#DC2626]" />
                    Tiket Support CS Terbuka ({q?.openTickets.length ?? 0})
                  </span>
                  <Link href="/support-tickets" className="text-[11px] font-semibold text-[#005CE6] hover:underline">
                    Kelola Tiket →
                  </Link>
                </div>
                {!q?.openTickets.length ? (
                  <p className="text-[11px] text-[#64748B]">Tidak ada tiket CS yang terbuka saat ini.</p>
                ) : (
                  q.openTickets.slice(0, 2).map((t) => (
                    <div
                      key={t.id}
                      className="flex items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0A2540] truncate">
                          [{t.ticketNumber}] {t.subject}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {t.userName} • Kategori {t.category}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA] text-[10px] font-semibold shrink-0">
                        {t.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Right: Ledger, CoreTax & Platform Transactions */}
          <div className="lg:col-span-5 space-y-4">
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2540] flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-[#005CE6]" />
                  Ringkasan Ledger & CoreTax PPh 21
                </h2>
                <Link href="/coretax" className="text-[11px] font-semibold text-[#005CE6] hover:underline">
                  Detail →
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-[10px] font-semibold text-[#64748B] uppercase">Komisi Bruto</p>
                  <p className="text-sm font-bold text-[#0A2540] mt-0.5">
                    {loading ? "..." : formatRupiah(ledger?.totalGrossCommission ?? 0)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-[10px] font-semibold text-[#64748B] uppercase">PPh 21 Dipotong</p>
                  <p className="text-sm font-bold text-[#16A34A] mt-0.5">
                    {loading ? "..." : formatRupiah(ledger?.totalTaxWithheld ?? 0)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-[10px] font-semibold text-[#64748B] uppercase">Total Payout</p>
                  <p className="text-sm font-bold text-[#0A2540] mt-0.5">
                    {loading ? "..." : formatRupiah(ledger?.totalPayouts ?? 0)}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
                  <p className="text-[10px] font-semibold text-[#64748B] uppercase">Entri Ledger</p>
                  <p className="text-sm font-bold text-[#0A2540] mt-0.5">
                    {loading ? "..." : `${ledger?.vestedCount ?? 0} Vested / ${ledger?.pendingCount ?? 0} Pending`}
                  </p>
                </div>
              </div>
            </section>

            <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-bold text-[#0A2540]">Transaksi Platform Terbaru</h2>
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {(data?.recentTransactions || []).map((trx) => (
                  <div key={trx.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0A2540] truncate">{trx.propertyTitle}</p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {trx.buyerName} • {trx.developer}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-semibold text-[#0A2540]">{formatRupiah(trx.escrowAmount)}</p>
                      <Link
                        href={`/transactions/${trx.id}`}
                        className="text-[11px] font-semibold text-[#005CE6] hover:underline"
                      >
                        {trx.currentStage}
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}

function AdminKpi({
  label,
  value,
  sub,
  icon,
}: {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-[#64748B] uppercase tracking-wide">{label}</p>
        <p className="text-lg font-bold text-[#0A2540] mt-1 truncate">{value}</p>
        <p className="text-[11px] text-[#64748B] mt-0.5 truncate">{sub}</p>
      </div>
      <div className="w-8 h-8 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center shrink-0">
        {icon}
      </div>
    </div>
  );
}
