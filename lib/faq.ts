export const FAQ_TOPICS = [
  {
    id: "reg",
    title: "Registrasi & Saldo",
    question: "Bagaimana alur pendaftaran akun, biaya masuk, dan saldo awal dompet?",
    answer:
      "Pendaftaran & Saldo Awal Dompet:\n\n• Biaya Masuk: Rp 300.000 via payment gateway resmi.\n• Saldo Awal: Rp 300.000 otomatis menjadi saldo awal dompet dan langsung dapat digunakan untuk mengunci (booking lock) unit rumah.\n• Kepatuhan: NIK 16 digit Dukcapil & NPWP untuk tarif pajak komisi 2.5%.",
  },
  {
    id: "kom_reg",
    title: "Komisi Pendaftaran",
    question: "Berapa pembagian komisi referral saat member baru mendaftar?",
    answer:
      "Komisi Referral Pendaftaran Member Baru (Total Rp 200.000 ke 5 Level):\n\n• Level 1: Rp 100.000 (maks 10 trigger)\n• Level 2: Rp 50.000 (maks 100 trigger)\n• Level 3: Rp 25.000 (maks 1.000 trigger)\n• Level 4: Rp 15.000 (maks 10.000 trigger)\n• Level 5: Rp 10.000 (maks 100.000 trigger)",
  },
  {
    id: "upg",
    title: "Upgrade Agency",
    question: "Bagaimana ketentuan upgrade status Member menjadi Agency?",
    answer:
      "Upgrade Lisensi Agency (Rp 700.000):\n\n• Membuka hak penuh komisi Level 2 hingga Level 5 dari setiap penjualan unit properti.\n• Alokasi: Rp 300.000 dibagikan ke 5 level upline (L1: Rp 150rb, L2: Rp 75rb, L3: Rp 37.5rb, L4: Rp 22.5rb, L5: Rp 15rb), Rp 400.000 kas operasional platform.",
  },
  {
    id: "kom_trx",
    title: "Komisi Properti 3%",
    question: "Bagaimana skema komisi 3% penjualan properti dan aturan kualifikasi rank?",
    answer:
      "Komisi Penjualan Properti 3% (Cair saat Tahap 7 AJB Notaris):\n\n• 1.0%: Kas operasional platform.\n• 2.0%: Pool komisi 5 level upline:\n  - L1: 1.00% (50% dari pool)\n  - L2: 0.50% (25%)\n  - L3: 0.25% (12.5%)\n  - L4: 0.15% (7.5%)\n  - L5: 0.10% (5.0%)\n• Hak L2–L5 khusus Agency. Member biasa hanya terima L1 (jatah L2-L5 breakaway ke platform).",
  },
  {
    id: "lock",
    title: "Booking 6 Bulan",
    question: "Bagaimana ketentuan booking fee Rp 300.000 dan masa tahan 6 bulan?",
    answer:
      "Booking Unit & Hak Tahan 6 Bulan:\n\n• Setor komitmen Rp 300.000 dari saldo dompet.\n• Hak Tahan Eksklusif 180 hari: unit tidak dapat ditawarkan ke pembeli lain.\n• Memotong total harga jual rumah. Jika 6 bulan DP belum disetor, unit otomatis rilis kembali.",
  },
  {
    id: "dp",
    title: "Uang Muka Min 5%",
    question: "Mengapa uang muka (DP) minimal 5% dan tidak bisa 0%?",
    answer:
      "Ketentuan DP & KPR RoomaKita:\n\n• DP minimal 5% (tidak bisa 0%) sesuai regulasi prudensial BI, OJK, dan Bank Rekanan (Mandiri, BCA, BRI, BNI) guna mitigasi resiko gagal bayar.\n• Tenor 1–30 tahun, bunga promo fixed mulai 5.5%.",
  },
  {
    id: "tahap",
    title: "Alur 8 Tahap",
    question: "Jelaskan alur lengkap 8 tahap transaksi pembelian rumah hingga serah kunci!",
    answer:
      "Alur 8 Tahap Pembelian Properti:\n\n1. Booking Fee Rp 300rb (Hak tahan 6 bulan)\n2. Berkas KPR & finansial\n3. SLIK OJK score\n4. SP3K Bank & DP rekening escrow\n5. PPJB Notaris\n6. Akad Kredit Bank\n7. AJB Notaris & Pajak BPHTB/PPh (Pemicu komisi 3%)\n8. BAST & Serah Terima Kunci",
  },
  {
    id: "pajak",
    title: "Pajak PPh 21 CoreTax",
    question: "Bagaimana mekanisme pemotongan pajak PPh 21 dan integrasi Coretax?",
    answer:
      "Pajak Komisi PPh 21:\n\n• Dasar pengenaan: 50% bruto penghasilan komisi (UU PPh Pasal 17).\n• Tarif: 2.5% dengan NPWP valid; 3.0% tanpa NPWP.\n• Otomatis menerbitkan e-Bupot terhubung sistem DJP Coretax.",
  },
  {
    id: "four_eyes",
    title: "Maker & Checker",
    question: "Apa itu tata kelola persetujuan Four-Eyes (Maker & Checker)?",
    answer:
      "Tata Kelola Four-Eyes:\n\nSetiap pencairan dan verifikasi AJB wajib disahkan 2 pihak: Maker (Admin Finance) dan Checker (Admin Legal). Sistem menolak otorisasi tunggal.",
  },
  {
    id: "ledger",
    title: "Buku Besar",
    question: "Bagaimana sistem pencatatan keuangan double-entry dompet RoomaKita?",
    answer:
      "Buku Besar Append-Only Ledger:\n\nPrinsip double-entry immutable dengan jejak audit waktu presisi. Koreksi wajib menggunakan Jurnal Pembalik (Reversal Entry).",
  },
  {
    id: "role",
    title: "Peran Pengguna",
    question: "Sebutkan jenis pengguna di RoomaKita dan pembagian wewenangnya!",
    answer:
      "Peran Pengguna: Terdiri dari role USER (Member/Affiliate), DEVELOPER (Pengembang properti & siteplan), dan ADMIN (Administrator back-office & verifikasi).",
  },
  {
    id: "batal",
    title: "Pembatalan Transaksi",
    question: "Bagaimana penanganan kegagalan pembayaran dan kondisi batas transaksi?",
    answer:
      "Ketentuan Pembatalan:\n\nPembayaran gagal/expired otomatis membatalkan transaksi tanpa memotong kuota. Jatah komisi upline belum Agency dialihkan ke platform (breakaway).",
  },
];
