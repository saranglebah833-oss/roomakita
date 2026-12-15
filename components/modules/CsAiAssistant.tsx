"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { X, Send, Bot, ChevronRight, Headphones, Ticket, AlertCircle, Loader2 } from "lucide-react";

import { FAQ_TOPICS } from "@/lib/faq";

interface Message {
  id: string;
  sender: "ai" | "user";
  text: string;
  timestamp: string;
  ticketMeta?: { ticketNumber: string; category: string; status: string; assignedTo: string };
}

const QUICK_PROMPTS = [
  "Hubungkan ke CS Manusia (Buka Tiket)",
  "Berapa biaya registrasi & saldo awal?",
  "Bagaimana pembagian komisi agen?",
  "Mengapa uang muka KPR minimal 5%?",
  "Bagaimana hak tahan booking 6 bulan?",
  "Jelaskan alur 8 tahap beli rumah!",
  "Berapa potongan pajak PPh 21?",
];

// ponytail: compact keyword matcher
const MATCH_RULES = [
  { match: /cs manusia|manusia|orang|live agent|operator|tiket|ticket|admin cs|cs service|hubungkan/i, isHuman: true },
  { match: /regist|daftar|koin|saldo awal/i, idx: 0 },
  { match: /komisi pendaftaran|pendaftar baru|200/i, idx: 1 },
  { match: /upgrade|agency|700|lisensi/i, idx: 2 },
  { match: /komisi/i, idx: 3 },
  { match: /booking|300|tahan|lock|6 bulan/i, idx: 4 },
  { match: /dp|uang muka|slider|tenor|kpr|5%/i, idx: 5 },
  { match: /tahap|alur|slik|sp3k|bast|kunci/i, idx: 6 },
  { match: /pajak|pph|coretax|npwp|bupot|2\.5/i, idx: 7 },
  { match: /four|maker|checker/i, idx: 8 },
  { match: /ledger|buku besar|double entry/i, idx: 9 },
  { match: /role|pengguna|developer/i, idx: 10 },
  { match: /celah|rollback|batal|gagal/i, idx: 11 },
];

