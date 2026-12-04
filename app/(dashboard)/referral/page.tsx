"use client";

import React, { useState, useEffect } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { ReferralTreeVisualizer } from "@/components/modules/ReferralTreeVisualizer";
import { getAuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import { User, Users } from "lucide-react";

export default function ReferralNetworkPage() {
  const [memberName, setMemberName] = useState("Andi Pratama");

  useEffect(() => {
    const s = getAuthSession();
    if (s?.fullName) setMemberName(s.fullName);
  }, []);

  const downlineMembers = [
    { name: "Budi Santoso", id: "RMK-MB-1002", level: 1, role: "Agency Partner", closings: 4, commissionGross: 14200000, npwp: true },
    { name: "Dina Safitri", id: "RMK-MB-1015", level: 2, role: "Member Konsumen", closings: 2, commissionGross: 7800000, npwp: true },
    { name: "Andi Prasetyo", id: "RMK-MB-1029", level: 2, role: "Member Konsumen", closings: 1, commissionGross: 3900000, npwp: false },
    { name: "Reza Rahardian", id: "RMK-MB-1044", level: 3, role: "Mitra Mandiri", closings: 2, commissionGross: 3450000, npwp: true },
    { name: "Anisa Permata", id: "RMK-MB-1081", level: 4, role: "Member Konsumen", closings: 1, commissionGross: 1150000, npwp: true },
    { name: "Eko Purwanto", id: "RMK-MB-1099", level: 5, role: "Member Konsumen", closings: 1, commissionGross: 850000, npwp: false },
  ];

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="flex flex-col gap-5 w-full max-w-[1200px]">
        {/* Header (Exact match to showcase2/10_Team-Network & designsystem3/05) */}
        <header>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Jaringan Tim Anda
          </h1>
          <p className="text-xs md:text-sm text-[#64748B] mt-0.5">
            Bangun jaringan dan tingkatkan penghasilan
          </p>
        </header>

        {/* Top Centered Org Tree */}
        <section className="rk-card p-6 md:p-8 flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#E6F5FC] border border-[#B3E2FA] shadow-xs">
            <div className="w-10 h-10 rounded-full rk-btn-primary text-white flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <span className="text-sm font-extrabold text-[#0F172A] block">
                Anda ({memberName})
              </span>
              <span className="text-[11px] font-semibold text-[#0091DA]">(Member Gold)</span>
            </div>
          </div>

          <div className="w-px h-6 bg-[#7DD3FC]" />
          <div className="w-full max-w-2xl h-px bg-[#7DD3FC]" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-3xl">
            {[
              { lvl: "Level 1", count: "12 Member", tint: "bg-[#E6F5FC] text-[#0091DA]" },
              { lvl: "Level 2", count: "48 Member", tint: "bg-emerald-50 text-[#16A34A]" },
              { lvl: "Level 3", count: "68 Member", tint: "bg-[#E6F5FC] text-[#0091DA]" },
            ].map((item) => (
              <div
                key={item.lvl}
                className="p-4 rounded-2xl bg-[#F4F9FE] border border-[#DCEBF7] flex flex-col items-center text-center gap-1.5"
              >
                <div className={`w-9 h-9 rounded-full ${item.tint} flex items-center justify-center`}>
                  <Users className="w-4 h-4" />
                </div>
                <span className="text-sm font-extrabold text-[#0F172A]">{item.lvl}</span>
                <span className="text-xs font-bold text-[#64748B]">{item.count}</span>
              </div>
            ))}
          </div>
        </section>

        <ReferralTreeVisualizer />

        {/* Member Table */}
        <div className="rk-card overflow-hidden flex flex-col">
          <div className="p-5 border-b border-[#DCEBF7]">
            <h3 className="text-sm font-extrabold text-[#0F172A]">
              Daftar Mitra Dalam Jaringan (128 Member)
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Mitra aktif dalam skema distribusi pool 2% hingga 5 level.
            </p>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F4F9FE] text-[#64748B] uppercase font-bold text-[11px] border-b border-[#DCEBF7]">
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Nama Mitra &amp; ID</th>
                  <th className="py-3 px-4">Peran</th>
                  <th className="py-3 px-4">Pajak (PPh21)</th>
                  <th className="py-3 px-4 text-center">Closing</th>
                  <th className="py-3 px-4 text-right">Akumulasi Komisi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6F5FC]">
                {downlineMembers.map((m, idx) => (
                  <tr key={idx} className="hover:bg-[#F4F9FE]/60 transition-colors">
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F5FC] text-[#0091DA]">
                        Level {m.level}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#0F172A] block">{m.name}</span>
                      <span className="text-[11px] text-[#64748B]">{m.id}</span>
                    </td>
                    <td className="py-3 px-4 text-[#64748B]">{m.role}</td>
                    <td className="py-3 px-4">
                      {m.npwp ? (
                        <span className="text-emerald-800 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full text-[11px]">
                          PPh 2.5% (NPWP)
                        </span>
                      ) : (
                        <span className="text-amber-800 font-semibold bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full text-[11px]">
                          PPh 3.0% (Non-NPWP)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center font-bold text-[#0F172A] num-tabular">
                      {m.closings} Unit
                    </td>
                    <td className="py-3 px-4 text-right font-extrabold text-[#0091DA] num-tabular">
                      {formatRupiah(m.commissionGross)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
