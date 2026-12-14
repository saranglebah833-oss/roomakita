import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { FeaturedPropertiesGrid } from "@/components/modules/FeaturedPropertiesGrid";
import { BoosterBanner } from "@/components/public/BoosterBanner";
import { INITIAL_PROPERTIES } from "@/lib/data";
import { ShieldCheck, Search, Map, Landmark, Sparkles, Headphones } from "lucide-react";

export default function LandingPage() {
  const featuredProperties = INITIAL_PROPERTIES.slice(0, 3);
  const heroProperty = INITIAL_PROPERTIES[0];

  return (
    <div
      suppressHydrationWarning
      className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden"
    >
      <Navbar />

      {/* HERO SECTION (Matching showcase4/01_Beranda.png) */}
      <section className="relative w-full rk-hero-sky overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-10 pb-14 md:pt-14 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex flex-col items-start text-left gap-4 z-10">
            <h1 className="text-3xl md:text-[42px] font-extrabold text-[#0F172A] tracking-tight leading-[1.15]">
              Temukan Rumah Impianmu
              <br />
              Bersama RoomaKita
            </h1>

            <p className="text-sm md:text-base text-[#475569] max-w-lg leading-relaxed">
              Platform properti terpercaya dengan peluang komisi terbaik untuk Anda
            </p>

            {/* White Search Pill with Bright Livin #0091DA Button */}
            <form
              action="/catalog"
              method="GET"
              className="w-full max-w-lg bg-white border border-[#DCEBF7] rounded-2xl p-1.5 flex items-center gap-2 shadow-sm mt-1"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
                <input
                  type="text"
                  name="q"
                  placeholder="Cari properti, lokasi, atau proyek..."
                  className="w-full pl-10 pr-3 py-2.5 text-xs md:text-sm bg-transparent text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                aria-label="Cari Properti"
                className="w-10 h-10 rounded-xl rk-btn-primary text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Right Framed House Image: kartu terpisah jelas dari latar hero */}
          <div className="lg:col-span-6 relative z-10">
            <figure className="relative rounded-3xl overflow-hidden border border-[#B3E2FA] ring-4 ring-white/70 shadow-[0_24px_50px_-20px_rgba(6,41,102,0.45)] bg-white">
              <img
                src={heroProperty.imageUrl}
                alt={heroProperty.title}
                className="w-full h-[240px] md:h-[310px] object-cover"
              />
              <figcaption className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-md backdrop-blur">
                <span className="min-w-0">
                  <span className="block truncate text-xs font-extrabold text-[#0F172A]">{heroProperty.title}</span>
                  <span className="block text-[11px] font-semibold text-[#64748B]">{heroProperty.location}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[#E6F5FC] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[#0091DA]">
                  Properti Unggulan
                </span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Bottom Gold Wave */}
        <svg
          viewBox="0 0 1440 44"
          className="w-full h-7 md:h-10 block -mb-px"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0,12 C380,44 980,0 1440,26 L1440,44 L0,44 Z" fill="#F5B731" />
          <path d="M0,22 C420,46 1020,6 1440,32 L1440,44 L0,44 Z" fill="#F4F9FE" />
        </svg>
      </section>

      {/* 4 PILLAR CARDS ROW */}
      <section className="max-w-[1440px] w-full mx-auto px-4 md:px-8 -mt-2 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, label: "Properti Terpercaya" },
            { icon: Map, label: "Siteplan Transparan" },
            { icon: Landmark, label: "KPR Terpandu" },
            { icon: Sparkles, label: "Mudah Digunakan" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rk-card p-4 flex flex-col items-center text-center gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-[#E6F5FC] border border-[#B3E2FA] text-[#0091DA] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-[#0F172A]">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* BANNER IKLAN BOOSTER (approved admin, periode aktif) */}
      <section className="max-w-[1440px] w-full mx-auto px-4 md:px-8 pt-6">
        <BoosterBanner />
      </section>

      {/* PROPERTI UNGGULAN */}
      <section className="max-w-[1440px] w-full mx-auto px-4 md:px-8 py-9 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-extrabold text-[#0F172A] tracking-tight">
            Properti Unggulan
          </h2>
          <Link
            href="/catalog"
            className="text-xs font-bold text-[#0091DA] hover:underline inline-flex items-center gap-1"
          >
            Lihat Semua →
          </Link>
        </div>

        <FeaturedPropertiesGrid properties={featuredProperties} />
      </section>

      {/* SIGNATURE BANNER: "Share the Marketplace, Not the Product." */}
      <section id="tentang-kami" className="max-w-[1440px] w-full mx-auto px-4 md:px-8 pb-9">
        <div className="rk-banner-navy rounded-2xl border-b-4 border-[#F5B731] overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center shadow-md">
          <div className="md:col-span-7 p-6 md:p-9 text-white space-y-2.5">
            <h2 className="text-xl md:text-3xl font-extrabold tracking-tight leading-snug">
              Share the Marketplace,
              <br />
              <span className="text-[#F5B731]">Not the Product.</span>
            </h2>
            <p className="text-xs md:text-sm text-slate-200 max-w-md leading-relaxed">
              Platform proptech dengan transparansi siteplan kavling, escrow 8 tahap, serta jaringan
              affiliate properti terpercaya.
            </p>
            <div className="pt-2 flex flex-wrap gap-2.5">
              <Link
                href="/catalog"
                className="px-4 py-2 rounded-xl bg-white text-[#062966] hover:bg-[#E6F5FC] text-xs font-bold transition-colors"
              >
                Jelajahi Katalog
              </Link>
              <Link
                href="/listing/prop-royal-garden/siteplan"
                className="px-4 py-2 rounded-xl bg-[#0091DA] hover:bg-[#007AB8] text-white text-xs font-bold transition-colors"
              >
                Lihat Siteplan
              </Link>
            </div>
          </div>
          <div className="md:col-span-5 h-48 md:h-full">
            <img
              src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80"
              alt="Konsultasi Properti RoomaKita"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* MENGAPA MEMILIH ROOMAKITA? */}
      <section className="max-w-[1440px] w-full mx-auto px-4 md:px-8 pb-12 flex flex-col gap-5">
        <h2 className="text-lg md:text-xl font-extrabold text-[#0F172A] tracking-tight">
          Mengapa Memilih <span className="text-[#0091DA]">RoomaKita?</span>
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: ShieldCheck, label: "Platform Terpercaya" },
            { icon: Landmark, label: "KPR Terpandu" },
            { icon: Sparkles, label: "Mudah Digunakan" },
            { icon: Headphones, label: "Dukungan Profesional" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rk-card p-5 flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-10 h-10 rounded-full bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-[#0F172A]">{item.label}</span>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </div>
  );
}
