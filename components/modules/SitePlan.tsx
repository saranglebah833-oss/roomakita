"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  MapPin,
  ArrowRight,
  Edit2,
  Plus,
  Compass,
  LayoutGrid,
} from "lucide-react";
import { DemoKavling, KavlingStatus } from "@/lib/data";
import { getAuthSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import { MasterplanSvgMap } from "./MasterplanSvgMap";
import { loadSketchData, convertLotToDemoKavling } from "@/lib/siteplan-builder";

const STATUS_BADGE: Record<KavlingStatus, { label: string; badgeBg: string }> = {
  kavling: { label: "Tersedia", badgeBg: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]" },
  pembangunan: { label: "Tersedia", badgeBg: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]" },
  ready_stock: { label: "Tersedia", badgeBg: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]" },
  proses_bank: { label: "Reservasi", badgeBg: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]" },
  dipesan: { label: "Reservasi", badgeBg: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]" },
  terjual: { label: "Terjual", badgeBg: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]" },
};

interface Props {
  kavlings: DemoKavling[];
  propertyId: string;
}

export function SitePlan({ kavlings: initialKavlings, propertyId }: Props) {
  const [kavlings, setKavlings] = useState<DemoKavling[]>(initialKavlings);
  const [selected, setSelected] = useState<DemoKavling | null>(initialKavlings[0] || null);
  const [activeBlok, setActiveBlok] = useState("Semua");
  const [viewMode, setViewMode] = useState<"denah" | "grid">("denah");
  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    const s = getAuthSession();
    setCanManage(s?.role === "DEVELOPER" || s?.role === "ADMIN");
    const sketch = loadSketchData(propertyId);
    if (sketch && sketch.lots.length > 0) {
      const custom = sketch.lots.map(convertLotToDemoKavling);
      setKavlings(custom);
      setSelected(custom[0] || null);
    }
  }, [propertyId]);

  const bloks = useMemo(
    () => ["Semua", ...Array.from(new Set(kavlings.map((k) => k.blok)))],
    [kavlings]
  );

  const filtered = useMemo(
    () =>
      kavlings.filter(
        (k) => activeBlok === "Semua" || k.blok.toUpperCase() === activeBlok.toUpperCase()
      ),
    [kavlings, activeBlok]
  );

  const handleAddUnit = (blok: string) => {
    if (!canManage) return;
    const nums = kavlings.filter((k) => k.blok === blok).map((k) => k.nomor);
    const nextNo = nums.length > 0 ? Math.max(...nums) + 1 : 1;
    const newLot: DemoKavling = {
      id: `${propertyId}-${blok}${nextNo}`,
      blok,
      nomor: nextNo,
      kategori: "komersil",
      tipeUnit: "Harmoni",
      luasBangunan: 90,
      luasLahan: 72,
      kamarTidur: 3,
      kamarMandi: 2,
      harga: 375_000_000,
      status: "ready_stock",
    };
    setKavlings((prev) => [...prev, newLot]);
    setSelected(newLot);
  };

  const handleUpdateStatus = (id: string, nextStatus: KavlingStatus) => {
    if (!canManage) return;
    setKavlings((prev) => prev.map((k) => (k.id === id ? { ...k, status: nextStatus } : k)));
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status: nextStatus } : prev));
  };

  const activeUnit = selected || filtered[0] || kavlings[0] || null;
  const activeStatusMeta = activeUnit ? STATUS_BADGE[activeUnit.status] : null;
  const isAvailable =
    activeUnit &&
    (activeUnit.status === "kavling" ||
      activeUnit.status === "ready_stock" ||
      activeUnit.status === "pembangunan");

  return (
    <div className="flex flex-col gap-4">
      {/* Cluster Filter Pills + View Mode Switcher (Matching showcase4/04 & showcase2/04) */}
      <div className="rk-card p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {bloks.map((b) => {
            const label = b === "Semua" ? "Semua Cluster" : `Cluster ${b}`;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setActiveBlok(b)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  activeBlok === b
                    ? "rk-btn-primary text-white shadow-xs"
                    : "bg-[#F4F9FE] text-[#0F172A] border border-[#DCEBF7] hover:border-[#0091DA]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("denah")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              viewMode === "denah"
                ? "bg-[#0091DA] text-white border-[#0091DA]"
                : "bg-white text-[#64748B] border-[#DCEBF7]"
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> Denah
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border cursor-pointer ${
              viewMode === "grid"
                ? "bg-[#0091DA] text-white border-[#0091DA]"
                : "bg-white text-[#64748B] border-[#DCEBF7]"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" /> Grid
          </button>

          {canManage && (
            <>
              <button
                type="button"
                onClick={() => handleAddUnit(activeBlok === "Semua" ? "A" : activeBlok)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Unit
              </button>
              <Link
                href={`/listing/${propertyId}/siteplan/builder`}
                className="px-3 py-1.5 rounded-xl text-xs font-bold rk-btn-primary text-white inline-flex items-center gap-1"
              >
                <Edit2 className="w-3.5 h-3.5" /> Studio
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Interactive Map Canvas */}
      {viewMode === "denah" ? (
        <MasterplanSvgMap
          kavlings={filtered}
          selectedId={activeUnit?.id}
          onSelect={(lot) => setSelected(lot)}
        />
      ) : (
        <div className="rk-card p-5 grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
          {filtered.map((k) => {
            const bg =
              k.status === "terjual"
                ? "bg-[#EF4444] text-white"
                : k.status === "proses_bank" || k.status === "dipesan"
                ? "bg-[#FACC15] text-[#422006]"
                : "bg-[#22C55E] text-white";
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => setSelected(k)}
                className={`p-3 rounded-xl font-extrabold text-xs cursor-pointer transition-transform hover:scale-105 ${bg} ${
                  activeUnit?.id === k.id ? "ring-4 ring-[#0091DA]" : ""
                }`}
              >
                {k.blok}
                {k.nomor}
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Unit Summary Bar (Exact match to showcase4/04_Siteplan-Publik.png & showcase2/04_Siteplan.png) */}
      {activeUnit && activeStatusMeta && (
        <div className="rk-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-bold text-[#64748B] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0091DA]" /> Detail Unit
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${activeStatusMeta.badgeBg}`}
              >
                Blok {activeUnit.blok}
                {activeUnit.nomor} - {activeStatusMeta.label}
              </span>
            </div>
            <p className="text-base font-extrabold text-[#0091DA] num-tabular">
              {formatRupiah(activeUnit.harga)}
            </p>
            <p className="text-xs text-[#64748B]">
              Luas Tanah {activeUnit.luasLahan} m² | Luas Bangunan {activeUnit.luasBangunan} m²
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {canManage && (
              <select
                value={activeUnit.status}
                onChange={(e) => handleUpdateStatus(activeUnit.id, e.target.value as KavlingStatus)}
                aria-label="Ubah Status Unit"
                className="text-xs font-bold bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl px-3 py-2 text-[#0F172A]"
              >
                <option value="ready_stock">Tersedia</option>
                <option value="dipesan">Reservasi</option>
                <option value="terjual">Terjual</option>
              </select>
            )}

            <Link
              href={`/listing/${propertyId}`}
              className="px-4 py-2 rounded-xl border border-[#DCEBF7] bg-white hover:bg-[#F4F9FE] text-xs font-bold text-[#0F172A] inline-flex items-center gap-1.5"
            >
              Lihat Detail →
            </Link>

            {isAvailable ? (
              <Link
                href={`/booking/${propertyId}?kavling=${activeUnit.id}`}
                className="px-5 py-2 rounded-xl rk-btn-primary text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                Pilih Unit
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <span className="px-4 py-2 rounded-xl bg-slate-100 text-[#64748B] text-xs font-bold">
                Unit {activeStatusMeta.label}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
