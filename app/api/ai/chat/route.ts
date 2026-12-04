import { NextResponse } from "next/server";
import { FAQ_TOPICS } from "@/lib/faq";

/**
 * Endpoint AI Chat RoomaKita.id
 * 
 * Sistem ini mendukung dua mode:
 * 1. Mode Grounded Knowledge Engine (Default, 0% Halusinasi, 100% GRATIS tanpa API Key).
 * 2. Mode Google Gemini Free API (Opsional, jika memasang GEMINI_API_KEY di .env.local).
 * 
 * Cara mendapatkan Gemini API Key GRATIS:
 * - Buka: https://aistudio.google.com/app/apikey
 * - Login akun Google -> Klik "Create API Key" (100% Free, tanpa kartu kredit).
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Pesan teks diperlukan." },
        { status: 400 }
      );
    }

    const geminiKey = process.env.GEMINI_API_KEY;

    // Jika user memasang GEMINI_API_KEY gratis dari Google AI Studio
    if (geminiKey) {
      try {
        const systemPrompt = `Anda adalah CS AI RoomaKita.id, asisten virtual resmi Saloka Group.
Jawab HANYA berdasarkan fakta resmi berikut tanpa menambah atau mengarang hal baru:
- RoomaKita.id dan Saloka di bawah 1 PT.
- Saloka adalah single source of truth untuk SSO akun, saldo koin (kurs tetap Rp 1.500/koin), dan pohon referal.
- Biaya pendaftaran member: 200 koin Saloka (@ Rp 1.500) atau Rp 300.000 via gateway. Biaya Rp 300.000 otomatis menjadi Saldo Dompet Awal user dan rank Member (Level 1).
- Komisi pendaftaran: Maks total Rp 200.000 dibagi ke 5 upline (L1: Rp 100k, L2: Rp 50k, L3: Rp 25k, L4: Rp 15k, L5: Rp 10k).
- Upgrade Agency: Biaya Rp 700.000 via gateway. Rp 300.000 dibagikan ke 5 upline (L1: Rp 150k, L2: Rp 75k, L3: Rp 37.5k, L4: Rp 22.5k, L5: Rp 15k), Rp 400.000 pendapatan perusahaan.
- Komisi transaksi properti: 3% harga unit dipotong di Tahap 7 AJB Notaris (1% kas platform, 2% dibagi 5 level upline: L1: 1.0%, L2: 0.5%, L3: 0.25%, L4: 0.15%, L5: 0.10%).
- Aturan Kualifikasi: Member hanya berhak L1. Hak L2-L5 hanya untuk Agency. Jika upline Member/kosong, komisi dialihkan ke platformEarnings (breakaway), BUKAN di-roll-up ke atas.
- Uang muka (DP) KPR: Strictly minimal 5% (tidak bisa 0%), tenor 1-30 tahun.
- Booking unit: Saldo Rp 300.000 lock unit 6 bulan (180 hari). Bagian harga beli PP 12/2021.
- Alur 8 tahap: 1. Booking, 2. Berkas KPR, 3. SLIK OJK, 4. SP3K Bank, 5. Escrow Saloka, 6. Akad Kredit, 7. AJB Notaris & Komisi 3% Vested, 8. BAST Kunci.
- Pajak PPh 21 Coretax: PPh 21 Pasal 17 atas 50% bruto (efektif 2.5% NPWP vs 3.0% Non-NPWP).
- Persetujuan Maker & Checker: Maker (Admin Finance) + Checker (Admin Legal).
- Aturan Penulisan: JANGAN menggunakan tanda bintang (*) atau markdown ganda (**) sama sekali! Tuliskan teks yang bersih dan rapi.`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    { text: systemPrompt },
                    { text: `Pertanyaan Pengguna: ${message}` },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.2, // Rendah untuk mencegah halusinasi
                maxOutputTokens: 600,
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const generatedText =
            data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (generatedText) {
            // Bersihkan tanda bintang sesuai instruksi pengguna
            const cleaned = generatedText.replace(/\*+/g, "").trim();
            return NextResponse.json({
              reply: cleaned,
              engine: "gemini-1.5-flash-free",
            });
          }
        }
      } catch {
        // Fallback ke Grounded Engine jika request API gagal
      }
    }

    // Grounded Knowledge Engine
    const lower = message.toLowerCase();
    let reply = "";

    if (
      lower.includes("cs manusia") ||
      lower.includes("manusia") ||
      lower.includes("orang") ||
      lower.includes("live agent") ||
      lower.includes("operator") ||
      lower.includes("buka tiket") ||
      lower.includes("open ticket") ||
      lower.includes("tiket") ||
      lower.includes("ticket") ||
      lower.includes("admin cs") ||
      lower.includes("cs service") ||
      lower.includes("hubungkan")
    ) {
      reply =
        "Tentu, saya siap menghubungkan Anda dengan CS Manusia. Anda dapat membuka formulir Buka Tiket CS Service pada tombol 'CS Manusia' di bagian atas chat atau mengisi formulir yang tersedia. Tiket akan langsung diteruskan ke Admin CS Service (Anisa Permata).";
    } else if (lower.includes("regist") || lower.includes("daftar") || lower.includes("koin") || lower.includes("saldo awal")) {
      reply = FAQ_TOPICS[0].answer;
    } else if (lower.includes("komisi pendaftaran") || lower.includes("pendaftar baru") || lower.includes("200.000") || lower.includes("200rb")) {
      reply = FAQ_TOPICS[1].answer;
    } else if (lower.includes("upgrade") || lower.includes("agency") || lower.includes("700") || lower.includes("700.000") || lower.includes("lisensi")) {
      reply = FAQ_TOPICS[2].answer;
    } else if (lower.includes("komisi transaksi") || lower.includes("komisi agen") || lower.includes("3%") || lower.includes("breakaway") || lower.includes("kualifikasi") || lower.includes("komisi")) {
      reply = FAQ_TOPICS[3].answer;
    } else if (lower.includes("booking") || lower.includes("300") || lower.includes("300.000") || lower.includes("tahan") || lower.includes("lock") || lower.includes("6 bulan")) {
      reply = FAQ_TOPICS[4].answer;
    } else if (lower.includes("dp") || lower.includes("uang muka") || lower.includes("slider") || lower.includes("tenor") || lower.includes("kpr") || lower.includes("5%")) {
      reply = FAQ_TOPICS[5].answer;
    } else if (lower.includes("tahap") || lower.includes("8") || lower.includes("alur") || lower.includes("slik") || lower.includes("sp3k") || lower.includes("bast") || lower.includes("kunci")) {
      reply = FAQ_TOPICS[6].answer;
    } else if (lower.includes("pajak") || lower.includes("pph") || lower.includes("coretax") || lower.includes("npwp") || lower.includes("bupot") || lower.includes("2.5")) {
      reply = FAQ_TOPICS[7].answer;
    } else if (lower.includes("four eyes") || lower.includes("four-eyes") || lower.includes("maker") || lower.includes("checker")) {
      reply = FAQ_TOPICS[8].answer;
    } else if (lower.includes("ledger") || lower.includes("buku besar") || lower.includes("double entry") || lower.includes("jurnal pembalik")) {
      reply = FAQ_TOPICS[9].answer;
    } else if (lower.includes("role") || lower.includes("pengguna") || lower.includes("pengembang") || lower.includes("developer")) {
      reply = FAQ_TOPICS[10].answer;
    } else if (lower.includes("celah") || lower.includes("rollback") || lower.includes("expired") || lower.includes("gagal bayar") || lower.includes("batal")) {
      reply = FAQ_TOPICS[11].answer;
    } else {
      reply = `Terima kasih atas pertanyaan Anda tentang "${message}". Silakan pilih salah satu topik di bagian atas untuk panduan lengkap seputar komisi, KPR, atau alur transaksi, atau klik 'CS Manusia' untuk terhubung dengan staf operasional.`;
    }

    return NextResponse.json({
      reply: reply.replace(/\*+/g, "").trim(),
      engine: "grounded-engine",
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
