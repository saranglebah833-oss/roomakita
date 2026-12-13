"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import ProjectForm, { type ApiProject } from "@/components/developer/ProjectForm";
import { getSiteplanStats, INITIAL_PROPERTIES } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { Building2, Map as MapIcon, MapPin, Plus, Search, X } from "lucide-react";
import { BAND_CLS, BAND_LABEL, type InspectionBand } from "@/lib/verification-rules";

interface ApiInspection { projectId: string; totalScore: number; band: InspectionBand; inspectedAt: string }

type StatusTab = "Semua" | "Aktif" | "Siap Huni";

export default function DeveloperProyekPage() {
  const { showToast } = useFavoriteModal();
  const [apiProjects, setApiProjects] = useState<ApiProject[]>([]);
  const [inspections, setInspections] = useState<ApiInspection[]>([]);
  const [loadError, setLoadError] = useState("");
  const [tab, setTab] = useState<StatusTab>("Semua");
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    fetch("/api/developer/projects")
      .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(data.error || "Gagal memuat proyek.");
        setApiProjects(data.projects ?? []);
      })
      .catch((e: Error) => setLoadError(e.message));
    fetch("/api/developer/inspections")
      .then((r) => r.json())
      .then((d) => setInspections(d.inspections ?? []))
      .catch(() => setInspections([]));
  }, []);

  const existing = useMemo(
    () => INITIAL_PROPERTIES.filter((p) => p.developer.toLowerCase() === "pt denisa"),
    []
  );
  const q = query.trim().toLowerCase();
  const matchQ = (name: string, loc: string) => !q || name.toLowerCase().includes(q) || loc.toLowerCase().includes(q);
  const shownApi = apiProjects.filter((p) =>
    matchQ(p.name, `${p.address} ${p.city}`) &&
    (tab === "Semua" || (tab === "Aktif" && p.isVerified) || (tab === "Siap Huni" && p.developmentStatus === "Siap Huni")));
  const shownExisting = existing.filter((p) =>
    matchQ(p.title, p.location) &&
    (tab === "Semua" || (tab === "Aktif" && p.isVerified) || (tab === "Siap Huni" && p.developmentStatus === "Siap Huni")));

  return (
    <AuthGuard allowedRoles={["DEVELOPER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Manajemen Proyek</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Upload perumahan + tipe rumah, kelola ketersediaan unit dan status legalitas proyek Anda
            </p>
          </div>
          <button type="button" onClick={() => setShowAdd((v) => !v)}
            className="rk-btn-primary text-white rounded-xl px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer">
            {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showAdd ? "Tutup Form" : "Tambah Proyek"}
          </button>
        </header>

        {showAdd && (
          <ProjectForm
            onCancel={() => setShowAdd(false)}
            onCreated={(p) => {
              setApiProjects((prev) => [p, ...prev]);
              setShowAdd(false);
              showToast("Berhasil!", `Proyek "${p.name}" tersimpan dan menunggu verifikasi admin.`);
            }}
          />
        )}

        <section className="rk-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] self-start">
              {(["Semua", "Aktif", "Siap Huni"] as StatusTab[]).map((item) => (
                <button key={item} type="button" onClick={() => setTab(item)}
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    tab === item ? "bg-[#0091DA] text-white shadow-xs" : "text-[#64748B] hover:text-[#0F172A]"}`}>
                  {item}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari nama proyek..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl text-[#0F172A] focus:outline-none focus:border-[#0091DA]" />
            </div>
          </div>

          {loadError && <p className="text-xs text-red-600">{loadError}</p>}
          {!shownApi.length && !shownExisting.length && (
            <p className="text-xs text-[#64748B]">Belum ada proyek yang cocok. Klik &quot;Tambah Proyek&quot; untuk upload perumahan pertama.</p>
          )}

          <div className="space-y-3">
            {shownApi.map((proj) => {
              const total = proj.unitTypes.reduce((s, u) => s + u.totalStock, 0);
              const available = proj.unitTypes.reduce((s, u) => s + u.availableStock, 0);
              const minPrice = proj.unitTypes.length ? Math.min(...proj.unitTypes.map((u) => u.price)) : 0;
              return (
                <div key={proj.id} className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 hover:border-[#0091DA] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    {proj.coverImage ? (
                      <img src={proj.coverImage} alt={proj.name} className="w-24 h-16 rounded-xl object-cover border border-[#DCEBF7] shrink-0" />
                    ) : (
                      <div className="w-24 h-16 rounded-xl border border-[#DCEBF7] bg-white shrink-0 flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-[#0091DA]" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-extrabold text-[#0F172A] truncate">{proj.name}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E6F5FC] text-[#0091DA] border border-[#DCEBF7] text-[10px] font-bold">Dari API</span>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${proj.isVerified
                          ? "bg-emerald-50 text-[#16A34A] border-emerald-200"
                          : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                          {proj.isVerified ? "Terverifikasi" : "Menunggu Verifikasi"} &bull; {proj.certificateType}
                        </span>
                        {(() => {
                          const insp = inspections.find((i) => i.projectId === proj.id);
                          return insp ? (
                            <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold num-tabular ${BAND_CLS[insp.band]}`}>
                              Inspeksi {insp.totalScore}% &bull; {BAND_LABEL[insp.band]}
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full bg-white text-[#64748B] border border-[#E2E8F0] text-[10px] font-bold">
                              Belum Diinspeksi
                            </span>
                          );
                        })()}
                      </div>
                      <p className="text-xs text-[#64748B] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0091DA]" /> {proj.address}, {proj.city}
                      </p>
                      <p className="text-xs font-bold text-[#0091DA] num-tabular">
                        Mulai {formatRupiah(minPrice)} &bull; {proj.unitTypes.length} tipe rumah &bull; {proj.developmentStatus}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[11px] text-[#64748B] block">Ketersediaan Unit</span>
                    <span className="text-xs font-extrabold text-[#0F172A] num-tabular">{available} Tersedia / {total} Total</span>
                  </div>
                </div>
              );
            })}

            {shownExisting.map((proj) => {
              const stats = getSiteplanStats(proj.id);
              const total = stats.total || 24;
              const available = stats.available || 10;
              return (
                <div key={proj.id} className="p-4 rounded-2xl border border-[#DCEBF7] bg-[#F4F9FE]/60 hover:border-[#0091DA] transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <img src={proj.imageUrl} alt={proj.title} className="w-24 h-16 rounded-xl object-cover border border-[#DCEBF7] shrink-0" />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-extrabold text-[#0F172A] truncate">{proj.title}</h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-white text-[#64748B] border border-[#E2E8F0] text-[10px] font-bold">Katalog Existing</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16A34A] border border-emerald-200 text-[10px] font-bold">
                          Aktif &bull; {proj.certificateType}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#0091DA]" /> {proj.location}
                      </p>
                      <p className="text-xs font-bold text-[#0091DA] num-tabular">Mulai {formatRupiah(proj.price)}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-5 pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E8F0]">
                    <div className="text-right">
                      <span className="text-[11px] text-[#64748B] block">Ketersediaan Unit</span>
                      <span className="text-xs font-extrabold text-[#0F172A] num-tabular">{available} Tersedia / {total} Total</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/listing/${proj.id}/siteplan/builder`}
                        className="px-3 py-2 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] text-xs font-bold inline-flex items-center gap-1">
                        <MapIcon className="w-3.5 h-3.5" /> Siteplan
                      </Link>
                      <Link href={`/listing/${proj.id}`}
                        className="px-3 py-2 rounded-xl border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-[#0F172A] text-xs font-bold">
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
