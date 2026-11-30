"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { StageStepper } from "@/components/modules/StageStepper";
import { LedgerTable } from "@/components/modules/LedgerTable";
import {
  INITIAL_USERS,
  INITIAL_TRANSACTIONS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_PROPERTIES,
  getSiteplanStats,
} from "@/lib/data";
import {
  getAuthSession,
  USER_ACCOUNT,
  AuthSession,
  getSavedPropertyIds,
  getSavedKavlingIds,
} from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import {
  Wallet,
  CheckCircle2,
  UserPlus,
  ArrowDownToLine,
  ChevronRight,
  Bookmark,
  MapPin,
  Bell,
  Target,
  Users,
  TrendingUp,
  Copy,
  Check,
  Share2,
  QrCode,
  Info,
  Building,
  Layers,
} from "lucide-react";

const COMMISSION_CHART = [
  { month: "Ags", val: 15, amount: "Rp 15.000.000" },
  { month: "Sep", val: 22, amount: "Rp 22.000.000" },
  { month: "Okt", val: 29, amount: "Rp 29.000.000" },
  { month: "Nov", val: 38, amount: "Rp 38.000.000" },
  { month: "Des", val: 48, amount: "Rp 48.000.000" },
  { month: "Jan", val: 68, amount: "Rp 70.000.000", highlight: true },
];

const RECENT_COMMISSIONS = [
  { date: "20 Jan 2025", property: "Green Residence Bandung", value: 200_000_000, commission: 10_000_000, status: "Selesai" },
  { date: "18 Jan 2025", property: "Bukit Asri Residence", value: 200_000_000, commission: 10_000_000, status: "Selesai" },
  { date: "15 Jan 2025", property: "Taman Cendana City", value: 200_000_000, commission: 10_000_000, status: "Selesai" },
];

