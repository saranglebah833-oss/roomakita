"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { INITIAL_PROPERTIES, INITIAL_TRANSACTIONS, STAGES_LIST } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { ArrowRight, Search } from "lucide-react";

type TxFilter = "Semua" | "Pembelian" | "Penjualan";

interface MemberTxRow {
  id: string;
  href: string;
  date: string;
  title: string;
  location: string;
  category: "Pembelian" | "Penjualan";
  amount: number;
  status: "Selesai" | "Proses";
  stageLabel: string;
  imageUrl: string;
}

const ROWS: MemberTxRow[] = [
  {
    id: "trx-ref-1",
    href: "/transactions/trx-88130",
    date: "20 Nov 2025",
    title: "Rumah Tipe 36",
    location: "Cluster Harmoni, Bandung",
    category: "Pembelian",
    amount: 350_000_000,
    status: "Selesai",
    stageLabel: "AJB & Cair",
    imageUrl: INITIAL_PROPERTIES[1]?.imageUrl || INITIAL_PROPERTIES[0].imageUrl,
  },
  {
    id: "trx-ref-2",
    href: "/transactions/trx-88129",
    date: "18 Nov 2025",
    title: "Kavling A12",
    location: "Royal Garden Residence, Jakarta Selatan",
    category: "Penjualan",
    amount: 275_000_000,
    status: "Proses",
    stageLabel: "SP3K Bank",
    imageUrl: INITIAL_PROPERTIES[3]?.imageUrl || INITIAL_PROPERTIES[0].imageUrl,
  },
  ...INITIAL_TRANSACTIONS.map((trx) => {
    const prop = INITIAL_PROPERTIES.find((p) => p.id === trx.propertyId);
    const stageObj = STAGES_LIST.find((s) => s.key === trx.currentStage);
    const done = trx.currentStage === "AJB_DISBURSE" || trx.currentStage === "BAST_KUNCI";
    return {
      id: trx.id,
      href: `/transactions/${trx.id}`,
      date: new Date(trx.createdAt).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      title: prop?.title || trx.propertyId,
      location: prop?.location || "Royal Garden Residence",
      category: (trx.id === "trx-88129" ? "Pembelian" : "Penjualan") as "Pembelian" | "Penjualan",
      amount: prop?.price || trx.escrowAmount,
      status: (done ? "Selesai" : "Proses") as "Selesai" | "Proses",
      stageLabel: stageObj?.title || trx.currentStage,
      imageUrl: prop?.imageUrl || INITIAL_PROPERTIES[0].imageUrl,
    };
  }),
];

export default function MemberTransactionsPage() {
  const [filter, setFilter] = useState<TxFilter>("Semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return ROWS.filter((row) => {
      const matchTab = filter === "Semua" || row.category === filter;
      const q = query.trim().toLowerCase();
      const matchSearch =
        !q || row.title.toLowerCase().includes(q) || row.location.toLowerCase().includes(q);
      return matchTab && matchSearch;
    });
  }, [filter, query]);

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Transaksi Saya</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Pantau seluruh riwayat booking unit, pembelian, dan penjualan referral Anda
            </p>
          </div>
          <Link
            href="/catalog"
            className="rk-btn-primary text-white px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto rounded-xl"
          >
            Cari Properti Baru <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </header>

        {/* Filter Tabs + Table Card (Exact match to showcase2/11_Transaksi & designsystem3/06) */}
        <section className="rk-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] self-start">
              {(["Semua", "Pembelian", "Penjualan"] as TxFilter[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    filter === tab
                      ? "bg-[#0091DA] text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari properti atau lokasi..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 pr-4">Tanggal</th>
                  <th className="py-3 px-3">Properti</th>
                  <th className="py-3 px-3">Nilai Transaksi</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F4F9FE] transition-colors">
                    <td className="py-3.5 pr-4 whitespace-nowrap font-medium text-[#64748B]">
                      {row.date}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3 min-w-[210px]">
                        <img
                          src={row.imageUrl}
                          alt={row.title}
                          className="w-12 h-9 rounded-lg object-cover border border-[#DCEBF7] shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-[#0F172A] block truncate">{row.title}</span>
                          <span className="text-[11px] text-[#64748B] block truncate">
                            {row.location} &bull; {row.stageLabel}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap font-extrabold text-[#0F172A] num-tabular">
                      {formatRupiah(row.amount)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          row.status === "Selesai"
                            ? "bg-emerald-50 text-[#16A34A] border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap">
                      <Link
                        href={row.href}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] font-bold transition-colors"
                      >
                        Detail <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#64748B]">
                      Tidak ada transaksi yang sesuai dengan filter saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