export function CsAiAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "msg-welcome",
      sender: "ai",
      text: "Halo! Saya Customer Service RoomaKita.\n\nSaya siap membantu Anda seputar pendaftaran akun, simulasi DP min. 5%, booking fee Rp 300rb (hak tahan 6 bulan), komisi agen, dan alur 8 tahap transaksi.\n\nKlik 'CS Manusia' jika butuh bantuan langsung dari tim representatif Saloka.",
      timestamp: "Baru saja",
    },
  ]);
  const [input, setInput] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: "Mochammad Sayyid",
    contact: "+62 812-9876-5432",
    category: "Booking & Hak Tahan",
    subject: "Permintaan Bantuan CS Manusia",
    desc: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, showModal]);

  useEffect(() => {
    const onOpen = () => setIsOpen(true);
    window.addEventListener("open-cs-ai", onOpen);
    return () => window.removeEventListener("open-cs-ai", onOpen);
  }, []);

  const openTicketForm = (desc = "") => {
    setTicketForm((prev) => ({ ...prev, desc: desc || prev.desc }));
    setShowModal(true);
  };

  const handleCreateTicket = async (e?: React.FormEvent) => {
    if (e?.preventDefault) e.preventDefault();
    if (!ticketForm.desc.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: ticketForm.name,
          userContact: ticketForm.contact,
          category: ticketForm.category,
          subject: ticketForm.subject,
          description: ticketForm.desc,
        }),
      });
      const data = await res.json();
      if (data.success && data.ticket) {
        setShowModal(false);
        setTicketForm((p) => ({ ...p, desc: "" }));
        setMessages((prev) => [
          ...prev,
          {
            id: `tkt-${Date.now()}`,
            sender: "ai",
            text: `Tiket Bantuan Resmi Berhasil Diterbitkan!\n\nNomor Tiket: #${data.ticket.ticketNumber}\nStatus: Terbuka (Open)\nKategori: ${data.ticket.category}\nPetugas Penanggung Jawab: ${data.ticket.assignedAdminName}\nKontak Pemohon: ${data.ticket.userContact}\n\nTiket Anda telah masuk ke panel kerja Admin CS Service. Petugas kami akan segera menghubungi Anda dalam 5-15 menit.`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            ticketMeta: {
              ticketNumber: data.ticket.ticketNumber,
              category: data.ticket.category,
              status: data.ticket.status,
              assignedTo: data.ticket.assignedAdminName,
            },
          },
        ]);
      } else {
        alert(data.error || "Gagal membuat tiket.");
      }
    } catch {
      alert("Gagal koneksi saat membuat tiket.");
    } finally {
      setSubmitting(false);
    }
  };

  const ask = (query: string) => {
    const q = query.trim();
    if (!q) return;
    setInput("");
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: q,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);

    setTimeout(() => {
      const hit = MATCH_RULES.find((r) => r.match.test(q));
      let reply = `Terima kasih atas pertanyaan Anda tentang "${q}". Silakan pilih topik di atas atau klik 'CS Manusia' untuk terhubung dengan staf operasional.`;

      if (hit?.isHuman) {
        reply = "Tentu, saya siap menghubungkan Anda dengan CS Manusia. Silakan lengkapi formulir tiket agar Admin CS Service (Anisa Permata) dapat segera menindaklanjuti kendala Anda.";
        openTicketForm(q);
      } else if (hit?.idx !== undefined) {
        reply = FAQ_TOPICS[hit.idx].answer;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: "ai",
          text: reply.replace(/\*+/g, "").trim(),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    }, 150);
  };

  return (
    <>
      <div className="fixed bottom-24 right-5 z-50 lg:bottom-5">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0099E5] hover:bg-[#0084C7] text-white shadow-md cursor-pointer"
          >
            <div className="relative">
              <Bot className="w-5 h-5 text-white" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#10B981] border-2 border-white" />
            </div>
            <span className="text-xs font-bold tracking-tight">Customer Service</span>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="fixed bottom-24 right-5 z-50 lg:bottom-5 w-[94vw] sm:w-[460px] h-[600px] max-h-[85vh] bg-white rounded-lg border border-[#E2E8F0] shadow-xl flex flex-col overflow-hidden animate-in fade-in duration-200">
          {/* Header */}
          <div className="bg-[#0099E5] text-white p-3 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-white" />
              <div>
                <h3 className="text-xs font-bold leading-none">Customer Service RoomaKita</h3>
                <p className="text-[10px] text-white/90 mt-0.5">Online • Siap Membantu 24 Jam</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => openTicketForm()}
                className="flex items-center gap-1 px-2 py-1 rounded bg-white/20 hover:bg-white/30 text-white text-[10px] font-semibold cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>CS Manusia</span>
              </button>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded hover:bg-white/10 text-white/80 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Topics bar */}
          <div className="bg-[#F8FAFC] border-b border-[#E2E8F0] px-3 py-1.5 flex gap-1.5 overflow-x-auto scrollbar-none shrink-0">
            {FAQ_TOPICS.map((t) => (
              <button
                key={t.id}
                onClick={() => ask(t.question)}
                className="px-2 py-0.5 rounded bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-medium text-[#0F172A] whitespace-nowrap cursor-pointer shrink-0"
              >
                {t.title}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-3 bg-white">
            {messages.map((m) => (
              <div key={m.id} className={`flex gap-2 text-xs ${m.sender === "user" ? "justify-end" : "justify-start"}`}>
                {m.sender === "ai" && <Bot className="w-4 h-4 text-[#0099E5] shrink-0 mt-0.5" />}
                <div
                  className={`max-w-[85%] p-3 rounded-lg text-xs leading-relaxed ${
                    m.sender === "user" ? "bg-[#0099E5] text-white" : "bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A]"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.ticketMeta && (
                    <div className="mt-2 pt-2 border-t border-[#E2E8F0] flex flex-col gap-1 text-[10px]">
                      <span className="font-semibold text-[#006397]">Penanggung Jawab: {m.ticketMeta.assignedTo}</span>
                      <Link href="/support-tickets" className="inline-flex items-center gap-1 text-[#0099E5] font-bold hover:underline">
                        <Ticket className="w-3 h-3" />
                        <span>Buka Panel Tiket CS Service →</span>
                      </Link>
                    </div>
                  )}
                  <span className={`text-[9px] block text-right mt-1 ${m.sender === "user" ? "text-white/70" : "text-[#94A3B8]"}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {messages.length === 1 && (
              <div className="mt-1 flex flex-col gap-1">
                <span className="text-[10px] text-[#64748B] font-semibold">Pertanyaan populer:</span>
                {QUICK_PROMPTS.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => ask(p)}
                    className="p-2 rounded bg-[#F8FAFC] hover:bg-[#F8FAFC] border border-[#E2E8F0] text-left text-[11px] text-[#0F172A] flex justify-between cursor-pointer"
                  >
                    <span className={i === 0 ? "font-bold text-[#0099E5]" : ""}>{p}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick chips & Input */}
          <div className="bg-[#F8FAFC] border-t border-[#E2E8F0] px-3 py-1 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
            <button
              onClick={() => openTicketForm()}
              className="px-2 py-0.5 rounded bg-[#0099E5] hover:bg-[#0084C7] text-white text-[10px] font-semibold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Headphones className="w-3 h-3" />
              <span>Tiket CS Manusia</span>
            </button>
            {["DP Min 5%", "Booking 6 Bulan", "Komisi 3%", "Pajak PPh 21"].map((chip, idx) => (
              <button
                key={idx}
                onClick={() => ask(chip)}
                className="px-2 py-0.5 rounded bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] text-[10px] text-[#0F172A] cursor-pointer shrink-0"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="p-2.5 border-t border-[#E2E8F0] flex gap-2 shrink-0">
            <input
              type="text"
              placeholder="Ketik pertanyaan atau 'Hubungkan CS Manusia'..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded px-3 py-2 text-[#0F172A] focus:outline-none focus:border-[#0099E5]"
            />
            <button type="submit" disabled={!input.trim()} className="p-2 rounded bg-[#0099E5] disabled:opacity-40 text-white cursor-pointer">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Modal Buka Tiket */}
          {showModal && (
            <div className="absolute inset-0 bg-white z-50 flex flex-col">
              <div className="bg-[#0F172A] text-white p-3 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-[#0099E5]" />
                  <div>
                    <h4 className="text-xs font-bold leading-none">Buka Tiket CS Service Manusia</h4>
                    <p className="text-[10px] text-[#94A3B8] mt-0.5">Penugasan: Anisa Permata (Admin CS Service)</p>
                  </div>
                </div>
                <button onClick={() => setShowModal(false)} className="p-1 rounded text-white/70 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTicket} className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-3">
                  <div className="p-2 rounded bg-[#F1F5F9] border border-[#E2E8F0] text-[11px] text-[#334155] flex gap-1.5">
                    <AlertCircle className="w-4 h-4 text-[#0099E5] shrink-0 mt-0.5" />
                    <span>Tiket langsung dialihkan ke <strong>Admin CS Service</strong> (respon 5-15 menit).</span>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#0F172A] block mb-0.5">Nama Pemohon</label>
                    <input
                      type="text"
                      required
                      value={ticketForm.name}
                      onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                      className="w-full text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#0F172A] block mb-0.5">Kontak WhatsApp / Email</label>
                    <input
                      type="text"
                      required
                      value={ticketForm.contact}
                      onChange={(e) => setTicketForm({ ...ticketForm, contact: e.target.value })}
                      className="w-full text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#0F172A] block mb-0.5">Kategori</label>
                    <select
                      value={ticketForm.category}
                      onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                      className="w-full text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded px-2.5 py-1.5 text-[#0F172A]"
                    >
                      <option>Booking & Hak Tahan</option>
                      <option>KPR & Uang Muka</option>
                      <option>Komisi & Wallet</option>
                      <option>Legalitas & Sertifikat</option>
                      <option>Lainnya</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#0F172A] block mb-0.5">Uraian Kendala</label>
                    <textarea
                      required
                      rows={3}
                      value={ticketForm.desc}
                      onChange={(e) => setTicketForm({ ...ticketForm, desc: e.target.value })}
                      className="w-full text-xs bg-[#F8FAFC] border border-[#CBD5E1] rounded p-2 text-[#0F172A] resize-none"
                      placeholder="Jelaskan kendala Anda..."
                    />
                  </div>
                </div>

                <div className="p-3 border-t border-[#E2E8F0] bg-white flex justify-end gap-2 shrink-0">
                  <button type="button" onClick={() => setShowModal(false)} className="px-3 py-1.5 rounded border border-[#E2E8F0] text-xs font-semibold text-[#64748B] cursor-pointer">
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-1.5 rounded bg-[#0099E5] hover:bg-[#0084C7] text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Ticket className="w-3.5 h-3.5" />}
                    <span>Kirim Tiket ke CS Service</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
}
