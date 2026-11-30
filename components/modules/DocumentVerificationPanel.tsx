"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Eye,
  Check,
  X,
  Upload,
  UserCheck,
  ShieldCheck,
  FileSpreadsheet,
} from "lucide-react";
import {
  StepDocument,
  loadStepDocuments,
  saveStepDocuments,
} from "@/lib/verification";
import { getAuthSession } from "@/lib/auth";

interface Props {
  transactionId?: string;
  isAdminMode?: boolean;
}

export function DocumentVerificationPanel({
  transactionId = "trx-88129",
  isAdminMode = true,
}: Props) {
  const [docs, setDocs] = useState<StepDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<StepDocument | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [filterStep, setFilterStep] = useState<number | "all">("all");
  const session = getAuthSession();

  useEffect(() => {
    setDocs(loadStepDocuments());
    const onDocsChanged = () => setDocs(loadStepDocuments());
    window.addEventListener("step-docs-changed", onDocsChanged);
    return () => window.removeEventListener("step-docs-changed", onDocsChanged);
  }, []);

  const handleVerify = (docId: string, approved: boolean) => {
    const nextStatus = approved ? "VERIFIED" : "REVISION";
    const updated = docs.map((d) =>
      d.id === docId
        ? {
            ...d,
            status: nextStatus as "VERIFIED" | "REVISION",
            verifiedBy: `${session?.fullName || "Admin"} (${session?.role || "ADMIN"})`,
            verifiedAt: new Date().toISOString(),
            adminNotes: adminNotes || (approved ? "Dokumen diverifikasi sah & memenuhi syarat." : "Dokumen belum lengkap / perlu perbaikan."),
          }
        : d
    );
    setDocs(updated);
    saveStepDocuments(updated);
    setSelectedDoc(null);
    setAdminNotes("");
  };

  const handleFileUpload = (docId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      const updated = docs.map((d) =>
        d.id === docId
          ? {
              ...d,
              fileUrl: url,
              fileName: file.name,
              uploadedAt: new Date().toISOString(),
              uploadedBy: `${session?.fullName || "User"} (${session?.role || "USER"})`,
              status: "PENDING" as const,
              adminNotes: "Dokumen baru diunggah, menunggu verifikasi.",
            }
          : d
      );
      setDocs(updated);
      saveStepDocuments(updated);
    };
    reader.readAsDataURL(file);
  };

  const filteredDocs = filterStep === "all" ? docs : docs.filter((d) => d.stepNumber === filterStep);
  const pendingCount = docs.filter((d) => d.status === "PENDING").length;
  const verifiedCount = docs.filter((d) => d.status === "VERIFIED").length;

  return (
    <div className="bg-white rounded-lg border border-[#E2E8F0] shadow-xs flex flex-col gap-4 p-5">
      {/* Top Header Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200">
              Verifikasi Dokumen KPR 8 Tahap
            </span>
            <span className="text-xs text-[#64748B]">Ref: #{transactionId}</span>
          </div>
          <h3 className="text-sm font-bold text-[#0F172A] tracking-tight">
            Pemeriksaan & Pengesahan Dokumen Step-by-Step
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold">
            {pendingCount} Menunggu Verifikasi
          </span>
          <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
            {verifiedCount} Terverifikasi Sah
          </span>
        </div>
      </div>

      {/* Filter by Step */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <span className="text-[#64748B] text-[11px] font-bold shrink-0">Filter Tahap:</span>
        <button
          type="button"
          onClick={() => setFilterStep("all")}
          className={`px-2.5 py-1 rounded text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
            filterStep === "all" ? "bg-[#0F172A] text-white border-[#0F172A]" : "bg-white text-[#64748B] border-[#E2E8F0]"
          }`}
        >
          Semua Tahap (1-8)
        </button>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilterStep(s)}
            className={`px-2 py-1 rounded text-[11px] font-bold border transition-colors cursor-pointer shrink-0 ${
              filterStep === s ? "bg-[#0099E5] text-white border-[#0099E5]" : "bg-white text-[#64748B] border-[#E2E8F0]"
            }`}
          >
            Tahap {s}
          </button>
        ))}
      </div>

      {/* Document List */}
      <div className="flex flex-col gap-2.5">
        {filteredDocs.map((doc) => {
          const isPending = doc.status === "PENDING";
          const isVerified = doc.status === "VERIFIED";

          return (
            <div
              key={doc.id}
              className={`p-3.5 rounded-lg border transition-all flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                isPending
                  ? "bg-amber-50/50 border-amber-200"
                  : isVerified
                  ? "bg-[#F8FAFC] border-[#E2E8F0]"
                  : "bg-red-50/40 border-red-200"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 text-xs font-bold ${
                  isVerified ? "bg-emerald-100 text-emerald-800" : isPending ? "bg-amber-100 text-amber-800" : "bg-red-100 text-red-800"
                }`}>
                  {doc.stepNumber}
                </div>

                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-[#0F172A]">{doc.docTitle}</span>
                    <span className={`text-[10px] font-black px-1.5 py-0.2 rounded border uppercase ${
                      isVerified
                        ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                        : isPending
                        ? "bg-amber-100 text-amber-800 border-amber-300"
                        : "bg-red-100 text-red-800 border-red-300"
                    }`}>
                      {isVerified ? "Terverifikasi" : isPending ? "Menunggu Verifikasi" : "Perlu Revisi"}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#64748B]">
                    Tahap: <strong className="text-[#0F172A]">{doc.stageTitle}</strong> &bull; Berkas: {doc.fileName} &bull; Diunggah oleh: {doc.uploadedBy}
                  </p>

                  {doc.adminNotes && (
                    <p className="text-[11px] text-[#475569] italic mt-0.5 bg-white/70 p-1 rounded border border-[#E2E8F0]/80">
                      Catatan: &ldquo;{doc.adminNotes}&rdquo; {doc.verifiedBy && <span className="font-semibold text-slate-700">({doc.verifiedBy})</span>}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                {/* View Document Button */}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDoc(doc);
                    setAdminNotes(doc.adminNotes || "");
                  }}
                  className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#0F172A] text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Eye className="w-3.5 h-3.5 text-[#0099E5]" />
                  Lihat Dokumen
                </button>

                {/* Upload Re-file */}
                <label className="p-1.5 rounded-md bg-white hover:bg-slate-50 border border-[#CBD5E1] text-[#64748B] hover:text-[#0F172A] cursor-pointer" title="Unggah / Timpa Berkas">
                  <Upload className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(doc.id, e.target.files[0])}
                  />
                </label>
              </div>
            </div>
          );
        })}
      </div>

      {/* Document Preview & Verification Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#E2E8F0] shadow-2xl flex flex-col">
            {/* Modal Header */}
            <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between sticky top-0 bg-white z-10">
              <div>
                <span className="text-[10px] font-bold text-[#0099E5] uppercase tracking-wider block">
                  Tahap {selectedDoc.stepNumber}: {selectedDoc.stageTitle}
                </span>
                <h4 className="text-sm font-bold text-[#0F172A]">{selectedDoc.docTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDoc(null)}
                className="p-1.5 rounded hover:bg-slate-100 text-[#64748B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Document Image Viewer */}
            <div className="p-4 bg-[#F8FAFC] flex flex-col items-center justify-center border-b border-[#E2E8F0]">
              <div className="relative max-h-80 w-full rounded overflow-hidden border border-[#CBD5E1] bg-white flex items-center justify-center">
                <img
                  src={selectedDoc.fileUrl}
                  alt={selectedDoc.docTitle}
                  className="max-h-80 w-auto object-contain"
                />
              </div>
              <span className="text-[11px] text-[#64748B] mt-2">
                Nama File: {selectedDoc.fileName} &bull; Pengunggah: {selectedDoc.uploadedBy}
              </span>
            </div>

            {/* Admin Verification Controls */}
            <div className="p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-[#0F172A]">
                  Catatan Evaluasi Verifikator (Admin):
                </label>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Tuliskan catatan verifikasi atau alasan bila meminta revisi dokumen..."
                  rows={2}
                  className="w-full text-xs border border-[#CBD5E1] rounded p-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
                />
              </div>

              {/* Step Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => handleVerify(selectedDoc.id, false)}
                  className="px-3.5 py-2 rounded-md bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Minta Revisi Dokumen
                </button>
                <button
                  type="button"
                  onClick={() => handleVerify(selectedDoc.id, true)}
                  className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Setujui & Verifikasi Tahap Ini
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

