"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { formatRupiah } from "@/lib/format";
import {
  Zap,
  Check,
  Crown,
  CheckCircle2,
} from "lucide-react";

export default function UpgradeLicensePage() {
  const [upgraded, setUpgraded] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpgrade = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setUpgraded(true);
    }, 700);
  };

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
        {/* Page Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#E6F5FC] text-[#0091DA] text-xs font-semibold border border-[#B3E2FA]">
            <Zap className="w-3.5 h-3.5 text-[#0091DA]" />
            Upgrade Lisensi Kemitraan Properti
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-[#0F172A] tracking-tight">
            Tingkatkan Lisensi ke Agency Partner
          </h1>
          <p className="text-xs text-[#64748B] max-w-xl">
            Buka hak komisi berjenjang 5-level, kuota reservasi tak terbatas, serta dukungan legal prioritas dari RoomaKita.
          </p>
        </div>

        {upgraded && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Selamat! Lisensi Agency Partner Anda telah aktif dengan validitas 1 tahun.</span>
            </div>
            <Link
              href="/dashboard"
              className="px-3 py-1 rounded-md bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
            >
              Dashboard →
            </Link>
          </div>
        )}

        {/* Pricing Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {/* Tier 1: Member Konsumen */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between">
            <div className="flex flex-col gap-3.5">
              <div>
                <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-tight">Tier Standar</span>
                <h2 className="text-lg font-bold text-[#0F172A] mt-0.5">Member Konsumen</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Cocok untuk pencari rumah dan referral personal.
                </p>
              </div>

              <div className="py-2.5 border-y border-[#E2E8F0]">
                <span className="text-2xl font-extrabold text-[#0F172A]">Gratis</span>
                <span className="text-xs text-[#64748B] ml-1">/ selamanya</span>
              </div>

              <div className="flex flex-col gap-2 text-xs text-[#0F172A]">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Hak Booking Rumah Rp 300.000</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Pelacakan 8 Tahap Transaksi KPR</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Komisi Referral Terbatas (Level 1 saja)</span>
                </div>
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <span className="w-3.5 text-center">—</span>
                  <span>Tanpa komisi jaringan Level 2 - 5</span>
                </div>
                <div className="flex items-center gap-2 text-[#94A3B8]">
                  <span className="w-3.5 text-center">—</span>
                  <span>Tanpa sertifikasi lisensi RoomaKita</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled
              className="w-full py-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#64748B] mt-5"
            >
              Tier Anda Saat Ini (Aktif)
            </button>
          </div>

          {/* Tier 2: Agency Partner */}
          <div className="bg-white rounded-lg border-2 border-[#0091DA] p-5 shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#0091DA] text-white text-[10px] font-bold px-2.5 py-0.5 rounded-bl uppercase tracking-tight">
              Rekomendasi
            </div>

            <div className="flex flex-col gap-3.5">
              <div>
                <span className="text-[10px] font-bold text-[#0091DA] uppercase tracking-tight">Lisensi Bisnis</span>
                <h2 className="text-lg font-bold text-[#0F172A] mt-0.5">Agency Partner</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Bagi profesional agen properti dan pengembang jaringan.
                </p>
              </div>

              <div className="py-2.5 border-y border-[#E2E8F0]">
                <span className="text-2xl font-extrabold text-[#0091DA] num-tabular">
                  Rp 5.000.000
                </span>
                <span className="text-xs text-[#64748B] ml-1">/ tahun</span>
              </div>

              <div className="flex flex-col gap-2 text-xs text-[#0F172A]">
                <div className="flex items-center gap-2 font-medium">
                  <Check className="w-3.5 h-3.5 text-[#0091DA]" />
                  <span>Buka Hak Komisi Penuh 5-Level (2% Pool)</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Check className="w-3.5 h-3.5 text-[#0091DA]" />
                  <span>Dashboard Rekap CoreTax PPh 21 (2.5%)</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Check className="w-3.5 h-3.5 text-[#0091DA]" />
                  <span>Hak Reservasi Tak Terbatas Multi-Unit</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Check className="w-3.5 h-3.5 text-[#0091DA]" />
                  <span>Prioritas Notaris & Akad Cepat Rekanan</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <Check className="w-3.5 h-3.5 text-[#0091DA]" />
                  <span>Sertifikat Digital Kemitraan RoomaKita</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={handleUpgrade}
              className="w-full py-2.5 rounded-md rk-btn-primary text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 cursor-pointer mt-5 transition-colors"
            >
              <Crown className="w-3.5 h-3.5" />
              {loading ? "Mengaktifkan..." : "Upgrade Lisensi (Rp 5.000.000)"}
            </button>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
