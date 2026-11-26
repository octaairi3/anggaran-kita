// Dasbor: ringkasan bulan berjalan — pemasukan, pengeluaran, sisa, tabungan,
// grafik per kategori, dan transaksi terbaru.
import { idr, idrShort, pct, formatDate, escapeHtml } from './format.js';
import { totalIncome, totalExpense, spentByCategory, categoryById } from './store.js';
import { barChart, donut } from './charts.js';

export function render(state) {
  const income = totalIncome(state);
  const expense = totalExpense(state);
  const left = income - expense;
  const savingsRate = income ? Math.round(((income - expense) / income) * 100) : 0;
  const spent = spentByCategory(state);
  const byCat = state.categories
    .map((c) => ({ ...c, spent: spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const recent = [...state.transactions].slice(0, 6);
  const over = byCat.filter((c) => c.spent > c.budget);
  const goalTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const goalTarget = state.goals.reduce((s, g) => s + g.target, 0);

  const health = savingsRate >= 15
    ? ['good', `Sehat — ${savingsRate}% pemasukan tersisa untuk ditabung.`]
    : savingsRate >= 5
      ? ['warn', `Cukup — ${savingsRate}% pemasukan tersisa. Masih di bawah target 15%.`]
      : ['bad', `Waspada — hanya ${savingsRate}% pemasukan tersisa bulan ini.`];

  return `
  <div class="page-head">
    <h1>Dasbor ${escapeHtml(state.household.monthLabel)}</h1>
    <p>${escapeHtml(state.household.name)} · ${escapeHtml(state.household.city)} · ${state.household.members} anggota keluarga. Semua angka dihitung langsung dari transaksi bulan ini.</p>
  </div>

  <div class="grid grid-3">
    <section class="card stat">
      <div class="label">Pemasukan</div>
      <div class="value good">${idr(income)}</div>
      <div class="sub">${state.incomes.length} sumber pemasukan tercatat</div>
    </section>
    <section class="card stat">
      <div class="label">Pengeluaran</div>
      <div class="value bad">${idr(expense)}</div>
      <div class="sub">${state.transactions.filter((t) => t.type === 'expense').length} transaksi bulan ini</div>
    </section>
    <section class="card stat">
      <div class="label">Sisa &amp; Tabungan</div>
      <div class="value ${left >= 0 ? 'good' : 'bad'}">${idr(left)}</div>
      <div class="sub"><span class="pill ${health[0]}">${escapeHtml(health[1])}</span></div>
    </section>
  </div>

  ${over.length ? `<p class="notice warn mt"><strong>Perhatian:</strong> ${over.map((c) => `${escapeHtml(c.name)} sudah melewati anggaran (${idr(c.spent)} dari ${idr(c.budget)})`).join('; ')}. Lihat <a href="#/anggaran">halaman Anggaran</a> untuk menyesuaikan.</p>` : ''}

  <div class="grid grid-2 mt">
    <section class="card">
      <h2>Pengeluaran per kategori</h2>
      <div class="chart-wrap">${barChart(byCat.map((c) => ({ label: c.name.split(' ')[0], value: c.spent, color: c.color })))}</div>
      <div class="legend">${byCat.map((c) => `<span><i style="background:${c.color}"></i>${escapeHtml(c.name)}</span>`).join('')}</div>
    </section>
    <section class="card">
      <h2>Ke mana uang pergi?</h2>
      <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap">
        ${donut(byCat.map((c) => ({ label: c.name, value: c.spent, color: c.color })), { centre: idrShort(expense) })}
        <div style="flex:1;min-width:180px">
          ${byCat.map((c) => `<div class="kv"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${c.color};margin-right:6px"></i>${escapeHtml(c.name)}</span><b>${pct(c.spent, expense)}% · ${idrShort(c.spent)}</b></div>`).join('')}
        </div>
      </div>
    </section>
  </div>

  <div class="grid grid-2 mt">
    <section class="card">
      <h2>Transaksi terbaru</h2>
      <table>
        <thead><tr><th>Tanggal</th><th>Deskripsi</th><th class="num">Jumlah</th></tr></thead>
        <tbody>
          ${recent.map((t) => `<tr>
            <td>${formatDate(t.date)}</td>
            <td>${escapeHtml(t.desc)}${t.category ? ` <span class="tag">${escapeHtml(categoryById(state, t.category)?.name || '')}</span>` : ''}</td>
            <td class="num" style="color:${t.type === 'income' ? 'var(--green)' : 'var(--red)'}">${t.type === 'income' ? '+' : '−'}${idr(t.amount)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
      <p class="mt"><a class="btn btn-secondary btn-small" href="#/transaksi">Lihat semua transaksi →</a></p>
    </section>
    <section class="card">
      <h2>Tujuan menabung</h2>
      <p class="muted">Total terkumpul <strong>${idr(goalTotal)}</strong> dari target <strong>${idr(goalTarget)}</strong> (${pct(goalTotal, goalTarget)}%).</p>
      ${state.goals.map((g) => `<div style="margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;gap:8px"><strong>${escapeHtml(g.name)}</strong><span>${idrShort(g.saved)} / ${idrShort(g.target)}</span></div>
        <div class="bar" style="margin-top:5px"><span style="width:${pct(g.saved, g.target)}%;background:${g.color}"></span></div>
      </div>`).join('')}
      <p class="mt"><a class="btn btn-secondary btn-small" href="#/tujuan">Kelola tujuan menabung →</a></p>
      <h3 style="margin-top:18px">Target tabungan bulan ini</h3>
      <p>Target: <strong>${idr(state.savingsTarget)}</strong> · Tercapai dari sisa bulan ini: <strong>${idr(Math.max(0, left))}</strong> (${pct(Math.max(0, left), state.savingsTarget)}%).</p>
      <div class="bar"><span style="width:${Math.min(100, pct(Math.max(0, left), state.savingsTarget))}%"></span></div>
    </section>
  </div>`;
}
