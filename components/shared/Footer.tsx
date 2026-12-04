import React from "react";
import Link from "next/link";
import { ShieldCheck, Zap, Users, Trophy } from "lucide-react";
import { RoomaKitaLogo } from "@/components/shared/RoomaKitaLogo";

export function Footer() {
  return (
    <footer className="w-full rk-banner-navy text-white border-t-4 border-[#F5B731] mt-auto pb-16 md:pb-0">
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-7 flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <Link href="/" className="inline-flex items-center">
              <RoomaKitaLogo variant="white" size="md" />
            </Link>
            <p className="text-xs font-semibold text-slate-200">
              Share the Marketplace,{" "}
              <span className="text-[#F5B731]">Not the Product.</span>
            </p>
          </div>

          {/* 4 Footer Trust Highlights (Matching designsystem3/26_Footer.png) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold text-slate-100">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#F5B731] shrink-0" />
              Aman &amp; Terpercaya
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-[#F5B731] shrink-0" />
              Transaksi Mudah
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#F5B731] shrink-0" />
              Jaringan Luas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#F5B731] shrink-0" />
              Peluang Komisi Menjanjikan
            </span>
          </div>

          <div className="text-left lg:text-right">
            <p className="text-xs font-bold text-[#F5B731]">Wujudkan Rumah Impian,</p>
            <p className="text-xs font-semibold text-white">Bersama RoomaKita</p>
          </div>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-slate-200">
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-1.5 font-medium">
            <Link href="/" className="hover:text-[#F5B731] transition-colors">
              Beranda
            </Link>
            <Link href="/catalog" className="hover:text-[#F5B731] transition-colors">
              Katalog
            </Link>
            <Link
              href="/listing/prop-royal-garden/siteplan"
              className="hover:text-[#F5B731] transition-colors"
            >
              Siteplan
            </Link>
            <Link href="/#tentang-kami" className="hover:text-[#F5B731] transition-colors">
              Tentang Kami
            </Link>
            <Link href="/bantuan" className="hover:text-[#F5B731] transition-colors">
              Bantuan
            </Link>
          </nav>
          <span className="text-slate-300">
            © 2026 RoomaKita. Seluruh hak cipta dilindungi.
          </span>
        </div>
      </div>
    </footer>
  );
}
