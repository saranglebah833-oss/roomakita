"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { RoomaKitaLogo } from "@/components/shared/RoomaKitaLogo";
import {
  Menu,
  X,
  LayoutDashboard,
  Home,
  Clock,
  GitFork,
  Wallet,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Headphones,
  Building2,
  FileText,
  MapPin,
  Bell,
  HelpCircle,
  Target,
  Link2,
  User,
  Settings,
} from "lucide-react";
import { getAuthSession, logout, AuthSession } from "@/lib/auth";

const SIDEBAR_ROUTES = [
  "/dashboard",
  "/affiliate",
  "/referral",
  "/wallet",
  "/transactions",
  "/target-rumah",
  "/profil",
  "/pengaturan",
  "/upgrade",
  "/kyc",
  "/developer",
  "/admin",
  "/approvals",
  "/properties",
  "/coretax",
  "/support-tickets",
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

  // Exact top nav links matching showcase4/01_Beranda & showcase2/01_Header
  const publicLinks = [
    { href: "/", label: "Beranda", icon: Home },
    { href: "/catalog", label: "Katalog", icon: Building2 },
    { href: "/listing/parahyangan-estate-sindanggalih/siteplan", label: "Siteplan", icon: MapPin },
    { href: "/#tentang-kami", label: "Tentang Kami", icon: ShieldCheck },
    { href: "/bantuan", label: "Bantuan", icon: HelpCircle },
  ];

  const navLinks = !isLoggedIn
    ? publicLinks
    : isAdmin
    ? [
        { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
        { href: "/admin/member", label: "Manajemen Member", icon: User },
        { href: "/admin/developer", label: "Manajemen Developer", icon: Building2 },
        { href: "/approvals", label: "Approval & Verifikasi", icon: ShieldCheck },
        { href: "/properties", label: "Manajemen Properti", icon: Building2 },
        { href: "/coretax", label: "Komisi & Ledger", icon: FileText },
        { href: "/support-tickets", label: "Support Ticket", icon: Headphones },
      ]
    : isDeveloper
    ? [
        { href: "/developer", label: "Dashboard", icon: LayoutDashboard },
        { href: "/developer/proyek", label: "Manajemen Proyek", icon: Building2 },
        { href: "/properties", label: "Properti / Listing", icon: Home },
        { href: "/listing/parahyangan-estate-sindanggalih/siteplan", label: "Siteplan", icon: MapPin },
        { href: "/developer/penjualan", label: "Booking & Penjualan", icon: Clock },
        { href: "/developer/laporan", label: "Laporan Penjualan", icon: FileText },
      ]
    : [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/affiliate", label: "Link Affiliate", icon: Link2 },
        { href: "/referral", label: "Team Network", icon: GitFork },
        { href: "/wallet", label: "Komisi Saya", icon: Wallet },
        { href: "/transactions", label: "Transaksi Saya", icon: Clock },
        { href: "/target-rumah", label: "Target Rumah", icon: Target },
        { href: "/profil", label: "Profil Member", icon: User },
        { href: "/pengaturan", label: "Pengaturan", icon: Settings },
        { href: "/bantuan", label: "Bantuan", icon: HelpCircle },
      ];

  return (
    <header
      suppressHydrationWarning
      className="sticky top-0 left-0 w-full max-w-full z-50 bg-white/95 backdrop-blur border-b border-[#DCE8FA]"
    >
      <div className="h-16 w-full max-w-[1440px] mx-auto px-4 md:px-8 flex items-center justify-between gap-4">
        {/* Left: Exact RoomaKita Hex Logo */}
        <Link href="/" className="shrink-0">
          <RoomaKitaLogo variant="dark" size="md" />
        </Link>

        {/* Center Navigation (Public / Non-sidebar views) */}
        {!hasSidebar && (
          <nav className="hidden lg:flex items-center gap-1 shrink-0">
            {publicLinks.map((link) => {
              const isActive =
                pathname === link.href ||
                (link.href !== "/" &&
                  !link.href.startsWith("/#") &&
                  pathname.startsWith(link.href.split("#")[0]));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0",
                    isActive
                      ? "text-[#0091DA] bg-[#E6F5FC] font-bold"
                      : "text-[#64748B] hover:text-[#0F172A] hover:bg-[#F4F9FE]"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right: Auth Pill ("Login" when logged out; Notification + Avatar when logged in) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isLoggedIn ? (
            <Link
              href="/login"
              className="px-5 py-2 rounded-full text-xs font-bold text-white rk-btn-primary shadow-xs transition-all"
            >
              Login
            </Link>
          ) : (
            <>
              <Link
                href={isAdmin ? "/approvals" : isDeveloper ? "/developer/penjualan" : "/wallet"}
                aria-label="Notifikasi"
                className="relative w-9 h-9 rounded-full bg-[#F4F9FE] border border-[#DCEBF7] hover:border-[#0091DA] flex items-center justify-center text-[#0091DA] transition-colors"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EF4444]" />
              </Link>

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 p-1 pr-2.5 rounded-full hover:bg-[#F4F8FF] transition-colors border border-[#DCE8FA] cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full rk-btn-primary text-white font-bold text-xs flex items-center justify-center">
                    {currentSession!.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-[#0F172A] leading-tight line-clamp-1 max-w-[130px]">
                      {currentSession!.fullName}
                    </span>
                    <span className="text-[10px] font-semibold text-[#64748B]">
                      {isAdmin ? "Admin" : isDeveloper ? "Developer" : "Member Gold"}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#526581]" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-[#DCEBF7] rounded-2xl shadow-xl py-2 z-50 flex flex-col gap-1 select-none">
                    <div className="px-3.5 py-2 border-b border-[#DCEBF7] flex flex-col gap-0.5 bg-[#F4F9FE]">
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
                        className="flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#0F172A] hover:bg-[#E6F5FC] transition-colors"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#0091DA]" />
                        {isAdmin
                          ? "Dashboard Admin"
                          : isDeveloper
                          ? "Dashboard Developer"
                          : "Dashboard Member"}
                      </Link>
                      {!isAdmin && !isDeveloper && (
                        <Link
                          href="/profil"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-[#0F172A] hover:bg-[#E6F5FC] transition-colors"
                        >
                          <User className="w-4 h-4 text-[#0091DA]" />
                          Profil Member
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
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
            className="lg:hidden p-2 rounded-xl border border-[#DCEBF7] bg-[#F4F9FE] text-[#0F172A] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#DCEBF7] bg-white px-4 py-4 flex flex-col gap-3 shadow-md max-h-[calc(100vh-64px)] overflow-y-auto">
          {isLoggedIn && (
            <div className="p-3 rounded-xl bg-[#F4F9FE] border border-[#DCEBF7] flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#0F172A] block">
                  {currentSession!.fullName}
                </span>
                <span className="text-[11px] text-[#64748B]">
                  {currentSession!.email} &bull; {currentSession!.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-2.5 py-1 rounded-lg bg-red-50 text-red-600 border border-red-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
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
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold",
                    isActive
                      ? "bg-[#0091DA] text-white"
                      : "text-[#0F172A] hover:bg-[#F4F9FE]"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => { setMobileMenuOpen(false); window.dispatchEvent(new Event("open-cs-ai")); }}
              className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#0F172A] hover:bg-[#F4F9FE]"
            >
              <Headphones className="w-4 h-4" />
              <span>Customer Service</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
