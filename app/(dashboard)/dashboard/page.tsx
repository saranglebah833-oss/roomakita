"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession, AuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import type {
  TargetHouseGoal,
  TargetProgress,
  MemberDashboardMetrics,
} from "@/lib/target-house";
import {
  Wallet,
  CheckCircle2,
  Bell,
  Target,
  Users,
  Clock,
  Copy,
  Check,
  TrendingUp,
  ArrowUpRight,
  Building2,
  Home,
  AlertCircle,
  Link2,
} from "lucide-react";

interface DashboardApiResponse {
  memberId: string;
  goal: TargetHouseGoal | null;
  progress: TargetProgress;
  metrics: MemberDashboardMetrics;
  persistence: string;
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function DashboardOverviewPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [data, setData] = useState<DashboardApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [hoveredBar, setHoveredBar] = useState<string | null>(null);

  useEffect(() => {
    const active = getAuthSession();
    setSession(active);

    if (!active) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const res = await fetch(
          `/api/target-house?memberId=${encodeURIComponent(active.salokaId)}`
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Gagal memuat data dashboard.");
        setData(json);
      } catch (err: unknown) {
        setErrorMsg(err instanceof Error ? err.message : "Gagal memuat data.");
      } finally {
        setLoading(false);
      }
    };

    load();
    const onAuthChanged = () => {
      const next = getAuthSession();
      setSession(next);
    };
    window.addEventListener("auth-changed", onAuthChanged);
    return () => window.removeEventListener("auth-changed", onAuthChanged);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col gap-4 w-full animate-pulse">
        <div className="h-14 bg-white border border-[#E2E8F0] rounded-lg" />
        <div className="h-44 bg-white border border-[#E2E8F0] rounded-lg" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-22 bg-white border border-[#E2E8F0] rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-6 h-56 bg-white border border-[#E2E8F0] rounded-lg" />
          <div className="lg:col-span-6 h-56 bg-white border border-[#E2E8F0] rounded-lg" />
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="bg-white border border-red-200 rounded-lg p-6 flex items-center gap-3 text-xs text-red-700">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <div>
          <p className="font-bold">Gagal Memuat Dashboard</p>
          <p className="text-red-600 mt-0.5">{errorMsg}</p>
        </div>
      </div>
    );
  }

  const goal = data?.goal || null;
  const progress = data?.progress;
  const metrics = data?.metrics;

