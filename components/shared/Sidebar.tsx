"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { RoomaKitaLogo } from "@/components/shared/RoomaKitaLogo";
import {
  LayoutDashboard,
  Clock,
  Wallet,
  ShieldCheck,
  Building2,
  FileText,
  Headphones,
  LogOut,
  Link2,
  Target,
  UserCheck,
  HelpCircle,
  Users,
  MapPin,
  BarChart3,
  Settings,
  Home,
} from "lucide-react";
import { getAuthSession, logout, AuthSession } from "@/lib/auth";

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
  const isBank = currentSession.role === "BANK";

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Exact menu structure from designsystem3 & showcase2
  const userLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/affiliate", label: "Link Affiliate", icon: Link2 },
    { href: "/referral", label: "Team Network", icon: Users },
    { href: "/wallet", label: "Komisi Saya", icon: Wallet },
    { href: "/transactions", label: "Transaksi Saya", icon: Clock },
    { href: "/target-rumah", label: "Target Rumah", icon: Target },
    { href: "/dashboard/kpr", label: "Pengajuan KPR", icon: FileText },
    { href: "/dashboard/event", label: "Kalender Event", icon: Clock },
    { href: "/profil", label: "Profil Member", icon: UserCheck },
    { href: "/pengaturan", label: "Pengaturan", icon: Settings },
    { href: "/bantuan", label: "Bantuan", icon: HelpCircle },
  ];

  // Exact menu structure from designsystem3 08–13
  const developerLinks = [
    { href: "/developer", label: "Dashboard", icon: LayoutDashboard },
    { href: "/developer/proyek", label: "Manajemen Proyek", icon: Building2 },
    { href: "/developer/verifikasi", label: "Verifikasi Developer", icon: ShieldCheck },
    { href: "/properties", label: "Properti / Listing", icon: Home },
    { href: "/developer/rumah", label: "Upload Rumah & Siteplan", icon: MapPin },
    { href: "/developer/konten", label: "Video, Banner & Event", icon: FileText },
    { href: "/developer/penjualan", label: "Booking & Penjualan", icon: Clock },
    { href: "/developer/laporan", label: "Laporan Penjualan", icon: BarChart3 },
    { href: "/bantuan", label: "Bantuan", icon: HelpCircle },
  ];

  // Exact menu structure from designsystem3 14–19
  const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/member", label: "Manajemen Member", icon: Users },
    { href: "/admin/developer", label: "Manajemen Developer", icon: Building2 },
    { href: "/approvals", label: "Approval & Verifikasi", icon: ShieldCheck },
    { href: "/properties", label: "Manajemen Properti", icon: Home },
    { href: "/coretax", label: "Komisi & Ledger", icon: FileText },
    { href: "/admin/konten", label: "Banner & Event", icon: FileText },
    { href: "/support-tickets", label: "Support Ticket", icon: Headphones },
  ];

  const bankLinks = [
    { href: "/bank", label: "Pengajuan KPR Masuk", icon: FileText },
    { href: "/bantuan", label: "Bantuan", icon: HelpCircle },
  ];
  const activeLinks = isAdmin ? adminLinks : isDeveloper ? developerLinks : isBank ? bankLinks : userLinks;

  return (
    <aside
      suppressHydrationWarning
      className="w-[238px] rk-sidebar-navy text-white min-h-[calc(100vh-64px)] p-4 flex flex-col justify-between shrink-0 hidden lg:flex border-r border-[#0D3C8C]"
    >
      <div className="flex flex-col gap-5">
        {/* Top White Logo Mark inside Deep Navy Sidebar */}
        <div className="px-2 pt-1 pb-3 border-b border-white/10">
          <Link href="/">
            <RoomaKitaLogo variant="white" size="sm" />
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex flex-col gap-1">
          {activeLinks.map((item) => {
            const Icon = item.icon;
            const isExactRoot =
              item.href === "/dashboard" ||
              item.href === "/developer" ||
              item.href === "/admin" ||
              item.href === "/bank";
            const isActive = isExactRoot
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all",
                  isActive
                    ? "bg-[#0091DA] text-white font-bold shadow-xs"
                    : "text-slate-200/85 hover:text-white hover:bg-white/10"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Logout Button (Matching showcase4 & designsystem3 sidebars) */}
      <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-slate-200/90 hover:text-white hover:bg-white/10 text-xs font-semibold transition-colors cursor-pointer text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
