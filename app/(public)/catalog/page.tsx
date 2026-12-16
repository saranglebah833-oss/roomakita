"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { formatRupiah } from "@/lib/format";
import { INITIAL_PROPERTIES } from "@/lib/data";
import { Search, Heart, MapPin, ArrowRight } from "lucide-react";

type PriceRange = "ALL" | "UNDER_300" | "300_500" | "500_1M" | "OVER_1M";
type PropertyCategory = "Semua" | "Rumah" | "Kavling" | "Ruko" | "Apartemen";
type AreaRange = "ALL" | "UNDER_80" | "80_100" | "OVER_100";

export default function CatalogPage() {
  const { savedIds, openFavoriteModal } = useFavoriteModal();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<PropertyCategory>("Semua");
  const [priceRange, setPriceRange] = useState<PriceRange>("ALL");
  const [areaRange, setAreaRange] = useState<AreaRange>("ALL");
  const [sortBy, setSortBy] = useState<"terbaru" | "termurah" | "termahal">("terbaru");

  const [apiProperties, setApiProperties] = useState<any[]>([]);
  useEffect(() => {
    // Proyek developer terverifikasi dari API ikut tampil di katalog publik.
    fetch("/api/public/projects", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { projects: [] }))
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((j) => setApiProperties((j.projects ?? []).map((p: any) => {
        const t = p.unitTypes?.[0] ?? {};
        return {
          id: p.id, title: p.name, developer: p.developerCompany,
          price: Math.min(...(p.unitTypes?.map((u: any) => u.price) ?? [0])),
          certificateType: ["SHM", "HGB"].includes(p.certificateType) ? p.certificateType : "SHM",
          isVerified: true, type: "Rumah", location: p.address, city: p.city,
          developmentStatus: p.developmentStatus, description: p.description ?? undefined,
          bedrooms: t.bedrooms ?? 0, bathrooms: t.bathrooms ?? 0,
          buildingArea: t.buildingArea ?? 0, landArea: t.landArea ?? 0,
          imageUrl: p.coverImage || "/images/logo-roomakita.webp", features: p.facilities ?? [],
          availableUnits: (p.unitTypes ?? []).reduce((a: number, u: any) => a + (u.availableStock ?? 0), 0),
          totalUnits: (p.unitTypes ?? []).reduce((a: number, u: any) => a + (u.totalStock ?? 0), 0),
        };
      })))
      .catch(() => setApiProperties([]));
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      if (q) setSearchTerm(q);
    }
  }, []);

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedType("Semua");
    setPriceRange("ALL");
    setAreaRange("ALL");
  };

  const filteredProperties = [...apiProperties, ...INITIAL_PROPERTIES].filter((p) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      (p.city || "").toLowerCase().includes(q) ||
      p.developer.toLowerCase().includes(q);

    const matchesType =
      selectedType === "Semua" ||
      p.type.toLowerCase().includes(selectedType.toLowerCase()) ||
      (selectedType === "Rumah" && !p.type.toLowerCase().includes("ruko"));

    const matchesPrice =
      priceRange === "ALL" ||
      (priceRange === "UNDER_300" && p.price < 300_000_000) ||
      (priceRange === "300_500" && p.price >= 300_000_000 && p.price <= 500_000_000) ||
      (priceRange === "500_1M" && p.price > 500_000_000 && p.price <= 1_000_000_000) ||
      (priceRange === "OVER_1M" && p.price > 1_000_000_000);

    const matchesArea =
      areaRange === "ALL" ||
      (areaRange === "UNDER_80" && p.landArea < 80) ||
      (areaRange === "80_100" && p.landArea >= 80 && p.landArea <= 100) ||
      (areaRange === "OVER_100" && p.landArea > 100);

    return matchesSearch && matchesType && matchesPrice && matchesArea;
  }).sort((a, b) => {
    if (sortBy === "termurah") return a.price - b.price;
    if (sortBy === "termahal") return b.price - a.price;
    return 0;
  });

  return (
    <div className="min-h-screen w-full max-w-full flex flex-col bg-[#F4F9FE] overflow-x-hidden">
      <Navbar />

      {/* Bright Livin' Sky-Blue Header Banner (Matching showcase4/02_Katalog-Properti) */}
      <section className="w-full rk-banner-primary text-white relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 md:px-8 pt-8 pb-12 relative z-10">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Katalog Properti</h1>
          <p className="text-xs md:text-sm text-sky-50 mt-1">
            Temukan properti terbaik untuk kebutuhan Anda
          </p>
        </div>
      </section>

      <main className="w-full max-w-[1440px] mx-auto px-4 md:px-8 -mt-7 pb-10 flex flex-col gap-5 flex-1 relative z-20">
        {/* Floating White Search Filter Bar */}
        <div className="rk-card p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2.5 shadow-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
            <input
              type="text"
              placeholder="Cari properti..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA] text-[#0F172A] placeholder:text-[#94A3B8]"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as PropertyCategory)}
            aria-label="Tipe Properti"
            className="text-xs font-semibold bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
          >
            <option value="Semua">Tipe Properti</option>
            <option value="Rumah">Rumah</option>
            <option value="Kavling">Kavling</option>
            <option value="Ruko">Ruko</option>
            <option value="Apartemen">Apartemen</option>
          </select>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value as PriceRange)}
            aria-label="Harga"
            className="text-xs font-semibold bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3.5 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
          >
            <option value="ALL">Harga</option>
            <option value="UNDER_300">&lt; Rp 300 jt</option>
            <option value="300_500">300 - 500 jt</option>
            <option value="500_1M">500 - 1 M</option>
            <option value="OVER_1M">&gt; 1 M</option>
          </select>

          <button
            type="button"
            onClick={() => {}}
            className="px-6 py-2.5 rounded-xl rk-btn-primary text-white text-xs font-bold cursor-pointer shrink-0 transition-colors"
          >
            Cari
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 rk-card p-5 flex flex-col gap-5">
            <div className="flex items-center justify-between pb-2.5 border-b border-[#DCEBF7]">
              <h2 className="text-sm font-extrabold text-[#0F172A]">Filter Pencarian</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-bold text-[#0091DA] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-extrabold text-[#0F172A] block">Harga</span>
              {[
                { id: "UNDER_300", label: "< 300 jt" },
                { id: "300_500", label: "300 - 500 jt" },
                { id: "500_1M", label: "500 - 1 M" },
                { id: "OVER_1M", label: "> 1 M" },
              ].map((opt) => (
                <label key={opt.id} className="flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
                  <input
                    type="radio"
                    name="sidebarPrice"
                    checked={priceRange === opt.id}
                    onChange={() => setPriceRange(opt.id as PriceRange)}
                    className="accent-[#0091DA]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E6F5FC]">
              <span className="text-xs font-extrabold text-[#0F172A] block">Tipe Properti</span>
              {(["Rumah", "Kavling", "Ruko"] as PropertyCategory[]).map((t) => (
                <label key={t} className="flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
                  <input
                    type="radio"
                    name="sidebarType"
                    checked={selectedType === t}
                    onChange={() => setSelectedType(t)}
                    className="accent-[#0091DA]"
                  />
                  <span>{t}</span>
                </label>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t border-[#E6F5FC]">
              <span className="text-xs font-extrabold text-[#0F172A] block">Luas Tanah</span>
              {[
                { id: "UNDER_80", label: "< 80 m²" },
                { id: "80_100", label: "80 - 100 m²" },
                { id: "OVER_100", label: "> 100 m²" },
              ].map((opt) => (
                <label key={opt.id} className="flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
                  <input
                    type="radio"
                    name="sidebarArea"
                    checked={areaRange === opt.id}
                    onChange={() => setAreaRange(opt.id as AreaRange)}
                    className="accent-[#0091DA]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </aside>

          {/* Right Grid */}
          <div className="lg:col-span-9 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(["Semua", "Rumah", "Kavling", "Ruko", "Apartemen"] as PropertyCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedType(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      selectedType === cat
                        ? "rk-btn-primary text-white shadow-xs"
                        : "bg-white text-[#64748B] border border-[#DCEBF7] hover:border-[#0091DA] hover:text-[#0091DA]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "terbaru" | "termurah" | "termahal")}
                aria-label="Urutkan Properti"
                className="text-xs font-bold bg-white border border-[#DCEBF7] rounded-xl px-3.5 py-1.5 text-[#0F172A] focus:outline-none"
              >
                <option value="terbaru">Terbaru</option>
                <option value="termurah">Harga Terendah</option>
                <option value="termahal">Harga Tertinggi</option>
              </select>
            </div>

            {filteredProperties.length === 0 ? (
              <div className="rk-card p-10 text-center flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center">
                  <Search className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-[#0F172A]">Belum Ada Perumahan Terverifikasi</h3>
                <p className="text-xs text-[#64748B]">
                  Perumahan yang sudah terverifikasi akan tampil di sini.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold cursor-pointer"
                >
                  Kembali ke Katalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredProperties.map((prop) => {
                  const isFav = savedIds.includes(prop.id);
                  return (
                    <div
                      key={prop.id}
                      className="rk-card overflow-hidden hover:border-[#0091DA] transition-colors flex flex-col justify-between group"
                    >
                      <div>
                        <div className="relative h-44 w-full bg-[#E6F5FC] overflow-hidden">
                          <Link href={`/listing/${prop.id}`}>
                            <img
                              src={prop.imageUrl}
                              alt={prop.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              openFavoriteModal({
                                id: prop.id,
                                title: prop.title,
                                price: prop.price,
                                imageUrl: prop.imageUrl,
                              })
                            }
                            aria-label={`Tambah ${prop.title} ke Favorit`}
                            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                              isFav
                                ? "bg-[#0091DA] text-white"
                                : "bg-white/95 text-[#0091DA] hover:bg-[#0091DA] hover:text-white"
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isFav ? "fill-white" : ""}`} />
                          </button>
                        </div>

                        <div className="p-4 flex flex-col gap-1">
                          <Link href={`/listing/${prop.id}`} className="hover:text-[#0091DA]">
                            <h3 className="text-sm font-extrabold text-[#0F172A] line-clamp-1">
                              {prop.title}
                            </h3>
                          </Link>
                          <span className="text-sm font-extrabold text-[#0091DA] num-tabular">
                            {formatRupiah(prop.price)}
                          </span>
                          <p className="text-xs text-[#64748B] flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-[#0091DA] shrink-0" />
                            <span className="truncate">{prop.city || prop.location}</span>
                          </p>
                          {prop.totalUnits > 0 && (
                            <p className="text-xs font-bold text-emerald-600 mt-0.5">{prop.availableUnits} tersedia dari {prop.totalUnits} unit</p>
                          )}
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2 border-t border-[#E6F5FC] flex items-center justify-between gap-2">
                        <Link
                          href={`/listing/${prop.id}/siteplan`}
                          className="text-xs font-bold text-[#0091DA] hover:underline"
                        >
                          Siteplan
                        </Link>
                        <Link
                          href={`/listing/${prop.id}`}
                          className="px-3 py-1.5 rounded-xl bg-[#E6F5FC] hover:bg-[#0091DA] text-[#0091DA] hover:text-white text-xs font-bold transition-colors inline-flex items-center gap-1"
                        >
                          Detail <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
