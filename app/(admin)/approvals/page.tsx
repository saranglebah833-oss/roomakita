"use client";

import React, { useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { FourEyesApprovalCard } from "@/components/modules/FourEyesApprovalCard";
import { DocumentVerificationPanel } from "@/components/modules/DocumentVerificationPanel";
import { INITIAL_APPROVALS, getAllSiteplanStats } from "@/lib/data";
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";

export default function ApprovalsPage() {
  const [activeTab, setActiveTab] = useState<"docs" | "foureyes">("docs");
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS);

  const handleApprovalSuccess = (approvalId: string, checkerId: string) => {
    setApprovals((prev) =>
      prev.map((a) =>
        a.id === approvalId
          ? { ...a, checkerId, isApproved: true }
          : a
      )
    );
  };

  const stats = getAllSiteplanStats();

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
    <div className="flex flex-col gap-6 w-full">
      {/* Page Header */}
      <div className="rk-card p-5 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA]">
            Admin Back-Office
          </span>
          <span className="text-xs text-[#64748B]">Verifikasi &amp; Tata Kelola Platform</span>
        </div>
        <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
          Approval &amp; Verifikasi RoomaKita
        </h1>
        <p className="text-xs text-[#64748B]">
          Pusat kendali admin: Verifikasi berkas KPR per tahap dan dual-signoff pengawasan Four-Eyes.
        </p>
      </div>

      {/* Platform Overview Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3">
          <span className="text-[11px] text-[#64748B] font-medium block">Total Proyek</span>
          <span className="text-lg font-extrabold text-[#0F172A] num-tabular">{stats.totalProjects}</span>
        </div>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3">
          <span className="text-[11px] text-[#64748B] font-medium block">Developer</span>
          <span className="text-lg font-extrabold text-[#0F172A] num-tabular">{stats.totalDevelopers}</span>
        </div>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3">
          <span className="text-[11px] text-[#64748B] font-medium block">Total Kavling</span>
          <span className="text-lg font-extrabold text-[#0091DA] num-tabular">{stats.totalKavling}</span>
        </div>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3">
          <span className="text-[11px] text-[#64748B] font-medium block">Kavling Tersedia</span>
          <span className="text-lg font-extrabold text-[#0091DA] num-tabular">{stats.available}</span>
        </div>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3">
          <span className="text-[11px] text-[#64748B] font-medium block">Proses / Dipesan</span>
          <span className="text-lg font-extrabold text-[#0F172A] num-tabular">{stats.reserved}</span>
        </div>
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-3">
          <span className="text-[11px] text-[#64748B] font-medium block">Terjual</span>
          <span className="text-lg font-extrabold text-[#64748B] num-tabular">{stats.sold}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("docs")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${activeTab === "docs"
              ? "bg-[#0091DA] text-white shadow-xs"
              : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
            }`}
        >
          <FileCheck2 className="w-4 h-4" />
          Verifikasi Berkas KPR (8 Tahap)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("foureyes")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-bold transition-all cursor-pointer ${activeTab === "foureyes"
              ? "bg-[#0091DA] text-white shadow-xs"
              : "bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A]"
            }`}
        >
          <ShieldCheck className="w-4 h-4" />
          Dual-Signoff Four-Eyes ({approvals.filter((a) => !a.isApproved).length} Menunggu)
        </button>
      </div>

      {activeTab === "docs" ? (
        <DocumentVerificationPanel transactionId="trx-88129" isAdminMode={true} />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="p-3.5 rounded-lg bg-[#F4F9FE] border border-[#DCEBF7] text-xs text-[#0F172A] flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#0091DA] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-[#0091DA]">
                Standar Tata Kelola & Integritas Data
              </span>
              <p className="text-[#64748B] mt-0.5 leading-relaxed">
                Inisiator berkas (Maker) <strong>tidak dapat</strong> merangkap sebagai Checker pada berkas yang sama. Sistem menolak otorisasi tunggal secara otomatis.
              </p>
            </div>
          </div>

          {/* Approvals Queue */}
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-bold text-[#0F172A] tracking-tight">
              Antrean Approval Aktif ({approvals.filter((a) => !a.isApproved).length} Menunggu)
            </h2>

            <div className="flex flex-col gap-3">
              {approvals.map((approval) => (
                <FourEyesApprovalCard
                  key={approval.id}
                  approval={approval}
                  currentUserId="usr-siti-checker"
                  onApproved={handleApprovalSuccess}
                />
              ))}
            </div>
          </div>

          {/* Historical Audit Trail */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-xs flex flex-col">
            <div className="p-4 border-b border-[#E2E8F0]">
              <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
                Log Audit Tanda Tangan Digital Four-Eyes
              </h3>
            </div>

            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[#475569] uppercase font-semibold text-[11px] border-b border-[#E2E8F0]">
                    <th className="py-2.5 px-4">Ref Transaksi</th>
                    <th className="py-2.5 px-4">Jenis Tindakan</th>
                    <th className="py-2.5 px-4">Maker (Inisiator)</th>
                    <th className="py-2.5 px-4">Checker (Pengawas)</th>
                    <th className="py-2.5 px-4 text-center">Status Kepatuhan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {approvals.map((a) => (
                    <tr key={a.id} className="hover:bg-[#F8FAFC]/70 transition-colors">
                      <td className="py-3 px-4 font-semibold text-[#0F172A]">
                        #{a.transactionId}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#006397]">
                        {a.actionType}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-medium block text-[#0F172A]">{a.makerId}</span>
                        <span className="text-[10px] text-emerald-700 font-semibold">Signed ✓</span>
                      </td>
                      <td className="py-3 px-4">
                        {a.checkerId ? (
                          <div>
                            <span className="font-medium block text-[#0F172A]">{a.checkerId}</span>
                            <span className="text-[10px] text-emerald-700 font-semibold">Verified ✓</span>
                          </div>
                        ) : (
                          <span className="text-amber-800 font-medium bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded text-[10px]">
                            Pending Checker
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {a.isApproved ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-medium text-[11px] border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Sah
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-medium text-[11px] border border-amber-200">
                            <AlertTriangle className="w-3 h-3 text-amber-600" /> Tertahan (Escrow)
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
    </AuthGuard>
  );
}
