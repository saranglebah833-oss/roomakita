"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F4F9FE] px-4 py-16">
      <div className="rk-card max-w-md w-full p-8 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] flex items-center justify-center text-[#DC2626]">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h1 className="text-lg font-bold text-[#0F172A]">Terjadi Kesalahan</h1>
          <p className="text-xs text-[#64748B]">
            {error?.message || "Terjadi kendala saat memuat halaman. Silakan coba beberapa saat lagi."}
          </p>
        </div>
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={reset}
            className="px-4 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-white hover:bg-[#F4F9FE] text-[#0F172A] border border-[#DCEBF7] text-xs font-bold"
          >
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
