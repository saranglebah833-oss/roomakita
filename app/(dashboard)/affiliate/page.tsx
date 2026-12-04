"use client";

import React, { useEffect, useState } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { getAuthSession } from "@/lib/auth";
import { useFavoriteModal } from "@/components/shared/FavoriteModalContext";
import { Copy, Check, QrCode, Share2, Download, MessageCircle, Send } from "lucide-react";

export default function LinkAffiliatePage() {
  const { showToast } = useFavoriteModal();
  const [salokaId, setSalokaId] = useState("andipratama");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const s = getAuthSession();
    if (s?.salokaId) {
      setSalokaId(s.salokaId === "customer_demo" ? "andipratama" : s.salokaId);
    }
  }, []);

  const affiliateUrl = `https://roomakita.com/aff/${salokaId}`;

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(affiliateUrl);
    }
    setCopied(true);
    showToast("Link Tersalin!", "Link affiliate Anda siap dibagikan.");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <AuthGuard allowedRoles={["USER"]}>
      <div className="flex flex-col gap-5 max-w-[1100px]">
        <header>
          <h1 className="text-xl md:text-2xl font-extrabold text-[#0F172A] tracking-tight">
            Link Affiliate
          </h1>
          <p className="text-xs text-[#64748B] mt-0.5">
            Bagikan link ini untuk mendapatkan komisi dari setiap transaksi properti.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Link & Share Panel */}
          <div className="lg:col-span-7 rk-card p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <span className="text-xs font-extrabold text-[#0F172A] block">
                Bagikan Link Affiliate Anda
              </span>
              <div className="flex items-center gap-2 bg-[#F4F9FE] border border-[#DCEBF7] rounded-xl p-1.5">
                <input
                  type="text"
                  readOnly
                  value={affiliateUrl}
                  aria-label="Link Affiliate Pribadi"
                  className="flex-1 bg-transparent text-xs font-mono font-bold text-[#0091DA] px-2.5 focus:outline-none truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-2 rounded-lg rk-btn-primary text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Tersalin" : "Salin Link"}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <span className="text-xs font-bold text-[#0F172A] block">Bagikan Langsung ke:</span>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `Temukan hunian impian bersama RoomaKita: ${affiliateUrl}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(affiliateUrl)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 rounded-xl bg-[#0091DA] hover:bg-[#007AB8] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" /> Telegram
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-2 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0F172A] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#0091DA]" /> Salin Tautan
                </button>
              </div>
            </div>
          </div>

          {/* Right QR Code Card */}
          <div className="lg:col-span-5 rk-card p-6 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-40 h-40 rounded-2xl bg-[#F4F9FE] border-2 border-[#DCEBF7] flex flex-col items-center justify-center p-4">
              <QrCode className="w-28 h-28 text-[#0F172A]" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-[#0F172A]">QR Code Referral Anda</p>
              <p className="text-[11px] text-[#64748B]">
                Pindai untuk mendaftar otomatis di jaringan @{salokaId}
              </p>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-2.5 rounded-xl bg-[#E6F5FC] hover:bg-[#DCEBF7] text-[#0091DA] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Unduh / Salin Link QR
            </button>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
