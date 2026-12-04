"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { formatRupiah } from "@/lib/format";
import {
  ArrowRight,
  Building2,
  FileCheck2,
  Home,
  Ticket,
  TrendingUp,
  Users,
} from "lucide-react";

interface AdminOverviewResponse {
  kpis: {
    totalMembersDisplay?: string;
    activeDevelopersDisplay?: number;
    totalPropertiesDisplay?: number;
    transactionsDisplay?: string;
    pendingApprovalsCount: number;
    unverifiedCount: number;
    openTicketsCount: number;
  };
  platformTrend?: { label: string; value: number }[];
  recentTransactions: {
    id: string;
    propertyTitle: string;
    developer: string;
    buyerName: string;
    currentStage: string;
    escrowAmount: number;
  }[];
}

const DEFAULT_TREND = [
  { label: "Jul", value: 38 },
  { label: "Agu", value: 52 },
  { label: "Sep", value: 48 },
  { label: "Okt", value: 74 },
  { label: "Nov", value: 92 },
  { label: "Des", value: 120 },
];

export default function AdminControlCenterPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .finally(() => setLoading(false));
  }, []);

  const k = data?.kpis;
  const trend = data?.platformTrend || DEFAULT_TREND;

  const maxVal = 130;
  const coords = trend.map((pt, i) => {
    const x = 35 + i * 98;
    const y = 148 - Math.round((pt.value / maxVal) * 120);
    return { ...pt, x, y };
  });
  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} 155 L ${coords[0].x} 155 Z`;

  const kpiCards = [
    {
      label: "Total Member",
      value: k?.totalMembersDisplay || "12.5K",
      icon: Users,
      tone: "bg-[#E6F5FC] text-[#0091DA]",
    },
    {
      label: "Developer Aktif",
      value: String(k?.activeDevelopersDisplay ?? 245),
      icon: Building2,
      tone: "bg-emerald-50 text-[#16A34A]",
    },
    {
      label: "Total Properti",
      value: String(k?.totalPropertiesDisplay ?? 850),
      icon: Home,
      tone: "bg-[#E6F5FC] text-[#0091DA]",
    },
    {
      label: "Total Transaksi",
      value: k?.transactionsDisplay || "Rp 120 M",
      icon: TrendingUp,
      tone: "bg-amber-50 text-amber-600",
    },
  ];

  const queueItems = [
    {
      id: "q-dev",
      label: "3 Developer menunggu verifikasi",
      href: "/admin/developer",
      badge: "Verifikasi Developer",
      tone: "bg-amber-50 border-amber-200 text-amber-800",
    },
    {
      id: "q-list",
      label: `${Math.max(7, k?.unverifiedCount ?? 0)} Listing menunggu approval`,
      href: "/approvals",
      badge: "Approval Listing",
      tone: "bg-rose-50 border-rose-200 text-rose-800",
    },
    {
      id: "q-tkt",
      label: `${Math.max(2, k?.openTicketsCount ?? 0)} Tiket support baru`,
      href: "/support-tickets",
      badge: "Support Ticket",
      tone: "bg-[#E6F5FC] border-[#B3E2FA] text-[#0091DA]",
    },
  ];

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-5 max-w-[1180px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Dashboard Admin
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Monitoring dan pengelolaan platform RoomaKita secara menyeluruh
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              href="/coretax"
              className="px-3.5 py-2 rounded-xl border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-xs font-bold text-[#0F172A]"
            >
              Komisi &amp; Ledger
            </Link>
            <Link
              href="/approvals"
              className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
            >
              Approval &amp; Verifikasi <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpiCards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rk-card p-4 flex items-center gap-3.5">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${item.tone}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-[#64748B] block truncate">
                    {item.label}
                  </span>
                  <span className="text-xl font-extrabold text-[#0F172A] num-tabular">
                    {loading ? "..." : item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Tren Transaksi SVG Area Chart */}
          <div className="lg:col-span-7 rk-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">Tren Transaksi</h2>
                <p className="text-xs text-[#64748B]">Volume transaksi platform (Jul – Des)</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#0091DA] text-white text-[11px] font-bold">
                Des: Rp 120 M
              </span>
            </div>

            <div className="w-full overflow-hidden pt-2">
              <svg viewBox="0 0 560 185" className="w-full h-48">
                <defs>
                  <linearGradient id="adminTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0091DA" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#0091DA" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                {[40, 80, 120, 155].map((y) => (
                  <line
                    key={y}
                    x1="20"
                    y1={y}
                    x2="545"
                    y2={y}
                    stroke="#DCEBF7"
                    strokeDasharray="4 4"
                  />
                ))}
                <path d={areaPath} fill="url(#adminTrendFill)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0091DA"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {coords.map((pt) => (
                  <g key={pt.label}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="5"
                      fill="#FFFFFF"
                      stroke="#0091DA"
                      strokeWidth="2.5"
                    />
                    <text
                      x={pt.x}
                      y="175"
                      textAnchor="middle"
                      fontSize="11"
                      fill="#64748B"
                      fontWeight="600"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 rk-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-extrabold text-[#0F172A]">Antrian Persetujuan</h2>
              <span className="text-[11px] font-bold text-[#0091DA]">Prioritas</span>
            </div>

            <div className="space-y-3">
              {queueItems.map((q) => (
                <Link
                  key={q.id}
                  href={q.href}
                  className="p-3.5 rounded-xl border border-[#DCEBF7] bg-[#F4F9FE] hover:bg-[#E6F5FC] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${q.tone}`}
                    >
                      {q.badge}
                    </span>
                    <div className="text-xs font-bold text-[#0F172A]">{q.label}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#0091DA] shrink-0" />
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/admin/member"
                className="p-3 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] hover:bg-[#E6F5FC] text-xs font-bold text-[#0F172A] flex items-center gap-2"
              >
                <FileCheck2 className="w-4 h-4 text-[#0091DA]" /> Member
              </Link>
              <Link
                href="/support-tickets"
                className="p-3 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] hover:bg-[#E6F5FC] text-xs font-bold text-[#0F172A] flex items-center gap-2"
              >
                <Ticket className="w-4 h-4 text-[#0091DA]" /> Tiket CS
              </Link>
            </div>
          </div>
        </section>

        {data?.recentTransactions && data.recentTransactions.length > 0 && (
          <section className="rk-card p-5 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-extrabold text-[#0F172A]">
                Transaksi Escrow Terkini Platform
              </h2>
              <Link href="/approvals" className="text-xs font-bold text-[#0091DA] hover:underline">
                Kelola Semua →
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {data.recentTransactions.slice(0, 4).map((tx) => (
                <div
                  key={tx.id}
                  className="p-3.5 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#0F172A] block truncate">
                      {tx.propertyTitle}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {tx.buyerName} &bull; {tx.developer}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-extrabold text-[#0F172A] num-tabular block">
                      {formatRupiah(tx.escrowAmount)}
                    </span>
                    <span className="text-[10px] font-bold text-[#0091DA]">{tx.currentStage}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AuthGuard>
  );
}
