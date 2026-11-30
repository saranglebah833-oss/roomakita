"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Map as MapIcon,
  CheckCircle2,
  Clock,
  Layers,
  ArrowUpRight,
  AlertCircle,
  Home,
} from "lucide-react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession, type AuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import type { DeveloperProjectOverview } from "@/lib/role-dashboards";

interface DeveloperOverviewResponse {
  dataMode: "DEMO";
  developerCompany: string;
  summary: {
    totalProjects: number;
    verifiedProjects: number;
    unverifiedProjects: number;
    totalUnits: number;
    availableUnits: number;
    reservedUnits: number;
    soldUnits: number;
  };
  projects: DeveloperProjectOverview[];
  transactions: {
    id: string;
    propertyId: string;
    propertyTitle: string;
    buyerName: string;
    currentStage: string;
    bookingFeePaid: boolean;
    escrowAmount: number;
    createdAt: string;
  }[];
}

const STAGE_LABELS: Record<string, string> = {
  BOOKING: "Booking Fee",
  BI_CHECKING: "SLIK OJK",
  PEMBERKASAN: "Pemberkasan",
  SP3K_BANK: "SP3K Bank",
  AKAD_KREDIT: "Akad Kredit",
  AJB_DISBURSE: "AJB & Cair",
};

export default function DeveloperDashboardPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [data, setData] = useState<DeveloperOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = getAuthSession();
    setSession(s);
    const company = encodeURIComponent(s?.developerCompany || "PT Saloka Graha Perkasa");
    const role = s?.role || "DEVELOPER";
    fetch(`/api/developer/overview?role=${role}&company=${company}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary;
  const primaryProjectId = data?.projects[0]?.id || "prop-slk-b3-12";
  const unverifiedProjects = data?.projects.filter((p) => !p.isVerified) || [];

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-4">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-xl px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-[#0A2540] tracking-tight">
                Dashboard Developer
              </h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EEF4FF] text-[#005CE6] border border-[#C7DAFF]">
                Supply & Inventori
              </span>
            </div>
            <p className="text-xs text-[#64748B] mt-0.5 truncate">
              {session?.developerCompany || data?.developerCompany || "PT Saloka Graha Perkasa"} — Kelola proyek perumahan, ketersediaan kavling, siteplan, dan progres transaksi pembeli.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/properties"
              className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0A2540] transition-colors"
            >
              Kelola Proyek
            </Link>
            <Link
              href={`/listing/${primaryProjectId}/siteplan/builder`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0A2540] hover:bg-[#13385E] text-white text-xs font-semibold transition-colors"
            >
              <MapIcon className="w-3.5 h-3.5" />
              Buka Siteplan Studio
            </Link>
          </div>
        </header>

        {/* 4 KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <KpiBox
            label="Proyek Aktif"
            value={loading ? "..." : `${summary?.totalProjects ?? 0} Proyek`}
            sub={
              loading
                ? "Memuat..."
                : `${summary?.verifiedProjects ?? 0} terverifikasi • ${summary?.unverifiedProjects ?? 0} pending`
            }
            icon={<Building2 className="w-4 h-4 text-[#005CE6]" />}
          />
          <KpiBox
            label="Unit Tersedia"
            value={loading ? "..." : `${summary?.availableUnits ?? 0} Unit`}
            sub={loading ? "Memuat..." : `Dari total ${summary?.totalUnits ?? 0} kavling`}
            icon={<Home className="w-4 h-4 text-[#16A34A]" />}
          />
          <KpiBox
            label="Dipesan / Proses Bank"
            value={loading ? "..." : `${summary?.reservedUnits ?? 0} Unit`}
            sub="Status dipesan & proses SLIK/SP3K"
            icon={<Clock className="w-4 h-4 text-[#D97706]" />}
          />
          <KpiBox
            label="Unit Terjual"
            value={loading ? "..." : `${summary?.soldUnits ?? 0} Unit`}
            sub="Akad / AJB selesai"
            icon={<CheckCircle2 className="w-4 h-4 text-[#0A2540]" />}
          />
        </section>

        {/* Main Operational Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Owned Project Portfolio */}
          <section className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#0A2540]">Portofolio Proyek Properti</h2>
                <p className="text-[11px] text-[#64748B]">
                  Daftar proyek milik developer beserta status kavling & legalitas
                </p>
              </div>
              <Link
                href="/properties"
                className="text-xs font-semibold text-[#005CE6] hover:underline inline-flex items-center gap-1"
              >
                Lihat Semua <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-bold uppercase tracking-wider text-[#64748B]">
                    <th className="py-2.5 px-4">Proyek & Lokasi</th>
                    <th className="py-2.5 px-3">Harga</th>
                    <th className="py-2.5 px-3">Unit (T/D/J)</th>
                    <th className="py-2.5 px-3">Legalitas</th>
                    <th className="py-2.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-xs">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#64748B]">
                        Memuat portofolio proyek...
                      </td>
                    </tr>
                  ) : !data?.projects.length ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-[#64748B]">
                        Belum ada proyek terdaftar untuk perusahaan ini.
                      </td>
                    </tr>
                  ) : (
                    data.projects.map((p) => (
                      <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-[#0A2540]">{p.title}</p>
                          <p className="text-[11px] text-[#64748B]">
                            {p.location} • {p.type}
                          </p>
                        </td>
                        <td className="py-3 px-3 font-medium text-[#0A2540] whitespace-nowrap">
                          {formatRupiah(p.price)}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <span className="font-semibold text-[#16A34A]">{p.stats.available}</span>
                          <span className="text-[#94A3B8]"> / </span>
                          <span className="font-semibold text-[#D97706]">{p.stats.reserved}</span>
                          <span className="text-[#94A3B8]"> / </span>
                          <span className="font-semibold text-[#0A2540]">{p.stats.sold}</span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {p.isVerified ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] text-[10px] font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> {p.certificateType}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-[10px] font-semibold">
                              <Clock className="w-3 h-3" /> Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/listing/${p.id}/siteplan`}
                              className="px-2 py-1 rounded border border-[#E2E8F0] hover:border-[#005CE6] text-[11px] font-medium text-[#0A2540]"
                            >
                              Siteplan
                            </Link>
                            <Link
                              href={`/listing/${p.id}/siteplan/builder`}
                              className="px-2 py-1 rounded bg-[#005CE6] hover:bg-[#004BB8] text-[11px] font-medium text-white"
                            >
                              Studio
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-2 bg-[#F8FAFC] border-t border-[#E2E8F0] text-[10px] text-[#64748B]">
              Keterangan Unit: <strong className="text-[#16A34A]">T</strong> = Tersedia,{" "}
              <strong className="text-[#D97706]">D</strong> = Dipesan/Proses Bank,{" "}
              <strong className="text-[#0A2540]">J</strong> = Terjual.
            </div>
          </section>

          {/* Right: Siteplan Availability & Buyer Transactions */}
          <div className="lg:col-span-5 space-y-4">
            {/* Unit Availability Breakdown */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#0A2540] flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-[#005CE6]" />
                  Distribusi Kavling per Proyek
                </h2>
                <span className="text-[11px] text-[#64748B]">
                  Total {summary?.totalUnits ?? 0} kavling
                </span>
              </div>

              <div className="space-y-2.5">
                {(data?.projects || []).map((p) => {
                  const total = Math.max(1, p.stats.total);
                  const availPct = Math.round((p.stats.available / total) * 100);
                  const resPct = Math.round((p.stats.reserved / total) * 100);
                  const soldPct = Math.max(0, 100 - availPct - resPct);
                  return (
                    <div key={p.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#0A2540] truncate pr-2">{p.title}</span>
                        <span className="text-[11px] text-[#64748B] shrink-0">
                          {p.stats.total} unit
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#F1F5F9] overflow-hidden flex">
                        <div
                          className="bg-[#16A34A] h-full"
                          style={{ width: `${availPct}%` }}
                          title={`Tersedia: ${p.stats.available}`}
                        />
                        <div
                          className="bg-[#F59E0B] h-full"
                          style={{ width: `${resPct}%` }}
                          title={`Dipesan: ${p.stats.reserved}`}
                        />
                        <div
                          className="bg-[#0A2540] h-full"
                          style={{ width: `${soldPct}%` }}
                          title={`Terjual: ${p.stats.sold}`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Operational Attention & Buyer Transactions */}
            <section className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <h2 className="text-sm font-bold text-[#0A2540] flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-[#D97706]" />
                Tindak Lanjut & Transaksi Pembeli
              </h2>

              {unverifiedProjects.length > 0 && (
                <div className="p-2.5 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-xs text-[#92400E]">
                  {unverifiedProjects.length} proyek menunggu verifikasi sertifikat oleh Admin (
                  {unverifiedProjects.map((p) => p.title).join(", ")}).
                </div>
              )}

              <div className="divide-y divide-[#E2E8F0]">
                {!data?.transactions.length ? (
                  <p className="py-4 text-xs text-[#64748B] text-center">
                    Belum ada transaksi pembeli aktif pada proyek Anda.
                  </p>
                ) : (
                  data.transactions.map((trx) => (
                    <div
                      key={trx.id}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#0A2540] truncate">
                          {trx.propertyTitle}
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Pembeli: {trx.buyerName} • Escrow {formatRupiah(trx.escrowAmount)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="px-2 py-0.5 rounded bg-[#EEF4FF] text-[#005CE6] text-[10px] font-semibold">
                          {STAGE_LABELS[trx.currentStage] || trx.currentStage}
                        </span>
                        <Link
                          href={`/transactions/${trx.id}`}
                          className="text-[#005CE6] font-semibold hover:underline"
                        >
                          Detail
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}

function KpiBox({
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
