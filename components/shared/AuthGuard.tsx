"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getAuthSession, syncServerSession, type UserRole } from "@/lib/auth";
import { getHomeRouteByRole } from "@/lib/session-token";

export { getHomeRouteByRole };

export function AuthGuard({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"checking" | "authorized" | "forbidden">("checking");

  useEffect(() => {
    let active = true;

    const verify = async () => {
      const serverUser = await syncServerSession();
      if (!active) return;
      const s = serverUser || getAuthSession();
      if (!s) {
        setStatus("checking");
        router.replace(`/login?redirect=${encodeURIComponent(pathname || "/")}`);
        return;
      }
      if (allowedRoles && !allowedRoles.includes(s.role)) {
        setStatus("forbidden");
        router.replace(getHomeRouteByRole(s.role));
        return;
      }
      setStatus("authorized");
    };

    verify();
    return () => {
      active = false;
    };
  }, [router, pathname, allowedRoles]);

  if (status === "forbidden") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center gap-2">
        <p className="text-sm font-semibold text-[#0F172A]">Akses Portal Tidak Sesuai Peran</p>
        <p className="text-xs text-[#64748B]">Mengalihkan Anda ke dashboard sesuai role akun...</p>
      </div>
    );
  }

  if (status !== "authorized") {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-xs text-[#64748B]">
        Memeriksa sesi akun Anda...
      </div>
    );
  }

  return <>{children}</>;
}
