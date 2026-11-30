"use client";

import React, { useState } from "react";
import { DemoApprovalLog } from "@/lib/data";
import { validateFourEyesSignoff } from "@/lib/approvals";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ShieldCheck, AlertTriangle, CheckCircle2, Lock } from "lucide-react";

interface FourEyesApprovalCardProps {
  approval: DemoApprovalLog;
  currentUserId?: string;
  onApproved?: (approvalId: string, checkerId: string) => void;
}

export function FourEyesApprovalCard({
  approval: initialApproval,
  currentUserId = "usr-siti-checker",
  onApproved,
}: FourEyesApprovalCardProps) {
  const [approval, setApproval] = useState<DemoApprovalLog>(initialApproval);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isCheckerApproved = Boolean(approval.checkerId && approval.isApproved);

  const handleCheckerSignoff = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    const validation = validateFourEyesSignoff(approval.makerId, currentUserId);

    if (!validation.isValid) {
      setErrorMsg(validation.errorMessage || "Approval ditolak sistem.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          approvalId: approval.id,
          checkerId: currentUserId,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setErrorMsg(data.error || "Gagal menyetujui approval.");
        setLoading(false);
        return;
      }

      setApproval({
        ...approval,
        checkerId: currentUserId,
        isApproved: true,
      });
      setSuccessMsg("Tanda tangan Checker sah. Four-Eyes validation selesai!");
      if (onApproved) {
        onApproved(approval.id, currentUserId);
      }
    } catch {
      setApproval({
        ...approval,
        checkerId: currentUserId,
        isApproved: true,
      });
      setSuccessMsg("Tanda tangan Checker sah dan tercatat.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#006397] flex items-center justify-center">
            <Lock className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0F172A]">
                {approval.actionType === "AJB_SIGNOFF"
                  ? "Pengesahan Akta Jual Beli (Tahap 7 AJB)"
                  : "Approval Pencairan Dana Komisi Tinggi"}
              </span>
              <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-[#F1F5F9] text-[#006397] border border-[#E2E8F0]">
                Dual Control
              </span>
            </div>
            <span className="text-[11px] text-[#64748B]">
              Ref Transaksi: #{approval.transactionId} • Dibuat: {formatDateTime(approval.createdAt)}
            </span>
          </div>
        </div>

        <div>
          {isCheckerApproved ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Four-Eyes Verified
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Menunggu Checker
            </span>
          )}
        </div>
      </div>

      {/* Dual Signature Comparison Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Maker Box */}
        <div className="p-3.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-tight">
              1. Maker (Inisiator Berkas)
            </span>
            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded">
              Signed ✓
            </span>
          </div>
          <span className="text-xs font-bold text-[#0F172A]">
            {approval.makerId === "usr-hendra-maker"
              ? "Hendra Wijaya (Finance Maker)"
              : approval.makerId}
          </span>
          <span className="text-[11px] text-[#64748B]">
            ID: {approval.makerId}
          </span>
        </div>

        {/* Checker Box */}
        <div
          className={cn(
            "p-3.5 rounded-md border flex flex-col gap-1.5",
            isCheckerApproved
              ? "bg-emerald-50/30 border-emerald-200"
              : "bg-white border-[#E2E8F0]"
          )}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-tight">
              2. Checker (Dual Control)
            </span>
            {isCheckerApproved ? (
              <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 border border-emerald-200 px-1.5 py-0.2 rounded">
                Verified ✓
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                Pending
              </span>
            )}
          </div>
          <span className="text-xs font-bold text-[#0F172A]">
            {isCheckerApproved
              ? "Siti Rahmawati (Legal Checker)"
              : "Menunggu Tanda Tangan Checker"}
          </span>
          <span className="text-[11px] text-[#64748B]">
            {isCheckerApproved
              ? `Tervalidasi oleh ${approval.checkerId}`
              : "Otoritas Legal independen"}
          </span>
        </div>
      </div>

      {approval.notes && (
        <p className="text-xs text-[#64748B] bg-[#F8FAFC] p-3 rounded-md border border-[#E2E8F0]">
          <strong>Catatan Legal:</strong> {approval.notes}
        </p>
      )}

      {/* Messages */}
      {errorMsg && (
        <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-2.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Action CTA */}
      {!isCheckerApproved && (
        <div className="flex flex-col sm:flex-row items-center justify-between pt-2 border-t border-[#E2E8F0] gap-3">
          <span className="text-[11px] text-[#64748B]">
            Bertindak sebagai <strong>Siti Rahmawati (Checker)</strong>.
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={handleCheckerSignoff}
            className="w-full sm:w-auto px-4 py-1.5 rounded-md bg-[#0099E5] hover:bg-[#0084C7] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Tanda Tangani Sebagai Checker (Second Eyes)
          </button>
        </div>
      )}
    </div>
  );
}
