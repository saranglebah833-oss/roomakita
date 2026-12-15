"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Building2, MapPin, User, LayoutDashboard } from "lucide-react";
import { getAuthSession, type AuthSession } from "@/lib/auth";
import { getHomeRouteByRole } from "@/lib/session-token";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();
  const [session, setSession] = useState<AuthSession | null>(null);

  useEffect(() => {
    setSession(getAuthSession());
    const onAuthChanged = () => setSession(getAuthSession());
    window.addEventListener("auth-changed", onAuthChanged);
    return () => window.removeEventListener("auth-changed", onAuthChanged);
  }, []);

  const portalHref = session ? getHomeRouteByRole(session.role) : "/login";
  const portalLabel = session ? "Profil" : "Masuk";
  const PortalIcon = session ? LayoutDashboard : User;

  const items = [
    { href: "/", label: "Beranda", icon: Home, match: (p: string) => p === "/" },
    { href: "/catalog", label: "Katalog", icon: Building2, match: (p: string) => p.startsWith("/catalog") },
    {
      href: "/listing/parahyangan-estate-sindanggalih/siteplan",
      label: "Siteplan",
      icon: MapPin,
      match: (p: string) => p.includes("/siteplan"),
    },
    {
      href: portalHref,
      label: portalLabel,
      icon: PortalIcon,
      match: (p: string) =>
        p.startsWith("/dashboard") ||
        p.startsWith("/developer") ||
        p.startsWith("/admin") ||
        p.startsWith("/login"),
    },
  ];

  return (
    <nav
      aria-label="Navigasi Mobile"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#DCEBF7] h-14 px-2 flex items-center justify-around shadow-[0_-4px_18px_rgba(0,145,218,0.08)]"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl text-[10px] font-bold transition-colors",
              active ? "text-[#0091DA]" : "text-[#64748B]"
            )}
          >
            <Icon className={cn("w-4 h-4", active && "text-[#0091DA]")} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