export default function DashboardOverviewPage() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedKavlings, setSavedKavlings] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [chartRange, setChartRange] = useState("6 Bulan Terakhir");

  useEffect(() => {
    setMounted(true);
    setSession(getAuthSession());
    setSavedIds(getSavedPropertyIds());
    setSavedKavlings(getSavedKavlingIds());
    const onAuthChanged = () => setSession(getAuthSession());
    const onFavChanged = () => {
      setSavedIds(getSavedPropertyIds());
      setSavedKavlings(getSavedKavlingIds());
    };
    window.addEventListener("auth-changed", onAuthChanged);
    window.addEventListener("favorites-changed", onFavChanged);
    return () => {
      window.removeEventListener("auth-changed", onAuthChanged);
      window.removeEventListener("favorites-changed", onFavChanged);
    };
  }, []);

  const currentSession = (mounted && session) ? session : USER_ACCOUNT;
  const isDeveloper = currentSession.role === "DEVELOPER";
  const user = INITIAL_USERS[0];
  const activeTrx = INITIAL_TRANSACTIONS[0];
  const activeProperty = INITIAL_PROPERTIES[0];

  const devCompany = currentSession.developerCompany || "PT Saloka Graha Perkasa";
  const ownedProperties = INITIAL_PROPERTIES.filter((p) => p.developer === devCompany);
  const devTotals = ownedProperties.reduce(
    (acc, p) => {
      const s = getSiteplanStats(p.id);
      return {
        total: acc.total + s.total,
        available: acc.available + s.available,
        reserved: acc.reserved + s.reserved,
        sold: acc.sold + s.sold,
      };
    },
    { total: 0, available: 0, reserved: 0, sold: 0 }
  );
  const savedProperties = INITIAL_PROPERTIES.filter((p) => savedIds.includes(p.id));

  const affiliateUrl = `https://roomakita.com/aff/${currentSession.salokaId || "member"}`;
  const handleCopyLink = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(affiliateUrl);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0]">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            {isDeveloper ? "Dashboard Developer" : "Dashboard Member"}
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Selamat datang, <strong className="text-[#0F172A]">{currentSession.fullName}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/referral"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-xs font-semibold border border-[#E2E8F0] transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-[#005CE6]" />
            + Daftarkan Referral
          </Link>
          <Link
            href="/wallet"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#005CE6] hover:bg-[#0047B3] text-white text-xs font-semibold transition-colors"
          >
            <ArrowDownToLine className="w-3.5 h-3.5" />
            Tarik Saldo
          </Link>
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E2E8F0]">
            <div className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0F172A]">
              <Bell className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1">
              <div className="w-7 h-7 rounded-full bg-[#005CE6] text-white text-[11px] font-bold flex items-center justify-center">
                {currentSession.fullName.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-left leading-tight">
                <span className="text-xs font-bold text-[#0F172A] block truncate max-w-[120px]">{currentSession.fullName}</span>
                <span className="text-[10px] text-[#64748B]">{isDeveloper ? "Developer Partner" : "Member Affiliate"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Card: Target Rumah Impian Saya + Pencapaian Komisi */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Target House */}
        <div className="lg:col-span-7 p-4 md:p-5 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-full sm:w-56 h-40 rounded-xl overflow-hidden border border-[#E2E8F0] shrink-0 bg-[#F8FAFC]">
            <img
              src={activeProperty.imageUrl}
              alt="Target Rumah Impian"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-1.5 w-full">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-[#005CE6] text-white flex items-center justify-center shrink-0">
                <Target className="w-3.5 h-3.5" />
              </div>
              <h2 className="text-sm md:text-base font-extrabold text-[#0F172A]">
                Target Rumah Impian Saya
              </h2>
            </div>
            <p className="text-xs font-semibold text-[#334155]">Tipe Rumah Minimalis</p>
            <p className="text-xs text-[#64748B]">
              Luas Bangunan 60 m² | Luas Tanah 96 m²
            </p>
            <div className="mt-2 pt-2 border-t border-[#E2E8F0]">
              <span className="text-[11px] font-semibold text-[#64748B] block">Harga Rumah</span>
              <span className="text-2xl md:text-3xl font-extrabold text-[#0F172A] num-tabular tracking-tight">
                Rp200.000.000
              </span>
            </div>
          </div>
        </div>

        {/* Right: Pencapaian Komisi */}
        <div className="lg:col-span-5 bg-[#F8FAFC] border-t lg:border-t-0 lg:border-l border-[#E2E8F0] p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5">
                Pencapaian Komisi <Info className="w-3.5 h-3.5 text-[#64748B]" />
              </span>
            </div>
            <div className="text-3xl font-extrabold text-[#16A34A] mt-1 num-tabular">
              35,00%
            </div>
          </div>

          {/* Progress bar */}
          <div className="flex flex-col gap-1">
            <div className="w-full h-6 rounded-full bg-white border border-[#E2E8F0] p-0.5 overflow-hidden flex items-center">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#16A34A] to-[#22C55E] flex items-center justify-center px-2.5 text-[11px] font-bold text-white"
                style={{ width: "38%" }}
              >
                Rp70.000.000
              </div>
            </div>
            <div className="flex justify-end text-[11px] font-semibold text-[#64748B] num-tabular">
              Rp200.000.000
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E2E8F0]">
            <div>
              <span className="text-[11px] text-[#64748B] block">Komisi Terkumpul</span>
              <span className="text-sm font-extrabold text-[#16A34A] num-tabular">Rp70.000.000</span>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-[#64748B] block">Sisa Target</span>
              <span className="text-sm font-extrabold text-[#0F172A] num-tabular">Rp130.000.000</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-[#64748B] font-medium block">Total Komisi</span>
            <span className="text-lg font-extrabold text-[#0F172A] num-tabular">Rp70.000.000</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-[#64748B] font-medium block">Total Transaksi</span>
            <span className="text-lg font-extrabold text-[#0F172A] num-tabular">14 Unit</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-[#64748B] font-medium block">Total Jaringan (Team)</span>
            <span className="text-lg font-extrabold text-[#0F172A] num-tabular">128 Member</span>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center gap-3.5 shadow-xs">
          <div className="w-11 h-11 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs text-[#64748B] font-medium block">Potensi Komisi Tim</span>
            <span className="text-lg font-extrabold text-[#0F172A] num-tabular">Rp28.500.000</span>
          </div>
        </div>
      </div>

      {/* Middle 2-Column Row: Link Affiliate Saya & Team Network */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Link Affiliate Saya */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
              <Share2 className="w-4 h-4 text-[#005CE6]" />
              Link Affiliate Saya
            </h3>
            <p className="text-xs text-[#64748B] mt-1">
              Bagikan link ini untuk mendapatkan komisi dari setiap transaksi properti.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2">
            <span className="text-xs font-medium text-[#0F172A] truncate flex-1">{affiliateUrl}</span>
            <button
              type="button"
              onClick={handleCopyLink}
              title="Salin Link"
              className="p-1.5 rounded bg-white border border-[#E2E8F0] hover:border-[#005CE6] text-[#0F172A] cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="flex-1 py-2 px-4 rounded-lg bg-[#005CE6] hover:bg-[#0047B3] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              {copied ? "Link Tersalin!" : "Bagikan Link"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent("Cek properti pilihan di RoomaKita: " + affiliateUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
            >
              WA
            </a>
            <Link
              href="/referral"
              className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#005CE6] text-[#0F172A]"
              title="Lihat QR & Pohon Referral"
            >
              <QrCode className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Team Network Mini Tree */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#005CE6]" />
              Team Network
            </h3>
            <Link href="/referral" className="text-xs font-bold text-[#005CE6] hover:underline flex items-center gap-0.5">
              Lihat Detail <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex flex-col items-center gap-3">
            {/* Root Node */}
            <div className="px-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#005CE6]/40 flex items-center gap-2.5 shadow-2xs">
              <div className="w-7 h-7 rounded-full bg-[#005CE6] text-white text-[11px] font-bold flex items-center justify-center">
                {currentSession.fullName.slice(0, 2).toUpperCase()}
              </div>
              <div className="text-left leading-tight">
                <span className="text-xs font-bold text-[#0F172A] block">Anda</span>
                <span className="text-[10px] text-[#64748B]">({currentSession.fullName})</span>
              </div>
            </div>

            {/* Connector lines */}
            <div className="w-2/3 h-3 border-t border-x border-[#CBD5E1] rounded-t-md" />

            {/* 3 Levels */}
            <div className="grid grid-cols-3 gap-3 w-full">
              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#005CE6] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#0F172A] block">Level 1</span>
                  <span className="text-[11px] text-[#64748B] font-semibold">12 Member</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#0F172A] block">Level 2</span>
                  <span className="text-[11px] text-[#64748B] font-semibold">48 Member</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#0F172A] flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#0F172A] block">Level 3</span>
                  <span className="text-[11px] text-[#64748B] font-semibold">68 Member</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2-Column Row: Transaksi Terbaru & Perkembangan Komisi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Transaksi Terbaru */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F172A]">Transaksi Terbaru</h3>
            <Link href="/transactions/trx-88129" className="text-xs font-bold text-[#005CE6] hover:underline flex items-center gap-0.5">
              Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#64748B] border-b border-[#E2E8F0]">
                  <th className="py-2 px-2.5 font-semibold">Tanggal</th>
                  <th className="py-2 px-2.5 font-semibold">Properti</th>
                  <th className="py-2 px-2.5 font-semibold">Nilai Transaksi</th>
                  <th className="py-2 px-2.5 font-semibold">Komisi Anda</th>
                  <th className="py-2 px-2.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {RECENT_COMMISSIONS.map((row) => (
                  <tr key={row.date + row.property} className="hover:bg-[#F8FAFC]">
                    <td className="py-2.5 px-2.5 text-[#64748B] whitespace-nowrap">{row.date}</td>
                    <td className="py-2.5 px-2.5 font-semibold text-[#0F172A]">{row.property}</td>
                    <td className="py-2.5 px-2.5 num-tabular text-[#0F172A]">{formatRupiah(row.value)}</td>
                    <td className="py-2.5 px-2.5 num-tabular font-bold text-[#0F172A]">{formatRupiah(row.commission)}</td>
                    <td className="py-2.5 px-2.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Perkembangan Komisi Chart */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#005CE6]" />
              Perkembangan Komisi
            </h3>
            <select
              value={chartRange}
              onChange={(e) => setChartRange(e.target.value)}
              aria-label="Rentang Grafik Komisi"
              className="text-[11px] font-semibold bg-[#F8FAFC] border border-[#E2E8F0] rounded-md px-2.5 py-1 text-[#0F172A]"
            >
              <option>6 Bulan Terakhir</option>
              <option>12 Bulan Terakhir</option>
            </select>
          </div>

          <div className="flex items-end justify-between gap-3 h-40 pt-6 border-b border-[#E2E8F0] px-2">
            {COMMISSION_CHART.map((bar) => (
              <div key={bar.month} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end relative">
                {bar.highlight && (
                  <span className="absolute -top-5 px-2 py-0.5 rounded bg-[#16A34A] text-white text-[10px] font-bold whitespace-nowrap shadow-xs">
                    {bar.amount}
                  </span>
                )}
                <div
                  className="w-full max-w-[42px] rounded-t-md bg-gradient-to-t from-[#16A34A] to-[#4ADE80] transition-all"
                  style={{ height: `${bar.val}%` }}
                  title={`${bar.month}: ${bar.amount}`}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between px-2 text-[11px] font-semibold text-[#64748B]">
            {COMMISSION_CHART.map((bar) => (
              <span key={bar.month} className="flex-1 text-center">{bar.month}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Preserved Existing Features: 8-Stage KPR Tracker + Ledger + Role Portfolio */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-[#005CE6]" />
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Pelacakan Progres KPR 8 Tahap ({activeProperty.title})</h3>
              <p className="text-xs text-[#64748B]">Transparansi status transaksi #{activeTrx.id} hingga BAST serah kunci</p>
            </div>
          </div>
          <Link href={`/transactions/${activeTrx.id}`} className="text-xs font-bold text-[#005CE6] hover:underline">
            Detail Tahapan →
          </Link>
        </div>
        <StageStepper currentStage={activeTrx.currentStage} />
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#005CE6]" />
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Mutasi Buku Besar &amp; Pajak PPh 21</h3>
              <p className="text-xs text-[#64748B]">Ringkasan saldo dompet {formatRupiah(user.walletBalance)} • Pending Escrow {formatRupiah(user.pendingEscrow)}</p>
            </div>
          </div>
          <Link href="/wallet" className="text-xs font-bold text-[#005CE6] hover:underline">
            Buka Buku Besar →
          </Link>
        </div>
        <LedgerTable entries={INITIAL_LEDGER_ENTRIES.slice(0, 4)} />
      </div>

      {/* Role-Specific Portfolio Section (Developer Projects OR Customer Saved Units) */}
      {isDeveloper ? (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-sm font-bold text-[#0F172A]">Proyek &amp; Performa Kavling Milik ({devCompany})</h3>
              <p className="text-xs text-[#64748B]">Ringkasan real-time dari seluruh siteplan proyek yang Anda kelola</p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="px-2.5 py-1 rounded bg-[#F8FAFC] text-[#005CE6] border border-[#E2E8F0]">
                {devTotals.available} Tersedia
              </span>
              <span className="px-2.5 py-1 rounded bg-[#F8FAFC] text-[#0F172A] border border-[#E2E8F0]">
                {devTotals.reserved} Dipesan
              </span>
              <span className="px-2.5 py-1 rounded bg-[#0F172A] text-white">
                {devTotals.sold} Terjual
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ownedProperties.map((prop) => {
              const s = getSiteplanStats(prop.id);
              return (
                <div key={prop.id} className="p-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex flex-col justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#005CE6] uppercase">{prop.city || "Indonesia"} • {prop.certificateType}</span>
                    <h4 className="text-sm font-bold text-[#0F172A] mt-0.5">{prop.title}</h4>
                    <p className="text-xs text-[#64748B] mt-0.5 line-clamp-1">{prop.location}</p>
                    <div className="grid grid-cols-3 gap-2 mt-3 text-center">
                      <div className="p-1.5 rounded bg-white border border-[#E2E8F0]">
                        <span className="text-xs font-extrabold text-[#005CE6] block">{s.available}</span>
                        <span className="text-[10px] text-[#64748B]">Tersedia</span>
                      </div>
                      <div className="p-1.5 rounded bg-white border border-[#E2E8F0]">
                        <span className="text-xs font-extrabold text-[#0F172A] block">{s.reserved}</span>
                        <span className="text-[10px] text-[#64748B]">Proses</span>
                      </div>
                      <div className="p-1.5 rounded bg-white border border-[#E2E8F0]">
                        <span className="text-xs font-extrabold text-[#64748B] block">{s.sold}</span>
                        <span className="text-[10px] text-[#64748B]">Terjual</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                    <Link href={`/listing/${prop.id}/siteplan`} className="flex-1 text-center py-1.5 rounded bg-white border border-[#E2E8F0] text-xs font-semibold text-[#0F172A] hover:bg-slate-50">
                      Lihat Siteplan
                    </Link>
                    <Link href={`/listing/${prop.id}/siteplan/builder`} className="flex-1 text-center py-1.5 rounded bg-[#005CE6] text-xs font-semibold text-white hover:bg-[#0047B3]">
                      Edit di Studio
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-[#005CE6]" />
              <div>
                <h3 className="text-sm font-bold text-[#0F172A]">Proyek &amp; Kavling Tersimpan ({savedProperties.length} Proyek • {savedKavlings.length} Kavling)</h3>
                <p className="text-xs text-[#64748B]">Daftar hunian favorit yang sedang Anda pantau</p>
              </div>
            </div>
            <Link href="/catalog" className="text-xs font-bold text-[#005CE6] hover:underline">
              Jelajahi Katalog →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {savedProperties.map((prop) => {
              const s = getSiteplanStats(prop.id);
              return (
                <div key={prop.id} className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#0F172A] block truncate">{prop.title}</span>
                    <span className="text-[11px] text-[#64748B] block truncate">{prop.location}</span>
                    <span className="text-[11px] font-bold text-[#005CE6] mt-1 block">{formatRupiah(prop.price)} • {s.available} Kavling Tersedia</span>
                  </div>
                  <Link href={`/listing/${prop.id}/siteplan`} className="shrink-0 px-3 py-1.5 rounded-md bg-white border border-[#005CE6]/30 text-[#005CE6] hover:bg-[#005CE6] hover:text-white text-xs font-semibold flex items-center gap-1 transition-colors">
                    <MapPin className="w-3 h-3" /> Siteplan
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
