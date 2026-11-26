// Transaksi: semua pemasukan dan pengeluaran bulan ini — cari, saring, urutkan,
// tambah transaksi baru, hapus yang salah catat.
import { idr, formatDate, escapeHtml } from './format.js';
import { addTransaction, deleteTransaction, categoryById } from './store.js';

// Notice shown once after a save (survives the re-render that follows it).
let savedNotice = '';

const SORTS = {  dateDesc: (a, b) => (a.date < b.date ? 1 : -1),
  dateAsc: (a, b) => (a.date > b.date ? 1 : -1),
  amountDesc: (a, b) => b.amount - a.amount,
  amountAsc: (a, b) => a.amount - b.amount,
};

export function render(state, query = {}) {
  const notice = savedNotice;
  savedNotice = '';
  const q = (query.q || '').toLowerCase();
  const cat = query.cat || 'semua';
  const type = query.type || 'semua';
  const sort = SORTS[query.sort] ? query.sort : 'dateDesc';

  let list = [...state.transactions];
  if (q) list = list.filter((t) => t.desc.toLowerCase().includes(q));
  if (cat !== 'semua') {
    list = cat === '__income' ? list.filter((t) => t.type === 'income') : list.filter((t) => t.category === cat);
  }
  if (type !== 'semua') list = list.filter((t) => t.type === type);
  list.sort(SORTS[sort]);

  const inTotal = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const outTotal = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  return `
  <div class="page-head">
    <h1>Transaksi ${escapeHtml(state.household.monthLabel)}</h1>
    <p>Catat setiap uang masuk dan keluar. Daftar di bawah memperbarui total dasbor, anggaran, dan laporan secara otomatis.</p>
  </div>

  <div class="toolbar" role="search">
    <div class="field">
      <label for="f-q">Cari deskripsi</label>
      <input type="text" id="f-q" value="${escapeHtml(query.q || '')}" placeholder="mis. pasar, bensin, gaji">
    </div>
    <div class="field">
      <label for="f-cat">Kategori</label>
      <select id="f-cat">
        <option value="semua">Semua kategori</option>
        ${state.categories.map((c) => `<option value="${c.id}" ${cat === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('')}
        <option value="__income" ${cat === '__income' ? 'selected' : ''}>Pemasukan (tanpa kategori)</option>
      </select>
    </div>
    <div class="field">
      <label for="f-type">Jenis</label>
      <select id="f-type">
        <option value="semua" ${type === 'semua' ? 'selected' : ''}>Semua</option>
        <option value="expense" ${type === 'expense' ? 'selected' : ''}>Pengeluaran</option>
        <option value="income" ${type === 'income' ? 'selected' : ''}>Pemasukan</option>
      </select>
    </div>
    <div class="field">
      <label for="f-sort">Urutkan</label>
      <select id="f-sort">
        <option value="dateDesc" ${sort === 'dateDesc' ? 'selected' : ''}>Tanggal terbaru</option>
        <option value="dateAsc" ${sort === 'dateAsc' ? 'selected' : ''}>Tanggal terlama</option>
        <option value="amountDesc" ${sort === 'amountDesc' ? 'selected' : ''}>Jumlah terbesar</option>
        <option value="amountAsc" ${sort === 'amountAsc' ? 'selected' : ''}>Jumlah terkecil</option>
      </select>
    </div>
    <button class="btn btn-secondary" type="button" id="apply-filters">Terapkan</button>
  </div>

  <section class="card">
    <p><strong>${list.length} transaksi</strong> · Pemasukan terpilih <strong style="color:var(--green)">${idr(inTotal)}</strong> · Pengeluaran terpilih <strong style="color:var(--red)">${idr(outTotal)}</strong></p>
    <div style="overflow-x:auto">
    <table>
      <thead><tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
      <tbody>
        ${list.length ? list.map((t) => `<tr>
          <td style="white-space:nowrap">${formatDate(t.date)}</td>
          <td>${escapeHtml(t.desc)}</td>
          <td>${t.category ? `<span class="tag">${escapeHtml(categoryById(state, t.category)?.name || '')}</span>` : '<span class="tag income">Pemasukan</span>'}</td>
          <td class="num" style="color:${t.type === 'income' ? 'var(--green)' : 'var(--red)'}">${t.type === 'income' ? '+' : '−'}${idr(t.amount)}</td>
          <td><button class="btn btn-danger btn-small" type="button" data-delete-tx="${t.id}">Hapus</button></td>
        </tr>`).join('') : '<tr><td colspan="5" class="muted">Tidak ada transaksi yang cocok. Ubah saringan atau tambah transaksi baru di bawah.</td></tr>'}
      </tbody>
    </table>
    </div>
  </section>

  <section class="card mt">
    <h2>Tambah transaksi</h2>
    <form id="add-tx-form">
      <div class="form-row">
        <div class="field">
          <label for="tx-date">Tanggal</label>
          <input type="date" id="tx-date" required value="2026-11-26" min="2026-11-01" max="2026-11-30">
        </div>
        <div class="field">
          <label for="tx-type">Jenis</label>
          <select id="tx-type">
            <option value="expense">Pengeluaran</option>
            <option value="income">Pemasukan</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="tx-desc">Deskripsi</label>
        <input type="text" id="tx-desc" required maxlength="80" placeholder="mis. Belanja mingguan pasar tradisional">
      </div>
      <div class="form-row">
        <div class="field">
          <label for="tx-cat">Kategori</label>
          <select id="tx-cat">
            ${state.categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label for="tx-amount">Jumlah (Rp)</label>
          <input type="number" id="tx-amount" required min="1000" step="1000" placeholder="250000">
        </div>
      </div>
      <p id="tx-msg" class="notice ok" ${notice ? '' : 'hidden'}>${notice ? escapeHtml(notice) : 'Transaksi ditambahkan.'}</p>
      <button class="btn" type="submit">Simpan transaksi</button>
    </form>
  </section>`;
}

export function bind(state, rerender, getQuery, setQuery) {
  const apply = () => {
    const q = document.getElementById('f-q').value.trim();
    const cat = document.getElementById('f-cat').value;
    const type = document.getElementById('f-type').value;
    const sort = document.getElementById('f-sort').value;
    setQuery({ q, cat, type, sort });
  };
  document.getElementById('apply-filters')?.addEventListener('click', apply);
  document.getElementById('f-q')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); apply(); } });

  document.querySelectorAll('[data-delete-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deleteTransaction(state, btn.dataset.deleteTx);
      rerender();
    });
  });

  const form = document.getElementById('add-tx-form');
  if (form) {
    const typeSel = document.getElementById('tx-type');
    const catSel = document.getElementById('tx-cat');
    typeSel.addEventListener('change', () => { catSel.disabled = typeSel.value === 'income'; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const type = typeSel.value;
      const tx = {
        date: document.getElementById('tx-date').value,
        desc: document.getElementById('tx-desc').value.trim(),
        category: type === 'income' ? null : catSel.value,
        amount: Math.round(Number(document.getElementById('tx-amount').value)),
        type,
      };
      if (!tx.date || !tx.desc || !Number.isFinite(tx.amount) || tx.amount <= 0) return;
      addTransaction(state, tx);
      savedNotice = `Transaksi "${tx.desc}" (${idr(tx.amount)}) ditambahkan.`;
      form.reset();
      document.getElementById('tx-date').value = '2026-11-26';
      rerender();
    });
  }
}
