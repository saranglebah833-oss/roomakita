"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getAuthSession, AuthSession } from "@/lib/auth";
import { INITIAL_PROPERTIES } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import type {
  TargetHouseGoal,
  TargetHouseHistoryEntry,
  TargetProgress,
  MemberDashboardMetrics,
} from "@/lib/target-house";
import {
  Target,
  CheckCircle2,
  Calendar,
  ArrowLeft,
  Info,
  AlertCircle,
  Home,
} from "lucide-react";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function TargetRumahPage() {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [goal, setGoal] = useState<TargetHouseGoal | null>(null);
  const [history, setHistory] = useState<TargetHouseHistoryEntry[]>([]);
  const [progress, setProgress] = useState<TargetProgress | null>(null);
  const [metrics, setMetrics] = useState<MemberDashboardMetrics | null>(null);

  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("custom");
  const [targetHouseName, setTargetHouseName] = useState("");
  const [houseType, setHouseType] = useState("Rumah Tapak");
  const [targetHousePrice, setTargetHousePrice] = useState("166000000");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const active = getAuthSession();
    setSession(active);
    if (!active) {
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/target-house?memberId=${encodeURIComponent(active.salokaId)}`
        );
        const json = await res.json();
        if (res.ok) {
          setGoal(json.goal);
          setHistory(json.history || []);
          setProgress(json.progress);
          setMetrics(json.metrics);
          if (json.goal) {
            setSelectedPropertyId(json.goal.propertyId || "custom");
            setTargetHouseName(json.goal.targetHouseName);
            setHouseType(json.goal.houseType || "Rumah Tapak");
            setTargetHousePrice(String(json.goal.targetHousePrice));
          }
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSelectProperty = (propId: string) => {
    setSelectedPropertyId(propId);
    if (propId === "custom") return;
    const found = INITIAL_PROPERTIES.find((p) => p.id === propId);
    if (found) {
      setTargetHouseName(found.title);
      setHouseType(found.type);
      setTargetHousePrice(String(found.price));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setFeedback(null);
    setSaving(true);

    const matchedProp =
      selectedPropertyId !== "custom"
        ? INITIAL_PROPERTIES.find((p) => p.id === selectedPropertyId)
        : undefined;

    try {
      const res = await fetch("/api/target-house", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: session.salokaId,
          authenticatedMemberId: session.salokaId,
          propertyId: matchedProp?.id,
          imageUrl: matchedProp?.imageUrl,
          targetHouseName,
          houseType,
          targetHousePrice: Number(targetHousePrice),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: "err", text: json.error || "Gagal menyimpan target." });
      } else {
        setGoal(json.goal);
        setHistory(json.history || []);
        setProgress(json.progress);
        setFeedback({ type: "ok", text: "Target Rumah Pertama berhasil disimpan." });
      }
    } catch {
      setFeedback({ type: "err", text: "Terjadi kesalahan jaringan saat menyimpan." });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-4 max-w-4xl animate-pulse">
        <div className="h-12 bg-white border border-[#E2E8F0] rounded-lg" />
        <div className="h-64 bg-white border border-[#E2E8F0] rounded-lg" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 w-full max-w-[1100px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#005CE6] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Kembali ke Dashboard
          </Link>
          <h1 className="text-xl font-bold text-[#0A2540] tracking-tight">
            Target Rumah Pertama (Periode 12 Bulan)
          </h1>
          <p className="text-xs text-[#64748B]">
            Tetapkan target harga rumah impian untuk memantau akumulasi komisi personal yang sudah terkonfirmasi (vested).
          </p>
        </div>
      </div>

      {/* Persistence Honesty Notice */}
      <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#005CE6] shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-[#0A2540]">Penyimpanan Sesi Aktif:</span>{" "}
          Perubahan target tersimpan untuk akun <strong>@{session?.salokaId}</strong>. Untuk penyimpanan permanen lintas-restart, hubungkan database PostgreSQL.
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Form Atur / Edit Target */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 bg-white rounded-lg border border-[#E2E8F0] p-5 flex flex-col gap-4"
        >
          <div className="flex items-center gap-2 pb-3 border-b border-[#E2E8F0]">
            <Target className="w-4 h-4 text-[#005CE6]" />
            <h2 className="text-sm font-bold text-[#0A2540]">
              {goal ? "Ubah Target Rumah Saya" : "Atur Target Rumah Baru"}
            </h2>
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-md text-xs flex items-center gap-2 border ${
                feedback.type === "ok"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {feedback.type === "ok" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#0F172A]">
              Pilih dari Katalog Proyek (Opsional)
            </label>
            <select
              value={selectedPropertyId}
              onChange={(e) => handleSelectProperty(e.target.value)}
              className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#005CE6]"
            >
              <option value="custom">-- Input Target Manual --</option>
              {INITIAL_PROPERTIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} ({formatRupiah(p.price)})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#0F172A]">
              Nama Target Hunian
            </label>
            <input
              type="text"
              required
              value={targetHouseName}
              onChange={(e) => setTargetHouseName(e.target.value)}
              placeholder="Contoh: Taman Arunika Residence"
              className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#005CE6]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#0F172A]">Tipe Hunian</label>
              <input
                type="text"
                value={houseType}
                onChange={(e) => setHouseType(e.target.value)}
                placeholder="Rumah Tapak"
                className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#005CE6]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#0F172A]">
                Harga Target (Rp)
              </label>
              <input
                type="number"
                required
                min={1000000}
                step={1000000}
                value={targetHousePrice}
                onChange={(e) => setTargetHousePrice(e.target.value)}
                className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-3 py-2 text-[#0F172A] num-tabular focus:outline-none focus:border-[#005CE6]"
              />
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between text-xs">
            <span className="text-[#64748B] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#005CE6]" />
              Durasi Target Standar
            </span>
            <span className="font-bold text-[#0A2540]">12 Bulan</span>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-md bg-[#005CE6] hover:bg-[#0047B3] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : goal ? "Simpan Perubahan Target" : "Tetapkan Target Rumah"}
          </button>
        </form>

        {/* Right: Current Progress & History */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <h2 className="text-sm font-bold text-[#0A2540] flex items-center gap-2">
                <Home className="w-4 h-4 text-[#005CE6]" />
                Status Pencapaian Saat Ini
              </h2>
              {progress?.isAchieved && (
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                  Tercapai 100%
                </span>
              )}
            </div>

            {goal && progress ? (
              <>
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-[#64748B] block">Progres Akumulasi</span>
                    <span className="text-3xl font-extrabold text-emerald-700 num-tabular">
                      {progress.achievementPercentage.toFixed(2)}%
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[#64748B] block">Batas Waktu</span>
                    <span className="text-xs font-bold text-[#0A2540]">
                      {formatShortDate(goal.deadlineDate)}
                    </span>
                  </div>
                </div>

                <div className="w-full h-3 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all"
                    style={{ width: `${progress.achievementPercentage}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-[#E2E8F0] text-xs">
                  <div>
                    <span className="text-[11px] text-[#64748B] block">Komisi Eligible</span>
                    <span className="font-bold text-emerald-700 num-tabular">
                      {formatRupiah(progress.eligiblePersonalCommission)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#64748B] block">Sisa Target</span>
                    <span className="font-bold text-[#0A2540] num-tabular">
                      {formatRupiah(progress.remainingTarget)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-[#64748B] block">Pending Escrow</span>
                    <span className="font-semibold text-amber-700 num-tabular">
                      {formatRupiah(metrics?.pendingEscrowCommission || 0)}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-xs text-[#64748B]">
                Belum ada target yang ditetapkan. Gunakan formulir di samping untuk membuat Target Rumah Pertama Anda.
              </p>
            )}
          </div>

          {/* Target History */}
          <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 flex flex-col gap-3">
            <h3 className="text-sm font-bold text-[#0A2540]">Riwayat Perubahan Target</h3>
            {history.length === 0 ? (
              <p className="text-xs text-[#64748B]">Belum ada riwayat perubahan target.</p>
            ) : (
              <div className="divide-y divide-[#F1F5F9]">
                {history.map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                    <div className="min-w-0">
                      <span className="font-semibold text-[#0F172A] block truncate">
                        {h.targetHouseName}
                      </span>
                      <span className="text-[10px] text-[#64748B]">
                        {formatShortDate(h.timestamp)} &bull; {h.action}
                      </span>
                    </div>
                    <span className="font-bold text-[#0A2540] num-tabular shrink-0">
                      {formatRupiah(h.targetHousePrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
