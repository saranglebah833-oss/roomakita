"use client";

import React from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { INITIAL_LEDGER_ENTRIES } from "@/lib/data";
import { formatRupiah, formatDateTime } from "@/lib/format";
import {
  Download,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";

export default function CoreTaxReportingPage() {
  const taxEntries = INITIAL_LEDGER_ENTRIES.filter((e) => e.taxDeduction > 0);
  const totalTaxWithheld = taxEntries.reduce((sum, e) => sum + e.taxDeduction, 0);
  const totalGrossIncome = taxEntries.reduce((sum, e) => sum + e.amountGross, 0);

  const exportCoreTaxCsv = () => {
    const headers = "No_Bukti_Potong,Masa_Pajak,Tahun_Pajak,NPWP_Pemotong,Nama_Penerima,NPWP_Penerima,Kode_Objek_Pajak,Jumlah_Bruto,Tarif_Persen,PPh_Dipotong\n";
    const rows = taxEntries
      .map(
        (e, idx) =>
          `"BUPOT-2025-${idx + 1}","06","2025","01.000.000.0-000.000","${e.description}","92.819.340.1-412.000","21-100-01",${e.amountGross},2.5,${e.taxDeduction}`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `coretax-pph21-saloka-export.csv`;
    a.click();
  };

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
    <div className="flex flex-col gap-6 w-full">
      <div className="rk-card p-5 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA]">
            Komisi &amp; Ledger
          </span>
          <span className="text-xs text-[#64748B]">Integrasi Perpajakan DJP CoreTax</span>
        </div>
        <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
          Komisi, Ledger &amp; Pajak PPh 21 RoomaKita
        </h1>
        <p className="text-xs text-[#64748B]">
          Sistem pembukuan otomatis bukti potong PPh 21 (2.5% pemegang NPWP / 3% non-NPWP) sesuai format interoperabilitas CoreTax DJP.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs">
          <span className="text-xs text-[#64748B]">Total PPh 21 Terpotong</span>
          <div className="text-2xl font-extrabold text-rose-600 num-tabular tracking-tight mt-1">
            {formatRupiah(totalTaxWithheld)}
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">Tersimpan di Escrow Pajak</span>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs">
          <span className="text-xs text-[#64748B]">Total Penghasilan Bruto Agen</span>
          <div className="text-2xl font-extrabold text-[#0F172A] num-tabular tracking-tight mt-1">
            {formatRupiah(totalGrossIncome)}
          </div>
          <span className="text-[11px] text-[#64748B] mt-1 block">Basis Objek Pajak Pasal 21</span>
        </div>

        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs">
          <span className="text-xs text-[#64748B]">Kepatuhan e-Bupot 21</span>
          <div className="text-2xl font-extrabold text-emerald-600 num-tabular tracking-tight mt-1">
            100%
          </div>
          <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
            Sinkron Real-time
          </span>
        </div>
      </div>

      {/* Table of Tax Withholding */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="p-5 border-b border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
              Daftar Bukti Potong PPh 21 Masa Berjalan
            </h3>
            <p className="text-xs text-[#64748B] mt-0.5">
              Interoperabel dengan skema CSV CoreTax DJP 2025/2026.
            </p>
          </div>

          <button
            onClick={exportCoreTaxCsv}
            type="button"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md rk-btn-primary text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Ekspor Format CoreTax CSV
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0] font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">No. Bukti Potong</th>
                <th className="py-3 px-4">Tanggal Potong</th>
                <th className="py-3 px-4">Uraian Komisi</th>
                <th className="py-3 px-4 text-right">Penghasilan Bruto</th>
                <th className="py-3 px-4 text-right">Tarif</th>
                <th className="py-3 px-4 text-right">PPh 21 Dipotong</th>
                <th className="py-3 px-4 text-center">Status Bupot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {taxEntries.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3 px-4 font-mono text-[11px] font-bold text-[#0F172A]">
                    BUPOT-2025-00{idx + 1}
                  </td>
                  <td className="py-3 px-4 text-[#64748B]">
                    {formatDateTime(row.createdAt)}
                  </td>
                  <td className="py-3 px-4 font-medium text-[#0F172A]">
                    {row.description}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-[#0F172A] num-tabular">
                    {formatRupiah(row.amountGross)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-[#0091DA] num-tabular">
                    2.5%
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-rose-600 num-tabular">
                    -{formatRupiah(row.taxDeduction)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-semibold text-[11px]">
                      <CheckCircle2 className="w-3 h-3 text-[#10B981]" /> e-Bupot Terbit
                    </span>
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
