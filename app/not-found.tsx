import React from "react";
import Link from "next/link";
import { Home, Search } from "lucide-react";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F4F9FE]">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="rk-card max-w-md w-full p-8 text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#E6F5FC] border border-[#B3E2FA] flex items-center justify-center text-[#0091DA]">
            <Home className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <span className="text-3xl font-extrabold text-[#0091DA] block tracking-tight">404</span>
            <h1 className="text-lg font-bold text-[#0F172A]">Halaman Tidak Ditemukan</h1>
            <p className="text-xs text-[#64748B]">
              Maaf, halaman yang Anda cari tidak tersedia atau telah dipindahkan.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold transition-colors"
            >
              Kembali ke Beranda
            </Link>
            <Link
              href="/catalog"
              className="px-4 py-2 rounded-xl bg-white hover:bg-[#F4F9FE] text-[#0F172A] border border-[#DCEBF7] text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              Katalog Properti
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
