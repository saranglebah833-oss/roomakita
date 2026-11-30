"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Home,
  Clock,
  GitFork,
  Wallet,
  Zap,
  ShieldCheck,
  Building2,
  FileText,
  Headphones,
  LogOut,
  RefreshCw,
  Link2,
  Target,
  UserCheck,
  HelpCircle,
  Crown,
} from "lucide-react";
import {
  getAuthSession,
  logout,
  setAuthSession,
  USER_ACCOUNT,
  DEVELOPER_ACCOUNT,
  ADMIN_ACCOUNT,
  AuthSession,
} from "@/lib/auth";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<AuthSession>(USER_ACCOUNT);

  useEffect(() => {
    setMounted(true);
    setSession(getAuthSession());
    const onAuthChanged = () => setSession(getAuthSession());
    window.addEventListener("auth-changed", onAuthChanged);
    return () => window.removeEventListener("auth-changed", onAuthChanged);
  }, []);

  const currentSession = mounted ? session : USER_ACCOUNT;
  const isAdmin = currentSession.role === "ADMIN";
  const isDeveloper = currentSession.role === "DEVELOPER";

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleSwitchRole = () => {
    const nextSession = isAdmin
      ? DEVELOPER_ACCOUNT
      : isDeveloper
      ? USER_ACCOUNT
      : ADMIN_ACCOUNT;
    setAuthSession(nextSession);
    router.push(nextSession.role === "ADMIN" ? "/approvals" : nextSession.role === "DEVELOPER" ? "/properties" : "/dashboard");
  };

  const userLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/referral", label: "Team Network & Link", icon: Link2 },
    { href: "/wallet", label: "Komisi & Buku Besar", icon: Wallet },
    { href: "/transactions/trx-88129", label: "Transaksi & KPR", icon: Clock },
    { href: "/catalog", label: "Target Rumah Impian", icon: Target },
    { href: "/upgrade", label: "Lisensi Agency", icon: Zap },
    { href: "/kyc", label: "Profil & KYC Member", icon: UserCheck },
  ];

  const developerLinks = [
    { href: "/dashboard", label: "Dashboard Developer", icon: LayoutDashboard },
    { href: "/properties", label: "Proyek & Unit Milik", icon: Building2 },
    { href: "/listing/prop-slk-b3-12/siteplan/builder", label: "Siteplan Studio", icon: ShieldCheck },
    { href: "/catalog", label: "Katalog Publik", icon: Home },
    { href: "/transactions/trx-88129", label: "Progres Pembeli", icon: Clock },
  ];

  const adminLinks = [
    { href: "/approvals", label: "Dashboard Approval", icon: ShieldCheck },
    { href: "/support-tickets", label: "Tiket CS Service", icon: Headphones },
    { href: "/properties", label: "Verifikasi Unit", icon: Building2 },
    { href: "/coretax", label: "Rekap Pajak CoreTax", icon: FileText },
    { href: "/catalog", label: "Katalog Properti", icon: Home },
  ];

  const activeLinks = isAdmin ? adminLinks : isDeveloper ? developerLinks : userLinks;

  return (
    <aside
      suppressHydrationWarning
      className="w-64 bg-gradient-to-b from-[#005CE6] via-[#0044B4] to-[#002D7A] text-white min-h-[calc(100vh-56px)] p-4 flex flex-col justify-between shrink-0 hidden lg:flex"
    >
      <div className="flex flex-col gap-5">
        {/* Top Portal Identity */}
        <div className="flex items-center justify-between px-2 pb-3 border-b border-white/15">
          <div className="flex flex-col">
            <span className="text-sm font-extrabold tracking-tight text-white">roomakita.com</span>
            <span className="text-[10px] text-blue-100">— Cara Baru Punya Rumah</span>
          </div>
          <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-white/15 text-white border border-white/25 uppercase">
            {currentSession.role}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1">
          {activeLinks.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition-all",
                  isActive
                    ? "bg-[#1D74F5] text-white shadow-sm border border-white/25"
                    : "text-blue-100 hover:text-white hover:bg-white/10"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Secondary Actions */}
        <div className="pt-3 border-t border-white/15 flex flex-col gap-1.5">
          <Link
            href="/login"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-blue-100 hover:text-white hover:bg-white/10 transition-colors"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Bantuan &amp; FAQ</span>
          </Link>
          <button
            type="button"
            onClick={handleSwitchRole}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-[11px] font-semibold text-blue-100 hover:text-white hover:bg-white/10 border border-dashed border-white/25 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5" />
              Beralih ke {isAdmin ? "Developer" : isDeveloper ? "Customer" : "Admin"}
            </span>
            <span className="text-[9px] opacity-75">Switch</span>
          </button>
        </div>
      </div>

      {/* Bottom Tier Card + Logout */}
      <div className="flex flex-col gap-2.5 pt-4">
        <div className="p-3 rounded-xl bg-[#0A2558]/60 border border-white/15 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-amber-400/20 border border-amber-300/40 flex items-center justify-center shrink-0">
            <Crown className="w-4 h-4 text-amber-300" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-bold text-white block truncate">
              {isAdmin ? "Admin Back-Office" : isDeveloper ? "Developer Partner" : "Member Affiliate"}
            </span>
            <span className="text-[10px] text-blue-200 block truncate">
              {isAdmin ? "Four-Eyes Checker" : isDeveloper ? "Verified Builder" : "Silver Tier • " + currentSession.fullName}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white/10 hover:bg-red-500/80 text-white border border-white/20 text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar (Logout)
        </button>
      </div>
    </aside>
  );
}
