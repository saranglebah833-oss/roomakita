"use client";

import React, { useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { LedgerTable } from "@/components/modules/LedgerTable";
import { INITIAL_USERS, INITIAL_LEDGER_ENTRIES } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { ArrowDownToLine, CheckCircle2 } from "lucide-react";

type FilterTab = "Semua" | "Terkonfirmasi" | "Pending" | "Dibayarkan";

const COMMISSION_HISTORY = [
  { tanggal: "20 Nov 2025", transaksi: "Rumah Tipe 36", jumlah: 2_500_000, status: "Terkonfirmasi" as const },
  { tanggal: "15 Nov 2025", transaksi: "Rumah Modern", jumlah: 3_000_000, status: "Pending" as const },
  { tanggal: "10 Nov 2025", transaksi: "Kavling A12", jumlah: 1_750_000, status: "Dibayarkan" as const },
];

export default function WalletPage() {
  const user = INITIAL_USERS[0];
  const [withdrawAmount, setWithdrawAmount] = useState<string>("5000000");
  const [withdrawSuccess, setWithdrawSuccess] = useState<string | null>(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [activeTab, setActiveTab] = useState<FilterTab>("Semua");

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setIsWithdrawing(true);
    setTimeout(() => {
      setIsWithdrawing(false);
      setWithdrawSuccess(
        `Permintaan penarikan ${formatRupiah(Number(withdrawAmount))} ke Rekening BCA •••• 8291 berhasil diajukan!`
      );
    }, 500);
  };

  const filteredHistory = COMMISSION_HISTORY.filter(
    (item) => activeTab === "Semua" || item.status === activeTab
  );

  const badgeStyle = (status: "Terkonfirmasi" | "Pending" | "Dibayarkan") => {
    if (status === "Terkonfirmasi") return "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]";
    if (status === "Pending") return "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]";
    return "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]";
  };

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="flex flex-col gap-5 w-full max-w-[1200px]">
        {/* Header (Exact match to showcase2/09_Komisi & designsystem3/04) */}
        <header>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Riwayat Komisi Anda
          </h1>
          <p className="text-xs md:text-sm text-[#64748B] mt-0.5">
            Pantau seluruh komisi yang Anda peroleh
          </p>
        </header>

        {/* Chart Card: Perkembangan Komisi Rp70.000.000 */}
        <section className="rk-card p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-[#64748B] block">Akumulasi Komisi</span>
              <span className="text-2xl md:text-3xl font-extrabold text-[#0F172A] num-tabular">
                Rp70.000.000
              </span>
            </div>
            <span className="self-start px-3 py-1 rounded-full bg-[#E6F5FC] text-[#0091DA] text-xs font-bold">
              Jul – Des 2025
            </span>
          </div>

          <div className="h-36 w-full bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl p-3 flex items-end">
            <svg viewBox="0 0 600 110" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="komisiArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0091DA" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#0091DA" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <polygon
                points="20,90 128,74 236,64 344,50 452,32 580,14 580,104 20,104"
                fill="url(#komisiArea)"
              />
              <polyline
                fill="none"
                stroke="#0091DA"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="20,90 128,74 236,64 344,50 452,32 580,14"
              />
              {[
                [20, 90],
                [128, 74],
                [236, 64],
                [344, 50],
                [452, 32],
                [580, 14],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="4.5" fill="#FFFFFF" stroke="#0091DA" strokeWidth="2.5" />
              ))}
            </svg>
          </div>
          <div className="flex justify-between px-4 text-[11px] font-bold text-[#64748B]">
            {["Jul", "Agu", "Sep", "Okt", "Nov", "Des"].map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </section>

        {/* Pill Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(["Semua", "Terkonfirmasi", "Pending", "Dibayarkan"] as FilterTab[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                activeTab === tab
                  ? "rk-btn-primary text-white shadow-xs"
                  : "bg-white text-[#64748B] border border-[#DCEBF7] hover:border-[#0091DA] hover:text-[#0091DA]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Commission Table */}
        <div className="rk-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F9FE] text-[#64748B] font-bold border-b border-[#DCEBF7]">
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Transaksi</th>
                  <th className="py-3 px-4">Jumlah</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F5FC]">
                {filteredHistory.map((row, idx) => (
                  <tr key={idx} className="hover:bg-[#F4F9FE]/60">
                    <td className="py-3.5 px-4 font-medium text-[#64748B]">{row.tanggal}</td>
                    <td className="py-3.5 px-4 font-bold text-[#0F172A]">{row.transaksi}</td>
                    <td className="py-3.5 px-4 font-extrabold text-[#0F172A] num-tabular">
                      {formatRupiah(row.jumlah)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${badgeStyle(
                          row.status
                        )}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Withdrawal Form + LedgerTable */}
        <div className="rk-card p-5 flex flex-col gap-3.5">
          <h3 className="text-sm font-extrabold text-[#0F172A]">
            Tarik Saldo Komisi ke Rekening Terdaftar
          </h3>

          {withdrawSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              {withdrawSuccess}
            </div>
          )}

          <form onSubmit={handleWithdraw} className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#0F172A]">Nominal Penarikan (Rp)</label>
              <input
                type="number"
                step={500000}
                max={user.walletBalance}
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3 py-2 text-[#0F172A] font-bold focus:outline-none focus:border-[#0091DA] num-tabular"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-[#0F172A]">Rekening Tujuan</label>
              <input
                type="text"
                readOnly
                value="Bank Central Asia (BCA) - 8291002931"
                className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3 py-2 text-[#64748B]"
              />
            </div>

            <button
              type="submit"
              disabled={isWithdrawing}
              className="py-2.5 px-5 rounded-xl rk-btn-primary text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowDownToLine className="w-3.5 h-3.5" />
              {isWithdrawing ? "Memproses..." : "Ajukan Penarikan"}
            </button>
          </form>
        </div>

        <LedgerTable entries={INITIAL_LEDGER_ENTRIES} userNpwp={user.npwp} />
      </div>
    </AuthGuard>
  );
}
