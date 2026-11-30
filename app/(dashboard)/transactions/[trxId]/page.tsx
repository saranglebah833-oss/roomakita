import React from "react";
import Link from "next/link";
import { StageStepper } from "@/components/modules/StageStepper";
import { DocumentVerificationPanel } from "@/components/modules/DocumentVerificationPanel";
import { INITIAL_TRANSACTIONS, INITIAL_PROPERTIES, INITIAL_USERS, STAGES_LIST } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import {
  ShieldCheck,
  CheckCircle2,
  ArrowLeft,
  Download,
  PhoneCall,
} from "lucide-react";

export function generateStaticParams() {
  return INITIAL_TRANSACTIONS.map((t) => ({ trxId: t.id }));
}

export default async function TransactionDetailPage({
  params,
}: {
  params: Promise<{ trxId: string }>;
}) {
  const resolved = await params;
  const trxId = resolved?.trxId || "trx-88129";
  const transaction =
    INITIAL_TRANSACTIONS.find((t) => t.id === trxId) || INITIAL_TRANSACTIONS[0];
  const property =
    INITIAL_PROPERTIES.find((p) => p.id === transaction.propertyId) ||
    INITIAL_PROPERTIES[0];
  const buyer =
    INITIAL_USERS.find((u) => u.id === transaction.buyerId) || INITIAL_USERS[1];

  const currentStageInfo =
    STAGES_LIST.find((s) => s.key === transaction.currentStage) || STAGES_LIST[3];

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Link href="/dashboard" className="hover:text-[#0F172A] flex items-center gap-1 font-medium">
            <ArrowLeft className="w-3.5 h-3.5" />
            Dashboard
          </Link>
          <span>/</span>
          <span className="text-[#0F172A] font-semibold">Transaksi #{transaction.id}</span>
        </div>

        <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#F8FAFC] text-[#006397] border border-[#E2E8F0]">
          Status: {currentStageInfo.title} ({currentStageInfo.stepNumber}/8)
        </span>
      </div>

      {/* Transaction Top Summary Card */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#0099E5] text-white">
              {property.certificateType}
            </span>
            <span className="text-xs text-[#64748B]">
              Ref: {transaction.id}
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0F172A] tracking-tight">
            {property.title}
          </h1>
          <p className="text-xs text-[#64748B] mt-1">
            Developer: {property.developer} • Pembeli: <strong>{buyer.fullName}</strong> ({buyer.salokaId})
          </p>
        </div>

        <div className="flex flex-col items-start md:items-end bg-[#F8FAFC] p-3.5 rounded-md border border-[#E2E8F0]">
          <span className="text-xs text-[#64748B]">Nilai Escrow Tersimpan</span>
          <span className="text-2xl font-bold text-[#0099E5] num-tabular tracking-tight">
            {formatRupiah(transaction.escrowAmount)}
          </span>
          <span className="text-[11px] text-emerald-700 font-medium mt-0.5">
            Booking Fee Rp 300.000 Terverifikasi Lunas
          </span>
        </div>
      </div>

      {/* Visual 8-Stage Stepper Module */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs">
        <StageStepper
          currentStage={transaction.currentStage}
          transactionId={transaction.id}
          isInteractive={true}
        />
      </div>

      {/* Step-by-Step KPR Document Verification & Upload (Interactive) */}
      <DocumentVerificationPanel
        transactionId={transaction.id}
        isAdminMode={false}
      />

      {/* Bank & Appraisal Notes */}
      <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
              Pembaruan dari Tim Analis KPR
            </h3>
            <span className="text-[11px] font-semibold bg-[#F1F5F9] text-[#006397] px-2 py-0.5 rounded border border-[#E2E8F0]">
              Bank Mandiri
            </span>
          </div>

          <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] leading-relaxed">
            <span className="font-bold block text-[#006397] mb-1">Catatan Analis Kredit:</span>
            Appraisal fisik unit Kavling B3-12 telah rampung 100%. Plafon KPR disetujui sebesar Rp 405.000.000 dengan tenor 15 tahun (suku bunga 5.5% fixed). Surat Penegasan Persetujuan Penyediaan Kredit (SP3K) siap ditandatangani.
          </div>

          <div className="flex flex-col gap-1.5 text-xs text-[#64748B]">
            <div className="flex justify-between">
              <span>Sales Officer Bank</span>
              <span className="font-semibold text-[#0F172A]">Bambang Irawan (Mandiri KPR)</span>
            </div>
            <div className="flex justify-between">
              <span>Notaris Rekanan</span>
              <span className="font-semibold text-[#0F172A]">Kantor Notaris & PPAT R. Hartono, SH</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0]">
          <button
            type="button"
            className="flex-1 py-2 rounded-md bg-[#0099E5] hover:bg-[#0084C7] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            Hubungi Sales Officer
          </button>
          <Link
            href="/approvals"
            className="flex-1 py-2 rounded-md border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] text-center transition-colors"
          >
            Four-Eyes Signoff
          </Link>
        </div>
      </div>
    </div>
  );
}
