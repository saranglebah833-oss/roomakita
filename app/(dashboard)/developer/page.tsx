"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession, type AuthSession } from "@/lib/auth";
import type { DeveloperProjectOverview } from "@/lib/role-dashboards";
import {
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Home,
  Map as MapIcon,
  MapPin,
  TrendingUp,
} from "lucide-react";

interface DeveloperOverviewResponse {
  developerCompany: string;
  summary: {
    totalProjects: number;
    availableUnits: number;
    soldUnits: number;
    totalUnits: number;
    salesTotalDisplay?: string;
  };
  projects: DeveloperProjectOverview[];
  activities?: { id: string; title: string; time: string; type: string }[];
}

export default function DeveloperDashboardPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [data, setData] = useState<DeveloperOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSession(getAuthSession());
    fetch("/api/developer/overview", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json) setData(json);
      })
      .finally(() => setLoading(false));
  }, []);

  const summary = data?.summary;
  const company = session?.developerCompany || data?.developerCompany || "PT Denisa";
  const featured =
    data?.projects.find((p) => p.id === "prop-royal-garden") || data?.projects[0];
  const activities = data?.activities || [
    { id: "act-1", title: "Unit baru ditambahkan", time: "2 jam lalu", type: "unit" },
    { id: "act-2", title: "Booking baru", time: "3 jam lalu", type: "booking" },
    { id: "act-3", title: "Update siteplan", time: "1 hari lalu", type: "siteplan" },
  ];

  const kpis = [
    {
      label: "Total Proyek",
      value: String(summary?.totalProjects ?? 3),
      icon: Building2,
      tone: "bg-[#E6F5FC] text-[#0091DA]",
    },
    {
      label: "Unit Tersedia",
      value: String(summary?.availableUnits ?? 48),
      icon: Home,
      tone: "bg-emerald-50 text-[#16A34A]",
    },
    {
      label: "Unit Terjual",
      value: String(summary?.soldUnits ?? 112),
      icon: CheckCircle2,
      tone: "bg-[#E6F5FC] text-[#0091DA]",
    },
    {
      label: "Penjualan",
      value: summary?.salesTotalDisplay || "Rp 12 M",
      icon: TrendingUp,
      tone: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Dashboard Developer
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Halo, <span className="font-bold text-[#0F172A]">{company}</span> — Kelola proyek
              properti Anda dengan mudah
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              href={`/listing/${featured?.id || "prop-royal-garden"}/siteplan/builder`}
              className="px-3.5 py-2 rounded-xl border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5"
            >
              <MapIcon className="w-3.5 h-3.5 text-[#0091DA]" /> Editor Siteplan
            </Link>
            <Link
              href="/developer/proyek"
              className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5"
            >
              Kelola Proyek <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((item) => {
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
          <div className="lg:col-span-7 rk-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-extrabold text-[#0F172A]">Proyek Saya</h2>
              <Link
                href="/developer/proyek"
                className="text-xs font-bold text-[#0091DA] hover:underline inline-flex items-center gap-1"
              >
                Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE] flex flex-col sm:flex-row gap-4 items-center">
              <img
                src={
                  featured?.imageUrl ||
                  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80"
                }
                alt={featured?.title || "Royal Garden Residence"}
                className="w-full sm:w-44 h-32 rounded-xl object-cover border border-[#DCEBF7] shrink-0"
              />
              <div className="flex-1 w-full space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      {featured?.title || "Royal Garden Residence"}
                    </h3>
                    <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0091DA]" />
                      {featured?.location || "Jakarta Selatan"}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[11px] font-bold shrink-0">
                    Aktif
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="font-bold text-[#0F172A] num-tabular">160 Unit</span>
                  <span className="font-bold text-[#16A34A] num-tabular">70% Terjual</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#DCEBF7] overflow-hidden">
                  <div className="h-full bg-[#16A34A] rounded-full" style={{ width: "70%" }} />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={`/listing/${featured?.id || "prop-royal-garden"}/siteplan`}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#DCEBF7] hover:bg-[#E6F5FC] text-[11px] font-bold text-[#0F172A]"
                  >
                    Lihat Siteplan
                  </Link>
                  <Link
                    href="/developer/penjualan"
                    className="px-3 py-1.5 rounded-lg bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[11px] font-bold text-[#0091DA]"
                  >
                    Booking Unit
                  </Link>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rk-card p-5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-base font-extrabold text-[#0F172A]">Aktivitas Terbaru</h2>
              <CalendarClock className="w-4 h-4 text-[#0091DA]" />
            </div>

            <div className="space-y-3">
              {activities.map((act) => (
                <div
                  key={act.id}
                  className="p-3.5 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A] shrink-0" />
                    <span className="text-xs font-bold text-[#0F172A] truncate">{act.title}</span>
                  </div>
                  <span className="text-[11px] font-medium text-[#64748B] shrink-0">{act.time}</span>
                </div>
              ))}
            </div>

            <Link
              href="/developer/laporan"
              className="w-full py-2.5 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              Lihat Laporan Penjualan <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
