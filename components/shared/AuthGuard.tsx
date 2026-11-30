"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getAuthSession } from "@/lib/auth";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const check = () => {
      const s = getAuthSession();
      if (!s) {
        setAuthorized(false);
        router.replace("/login");
      } else {
        setAuthorized(true);
      }
    };
    check();
    window.addEventListener("auth-changed", check);
    return () => window.removeEventListener("auth-changed", check);
  }, [router]);

  if (!authorized) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 text-xs text-[#64748B]">
        Memeriksa sesi akun Anda...
      </div>
    );
  }

  return <>{children}</>;
}
