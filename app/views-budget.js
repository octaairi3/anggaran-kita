// Anggaran: alokasi per kategori vs pemakaian nyata bulan ini, lengkap dengan
// ubah anggaran dan tambah kategori baru. Semua perubahan tersimpan.
import { idr, pct, escapeHtml } from './format.js';
import { spentByCategory, totalBudget, setCategoryBudget, saveState } from './store.js';

// Notice shown once after a save (survives the re-render that follows it).
let savedNotice = '';

export function render(state) {
  const notice = savedNotice;
  savedNotice = '';
  const spent = spentByCategory(state);
  const budgetTotal = totalBudget(state);
  const spentTotal = Object.values(spent).reduce((s, v) => s + v, 0);

  return `
  <div class="page-head">
    <h1>Anggaran ${escapeHtml(state.household.monthLabel)}</h1>
    <p>Atur batas belanja tiap kategori, lalu pantau pemakaiannya. Total anggaran <strong>${idr(budgetTotal)}</strong> dari total pengeluaran sejauh ini <strong>${idr(spentTotal)}</strong>. Target tabungan bulan ini <strong>${idr(state.savingsTarget)}</strong> sudah dihitung terpisah dari anggaran belanja.</p>
  </div>

  <div class="grid grid-3">
    <section class="card stat">
      <div class="label">Total anggaran belanja</div>
      <div class="value">${idr(budgetTotal)}</div>
      <div class="sub">${state.categories.length} kategori</div>
    </section>
    <section class="card stat">
      <div class="label">Terpakai</div>
      <div class="value ${spentTotal > budgetTotal ? 'bad' : ''}">${idr(spentTotal)}</div>
      <div class="sub">${pct(spentTotal, budgetTotal)}% dari total anggaran</div>
    </section>
    <section class="card stat">
      <div class="label">Sisa anggaran</div>
      <div class="value ${budgetTotal - spentTotal >= 0 ? 'good' : 'bad'}">${idr(budgetTotal - spentTotal)}</div>
      <div class="sub">${spentTotal > budgetTotal ? 'Anggaran terlampaui — kurangi kategori yang masih longgar.' : 'Masih dalam batas. Bagus!'}</div>
    </section>
  </div>

  <section class="card mt">
    <h2>Rincian per kategori</h2>
    <p class="muted small">Ubah angka anggaran lalu tekan “Simpan” — dasbor dan laporan ikut berubah.</p>
    <div id="budget-rows">
    ${state.categories.map((c) => {
      const used = spent[c.id] || 0;
      const p = pct(used, c.budget);
      const cls = used > c.budget ? 'over' : p >= 85 ? 'warn' : '';
      const status = used > c.budget ? '<span class="pill bad">Melewati anggaran</span>' : p >= 85 ? '<span class="pill warn">Hampir habis</span>' : '<span class="pill good">Aman</span>';
      return `<div class="bar-row" data-cat="${c.id}">
        <span><span style="color:${c.color}">●</span> ${escapeHtml(c.name)}</span>
        <span>
          <span class="bar"><span class="${cls}" style="width:${Math.min(100, p)}%"></span></span>
          <span class="small muted">${idr(used)} dari ${idr(c.budget)} · ${p}% ${status}</span>
        </span>
        <span class="num">
          <label class="small muted" for="budget-${c.id}">Anggaran baru</label>
          <input type="number" id="budget-${c.id}" data-budget-input="${c.id}" min="0" step="50000" value="${c.budget}" style="width:130px;text-align:right">
          <button class="btn btn-secondary btn-small" type="button" data-save-budget="${c.id}">Simpan</button>
        </span>
      </div>`;
    }).join('')}
    </div>
    <p id="budget-msg" class="notice ok" ${notice ? '' : 'hidden'}>${notice ? escapeHtml(notice) : 'Anggaran disimpan.'}</p>
  </section>

  <section class="card mt">
    <h2>Tambah kategori baru</h2>
    <form id="add-category-form">
      <div class="form-row">
        <div class="field">
          <label for="cat-name">Nama kategori</label>
          <input type="text" id="cat-name" required maxlength="40" placeholder="mis. Langganan &amp; Hiburan">
        </div>
        <div class="field">
          <label for="cat-budget">Anggaran bulanan (Rp)</label>
          <input type="number" id="cat-budget" required min="0" step="50000" placeholder="500000">
        </div>
      </div>
      <button class="btn" type="submit">Tambah kategori</button>
    </form>
  </section>`;
}

export function bind(state, rerender) {
  document.querySelectorAll('[data-save-budget]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.saveBudget;
      const input = document.querySelector(`[data-budget-input="${id}"]`);
      const value = Number(input.value);
      if (!Number.isFinite(value) || value < 0) return;
      setCategoryBudget(state, id, value);
      savedNotice = `Anggaran ${state.categories.find((c) => c.id === id).name} diubah menjadi ${idr(value)}.`;
      rerender();
    });
  });
  const form = document.getElementById('add-category-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('cat-name').value.trim();
      const budget = Number(document.getElementById('cat-budget').value);
      if (!name || !Number.isFinite(budget) || budget < 0) return;
      const palette = ['#1e7d4f', '#2563a8', '#b7791f', '#7c4dbd', '#c2417a', '#0e7490', '#64748b'];
      state.categories.push({
        id: 'cat-' + Date.now().toString(36),
        name,
        budget: Math.round(budget),
        color: palette[state.categories.length % palette.length],
        icon: '•',
      });
      saveState(state);
      rerender();
    });
  }
}
