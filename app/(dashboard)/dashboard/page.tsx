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
  Users,
  TrendingUp,
  ArrowUpRight,
  Home,
  AlertCircle,
  UserPlus,
  Coins,
} from "lucide-react";

interface DashboardApiResponse {
  memberId: string;
  goal: TargetHouseGoal | null;
  progress: TargetProgress;
  metrics: MemberDashboardMetrics;
}

export default function DashboardOverviewPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [data, setData] = useState<DashboardApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const active = getAuthSession();
    setSession(active);
    if (!active) {
      setLoading(false);
      return;
    }

    fetch("/api/target-house", { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Gagal memuat data dashboard.");
        setData(json);
      })
      .catch((err: unknown) => {
        setErrorMsg(err instanceof Error ? err.message : "Gagal memuat data.");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AuthGuard allowedRoles={["USER"]}>
        <div className="flex flex-col gap-4 w-full max-w-[1200px] animate-pulse">
          <div className="h-16 bg-white rounded-2xl border border-[#DCE8FA]" />
          <div className="h-44 bg-white rounded-2xl border border-[#DCE8FA]" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-white rounded-2xl border border-[#DCE8FA]" />
            ))}
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (errorMsg) {
    return (
      <AuthGuard allowedRoles={["USER"]}>
        <div className="rk-card border-red-200 p-6 flex items-center gap-3 text-xs text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <div>
            <p className="font-bold">Gagal Memuat Dashboard</p>
            <p className="text-red-600 mt-0.5">{errorMsg}</p>
          </div>
        </div>
      </AuthGuard>
    );
  }

  const goal = data?.goal || null;
  const progress = data?.progress;
  const metrics = data?.metrics;

  const monthlyChart = metrics?.monthlyCommissions || [];
  const maxChartAmount = Math.max(1, ...monthlyChart.map((m) => m.amount));

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="flex flex-col gap-5 w-full max-w-[1200px]">
        {/* Header Greeting (Exact match to designsystem3/02 & showcase2/05) */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Dashboard Member
            </h1>
            <p className="text-xs md:text-sm text-[#64748B] mt-0.5">
              Selamat datang,{" "}
              <span className="font-bold text-[#0F172A]">
                {session?.fullName || "Andi Pratama"}
              </span>
            </p>
          </div>

          <Link
            href="/target-rumah"
            className="self-start sm:self-auto px-4 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold shadow-xs transition-colors"
          >
            {goal ? "Edit Target" : "Atur Target"}
          </Link>
        </header>

        {/* HERO: Target Rumah Impian Saya */}
        {goal && progress ? (
          <section className="rk-card p-4 md:p-5 bg-[#F0F9FF] border-[#B3E2FA] grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-4 h-36 sm:h-40 rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white">
              {goal.imageUrl ? (
                <img
                  src={goal.imageUrl}
                  alt={goal.targetHouseName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#64748B]">
                  <Home className="w-7 h-7 text-[#0091DA]" />
                </div>
              )}
            </div>

            <div className="lg:col-span-8 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <span className="text-xs font-extrabold text-[#0F172A] block">
                    Target Rumah Impian Saya
                  </span>
                  <span className="text-[11px] text-[#64748B]">
                    {goal.targetHouseName} &bull; {goal.houseType || "Tipe Rumah Minimalis"}
                  </span>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0] text-[11px] font-bold">
                  {goal.durationMonths} Bulan
                </span>
              </div>

              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-2xl md:text-3xl font-extrabold text-[#0F172A] num-tabular tracking-tight">
                  {formatRupiah(goal.targetHousePrice)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#16A34A] text-white text-xs font-extrabold num-tabular">
                  {progress.achievementPercentage.toFixed(0)}%
                </span>
              </div>

              {/* Green Progress Bar */}
              <div
                className="w-full h-3 rounded-full bg-white border border-[#DCEBF7] overflow-hidden p-0.5"
                role="progressbar"
                aria-valuenow={progress.achievementPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-[#16A34A] transition-all duration-300"
                  style={{
                    width: `${Math.max(progress.achievementPercentage, 4)}%`,
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-xs font-bold num-tabular flex-wrap gap-2">
                <span className="text-[#16A34A]">
                  {formatRupiah(progress.eligiblePersonalCommission)}{" "}
                  <span className="font-semibold text-[#64748B]">terkumpul</span>
                </span>
                <span className="text-[#0F172A]">
                  <span className="font-semibold text-[#64748B]">Sisa </span>
                  {formatRupiah(progress.remainingTarget)}
                </span>
              </div>
            </div>
          </section>
        ) : null}

        {/* 4 KPI CARDS ROW */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rk-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#64748B] block">Total Komisi</span>
              <span className="text-base md:text-lg font-extrabold text-[#0F172A] num-tabular truncate block">
                {formatRupiah(metrics?.eligiblePersonalCommission || 0)}
              </span>
            </div>
          </div>

          <div className="rk-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#16A34A] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#64748B] block">Total Transaksi</span>
              <span className="text-base md:text-lg font-extrabold text-[#0F172A] num-tabular block">
                {metrics?.completedTransactionsCount || 0} Unit
              </span>
            </div>
          </div>

          <div className="rk-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#64748B] block">Total Jaringan</span>
              <span className="text-base md:text-lg font-extrabold text-[#0F172A] num-tabular block">
                {metrics?.teamMembersCount || 0} Member
              </span>
            </div>
          </div>

          <div className="rk-card p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[11px] font-semibold text-[#64748B] block">Potensi Komisi</span>
              <span className="text-base md:text-lg font-extrabold text-[#0F172A] num-tabular truncate block">
                {formatRupiah(metrics?.teamCommissionPotential || metrics?.pendingEscrowCommission || 0)}
              </span>
            </div>
          </div>
        </section>

        {/* LOWER 2-COLUMN GRID */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rk-card p-5 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Perkembangan Komisi</h3>
              <Link
                href="/wallet"
                className="text-xs font-bold text-[#0091DA] hover:underline inline-flex items-center gap-0.5"
              >
                Detail <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {monthlyChart.length === 0 ? (
              <div className="h-44 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center justify-center text-xs text-[#64748B]">
                Belum ada histori komisi terkonfirmasi.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="h-44 flex items-end gap-3 sm:gap-5 px-4 pt-6 pb-2 bg-[#F4F9FE] rounded-xl border border-[#DCEBF7]">
                  {monthlyChart.map((pt) => {
                    const h = Math.max(18, Math.round((pt.amount / maxChartAmount) * 100));
                    return (
                      <div
                        key={pt.monthKey}
                        className="flex-1 flex flex-col items-center justify-end h-full gap-1"
                        title={`${pt.label}: ${formatRupiah(pt.amount)}`}
                      >
                        <div
                          className="w-full max-w-[42px] rounded-t-xl bg-[#0091DA] hover:bg-[#007AB8] transition-colors"
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center gap-3 sm:gap-5 px-4 text-[11px] font-bold text-[#64748B]">
                  {monthlyChart.map((pt) => (
                    <span key={pt.monthKey} className="flex-1 text-center">
                      {pt.label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rk-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Aktivitas Terbaru</h3>
              <Link
                href="/transactions"
                className="text-xs font-bold text-[#0091DA] hover:underline"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="flex flex-col gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-[#16A34A] flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#0F172A]">Komisi baru masuk</p>
                  <p className="text-[11px] font-bold text-[#16A34A]">+Rp 1.500.000</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#0F172A]">Transaksi baru</p>
                  <p className="text-[11px] text-[#64748B]">Rumah Tipe 36</p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center shrink-0">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-[#0F172A]">Member baru</p>
                  <p className="text-[11px] text-[#64748B]">Budi Santoso</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
