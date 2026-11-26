// Seed data: a realistic month for a fictional four-person household in
// Bandung, Indonesia. All figures are illustrative examples, not real people.

export const SEED = {
  household: {
    name: 'Keluarga Santoso',
    city: 'Bandung',
    members: 4,
    month: '2026-11',
    monthLabel: 'November 2026',
  },
  incomes: [
    { id: 'inc-1', source: 'Gaji — Ayah (pegawai swasta)', amount: 9500000 },
    { id: 'inc-2', source: 'Gaji — Ibu (guru honorer)', amount: 3200000 },
    { id: 'inc-3', source: 'Jualan kue akhir pekan', amount: 1450000 },
  ],
  categories: [
    { id: 'makanan', name: 'Makanan & Belanja', budget: 3200000, color: '#1e7d4f', icon: '◍' },
    { id: 'tagihan', name: 'Tagihan & Rumah', budget: 2350000, color: '#2563a8', icon: '⌂' },
    { id: 'transport', name: 'Transportasi', budget: 1200000, color: '#b7791f', icon: '➤' },
    { id: 'pendidikan', name: 'Pendidikan Anak', budget: 1500000, color: '#7c4dbd', icon: '✎' },
    { id: 'kesehatan', name: 'Kesehatan', budget: 600000, color: '#c2417a', icon: '+' },
    { id: 'hiburan', name: 'Hiburan & Keluarga', budget: 700000, color: '#0e7490', icon: '✦' },
    { id: 'lainnya', name: 'Lain-lain', budget: 500000, color: '#64748b', icon: '•' },
  ],
  // Savings target for the month (kept separate from spending categories).
  savingsTarget: 2500000,
  transactions: [
    { id: 't-01', date: '2026-11-02', desc: 'Belanja mingguan pasar tradisional', category: 'makanan', amount: 486000, type: 'expense' },
    { id: 't-02', date: '2026-11-02', desc: 'Token listrik PLN', category: 'tagihan', amount: 412000, type: 'expense' },
    { id: 't-03', date: '2026-11-03', desc: 'Bensin motor (Pertalite)', category: 'transport', amount: 102000, type: 'expense' },
    { id: 't-04', date: '2026-11-04', desc: 'SPP sekolah anak pertama', category: 'pendidikan', amount: 750000, type: 'expense' },
    { id: 't-05', date: '2026-11-05', desc: 'Gaji — Ayah (pegawai swasta)', category: null, amount: 9500000, type: 'income' },
    { id: 't-06', date: '2026-11-06', desc: 'Belanja bulanan supermarket', category: 'makanan', amount: 812000, type: 'expense' },
    { id: 't-07', date: '2026-11-07', desc: 'Iuran air PDAM', category: 'tagihan', amount: 185000, type: 'expense' },
    { id: 't-08', date: '2026-11-08', desc: 'Les matematika anak kedua', category: 'pendidikan', amount: 400000, type: 'expense' },
    { id: 't-09', date: '2026-11-09', desc: 'Gaji — Ibu (guru honorer)', category: null, amount: 3200000, type: 'income' },
    { id: 't-10', date: '2026-11-10', desc: 'Internet rumah (WiFi)', category: 'tagihan', amount: 329000, type: 'expense' },
    { id: 't-11', date: '2026-11-11', desc: 'Ojek online ke kantor (4x)', category: 'transport', amount: 96000, type: 'expense' },
    { id: 't-12', date: '2026-11-12', desc: 'Obat flu & vitamin anak', category: 'kesehatan', amount: 127000, type: 'expense' },
    { id: 't-13', date: '2026-11-13', desc: 'Makan malam keluarga di luar', category: 'hiburan', amount: 238000, type: 'expense' },
    { id: 't-14', date: '2026-11-14', desc: 'Jualan kue akhir pekan', category: null, amount: 486000, type: 'income' },
    { id: 't-15', date: '2026-11-15', desc: 'Belanja mingguan pasar tradisional', category: 'makanan', amount: 512000, type: 'expense' },
    { id: 't-16', date: '2026-11-16', desc: 'Servis motor + ganti oli', category: 'transport', amount: 285000, type: 'expense' },
    { id: 't-17', date: '2026-11-17', desc: 'Buku & alat tulis anak', category: 'pendidikan', amount: 164000, type: 'expense' },
    { id: 't-18', date: '2026-11-18', desc: 'Langganan streaming film', category: 'hiburan', amount: 54000, type: 'expense' },
    { id: 't-19', date: '2026-11-19', desc: 'Jualan kue akhir pekan', category: null, amount: 512000, type: 'income' },
    { id: 't-20', date: '2026-11-20', desc: 'Belanja mingguan pasar tradisional', category: 'makanan', amount: 468000, type: 'expense' },
    { id: 't-21', date: '2026-11-21', desc: 'Iuran keamanan & kebersihan RT', category: 'tagihan', amount: 75000, type: 'expense' },
    { id: 't-22', date: '2026-11-22', desc: 'Periksa gigi anak pertama', category: 'kesehatan', amount: 210000, type: 'expense' },
    { id: 't-23', date: '2026-11-23', desc: 'Tiket bioskop keluarga (4 orang)', category: 'hiburan', amount: 200000, type: 'expense' },
    { id: 't-24', date: '2026-11-24', desc: 'Bensin motor (Pertalite)', category: 'transport', amount: 98000, type: 'expense' },
    { id: 't-25', date: '2026-11-25', desc: 'Jualan kue akhir pekan', category: null, amount: 452000, type: 'income' },
    { id: 't-26', date: '2026-11-26', desc: 'Belanja mingguan pasar tradisional', category: 'makanan', amount: 495000, type: 'expense' },
  ],
  goals: [
    { id: 'g-1', name: 'Dana Darurat', target: 15000000, saved: 9250000, deadline: '2027-06', color: '#1e7d4f', note: 'Setara 3 bulan pengeluaran pokok.' },
    { id: 'g-2', name: 'Liburan Keluarga ke Yogyakarta', target: 6000000, saved: 3750000, deadline: '2027-06', color: '#2563a8', note: 'Tiket kereta, hotel 3 malam, dan jajan.' },
    { id: 'g-3', name: 'DP Motor Baru', target: 8000000, saved: 2400000, deadline: '2027-03', color: '#b7791f', note: 'Ganti motor lama yang sudah sering mogok.' },
  ],
  // Monthly totals for the past six months (for the trend chart).
  history: [
    { month: '2026-06', income: 13800000, expense: 10950000 },
    { month: '2026-07', income: 14150000, expense: 11400000 },
    { month: '2026-08', income: 13900000, expense: 10800000 },
    { month: '2026-09', income: 14350000, expense: 11750000 },
    { month: '2026-10', income: 14050000, expense: 11200000 },
    { month: '2026-11', income: 14150000, expense: 0 }, // November expense is computed live
  ],
};
