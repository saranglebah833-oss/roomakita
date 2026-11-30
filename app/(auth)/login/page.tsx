"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Navbar } from "@/components/shared/Navbar";
import { Footer } from "@/components/shared/Footer";
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { setAuthSession } from "@/lib/auth";
import { getHomeRouteByRole } from "@/lib/session-token";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!identifier.trim()) {
      setErrorMsg("Email atau username wajib diisi.");
      return;
    }
    if (!password) {
      setErrorMsg("Kata sandi wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
          rememberMe,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || "Email/username atau kata sandi tidak valid.");
        setLoading(false);
        return;
      }

      setAuthSession(json.user);
      const redirectTo = searchParams.get("redirect");
      const safeRedirect =
        redirectTo && redirectTo.startsWith("/") && !redirectTo.startsWith("//")
          ? redirectTo
          : getHomeRouteByRole(json.user.role);

      router.replace(safeRedirect);
    } catch {
      setErrorMsg("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] mx-auto">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6 sm:p-8 shadow-xs space-y-6">
        {/* Brand & Heading */}
        <div className="space-y-3 pb-4 border-b border-[#E2E8F0]">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <img
              src="/images/logo-roomakita.webp"
              alt="RoomaKita"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#0A2540] tracking-tight">
              Masuk ke RoomaKita
            </h1>
            <p className="text-xs text-[#64748B] mt-1">
              Akses dashboard Member, Developer, atau Admin sesuai hak akses akun Anda.
            </p>
          </div>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="login-identifier"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Email atau Username
            </label>
            <input
              id="login-identifier"
              type="text"
              autoComplete="username"
              required
              placeholder="nama@email.com atau username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3.5 py-2.5 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#005CE6] focus:bg-white transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#0F172A]"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="Masukkan kata sandi"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg pl-3.5 pr-10 py-2.5 text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#005CE6] focus:bg-white transition-colors"
              />
              <button
                type="button"
                aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0A2540] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex items-center gap-2 text-[#475569] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-[#CBD5E1] text-[#005CE6] focus:ring-[#005CE6]"
              />
              <span>Ingat saya di perangkat ini</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#0A2540] hover:bg-[#13385E] disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? "Memverifikasi..." : "Masuk"}</span>
            {!loading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        {/* Register Link & Security Footer */}
        <div className="pt-4 border-t border-[#E2E8F0] space-y-3 text-center">
          <p className="text-xs text-[#64748B]">
            Belum memiliki akun?{" "}
            <Link href="/register" className="font-semibold text-[#005CE6] hover:underline">
              Daftar Akun Baru
            </Link>
          </p>
          <div className="flex items-center justify-center gap-4 text-[11px] text-[#64748B]">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#16A34A]" /> Sesi Terenkripsi
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#005CE6]" /> Kontrol Akses Peran
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 w-full px-4 py-10 md:py-16 flex items-center justify-center">
        <Suspense
          fallback={
            <div className="w-full max-w-[440px] h-96 bg-white rounded-xl border border-[#E2E8F0] animate-pulse" />
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
