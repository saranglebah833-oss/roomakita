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
  AuthSession,
} from "@/lib/auth";

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    setMounted(true);
    setSession(getAuthSession());
    const onAuthChanged = () => setSession(getAuthSession());
    window.addEventListener("auth-changed", onAuthChanged);
    return () => window.removeEventListener("auth-changed", onAuthChanged);
  }, []);

  if (!mounted || !session) return null;

  const currentSession = session;
  const isAdmin = currentSession.role === "ADMIN";
  const isDeveloper = currentSession.role === "DEVELOPER";

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const userLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/target-rumah", label: "Target Rumah", icon: Target },
    { href: "/wallet", label: "Komisi & Buku Besar", icon: Wallet },
    { href: "/referral", label: "Team Network & Link", icon: Link2 },
    { href: "/transactions/trx-88129", label: "Transaksi & KPR", icon: Clock },
    { href: "/catalog", label: "Katalog Properti", icon: Home },
    { href: "/upgrade", label: "Lisensi Agency", icon: Zap },
    { href: "/kyc", label: "Profil & KYC", icon: UserCheck },
  ];

  const developerLinks = [
    { href: "/developer", label: "Dashboard Developer", icon: LayoutDashboard },
    { href: "/properties", label: "Proyek & Unit Milik", icon: Building2 },
    { href: "/listing/prop-slk-b3-12/siteplan/builder", label: "Siteplan Studio", icon: ShieldCheck },
    { href: "/catalog", label: "Katalog Publik", icon: Home },
    { href: "/transactions/trx-88129", label: "Progres Pembeli", icon: Clock },
  ];

  const adminLinks = [
    { href: "/admin", label: "Control Center", icon: LayoutDashboard },
    { href: "/approvals", label: "Approval & Four-Eyes", icon: ShieldCheck },
    { href: "/properties", label: "Manajemen Properti", icon: Building2 },
    { href: "/coretax", label: "Komisi & CoreTax", icon: FileText },
    { href: "/support-tickets", label: "Tiket CS Service", icon: Headphones },
    { href: "/catalog", label: "Katalog Properti", icon: Home },
  ];

  const activeLinks = isAdmin ? adminLinks : isDeveloper ? developerLinks : userLinks;

  return (
    <aside
      suppressHydrationWarning
      className="w-60 bg-[#0A2540] text-white min-h-[calc(100vh-56px)] p-3.5 flex flex-col justify-between shrink-0 hidden lg:flex border-r border-[#1E3A5F]"
    >
      <div className="flex flex-col gap-4">
        {/* Top Portal Identity */}
        <div className="flex items-center justify-between px-2.5 pb-3 border-b border-white/10">
          <div className="flex flex-col">
            <span className="text-sm font-bold tracking-tight text-white">RoomaKita</span>
            <span className="text-[10px] text-slate-300">PropTech &amp; Affiliate</span>
          </div>
          <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-white/10 text-slate-100 border border-white/15 uppercase">
            {currentSession.role}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-0.5">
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
                  "flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors",
                  isActive
                    ? "bg-[#005CE6] text-white font-semibold"
                    : "text-slate-300 hover:text-white hover:bg-white/10"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Secondary Actions */}
        <div className="pt-2 border-t border-white/10 flex flex-col gap-0.5">
          <Link
            href="/login"
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <HelpCircle className="w-4 h-4 shrink-0" />
            <span>Bantuan &amp; FAQ</span>
          </Link>
        </div>
      </div>

      {/* Bottom Tier Card + Logout */}
      <div className="flex flex-col gap-2 pt-3 border-t border-white/10">
        <div className="p-2.5 rounded-lg bg-[#0F2F52] border border-white/10 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-md bg-amber-500/15 border border-amber-400/30 flex items-center justify-center shrink-0">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <span className="text-xs font-semibold text-white block truncate">
              {isAdmin ? "Admin Back-Office" : isDeveloper ? "Developer Partner" : "Member Affiliate"}
            </span>
            <span className="text-[10px] text-slate-300 block truncate">
              {currentSession.fullName}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-white/5 hover:bg-red-600/80 text-slate-200 hover:text-white border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>
    </aside>
  );
}
