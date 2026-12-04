"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DemoProperty } from "@/lib/data";
import { formatRupiah } from "@/lib/format";
import { CheckCircle2, ArrowRight, MapPin } from "lucide-react";

export function BookingFormClient({ property }: { property: DemoProperty }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const kavlingId = searchParams.get("kavling");

  const [fullName, setFullName] = useState("Rudi Hermawan");
  const [nik, setNik] = useState("3271021405880003");
  const [phone, setPhone] = useState("081298765432");
  const [bank, setBank] = useState("Bank Mandiri (Promo 5.5%)");
  const [paymentMethod, setPaymentMethod] = useState("SALOKA_PAY");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          buyerName: fullName,
          nik,
          phone,
          bank,
          bookingFee: 300000,
          kavlingId: kavlingId || undefined,
        }),
      });

      const data = await res.json();
      router.push(`/transactions/${data.transactionId || "trx-88129"}`);
    } catch {
      router.push("/transactions/trx-88129");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Booking Form (7 cols) */}
      <form
        onSubmit={handleBookingSubmit}
        className="md:col-span-7 bg-white rounded-lg border border-[#E2E8F0] p-6 shadow-xs flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2">
          <h2 className="text-sm font-bold text-[#0F172A] tracking-tight">
            Data Calon Pembeli / Pemohon KPR
          </h2>
          {kavlingId && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-[#F1F5F9] text-[#0099E5] border border-[#E2E8F0]">
              <MapPin className="w-3 h-3" />
              Kavling: {kavlingId}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-[#0F172A]">
            Nama Lengkap (Sesuai KTP)
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-[#0F172A]">
            Nomor Induk Kependudukan (NIK 16 Digit)
          </label>
          <input
            type="text"
            required
            maxLength={16}
            value={nik}
            onChange={(e) => setNik(e.target.value)}
            className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5] num-tabular"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-[#0F172A]">
            Nomor WhatsApp Aktif
          </label>
          <input
            type="text"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5] num-tabular"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-[#0F172A]">
            Pilihan Bank Rekanan KPR
          </label>
          <select
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className="text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
          >
            <option value="Bank Mandiri (Promo 5.5%)">Bank Mandiri (Promo 5.5% Fixed)</option>
            <option value="BCA KPR (Bunga 5.75%)">BCA KPR (Bunga 5.75% Fixed)</option>
            <option value="BRI KPR Subsidi / Komersil">BRI KPR Subsidi / Komersil</option>
            <option value="BNI Griya RoomaKita">BNI Griya RoomaKita</option>
          </select>
        </div>

        <div className="flex flex-col gap-2 pt-2 border-t border-[#E2E8F0]">
          <label className="text-xs font-semibold text-[#0F172A]">
            Metode Pembayaran Booking Lock
          </label>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "SALOKA_PAY", name: "RoomaKita Pay (Dompet)", desc: "Instan Saldo" },
              { id: "VA_MANDIRI", name: "Virtual Account Mandiri", desc: "Verifikasi Otomatis" },
              { id: "VA_BCA", name: "Virtual Account BCA", desc: "Verifikasi Otomatis" },
              { id: "QRIS", name: "QRIS / E-Wallet", desc: "Scan Langsung" },
            ].map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className={`p-2.5 rounded-md border text-left transition-colors cursor-pointer ${
                  paymentMethod === m.id
                    ? "bg-[#E6F5FC] border-[#0091DA] text-[#0091DA]"
                    : "bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B] hover:bg-[#F1F5F9]"
                }`}
              >
                <span className="text-xs font-bold block">{m.name}</span>
                <span className="text-[10px] text-[#64748B]">{m.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full py-2.5 rounded-md rk-btn-primary text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          {isSubmitting ? "Memproses Booking..." : "Bayar Booking Fee Rp 300.000 & Kunci Unit"}
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Unit Summary Card (5 cols) */}
      <div className="md:col-span-5 flex flex-col gap-4">
        <div className="bg-white rounded-lg border border-[#E2E8F0] p-5 shadow-xs flex flex-col gap-4">
          <span className="text-xs font-bold text-[#64748B] uppercase tracking-tight">Ringkasan Unit</span>
          <div className="flex gap-3">
            <img
              src={property.imageUrl}
              alt={property.title}
              className="w-20 h-20 rounded-md object-cover border border-[#E2E8F0]"
            />
            <div className="flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#0091DA]">
                  {property.certificateType} Terverifikasi
                </span>
                <h3 className="text-xs font-bold text-[#0F172A] line-clamp-2">
                  {property.title}
                </h3>
              </div>
              <span className="text-xs font-bold text-[#0F172A] num-tabular">
                {formatRupiah(property.price)}
              </span>
            </div>
          </div>

          <div className="border-t border-[#E2E8F0] pt-3 flex flex-col gap-2 text-xs">
            <div className="flex justify-between text-[#64748B]">
              <span>Biaya Booking Fee</span>
              <span className="font-bold text-[#0F172A] num-tabular">Rp 300.000</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Masa Tahan Unit</span>
              <span className="font-semibold text-emerald-700">6 Bulan (180 Hari)</span>
            </div>
            <div className="flex justify-between text-[#64748B]">
              <span>Biaya Admin & Escrow</span>
              <span className="font-semibold text-emerald-700">Rp 0 (Gratis)</span>
            </div>
            <div className="flex justify-between border-t border-[#E2E8F0] pt-2 text-sm font-bold text-[#0F172A]">
              <span>Total Bayar Sekarang</span>
              <span className="text-[#0091DA] num-tabular">Rp 300.000</span>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block">Garansi Escrow RoomaKita</span>
            <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed">
              Jika permohonan KPR Anda tidak disetujui pihak bank, booking fee dikembalikan sesuai regulasi perlindungan konsumen RoomaKita.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
