"use client";

import React, { useState, useEffect } from "react";
import { AuthGuard } from "@/components/shared/AuthGuard";
import { DemoSupportTicket } from "@/lib/data";
import { Search, ExternalLink, PhoneCall, UserCheck, RefreshCw } from "lucide-react";

export default function SupportTicketsPage() {
  const [tickets, setTickets] = useState<DemoSupportTicket[]>([]);
  const [filter, setFilter] = useState<"ALL" | "OPEN" | "IN_PROGRESS" | "RESOLVED">("ALL");
  const [search, setSearch] = useState("");
  const [activeTicket, setActiveTicket] = useState<DemoSupportTicket | null>(null);
  const [note, setNote] = useState("");

  const loadTickets = async () => {
    try {
      const res = await fetch("/api/support/tickets");
      const d = await res.json();
      if (d.success && d.data) {
        setTickets(d.data);
        if (d.data.length && !activeTicket) setActiveTicket(d.data[0]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const updateStatus = async (ticketId: string, status: "OPEN" | "IN_PROGRESS" | "RESOLVED") => {
    try {
      const res = await fetch("/api/support/tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId, status }),
      });
      const d = await res.json();
      if (d.success && d.ticket) {
        setTickets((prev) => prev.map((t) => (t.id === ticketId || t.ticketNumber === ticketId ? d.ticket : t)));
        if (activeTicket?.id === ticketId || activeTicket?.ticketNumber === ticketId) setActiveTicket(d.ticket);
      }
    } catch {
      alert("Gagal memperbarui status.");
    }
  };

  const filtered = tickets.filter((t) => {
    const matchStatus = filter === "ALL" || t.status === filter;
    const matchSearch = [t.ticketNumber, t.userName, t.subject, t.category].some((f) =>
      f.toLowerCase().includes(search.toLowerCase())
    );
    return matchStatus && matchSearch;
  });

  const counts = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === "OPEN").length,
    prog: tickets.filter((t) => t.status === "IN_PROGRESS").length,
    res: tickets.filter((t) => t.status === "RESOLVED").length,
  };

  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-6 md:py-8 flex flex-col gap-6">
        {/* Header */}
        <div className="rk-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1 text-xs">
              <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#E6F5FC] text-[#0091DA] border border-[#B3E2FA]">
                Support Ticket
              </span>
              <span className="text-[#64748B]">Role: Admin CS Service (Anisa Permata)</span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
              Support Ticket &amp; Bantuan RoomaKita
            </h1>
          </div>
          <button
            onClick={loadTickets}
            className="self-start sm:self-auto px-3 py-1.5 rounded border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#0099E5]" />
            <span>Segarkan Data</span>
          </button>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          {[
            { label: "Total Tiket Masuk", val: counts.total, color: "text-[#0F172A]", sub: "Seluruh kanal" },
            { label: "Menunggu Respon (Open)", val: counts.open, color: "text-amber-600", sub: "SLA 5-15 menit", alert: true },
            { label: "Sedang Diproses", val: counts.prog, color: "text-[#0099E5]", sub: "Dalam penanganan" },
            { label: "Selesai (Resolved)", val: counts.res, color: "text-emerald-600", sub: "Terselesaikan" },
          ].map((m, i) => (
            <div key={i} className="bg-white p-3.5 rounded-lg border border-[#E2E8F0] shadow-xs flex flex-col">
              <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
                <span>{m.label}</span>
                {m.alert && <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />}
              </div>
              <span className={`text-2xl font-bold mt-1 font-mono ${m.color}`}>{m.val}</span>
              <span className="text-[10px] text-[#64748B] mt-0.5">{m.sub}</span>
            </div>
          ))}
        </div>

        {/* 2-Column Work Desk */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Tickets List */}
          <div className="lg:col-span-5 bg-white rounded-lg border border-[#E2E8F0] shadow-xs flex flex-col overflow-hidden">
            <div className="p-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-col gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari tiket, nama, topik..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full text-xs pl-8 pr-3 py-1.5 rounded bg-white border border-[#CBD5E1] text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
                />
              </div>
              <div className="flex gap-1 overflow-x-auto scrollbar-none">
                {(["ALL", "OPEN", "IN_PROGRESS", "RESOLVED"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold whitespace-nowrap cursor-pointer ${filter === s ? "bg-[#0099E5] text-white" : "bg-white border border-[#E2E8F0] text-[#64748B]"
                      }`}
                  >
                    {s === "ALL" ? `Semua (${counts.total})` : s === "OPEN" ? `Open (${counts.open})` : s === "IN_PROGRESS" ? `Proses (${counts.prog})` : `Selesai (${counts.res})`}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#E2E8F0] max-h-[560px] overflow-y-auto">
              {!filtered.length ? (
                <div className="p-8 text-center text-xs text-[#94A3B8]">Tidak ada tiket.</div>
              ) : (
                filtered.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTicket(t)}
                    className={`w-full text-left p-3.5 transition-colors flex flex-col gap-1 cursor-pointer ${activeTicket?.id === t.id ? "bg-[#F1F5F9] border-l-4 border-l-[#0099E5]" : "hover:bg-[#F8FAFC]"
                      }`}
                  >
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-mono font-bold text-xs text-[#0F172A]">#{t.ticketNumber}</span>
                      <span className={`px-1.5 py-0.5 rounded border font-bold ${t.status === "OPEN" ? "bg-amber-50 text-amber-800 border-amber-200" :
                          t.status === "IN_PROGRESS" ? "bg-blue-50 text-[#006397] border-blue-200" :
                            "bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}>
                        {t.status}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-[#0F172A] line-clamp-1">{t.subject}</h4>
                    <p className="text-[11px] text-[#64748B] line-clamp-2">{t.description}</p>
                    <div className="flex justify-between text-[10px] text-[#94A3B8] pt-1">
                      <span>{t.userName}</span>
                      <span>{new Date(t.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Right Column: Ticket Detail */}
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#E2E8F0] shadow-xs p-5 flex flex-col gap-5">
            {activeTicket ? (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E2E8F0] gap-2">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-base font-bold text-[#0F172A]">#{activeTicket.ticketNumber}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-blue-50 text-[#006397] border border-blue-200 font-bold">
                        {activeTicket.status}
                      </span>
                    </div>
                    <h2 className="text-sm font-bold text-[#0F172A]">{activeTicket.subject}</h2>
                  </div>
                  <div className="flex gap-1.5">
                    {activeTicket.status !== "IN_PROGRESS" && (
                      <button
                        onClick={() => updateStatus(activeTicket.id, "IN_PROGRESS")}
                        className="px-2.5 py-1.5 rounded bg-[#0099E5] hover:bg-[#0084C7] text-white text-xs font-bold cursor-pointer"
                      >
                        Proses Tiket
                      </button>
                    )}
                    {activeTicket.status !== "RESOLVED" && (
                      <button
                        onClick={() => updateStatus(activeTicket.id, "RESOLVED")}
                        className="px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Tandai Selesai
                      </button>
                    )}
                    {activeTicket.status === "RESOLVED" && (
                      <button
                        onClick={() => updateStatus(activeTicket.id, "OPEN")}
                        className="px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs font-semibold cursor-pointer"
                      >
                        Buka Kembali
                      </button>
                    )}
                  </div>
                </div>

                {/* Info grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                  <div>
                    <span className="text-[10px] text-[#64748B] font-bold uppercase block mb-0.5">Pemohon</span>
                    <p className="font-bold text-[#0F172A]">{activeTicket.userName}</p>
                    <p className="text-[#006397]">{activeTicket.userContact}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-[#64748B] font-bold uppercase block mb-0.5">Petugas CS</span>
                    <div className="flex items-center gap-1 font-bold text-[#0F172A]">
                      <UserCheck className="w-3.5 h-3.5 text-[#0099E5]" />
                      <span>{activeTicket.assignedAdminName}</span>
                    </div>
                    <p className="text-[10px] text-[#64748B]">Role: CS_SERVICE</p>
                  </div>
                </div>

                {/* Desc */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-bold text-[#0F172A]">Uraian Kendala:</span>
                  <div className="p-3.5 rounded bg-white border border-[#E2E8F0] text-xs leading-relaxed text-[#0F172A] whitespace-pre-line">
                    {activeTicket.description}
                  </div>
                </div>

                {/* WhatsApp direct contact */}
                <div className="p-3.5 rounded bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2">
                    <PhoneCall className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-emerald-950">Hubungi Konsumen Langsung</h4>
                      <p className="text-[11px] text-emerald-800">Kirim pesan WhatsApp langsung untuk tindak lanjut.</p>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/?text=Halo%20Bapak%2FIbu%20${encodeURIComponent(activeTicket.userName)},%20saya%20Anisa%20dari%20CS%20Service%20RoomaKita%20menindaklanjuti%20tiket%20%23${activeTicket.ticketNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Kirim WhatsApp</span>
                  </a>
                </div>

                {/* Internal Notes */}
                <div className="flex flex-col gap-1.5 pt-2 border-t border-[#E2E8F0]">
                  <label className="text-xs font-bold text-[#0F172A]">Catatan Internal CS:</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Tulis catatan solusi..."
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      className="flex-1 text-xs px-2.5 py-1.5 rounded bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A]"
                    />
                    <button
                      onClick={() => { if (note.trim()) { alert("Catatan tersimpan."); setNote(""); } }}
                      className="px-3 py-1.5 rounded bg-[#0F172A] text-white text-xs font-bold cursor-pointer"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="p-12 text-center text-xs text-[#94A3B8]">Pilih tiket di sebelah kiri.</div>
            )}
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
