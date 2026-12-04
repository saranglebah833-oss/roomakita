"use client";

import React, { useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { Download } from "lucide-react";

const MONTHLY_SALES = [
  { month: "Jul", value: 14, label: "Rp 1.4 M" },
  { month: "Agu", value: 18, label: "Rp 1.8 M" },
  { month: "Sep", value: 16, label: "Rp 1.6 M" },
  { month: "Okt", value: 22, label: "Rp 2.2 M" },
  { month: "Nov", value: 24, label: "Rp 2.4 M" },
  { month: "Des", value: 26, label: "Rp 2.6 M" },
];

export default function DeveloperLaporanPage() {
  const { showToast } = useFavoriteModal();
  const [period, setPeriod] = useState<"6B" | "1T">("6B");

  const handleExport = () => {
    showToast("Berhasil!", "Laporan penjualan PT Denisa berhasil diekspor.");
  };

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Laporan Penjualan
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Analitik performa penjualan bulanan dan distribusi unit proyek PT Denisa
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value as "6B" | "1T")}
              className="px-3 py-2 rounded-xl border border-[#DCEBF7] bg-white text-xs font-bold text-[#0F172A]"
            >
              <option value="6B">6 Bulan Terakhir</option>
              <option value="1T">Tahun 2025</option>
            </select>
            <button
              type="button"
              onClick={handleExport}
              className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Ekspor Laporan
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Monthly Sales Bar Chart */}
          <div className="lg:col-span-7 rk-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#0F172A]">Penjualan Bulanan</h2>
                <p className="text-xs text-[#64748B]">Total akumulasi Rp 12 M (112 unit terjual)</p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-[#16A34A] text-[11px] font-bold border border-emerald-200">
                +18.4% MoM
              </span>
            </div>

            <div className="h-56 flex items-end justify-between gap-3 pt-6 px-2 border-b border-[#E2E8F0]">
              {MONTHLY_SALES.map((bar, i) => {
                const heightPct = Math.round((bar.value / 28) * 100);
                const highlight = i === MONTHLY_SALES.length - 1;
                return (
                  <div key={bar.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[10px] font-bold text-[#0F172A] num-tabular">
                      {bar.label}
                    </span>
                    <div
                      className={`w-full max-w-[44px] rounded-t-xl transition-colors ${
                        highlight ? "bg-[#0091DA] shadow-sm" : "bg-[#7DD3FC]"
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[11px] font-semibold text-[#64748B] pb-2">
                      {bar.month}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Property Type Donut Chart */}
          <div className="lg:col-span-5 rk-card p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A]">Komposisi Tipe Unit</h2>
              <p className="text-xs text-[#64748B]">Distribusi unit terjual berdasarkan tipe</p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-6 py-2">
              <svg viewBox="0 0 120 120" className="w-36 h-36 shrink-0 -rotate-90">
                <circle cx="60" cy="60" r="44" fill="none" stroke="#E2E8F0" strokeWidth="18" />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#0091DA"
                  strokeWidth="18"
                  strokeDasharray="116 276.46"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="18"
                  strokeDasharray="94 276.46"
                  strokeDashoffset="-116"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="44"
                  fill="none"
                  stroke="#F5B731"
                  strokeWidth="18"
                  strokeDasharray="66.46 276.46"
                  strokeDashoffset="-210"
                />
              </svg>

              <div className="space-y-2.5 text-xs w-full">
                {[
                  { label: "Rumah Tipe 36", pct: "42%", color: "bg-[#0091DA]" },
                  { label: "Rumah Modern", pct: "34%", color: "bg-[#22C55E]" },
                  { label: "Kavling & Tipe 45", pct: "24%", color: "bg-[#F5B731]" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <span className={`w-3 h-3 rounded-full ${item.color}`} />
                      {item.label}
                    </span>
                    <span className="font-extrabold text-[#0F172A] num-tabular">{item.pct}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { name: "Royal Garden Residence", units: "112 / 160 Terjual", rev: "Rp 7.2 M" },
            { name: "Cluster Harmoni (Tipe 36)", units: "34 / 45 Terjual", rev: "Rp 2.8 M" },
            { name: "Cluster Harmoni (Minimalis)", units: "22 / 30 Terjual", rev: "Rp 2.0 M" },
          ].map((proj) => (
            <div key={proj.name} className="rk-card p-4 space-y-1.5">
              <h3 className="text-sm font-extrabold text-[#0F172A]">{proj.name}</h3>
              <p className="text-xs text-[#64748B]">{proj.units}</p>
              <p className="text-lg font-extrabold text-[#0091DA] num-tabular">{proj.rev}</p>
            </div>
          ))}
        </section>
      </div>
    </AuthGuard>
  );
}
