"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { INITIAL_PROPERTIES, INITIAL_TRANSACTIONS, STAGES_LIST } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { ArrowRight, CheckCircle2, Clock, Search } from "lucide-react";

type SaleTab = "Semua" | "Proses Bank" | "Selesai";

interface BookingRow {
  id: string;
  href: string;
  buyerName: string;
  unitName: string;
  projectTitle: string;
  amount: number;
  stage: string;
  statusBucket: "Proses Bank" | "Selesai";
  date: string;
}

const BOOKING_ROWS: BookingRow[] = [
  {
    id: "bk-001",
    href: "/transactions/trx-88129",
    buyerName: "Rudi Hermawan",
    unitName: "Blok A1-12",
    projectTitle: "Royal Garden Residence",
    amount: 450_000_000,
    stage: "SP3K Bank",
    statusBucket: "Proses Bank",
    date: "20 Nov 2025",
  },
  {
    id: "bk-002",
    href: "/transactions/trx-88130",
    buyerName: "Dina Safitri",
    unitName: "Blok B2-05",
    projectTitle: "Rumah Modern Minimalis",
    amount: 450_000_000,
    stage: "AJB & Cair",
    statusBucket: "Selesai",
    date: "18 Nov 2025",
  },
  {
    id: "bk-003",
    href: "/transactions/trx-88129",
    buyerName: "Hendrik Wijaya",
    unitName: "Blok C1-08",
    projectTitle: "Rumah Tipe 36",
    amount: 350_000_000,
    stage: "Berkas KPR",
    statusBucket: "Proses Bank",
    date: "15 Nov 2025",
  },
  ...INITIAL_TRANSACTIONS.map((t, idx) => {
    const prop = INITIAL_PROPERTIES.find((p) => p.id === t.propertyId);
    const stageObj = STAGES_LIST.find((s) => s.key === t.currentStage);
    const done = t.currentStage === "AJB_DISBURSE" || t.currentStage === "BAST_KUNCI";
    return {
      id: `bk-trx-${t.id}`,
      href: `/transactions/${t.id}`,
      buyerName: idx === 0 ? "Andi Pratama" : "Sari Wulandari",
      unitName: idx === 0 ? "Blok B3-12" : "Blok A1-04",
      projectTitle: prop?.title || t.propertyId,
      amount: prop?.price || t.escrowAmount,
      stage: stageObj?.title || t.currentStage,
      statusBucket: (done ? "Selesai" : "Proses Bank") as "Proses Bank" | "Selesai",
      date: "12 Nov 2025",
    };
  }),
];

export default function DeveloperPenjualanPage() {
  const [tab, setTab] = useState<SaleTab>("Semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return BOOKING_ROWS.filter((r) => {
      const matchTab = tab === "Semua" || r.statusBucket === tab;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        r.buyerName.toLowerCase().includes(q) ||
        r.projectTitle.toLowerCase().includes(q) ||
        r.unitName.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [tab, query]);

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Booking &amp; Penjualan
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Pantau booking fee masuk, verifikasi berkas KPR, dan progres akad unit
            </p>
          </div>
          <Link
            href="/developer/laporan"
            className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            Lihat Laporan <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        <section className="rk-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] self-start">
              {(["Semua", "Proses Bank", "Selesai"] as SaleTab[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    tab === item
                      ? "bg-[#0091DA] text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari pembeli atau unit..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 pr-4">Tanggal</th>
                  <th className="py-3 px-3">Pembeli</th>
                  <th className="py-3 px-3">Proyek &amp; Unit</th>
                  <th className="py-3 px-3">Harga Unit</th>
                  <th className="py-3 px-3">Tahap</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F4F9FE]">
                    <td className="py-3.5 pr-4 whitespace-nowrap text-[#64748B]">{row.date}</td>
                    <td className="py-3.5 px-3 font-bold text-[#0F172A]">{row.buyerName}</td>
                    <td className="py-3.5 px-3">
                      <span className="font-bold text-[#0F172A] block">{row.projectTitle}</span>
                      <span className="text-[11px] text-[#64748B]">{row.unitName}</span>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-extrabold text-[#0F172A] num-tabular">
                      {formatRupiah(row.amount)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          row.statusBucket === "Selesai"
                            ? "bg-emerald-50 text-[#16A34A] border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {row.statusBucket === "Selesai" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {row.stage}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <Link
                        href={row.href}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] font-bold"
                      >
                        Kelola <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
