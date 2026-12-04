"use client";

import React, { useState, useEffect } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { getAuthSession, AuthSession } from "@/lib/auth";
import { INITIAL_PROPERTIES } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import type {
  TargetHouseGoal,
  TargetHouseHistoryEntry,
  TargetProgress,
  MemberDashboardMetrics,
} from "@/lib/target-house";
import { Target, CheckCircle2, Calendar, AlertCircle, Pencil, X } from "lucide-react";

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
}

const DEFAULT_HERO_IMG =
  "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80";

export default function TargetRumahPage() {
  const { showToast } = useFavoriteModal();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [goal, setGoal] = useState<TargetHouseGoal | null>(null);
  const [history, setHistory] = useState<TargetHouseHistoryEntry[]>([]);
  const [progress, setProgress] = useState<TargetProgress | null>(null);
  const [metrics, setMetrics] = useState<MemberDashboardMetrics | null>(null);

  const [showEditor, setShowEditor] = useState(false);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>("custom");
  const [targetHouseName, setTargetHouseName] = useState("Rumah Tipe 36");
  const [houseType, setHouseType] = useState("Rumah");
  const [targetHousePrice, setTargetHousePrice] = useState("200000000");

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

    fetch("/api/target-house", { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!ok) return;
        setGoal(json.goal);
        setHistory(json.history || []);
        setProgress(json.progress);
        setMetrics(json.metrics);
        if (json.goal) {
          setSelectedPropertyId(json.goal.propertyId || "custom");
          setTargetHouseName(json.goal.targetHouseName);
          setHouseType(json.goal.houseType || "Rumah");
          setTargetHousePrice(String(json.goal.targetHousePrice));
        }
      })
      .finally(() => setLoading(false));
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
        setShowEditor(false);
        showToast("Berhasil!", "Target rumah berhasil diperbarui.");
      }
    } catch {
      setFeedback({ type: "err", text: "Terjadi kesalahan jaringan saat menyimpan." });
    } finally {
      setSaving(false);
    }
  };

  const displayName = goal?.targetHouseName || "Rumah Tipe 36";
  const displayPrice = goal?.targetHousePrice ?? 200000000;
  const collectedAmount =
    progress?.eligiblePersonalCommission ?? metrics?.eligiblePersonalCommission ?? 70000000;
  const remainingAmount = progress?.remainingTarget ?? Math.max(displayPrice - collectedAmount, 0);
  const pct = Math.min(
    100,
    Math.round(progress?.achievementPercentage ?? (collectedAmount / Math.max(displayPrice, 1)) * 100)
  );
  const heroImage = goal?.imageUrl || DEFAULT_HERO_IMG;

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="space-y-5 max-w-[1160px]">
        <header className="rk-card px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-[#0F172A] tracking-tight">Target Rumah</h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Pantau dan atur target kepemilikan rumah dari akumulasi komisi Anda
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#E6F5FC] text-[#0091DA] text-xs font-bold border border-[#B3E2FA] self-start sm:self-auto">
            {session?.fullName || "Andi Pratama"}
          </span>
        </header>

        {loading ? (
          <div className="rk-card h-64 animate-pulse" />
        ) : (
          <>
            {/* Hero Target Card — Reference: showcase2/08 & designsystem3/03 */}
            <section className="rk-card p-6 bg-[#F0F9FF] border-[#B3E2FA]">
              <div className="mb-5">
                <h2 className="text-xl font-extrabold text-[#0F172A]">Target Rumah Pertama Saya</h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Capai rumah impian dengan komisi Anda ({displayName})
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 relative rounded-2xl overflow-hidden border border-[#DCEBF7] shadow-sm aspect-[16/10] bg-white">
                  <img
                    src={heroImage}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#16A34A] text-white text-[11px] font-bold shadow">
                    12 Bulan
                  </span>
                </div>

                <div className="md:col-span-7 flex flex-col gap-4">
                  <div>
                    <div className="text-3xl font-extrabold text-[#0F172A] num-tabular">
                      {formatRupiah(displayPrice)}
                    </div>
                    <span className="text-xs font-medium text-[#64748B]">Harga Target</span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-xl font-extrabold text-[#16A34A] num-tabular mr-2">
                          {pct}%
                        </span>
                        <span className="text-xs font-medium text-[#64748B]">Pencapaian</span>
                      </div>
                      <span className="text-xs font-bold text-[#0F172A] num-tabular">
                        {formatRupiah(collectedAmount)} terkumpul
                      </span>
                    </div>
                    <div className="w-full h-3.5 rounded-full bg-white border border-[#DCEBF7] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#16A34A] transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2 border-t border-[#DCEBF7]">
                    <div>
                      <div className="text-2xl font-extrabold text-[#0F172A] num-tabular">
                        {formatRupiah(remainingAmount)}
                      </div>
                      <span className="text-xs font-medium text-[#64748B]">Sisa Target</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowEditor((v) => !v)}
                      className="rk-btn-primary text-white rounded-xl px-5 py-2.5 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      {showEditor ? <X className="w-4 h-4" /> : <Pencil className="w-3.5 h-3.5" />}
                      {showEditor ? "Tutup Form" : "Edit Target"}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {showEditor && (
              <form onSubmit={handleSave} className="rk-card p-5 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#0091DA]" />
                    <h3 className="text-sm font-extrabold text-[#0F172A]">
                      {goal ? "Ubah Target Rumah Saya" : "Atur Target Rumah Baru"}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-[#64748B] flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#0091DA]" /> Durasi: 12 Bulan
                  </span>
                </div>

                {feedback && (
                  <div
                    className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${feedback.type === "ok"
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#0F172A]">
                      Pilih dari Katalog Proyek (Opsional)
                    </label>
                    <select
                      value={selectedPropertyId}
                      onChange={(e) => handleSelectProperty(e.target.value)}
                      className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-lg px-3 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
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
                    <label className="text-xs font-semibold text-[#0F172A]">Nama Target Hunian</label>
                    <input
                      type="text"
                      required
                      value={targetHouseName}
                      onChange={(e) => setTargetHouseName(e.target.value)}
                      placeholder="Contoh: Rumah Tipe 36"
                      className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-lg px-3 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#0F172A]">Tipe Hunian</label>
                    <input
                      type="text"
                      value={houseType}
                      onChange={(e) => setHouseType(e.target.value)}
                      className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-lg px-3 py-2.5 text-[#0F172A] focus:outline-none focus:border-[#0091DA]"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-[#0F172A]">Harga Target (Rp)</label>
                    <input
                      type="number"
                      required
                      min={1000000}
                      step={1000000}
                      value={targetHousePrice}
                      onChange={(e) => setTargetHousePrice(e.target.value)}
                      className="text-xs bg-[#F4F9FE] border border-[#DCEBF7] rounded-lg px-3 py-2.5 text-[#0F172A] num-tabular focus:outline-none focus:border-[#0091DA]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowEditor(false)}
                    className="px-4 py-2 rounded-lg border border-[#DCEBF7] text-xs font-bold text-[#64748B] hover:bg-[#F4F9FE] cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rk-btn-primary text-white rounded-xl px-5 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
                  >
                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                  </button>
                </div>
              </form>
            )}

            {/* Riwayat Target Card */}
            <section className="rk-card p-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0] mb-3">
                <h3 className="text-base font-extrabold text-[#0F172A]">Riwayat Target</h3>
                <span className="text-xs text-[#64748B]">
                  Progres berjalan dari komisi terverifikasi
                </span>
              </div>

              <div className="divide-y divide-[#F1F5F9]">
                <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                  <div>
                    <div className="font-bold text-[#0F172A]">{displayName}</div>
                    <div className="text-xs text-[#64748B] mt-0.5">
                      {goal ? `Batas Waktu: ${formatShortDate(goal.deadlineDate)}` : "Target Aktif Periode 12 Bulan"}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-[#0F172A] num-tabular">
                      {formatRupiah(displayPrice)}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA] text-[11px] font-bold">
                      {progress?.isAchieved ? "Tercapai" : "Sedang Berjalan"}
                    </span>
                  </div>
                </div>

                {history.slice(0, 4).map((h) => (
                  <div key={h.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-bold text-[#0F172A] block">{h.targetHouseName}</span>
                      <span className="text-[11px] text-[#64748B]">
                        {formatShortDate(h.timestamp)} &bull; {h.action}
                      </span>
                    </div>
                    <span className="font-bold text-[#0F172A] num-tabular">
                      {formatRupiah(h.targetHousePrice)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </AuthGuard>
  );
}
