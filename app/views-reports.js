// Laporan: tren enam bulan, perbandingan anggaran vs pemakaian, dan wawasan
// yang dihitung dari data bulan ini.
import { idr, idrShort, pct, monthName, escapeHtml } from './format.js';
import { totalIncome, totalExpense, spentByCategory } from './store.js';
import { groupedBarChart, barChart } from './charts.js';

export function render(state) {
  const income = totalIncome(state);
  const expense = totalExpense(state);
  const spent = spentByCategory(state);
  const history = state.history.map((h) => ({
    ...h,
    expense: h.month === state.household.month ? expense : h.expense,
  }));
  const byCat = state.categories
    .map((c) => ({ ...c, spent: spent[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const top = byCat[0];
  const avgExpense = Math.round(history.slice(0, 5).reduce((s, h) => s + h.expense, 0) / 5);
  const diff = expense - avgExpense;
  const savingsRate = income ? Math.round(((income - expense) / income) * 100) : 0;
  const over = byCat.filter((c) => c.spent > c.budget);
  const under = byCat.filter((c) => c.spent < c.budget * 0.6);

  const insights = [];
  if (top) insights.push(`<b>${escapeHtml(top.name)}</b> adalah pengeluaran terbesar bulan ini: ${idr(top.spent)} (${pct(top.spent, expense)}% dari semua pengeluaran).`);
  insights.push(diff > 0
    ? `Pengeluaran bulan ini <b>${idr(diff)} lebih besar</b> dari rata-rata lima bulan sebelumnya (${idr(avgExpense)}).`
    : `Pengeluaran bulan ini <b>${idr(-diff)} lebih hemat</b> dari rata-rata lima bulan sebelumnya (${idr(avgExpense)}).`);
  insights.push(savingsRate >= 15
    ? `Tingkat tabungan <b>${savingsRate}%</b> — di atas patokan sehat 15% dari pemasukan.`
    : `Tingkat tabungan <b>${savingsRate}%</b> — di bawah patokan sehat 15%. Coba pangkas kategori yang masih longgar.`);
  if (over.length) insights.push(`Kategori yang melewati anggaran: <b>${over.map((c) => escapeHtml(c.name)).join(', ')}</b>. Pertimbangkan menaikkan anggarannya atau menahan belanja di sisa bulan.`);
  if (under.length) insights.push(`Kategori yang pemakaiannya di bawah 60% anggaran: <b>${under.map((c) => escapeHtml(c.name)).join(', ')}</b> — sisanya bisa dialihkan ke tabungan.`);

  return `
  <div class="page-head">
    <h1>Laporan Keuangan</h1>
    <p>Tren enam bulan terakhir dan bedah anggaran ${escapeHtml(state.household.monthLabel)}. Semua angka dihitung dari transaksi yang tercatat.</p>
  </div>

  <section class="card">
    <h2>Tren pemasukan vs pengeluaran — 6 bulan</h2>
    <div class="chart-wrap">${groupedBarChart(history.map((h) => ({ label: monthName(h.month).split(' ')[0], a: h.income, b: h.expense })))}</div>
    <div class="legend"><span><i style="background:#1e7d4f"></i>Pemasukan</span><span><i style="background:#c2417a"></i>Pengeluaran</span></div>
    <div class="grid grid-3 mt">
      <div class="kv"><span>Rata-rata pemasukan / bulan</span><b>${idr(Math.round(history.reduce((s, h) => s + h.income, 0) / history.length))}</b></div>
      <div class="kv"><span>Rata-rata pengeluaran / bulan</span><b>${idr(Math.round(history.reduce((s, h) => s + h.expense, 0) / history.length))}</b></div>
      <div class="kv"><span>Rata-rata sisa / bulan</span><b>${idr(Math.round(history.reduce((s, h) => s + (h.income - h.expense), 0) / history.length))}</b></div>
    </div>
  </section>

  <div class="grid grid-2 mt">
    <section class="card">
      <h2>Anggaran vs pemakaian</h2>
      <div class="chart-wrap">${barChart(byCat.map((c) => ({ label: c.name.split(' ')[0], value: c.spent, color: c.spent > c.budget ? '#b3352b' : c.color })))}</div>
      <table class="mt">
        <thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Terpakai</th><th class="num">Sisa</th></tr></thead>
        <tbody>
          ${byCat.map((c) => `<tr>
            <td>${escapeHtml(c.name)}</td>
            <td class="num">${idr(c.budget)}</td>
            <td class="num">${idr(c.spent)}</td>
            <td class="num" style="color:${c.budget - c.spent >= 0 ? 'var(--green)' : 'var(--red)'}">${idr(c.budget - c.spent)}</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </section>
    <section class="card">
      <h2>Wawasan bulan ini</h2>
      <ul class="tips">
        ${insights.map((i) => `<li>${i}</li>`).join('')}
      </ul>
      <h3 style="margin-top:18px">Rincian pemasukan</h3>
      ${state.incomes.map((inc) => `<div class="kv"><span>${escapeHtml(inc.source)}</span><b>${idr(inc.amount)}</b></div>`).join('')}
      <div class="kv"><span><strong>Total pemasukan</strong></span><b>${idr(income)}</b></div>
      <p class="small muted mt">Sisa setelah pengeluaran: <strong>${idr(income - expense)}</strong>. Uang sisa sebaiknya langsung dipindah ke tabungan di awal bulan berikutnya.</p>
    </section>
  </div>`;
}
