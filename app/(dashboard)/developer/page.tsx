"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession, type AuthSession } from "@/lib/auth";
import type { ApiProject } from "@/components/developer/ProjectForm";
import { formatRupiah } from "@/lib/format";
import { INITIAL_PROPERTIES } from "@/lib/data";
import { ArrowRight, Building2, CheckCircle2, Home, MapPin, TrendingUp } from "lucide-react";

export default function DeveloperDashboardPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [projects, setProjects] = useState<ApiProject[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSession(getAuthSession());
    fetch("/api/developer/projects", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      .then((j) => setProjects(j.projects ?? []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  const company = session?.developerCompany || session?.fullName || "Developer";
  const totalUnits = projects.reduce((s, p) => s + p.unitTypes.reduce((a, u) => a + u.totalStock, 0), 0);
  const available = projects.reduce((s, p) => s + p.unitTypes.reduce((a, u) => a + u.availableStock, 0), 0);
  const kpis = [
    { label: "Total Proyek", value: projects.length, icon: Building2, tone: "bg-[#E6F5FC] text-[#0091DA]" },
    { label: "Unit Tersedia", value: available, icon: Home, tone: "bg-emerald-50 text-[#16A34A]" },
    { label: "Total Unit", value: totalUnits, icon: CheckCircle2, tone: "bg-[#E6F5FC] text-[#0091DA]" },
    { label: "Proyek Terverifikasi", value: projects.filter((p) => p.isVerified).length, icon: TrendingUp, tone: "bg-amber-50 text-amber-600" },
  ];

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Dashboard Developer</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Halo, <span className="font-bold text-[#0F172A]">{company}</span> — Kelola proyek properti Anda dengan mudah
            </p>
          </div>
          <Link href="/developer/proyek" className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto">
            Kelola Proyek <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="rk-card p-4 flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${item.tone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[11px] font-semibold text-[#64748B] block truncate">{item.label}</span>
                  <span className="text-xl font-extrabold text-[#0F172A] num-tabular">{loading ? "..." : item.value}</span>
                </div>
              </div>
            );
          })}
        </section>

        <section className="rk-card p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h2 className="text-base font-extrabold text-[#0F172A]">Proyek Saya</h2>
            <Link href="/developer/proyek" className="text-xs font-bold text-[#0091DA] hover:underline inline-flex items-center gap-1">
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <p className="text-xs text-[#64748B]">Memuat proyek…</p>
          ) : projects.length === 0 ? (
            <p className="text-xs text-[#64748B]">Belum ada proyek. Klik &quot;Kelola Proyek&quot; untuk upload perumahan pertama.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((proj) => {
                const total = proj.unitTypes.reduce((s, u) => s + u.totalStock, 0);
                const avail = proj.unitTypes.reduce((s, u) => s + u.availableStock, 0);
                const soldPct = total ? Math.round(((total - avail) / total) * 100) : 0;
                return (
                  <div key={proj.id} className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE] flex flex-col sm:flex-row gap-4 items-center">
                    {proj.coverImage ? (
                      <img src={proj.coverImage} alt={proj.name} className="w-full sm:w-44 h-32 rounded-xl object-cover border border-[#DCEBF7] shrink-0" />
                    ) : (
                      <div className="w-full sm:w-44 h-32 rounded-xl border border-[#DCEBF7] bg-white shrink-0 flex items-center justify-center">
                        <Building2 className="w-8 h-8 text-[#0091DA]" />
                      </div>
                    )}
                    <div className="flex-1 w-full space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-base font-extrabold text-[#0F172A]">{proj.name}</h3>
                          <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#0091DA]" /> {proj.address}, {proj.city}
                          </p>
                          <p className="text-xs font-bold text-[#0091DA] num-tabular mt-1">
                            Mulai {formatRupiah(proj.unitTypes.length ? Math.min(...proj.unitTypes.map((u) => u.price)) : 0)}
                          </p>
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[11px] font-bold shrink-0 ${proj.isVerified ? "bg-emerald-50 text-[#16A34A] border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                          {proj.isVerified ? "Terverifikasi" : "Menunggu Verifikasi"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="font-bold text-[#0F172A] num-tabular">{avail} Tersedia / {total} Unit</span>
                        <span className="font-bold text-[#16A34A] num-tabular">{soldPct}% Terjual/Terbooking</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-[#DCEBF7] overflow-hidden">
                        <div className="h-full bg-[#16A34A] rounded-full" style={{ width: `${soldPct}%` }} />
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <Link href={`/listing/${proj.id}/siteplan`} className="px-3 py-1.5 rounded-lg bg-white border border-[#DCEBF7] hover:bg-[#E6F5FC] text-[11px] font-bold text-[#0F172A]">Lihat Siteplan</Link>
                        <Link href="/developer/rumah" className="px-3 py-1.5 rounded-lg bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[11px] font-bold text-[#0091DA]">Upload Rumah &amp; Unit</Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <section className="rk-card p-5 space-y-3">
          <h2 className="text-base font-extrabold text-[#0F172A] pb-3 border-b border-[#E2E8F0]">Proyek Contoh</h2>
          {INITIAL_PROPERTIES.slice(0, 3).map((d) => (
            <div key={d.id} className="p-4 rounded-2xl border border-[#DCEBF7] bg-white flex items-center gap-4">
              <img src={d.imageUrl} alt={d.title} className="w-24 h-16 rounded-xl object-cover border border-[#DCEBF7] shrink-0" />
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-[#0F172A] truncate">{d.title} <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">CONTOH</span></h3>
                <p className="text-xs text-[#64748B]">{d.developer} &bull; {d.location}, {d.city}</p>
                <p className="text-xs font-bold text-[#0091DA] num-tabular">Mulai {formatRupiah(d.price)}</p>
              </div>
            </div>
          ))}
        </section>

      </div>
    </AuthGuard>
  );
}
