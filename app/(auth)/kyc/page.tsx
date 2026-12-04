"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { getAuthSession } from "@/lib/auth";
import {
  CheckCircle2,
  FileCheck,
  Camera,
  Check,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

export default function KycPage() {
  const [nik, setNik] = useState("3271012903920001");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [npwp, setNpwp] = useState("92.819.340.1-412.000");
  const [hasNpwp, setHasNpwp] = useState(true);
  const [status, setStatus] = useState<"IDLE" | "VERIFIED">("VERIFIED");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const s = getAuthSession();
    if (s) {
      setFullName(s.fullName);
      setEmail(s.email);
    }
  }, []);

  const handleKycSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("VERIFIED");
    setFeedback("Perubahan profil, e-KYC & NPWP berhasil disimpan.");
  };

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />

      <main className="w-full max-w-3xl mx-auto px-4 md:px-6 py-8 flex flex-col gap-5 flex-1">
        <div className="rk-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#0091DA] text-white font-extrabold text-base flex items-center justify-center shrink-0">
              {(fullName || "RM").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-extrabold text-[#0F172A] tracking-tight">
                Profil, Pengaturan &amp; e-KYC
              </h1>
              <p className="text-xs text-[#64748B]">
                {email || "Akun Member Terverifikasi"} &bull; Kepatuhan Dukcapil &amp; CoreTax
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="text-xs font-bold text-[#0091DA] hover:underline self-start sm:self-auto"
          >
            ← Dashboard Member
          </Link>
        </div>

        {feedback && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {/* Status Alert Banner */}
        {status === "VERIFIED" && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-bold text-emerald-950 block">
                Akun Terverifikasi e-KYC &amp; Pajak Valid
              </span>
              <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                NIK sinkron dengan Dukcapil. NPWP aktif menerapkan tarif PPh 21 sebesar{" "}
                <strong>2.5%</strong> pada mutasi komisi.
              </p>
            </div>
          </div>
        )}

        <form
          onSubmit={handleKycSubmit}
          className="rk-card p-6 flex flex-col gap-5"
        >
          {/* NIK Field */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0F172A]">
                Nomor Induk Kependudukan (NIK)
              </label>
              <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                <Check className="w-3 h-3 text-[#10B981]" /> Dukcapil Match
              </span>
            </div>
            <input
              type="text"
              maxLength={16}
              value={nik}
              onChange={(e) => setNik(e.target.value)}
              className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] num-tabular focus:outline-none focus:border-[#0099E5]"
            />
          </div>

          {/* Full Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#0F172A]">
              Nama Lengkap Sesuai KTP
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
            />
          </div>

          {/* NPWP Section */}
          <div className="flex flex-col gap-2 pt-2 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#0F172A]">
                Nomor Pokok Wajib Pajak (NPWP 15/16 Digit)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hasNpwpCheckbox"
                  checked={hasNpwp}
                  onChange={(e) => setHasNpwp(e.target.checked)}
                  className="rounded text-[#0099E5] focus:ring-0"
                />
                <label htmlFor="hasNpwpCheckbox" className="text-xs text-[#64748B] cursor-pointer">
                  Saya memiliki NPWP
                </label>
              </div>
            </div>

            {hasNpwp ? (
              <div>
                <input
                  type="text"
                  value={npwp}
                  onChange={(e) => setNpwp(e.target.value)}
                  placeholder="Contoh: 92.819.340.1-412.000"
                  className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] num-tabular focus:outline-none focus:border-[#0099E5] w-full"
                />
                <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 mt-1">
                  <Check className="w-3 h-3 text-[#16A34A]" /> Tarif PPh 21: 2.5% (Hemat 0.5% dibanding non-NPWP)
                </span>
              </div>
            ) : (
              <div className="p-3 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                <AlertCircle className="w-4 h-4 inline mr-1" />
                Tanpa NPWP, tarif pemotongan PPh 21 adalah <strong>3.0%</strong> sesuai ketentuan perpajakan.
              </div>
            )}
          </div>

          {/* Photo & Biometric Preview */}
          <div className="pt-2 border-t border-[#E2E8F0] flex flex-col gap-3">
            <span className="text-xs font-semibold text-[#0F172A]">
              Dokumen KTP & Swafoto Liveness
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-dashed border-[#CBD5E1] rounded-lg p-4 flex flex-col items-center justify-center text-center gap-2 bg-[#F8FAFC]">
                <FileCheck className="w-5 h-5 text-[#0091DA]" />
                <span className="text-xs font-semibold text-[#0F172A]">Foto e-KTP Asli</span>
                <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> Terunggah & OCR Terbaca
                </span>
              </div>
              <div className="border border-dashed border-[#CBD5E1] rounded-lg p-4 flex flex-col items-center justify-center text-center gap-2 bg-[#F8FAFC]">
                <Camera className="w-5 h-5 text-[#0091DA]" />
                <span className="text-xs font-semibold text-[#0F172A]">Liveness Biometrik</span>
                <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
                  <Check className="w-3 h-3" /> Skor Kemiripan 99.4%
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
            <Link
              href="/dashboard"
              className="text-xs font-semibold text-[#64748B] hover:text-[#0F172A] transition-colors"
            >
              Kembali ke Dashboard
            </Link>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center gap-2"
            >
              Simpan Perubahan
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
