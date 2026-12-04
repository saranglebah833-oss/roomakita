"use client";

import React, { useMemo, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { INITIAL_USERS } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { Award, CheckCircle2, Search, ShieldAlert, X } from "lucide-react";

interface MemberRow {
  id: string;
  fullName: string;
  email: string;
  tier: string;
  kycStatus: "Terverifikasi" | "Menunggu";
  status: "Aktif" | "Nonaktif";
  walletBalance: number;
}

const INITIAL_MEMBER_ROWS: MemberRow[] = [
  {
    id: "m-andi",
    fullName: "Andi Pratama",
    email: "andi.pratama@email.com",
    tier: "Member Gold",
    kycStatus: "Terverifikasi",
    status: "Aktif",
    walletBalance: 70_000_000,
  },
  ...INITIAL_USERS.filter((u) => u.role === "USER").map((u, idx) => ({
    id: u.id,
    fullName: u.fullName,
    email: `${u.salokaId}@email.com`,
    tier: idx % 2 === 0 ? "Agency Gold" : "Member Reguler",
    kycStatus: (u.nik ? "Terverifikasi" : "Menunggu") as "Terverifikasi" | "Menunggu",
    status: "Aktif" as const,
    walletBalance: u.walletBalance,
  })),
];

export default function AdminManajemenMemberPage() {
  const { showToast } = useFavoriteModal();
  const [members, setMembers] = useState<MemberRow[]>(INITIAL_MEMBER_ROWS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Nonaktif">("Semua");
  const [selected, setSelected] = useState<MemberRow | null>(null);

  const filtered = useMemo(() => {
    return members.filter((m) => {
      const matchStatus = statusFilter === "Semua" || m.status === statusFilter;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q || m.fullName.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
      return matchStatus && matchQ;
    });
  }, [members, query, statusFilter]);

  const toggleStatus = (id: string) => {
    setMembers((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, status: m.status === "Aktif" ? "Nonaktif" : "Aktif" } : m
      )
    );
    showToast("Berhasil!", "Status keanggotaan member berhasil diperbarui.");
  };

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Manajemen Member
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Pantau akun affiliate, verifikasi e-KYC, dan saldo komisi terdaftar
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-full bg-[#E6F5FC] text-[#0091DA] text-xs font-bold border border-[#B3E2FA] self-start sm:self-auto">
            Total Platform: 12.5K Member
          </span>
        </header>

        <section className="rk-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] self-start">
              {(["Semua", "Aktif", "Nonaktif"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    statusFilter === tab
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
                placeholder="Cari nama atau email member..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                  <th className="py-3 pr-4">Nama Member</th>
                  <th className="py-3 px-3">Tier</th>
                  <th className="py-3 px-3">e-KYC</th>
                  <th className="py-3 px-3">Akumulasi Komisi</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-xs">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#F4F9FE]">
                    <td className="py-3.5 pr-4">
                      <span className="font-bold text-[#0F172A] block">{m.fullName}</span>
                      <span className="text-[11px] text-[#64748B]">{m.email}</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                        <Award className="w-3.5 h-3.5 text-amber-500" /> {m.tier}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          m.kycStatus === "Terverifikasi" ? "text-[#16A34A]" : "text-amber-600"
                        }`}
                      >
                        {m.kycStatus === "Terverifikasi" ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <ShieldAlert className="w-3.5 h-3.5" />
                        )}
                        {m.kycStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-[#0F172A] num-tabular">
                      {formatRupiah(m.walletBalance)}
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          m.status === "Aktif"
                            ? "bg-emerald-50 text-[#16A34A] border-emerald-200"
                            : "bg-slate-100 text-slate-600 border-slate-200"
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3.5 pl-3 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => setSelected(m)}
                        className="px-3 py-1.5 rounded-lg bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] font-bold cursor-pointer"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(m.id)}
                        className="px-3 py-1.5 rounded-lg border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-[#0F172A] font-bold cursor-pointer"
                      >
                        {m.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {selected && (
          <div className="rk-card p-5 border-2 border-[#B3E2FA] space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-[#0F172A]">
                Detail Member: {selected.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#64748B]">
              Email: {selected.email} &bull; Tier: {selected.tier} &bull; Saldo:{" "}
              <strong className="text-[#0F172A]">{formatRupiah(selected.walletBalance)}</strong>
            </p>
          </div>
        )}
      </div>
    </AuthGuard>
  );
}
