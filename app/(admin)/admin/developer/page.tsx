"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { Building2, CheckCircle2, Clock, MapPin, Search } from "lucide-react";

interface DeveloperRow {
  id: string;
  companyName: string;
  city: string;
  projectsCount: number;
  unitsTotal: number;
  legalDoc: string;
  status: "Terverifikasi" | "Menunggu Verifikasi";
}

const INITIAL_DEVELOPERS: DeveloperRow[] = [
  {
    id: "dev-denisa",
    companyName: "PT Denisa",
    city: "Jakarta Selatan",
    projectsCount: 3,
    unitsTotal: 160,
    legalDoc: "NIB & SHGB Tervalidasi",
    status: "Terverifikasi",
  },
  {
    id: "dev-saloka",
    companyName: "PT Saloka Graha Perkasa",
    city: "Kota Bogor",
    projectsCount: 4,
    unitsTotal: 148,
    legalDoc: "SHM Induk & IMB",
    status: "Terverifikasi",
  },
  {
    id: "dev-arunika",
    companyName: "PT Arunika Griya Nusantara",
    city: "Kab. Bekasi",
    projectsCount: 2,
    unitsTotal: 96,
    legalDoc: "Menunggu Review Notaris",
    status: "Menunggu Verifikasi",
  },
  {
    id: "dev-cendana",
    companyName: "PT Cendana Land Development",
    city: "BSD, Tangerang",
    projectsCount: 3,
    unitsTotal: 112,
    legalDoc: "PBG & SHGB Induk",
    status: "Menunggu Verifikasi",
  },
];

export default function AdminManajemenDeveloperPage() {
  const { showToast } = useFavoriteModal();
  const [devs, setDevs] = useState<DeveloperRow[]>(INITIAL_DEVELOPERS);
  const [tab, setTab] = useState<"Semua" | "Terverifikasi" | "Menunggu Verifikasi">("Semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return devs.filter((d) => {
      const matchTab = tab === "Semua" || d.status === tab;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q || d.companyName.toLowerCase().includes(q) || d.city.toLowerCase().includes(q);
      return matchTab && matchQ;
    });
  }, [devs, tab, query]);

  const handleToggleVerify = (id: string) => {
    setDevs((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: d.status === "Terverifikasi" ? "Menunggu Verifikasi" : "Terverifikasi",
            }
          : d
      )
    );
    showToast("Berhasil!", "Status verifikasi developer berhasil diperbarui.");
  };

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">
              Manajemen Developer
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Verifikasi legalitas pengembang dan kelola portofolio proyek aktif
            </p>
          </div>
          <Link
            href="/properties"
            className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold self-start sm:self-auto"
          >
            Lihat Semua Properti
          </Link>
        </header>

        <section className="rk-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] self-start">
              {(["Semua", "Terverifikasi", "Menunggu Verifikasi"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTab(item)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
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
                placeholder="Cari developer atau kota..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl focus:outline-none focus:border-[#0091DA]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {filtered.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-2xl bg-[#E6F5FC] text-[#0091DA] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-extrabold text-[#0F172A]">{d.companyName}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          d.status === "Terverifikasi"
                            ? "bg-emerald-50 text-[#16A34A] border-emerald-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {d.status === "Terverifikasi" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {d.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B] flex items-center gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0091DA]" /> {d.city}
                      </span>
                      &bull;
                      <span>{d.legalDoc}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5">
                  <div className="text-right text-xs">
                    <span className="font-extrabold text-[#0F172A] num-tabular block">
                      {d.projectsCount} Proyek &bull; {d.unitsTotal} Unit
                    </span>
                    <span className="text-[11px] text-[#64748B]">Inventori Terdaftar</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleVerify(d.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      d.status === "Terverifikasi"
                        ? "border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-[#0F172A]"
                        : "rk-btn-primary text-white"
                    }`}
                  >
                    {d.status === "Terverifikasi" ? "Batalkan" : "Verifikasi"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AuthGuard>
  );
}