  const affiliateUrl = `https://roomakita.com/aff/${session?.salokaId || "member"}`;
  const handleCopyAffiliate = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(affiliateUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const monthlyChart = metrics?.monthlyCommissions || [];
  const maxChartAmount = Math.max(1, ...monthlyChart.map((m) => m.amount));

  return (
    <AuthGuard allowedRoles={["USER"]}>
    <div className="flex flex-col gap-4 w-full max-w-[1200px]">
      {/* A. COMPACT TOP HEADER (~60px) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg md:text-xl font-bold text-[#0A2540] tracking-tight">
              Dashboard Member
            </h1>
          </div>
          <p className="text-xs text-[#64748B] mt-0.5">
            Selamat datang, <span className="font-semibold text-[#0F172A]">{session?.fullName || "Member"}</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/wallet"
            aria-label="Notifikasi & Buku Besar"
            className="w-9 h-9 rounded-md bg-white border border-[#E2E8F0] hover:border-[#005CE6] flex items-center justify-center text-[#475569] hover:text-[#0A2540] transition-colors"
          >
            <Bell className="w-4 h-4" />
          </Link>

          <div className="hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-white border border-[#E2E8F0]">
            <div className="w-6 h-6 rounded bg-[#0A2540] text-white text-[10px] font-bold flex items-center justify-center">
              {(session?.fullName || "RM").slice(0, 2).toUpperCase()}
            </div>
            <div className="leading-tight">
              <span className="text-xs font-semibold text-[#0F172A] block max-w-[130px] truncate">
                {session?.fullName}
              </span>
              <span className="text-[10px] text-[#64748B] block">
                Member Affiliate
              </span>
            </div>
          </div>

          <Link
            href="/target-rumah"
            className="px-3.5 py-2 rounded-md bg-[#005CE6] hover:bg-[#0047B3] text-white text-xs font-semibold transition-colors flex items-center gap-1.5"
          >
            <Target className="w-3.5 h-3.5" />
            {goal ? "Edit Target" : "Atur Target"}
          </Link>
        </div>
      </div>

      {/* B. MAIN HERO: TARGET RUMAH PERTAMA (~185px) */}
      {goal && progress ? (
        <div className="bg-white rounded-lg border border-[#E2E8F0] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Target House Summary */}
          <div className="lg:col-span-7 p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-full sm:w-44 h-32 rounded-md overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shrink-0 flex items-center justify-center">
              {goal.imageUrl ? (
                <img
                  src={goal.imageUrl}
                  alt={goal.targetHouseName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1 text-[#64748B]">
                  <Home className="w-6 h-6" />
                  <span className="text-[10px] font-medium">Target Hunian</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1 min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#005CE6]">
                  Target Rumah Pertama
                </span>
                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-[#475569]">
                  {goal.durationMonths} Bulan
                </span>
              </div>
              <h2 className="text-base font-bold text-[#0A2540] truncate">
                {goal.targetHouseName}
              </h2>
              <p className="text-xs text-[#64748B]">
                {goal.houseType || "Rumah Tapak"} &bull; Batas Waktu:{" "}
                <span className="font-medium text-[#0F172A]">{formatShortDate(goal.deadlineDate)}</span>
              </p>
              <div className="mt-2 pt-2 border-t border-[#E2E8F0] flex items-baseline justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-[#64748B] block">
                    Harga Target Rumah
                  </span>
                  <span className="text-xl font-extrabold text-[#0A2540] num-tabular">
                    {formatRupiah(goal.targetHousePrice)}
                  </span>
                </div>
                <Link
                  href="/target-rumah"
                  className="text-xs font-semibold text-[#005CE6] hover:underline shrink-0"
                >
                  Ubah Target →
                </Link>
              </div>
            </div>
          </div>

          {/* Commission Progress Summary */}
          <div className="lg:col-span-5 bg-[#F8FAFC] border-t lg:border-t-0 lg:border-l border-[#E2E8F0] p-4 md:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-[#475569] block">
                  Pencapaian Komisi Eligible
                </span>
                <span className="text-2xl font-extrabold text-emerald-700 num-tabular">
                  {progress.achievementPercentage.toFixed(2)}%
                </span>
              </div>
              {progress.isAchieved && (
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                  Target Tercapai
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <div
                className="w-full h-3 rounded-full bg-white border border-[#E2E8F0] overflow-hidden"
                role="progressbar"
                aria-valuenow={progress.achievementPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${Math.max(progress.achievementPercentage, progress.eligiblePersonalCommission > 0 ? 3 : 0)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[#64748B] num-tabular">
                <span>Rp 0</span>
                <span>{formatRupiah(goal.targetHousePrice)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
              <div>
                <span className="text-[11px] text-[#64748B] block">Komisi Terkumpul</span>
                <span className="text-sm font-bold text-emerald-700 num-tabular">
                  {formatRupiah(progress.eligiblePersonalCommission)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-[#64748B] block">Sisa Target</span>
                <span className="text-sm font-bold text-[#0A2540] num-tabular">
                  {formatRupiah(progress.remainingTarget)}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Empty State when Member has no Target Rumah */
        <div className="bg-white rounded-lg border border-dashed border-[#CBD5E1] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#0A2540]">
                Belum Ada Target Rumah Pertama
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5 max-w-xl">
                Tetapkan target harga rumah impian Anda (periode 12 bulan) untuk melacak akumulasi komisi personal secara otomatis.
              </p>
            </div>
          </div>
          <Link
            href="/target-rumah"
            className="shrink-0 px-4 py-2 rounded-md bg-[#005CE6] hover:bg-[#0047B3] text-white text-xs font-semibold transition-colors text-center"
          >
            Atur Target Rumah
          </Link>
        </div>
      )}

      {/* C. KPI SUMMARY (Max 4 compact cards: 2-col mobile, 4-col desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#64748B] block">Komisi Eligible</span>
            <span className="text-base md:text-lg font-extrabold text-[#0A2540] num-tabular block mt-0.5 truncate">
              {formatRupiah(metrics?.eligiblePersonalCommission || 0)}
            </span>
            <span className="text-[10px] text-emerald-700 font-medium block mt-0.5">
              Vested &amp; terkonfirmasi
            </span>
          </div>
          <div className="w-8 h-8 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#64748B] block">Transaksi Selesai</span>
            <span className="text-base md:text-lg font-extrabold text-[#0A2540] num-tabular block mt-0.5">
              {metrics?.completedTransactionsCount || 0} Unit
            </span>
            <span className="text-[10px] text-[#64748B] block mt-0.5">
              {metrics?.activeTransactionsCount || 0} transaksi tercatat
            </span>
          </div>
          <div className="w-8 h-8 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#64748B] block">Anggota Tim</span>
            <span className="text-base md:text-lg font-extrabold text-[#0A2540] num-tabular block mt-0.5">
              {metrics?.teamMembersCount || 0} Member
            </span>
            <span className="text-[10px] text-[#64748B] block mt-0.5">
              {metrics?.teamDirectCount || 0} L1 &bull; {metrics?.teamDownlineCount || 0} L2+
            </span>
          </div>
          <div className="w-8 h-8 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3.5 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-medium text-[#64748B] block">Pending Escrow</span>
            <span className="text-base md:text-lg font-extrabold text-[#0A2540] num-tabular block mt-0.5 truncate">
              {formatRupiah(metrics?.pendingEscrowCommission || 0)}
            </span>
            <span className="text-[10px] text-amber-700 font-medium block mt-0.5">
              Menunggu akad / vest
            </span>
          </div>
          <div className="w-8 h-8 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-amber-600 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* D. LOWER CONTENT AREA: 2-COLUMN COMPACT OVERVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: Real Monthly Commission Chart */}
        <div className="lg:col-span-6 bg-white rounded-lg border border-[#E2E8F0] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0A2540] flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#005CE6]" />
                Perkembangan Komisi Bulanan
              </h3>
              <p className="text-[11px] text-[#64748B]">
                Agregasi komisi bersih (Rp) terkonfirmasi dari buku besar
              </p>
            </div>
            <Link
              href="/wallet"
              className="text-xs font-semibold text-[#005CE6] hover:underline flex items-center gap-0.5 shrink-0"
            >
              Buku Besar <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {monthlyChart.length === 0 ? (
            <div className="h-36 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center justify-center text-center p-4">
              <span className="text-xs font-semibold text-[#0F172A]">
                Belum Ada Histori Komisi Terkonfirmasi
              </span>
              <span className="text-[11px] text-[#64748B] mt-1">
                Grafik akan terisi otomatis saat komisi transaksi mencapai status vested.
              </span>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="h-36 flex items-end gap-4 pt-6 pb-1 px-4 border-b border-[#E2E8F0] bg-[#F8FAFC] rounded-t-md">
                {monthlyChart.map((point) => {
                  const pct = Math.max(12, Math.round((point.amount / maxChartAmount) * 100));
                  const isHovered = hoveredBar === point.monthKey;
                  return (
                    <div
                      key={point.monthKey}
                      onMouseEnter={() => setHoveredBar(point.monthKey)}
                      onMouseLeave={() => setHoveredBar(null)}
                      className="flex-1 flex flex-col items-center justify-end h-full relative cursor-pointer"
                    >
                      {(isHovered || monthlyChart.length <= 3) && (
                        <span className="mb-1 px-1.5 py-0.5 rounded bg-[#0A2540] text-white text-[10px] font-semibold whitespace-nowrap num-tabular">
                          {formatRupiah(point.amount)}
                        </span>
                      )}
                      <div
                        className="w-full max-w-[56px] rounded-t bg-[#005CE6] hover:bg-[#0A2540] transition-colors"
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 px-4 text-[11px] font-semibold text-[#64748B]">
                {monthlyChart.map((point) => (
                  <span key={point.monthKey} className="flex-1 text-center">
                    {point.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Recent Activity + Compact Quick Actions */}
        <div className="lg:col-span-6 bg-white rounded-lg border border-[#E2E8F0] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#0A2540]">Aktivitas &amp; Mutasi Terbaru</h3>
              <p className="text-[11px] text-[#64748B]">Catatan terbaru buku besar akun Anda</p>
            </div>
            <Link
              href="/transactions/trx-88129"
              className="text-xs font-semibold text-[#005CE6] hover:underline flex items-center gap-0.5 shrink-0"
            >
              Lihat Transaksi <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {(!metrics || metrics.recentLedgers.length === 0) ? (
            <div className="h-28 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col items-center justify-center text-center p-4">
              <span className="text-xs font-semibold text-[#0F172A]">Belum Ada Aktivitas Komisi</span>
              <span className="text-[11px] text-[#64748B] mt-0.5">
                Bagikan link affiliate atau jelajahi katalog untuk memulai transaksi.
              </span>
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5F9] border-t border-b border-[#E2E8F0]">
              {metrics.recentLedgers.slice(0, 3).map((entry) => (
                <div
                  key={entry.id}
                  className="py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-[#0F172A] block truncate">
                      {entry.description}
                    </span>
                    <span className="text-[10px] text-[#64748B]">
                      {formatShortDate(entry.createdAt)} &bull; {entry.referenceUnit || "RoomaKita"}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-bold num-tabular block ${
                        entry.type === "CREDIT" ? "text-emerald-700" : "text-[#0F172A]"
                      }`}
                    >
                      {entry.type === "CREDIT" ? "+" : "-"}
                      {formatRupiah(entry.amountNet)}
                    </span>
                    <span className="text-[10px] text-[#64748B]">
                      {entry.isVested ? "Vested" : "Pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Compact Quick Actions Bar */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleCopyAffiliate}
              className="px-3 py-1.5 rounded-md bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-semibold text-[#0A2540] flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-[#005CE6]" />}
              {copied ? "Link Tersalin" : "Salin Link Affiliate"}
            </button>
            <Link
              href="/referral"
              className="px-3 py-1.5 rounded-md bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-semibold text-[#0A2540] flex items-center gap-1.5 transition-colors"
            >
              <Link2 className="w-3.5 h-3.5 text-[#005CE6]" />
              Team Network
            </Link>
            <Link
              href="/wallet"
              className="px-3 py-1.5 rounded-md bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] text-xs font-semibold text-[#0A2540] flex items-center gap-1.5 transition-colors"
            >
              <Wallet className="w-3.5 h-3.5 text-[#005CE6]" />
              Detail Komisi
            </Link>
          </div>
        </div>
      </div>
    </div>
    </AuthGuard>
  );
}
