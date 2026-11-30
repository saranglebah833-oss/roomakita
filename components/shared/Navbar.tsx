"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Wallet,
  Menu,
  X,
  LayoutDashboard,
  Home,
  Clock,
  GitFork,
  FileSpreadsheet,
  Zap,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Headphones,
  Building2,
  FileText,
  MapPin,
} from "lucide-react";
import { getAuthSession, logout, AuthSession } from "@/lib/auth";

const SIDEBAR_ROUTES = [
  "/dashboard",
  "/developer",
  "/target-rumah",
  "/referral",
  "/wallet",
  "/transactions",
  "/upgrade",
  "/approvals",
  "/properties",
  "/coretax",
  "/support-tickets",
  "/admin",
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    setSession(getAuthSession());
    const onAuthChanged = () => setSession(getAuthSession());
    window.addEventListener("auth-changed", onAuthChanged);
    return () => window.removeEventListener("auth-changed", onAuthChanged);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const currentSession = mounted ? session : null;
  const isLoggedIn = Boolean(currentSession);
  const isAdmin = currentSession?.role === "ADMIN";
  const isDeveloper = currentSession?.role === "DEVELOPER";
  const hasSidebar = SIDEBAR_ROUTES.some((r) => pathname.startsWith(r));

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileMenuOpen(false);
    router.push("/login");
  };

  const publicLinks = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/catalog", label: "Katalog Properti", icon: Building2 },
    { href: "/listing/prop-slk-b3-12/siteplan", label: "Siteplan Digital", icon: MapPin },
  ];

  const navLinks = !isLoggedIn
    ? publicLinks
    : isAdmin
    ? [
        { href: "/admin", label: "Control Center", icon: ShieldCheck },
        { href: "/approvals", label: "Approval", icon: FileText },
        { href: "/support-tickets", label: "Tiket CS", icon: Headphones },
        { href: "/properties", label: "Verifikasi Unit", icon: Building2 },
        { href: "/coretax", label: "CoreTax", icon: FileSpreadsheet },
      ]
    : isDeveloper
    ? [
        { href: "/developer", label: "Dashboard Developer", icon: LayoutDashboard },
        { href: "/properties", label: "Proyek & Unit", icon: Building2 },
        { href: "/listing/prop-slk-b3-12/siteplan/builder", label: "Siteplan Studio", icon: ShieldCheck },
        { href: "/catalog", label: "Katalog Publik", icon: Home },
      ]
    : [
        { href: "/dashboard", label: "Dashboard Member", icon: LayoutDashboard },
        { href: "/catalog", label: "Katalog Properti", icon: Home },
        { href: "/transactions/trx-88129", label: "Progres KPR", icon: Clock },
        { href: "/referral", label: "Pohon Komisi", icon: GitFork },
        { href: "/wallet", label: "Buku Besar", icon: FileSpreadsheet },
        { href: "/upgrade", label: "Lisensi Agency", icon: Zap },
      ];

  return (
    <header suppressHydrationWarning className="sticky top-0 left-0 w-full max-w-full z-50 bg-white border-b border-[#E2E8F0]">
      <div className="h-14 w-full max-w-[1440px] mx-auto px-4 md:px-6 flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <Link href="/" className="flex items-center gap-2">
            <img
              src="/images/logo-roomakita.webp"
              alt="RoomaKita.com — Cara Baru Punya Rumah"
              className="h-8 w-auto object-contain"
            />
          </Link>
          {isLoggedIn && (
            <span
              className={`hidden sm:inline-block text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${
                isAdmin
                  ? "bg-[#0F172A] text-white border-[#0F172A]"
                  : "bg-[#F8FAFC] text-[#005CE6] border-[#E2E8F0]"
              }`}
            >
              {isAdmin ? "Admin Portal" : isDeveloper ? "Developer Portal" : "Member Portal"}
            </span>
          )}
        </div>

        {/* Center: Navigation Links (Hidden on desktop when Sidebar is already active to prevent duplicate navigation) */}
        {!hasSidebar && (
          <nav className="hidden xl:flex items-center gap-1 shrink-0">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" && link.href !== "/dashboard" && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-semibold transition-colors select-none whitespace-nowrap shrink-0",
                    isActive
                      ? "bg-[#F1F5F9] text-[#005CE6] border border-[#E2E8F0]"
                      : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right: Auth Actions OR Logged-In Profile */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {!isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3.5 py-1.5 rounded-md text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] border border-[#E2E8F0] transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="px-3.5 py-1.5 rounded-md text-xs font-bold text-white bg-[#005CE6] hover:bg-[#0047B3] shadow-2xs transition-colors"
              >
                Daftar
              </Link>
            </div>
          ) : (
            <>
              {!isAdmin && !isDeveloper && (
                <Link
                  href="/wallet"
                  className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] hover:border-[#005CE6] transition-colors whitespace-nowrap shrink-0"
                >
                  <Wallet className="w-3.5 h-3.5 text-[#005CE6]" />
                  <span className="text-xs font-bold num-tabular">Rp 18.450.000</span>
                </Link>
              )}

              {/* Profile Dropdown Menu */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 rounded-md hover:bg-[#F8FAFC] transition-colors border border-transparent hover:border-[#E2E8F0] cursor-pointer"
                >
                  <div
                    className={`w-7 h-7 rounded-md font-bold text-xs flex items-center justify-center border ${
                      isAdmin
                        ? "bg-[#0F172A] text-white border-[#0F172A]"
                        : "bg-[#005CE6] text-white border-[#005CE6]"
                    }`}
                  >
                    {currentSession!.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-[#0F172A] leading-tight line-clamp-1 max-w-[130px]">
                      {currentSession!.fullName}
                    </span>
                    <span className="text-[9px] font-bold uppercase text-[#005CE6]">
                      {isAdmin ? "Admin" : isDeveloper ? "Developer" : "Member"}
                    </span>
                  </div>
                  <ChevronDown className="w-3 h-3 text-[#64748B]" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E2E8F0] rounded-lg shadow-lg py-2 z-50 flex flex-col gap-1 select-none">
                    <div className="px-3.5 py-2 border-b border-[#E2E8F0] flex flex-col gap-0.5 bg-[#F8FAFC]">
                      <span className="text-xs font-extrabold text-[#0F172A] truncate">
                        {currentSession!.fullName}
                      </span>
                      <span className="text-[11px] text-[#64748B] truncate">
                        {currentSession!.email}
                      </span>
                    </div>

                    <div className="px-2 py-1 flex flex-col gap-0.5">
                      <Link
                        href={isAdmin ? "/admin" : isDeveloper ? "/developer" : "/dashboard"}
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#005CE6]" />
                        {isAdmin ? "Dashboard Admin" : isDeveloper ? "Dashboard Developer" : "Dashboard Member"}
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Keluar (Logout)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Menu"
            className="xl:hidden p-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 flex flex-col gap-3 shadow-md max-h-[calc(100vh-56px)] overflow-y-auto">
          {isLoggedIn && (
            <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#0F172A] block">{currentSession!.fullName}</span>
                <span className="text-[11px] text-[#64748B]">{currentSession!.email} &bull; {currentSession!.role}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1 rounded bg-red-50 text-red-600 border border-red-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          )}

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-md text-xs font-semibold",
                    isActive ? "bg-[#005CE6] text-white" : "text-[#0F172A] hover:bg-[#F8FAFC]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
