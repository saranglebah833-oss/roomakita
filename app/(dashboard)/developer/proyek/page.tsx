"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { getSiteplanStats, INITIAL_PROPERTIES } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { Building2, Map as MapIcon, MapPin, Plus, Search, X } from "lucide-react";

type StatusTab = "Semua" | "Aktif" | "Siap Huni";

export default function DeveloperProyekPage() {
  const { showToast } = useFavoriteModal();
  const [projects, setProjects] = useState(() =>
    INITIAL_PROPERTIES.filter((p) => p.developer.toLowerCase() === "pt denisa")
  );
  const [tab, setTab] = useState<StatusTab>("Semua");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newPrice, setNewPrice] = useState("480000000");

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const q = query.trim().toLowerCase();
      const matchQ = !q || p.title.toLowerCase().includes(q) || p.location.toLowerCase().includes(q);
      const matchTab =
        tab === "Semua" ||
        (tab === "Aktif" && p.isVerified) ||
        (tab === "Siap Huni" && p.developmentStatus === "Siap Huni");
      return matchQ && matchTab;
    });
  }, [projects, tab, query]);

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLocation.trim()) return;
    setProjects((prev) => [
      {
        id: `prop-dev-${Date.now()}`,
        title: newTitle.trim(),
        developer: "PT Denisa",
        price: Number(newPrice) || 450000000,
        certificateType: "SHM",
        isVerified: true,
        type: "Rumah",
        location: newLocation.trim(),
        city: newLocation.split(",")[0].trim(),
        developmentStatus: "Siap Huni",
        description: "Proyek baru dari PT Denisa terintegrasi di marketplace RoomaKita.",
        bedrooms: 2,
        bathrooms: 1,
        buildingArea: 45,
        landArea: 84,
        imageUrl: INITIAL_PROPERTIES[0].imageUrl,
        features: ["Keamanan 24 Jam", "Taman Cluster"],
      },
      ...prev,
    ]);
    setNewTitle("");
    setNewLocation("");
    setShowAdd(false);
    showToast("Berhasil!", "Proyek properti baru ditambahkan ke portofolio Anda.");
  };

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Manajemen Proyek
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Kelola cluster, ketersediaan kavling, dan status legalitas proyek Anda
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showAdd ? "Tutup Form" : "Tambah Proyek"}
          </button>
        </header>

        {showAdd && (
          <form onSubmit={handleAddProject} className="rk-card p-5 space-y-4">
            <h2 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0091DA]" /> Tambah Proyek Baru PT Denisa
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Nama Proyek / Cluster"
                className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
              />
              <input
                type="text"
                required
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                placeholder="Lokasi (Contoh: Serpong, Tangerang)"
                className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
              />
              <input
                type="number"
                required
                min={100000000}
                step={5000000}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Harga Mulai (Rp)"
                className="px-3.5 py-2.5 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl num-tabular focus:outline-none focus:border-[#0091DA]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-4 py-2 rounded-xl border border-[#DCEBF7] text-xs font-bold text-[#64748B] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer"
              >
                Simpan Proyek
              </button>
            </div>
          </form>
        )}

        <section className="rk-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] self-start">
              {(["Semua", "Aktif", "Siap Huni"] as StatusTab[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    tab === item
                      ? "bg-[#0091DA] text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama proyek..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((proj) => {
              const stats = getSiteplanStats(proj.id);
              const total = stats.total || 24;
              const available = stats.available || 10;
              return (
                <div
                  key={proj.id}
                  className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 hover:border-[#0091DA] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <img
                      src={proj.imageUrl}
                      alt={proj.title}
                      className="w-24 h-16 rounded-xl object-cover border border-[#DCEBF7] shrink-0"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-extrabold text-[#0F172A] truncate">
                          {proj.title}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[10px] font-bold">
                          Aktif &bull; {proj.certificateType}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0091DA]" /> {proj.location}
                      </p>
                      <p className="text-xs font-bold text-[#0091DA] num-tabular">
                        Mulai {formatRupiah(proj.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-5 pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0]">
                    <div className="text-right">
                      <span className="text-[11px] text-[#64748B] block">Ketersediaan Unit</span>
                      <span className="text-xs font-extrabold text-[#0F172A] num-tabular">
                        {available} Tersedia / {total} Total
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/listing/${proj.id}/siteplan/builder`}
                        className="px-3 py-2 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1"
                      >
                        <MapIcon className="w-3.5 h-3.5" /> Siteplan
                      </Link>
                      <Link
                        href={`/listing/${proj.id}`}
                        className="px-3 py-2 rounded-xl border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-[#0F172A] text-xs font-bold"
                      >
                        Detail
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
