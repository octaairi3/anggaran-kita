// Kalkulator 50/30/20: bagi pemasukan ke kebutuhan, keinginan, dan tabungan,
// lalu bandingkan dengan anggaran keluarga yang sebenarnya.
import { idr, pct, escapeHtml } from './format.js';
import { totalIncome, totalExpense, spentByCategory } from './store.js';

export function render(state) {
  const income = totalIncome(state);
  return `
  <div class="page-head">
    <h1>Kalkulator 50/30/20</h1>
    <p>Aturan praktis yang mudah diingat: 50% pemasukan untuk kebutuhan, 30% untuk keinginan, 20% untuk tabungan. Masukkan pemasukan Anda dan lihat pembagiannya — lalu bandingkan dengan anggaran keluarga ini.</p>
  </div>

  <div class="grid grid-2">
    <section class="card">
      <h2>Hitung pembagian Anda</h2>
      <form id="calc-form">
        <div class="field">
          <label for="calc-income">Pemasukan bulanan (Rp)</label>
          <input type="number" id="calc-income" min="0" step="100000" value="${income}" required>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="calc-needs">Kebutuhan (%)</label>
            <input type="number" id="calc-needs" min="0" max="100" value="50" required>
          </div>
          <div class="field">
            <label for="calc-wants">Keinginan (%)</label>
            <input type="number" id="calc-wants" min="0" max="100" value="30" required>
          </div>
        </div>
        <p class="small muted">Tabungan otomatis = 100% − kebutuhan − keinginan (<span id="calc-save-pct">20</span>%).</p>
        <button class="btn" type="submit">Hitung</button>
      </form>
      <div id="calc-result" class="mt"></div>
    </section>
    <section class="card">
      <h2>Bandingkan dengan anggaran keluarga ini</h2>
      <div id="compare"></div>
    </section>
  </div>

  <section class="card mt">
    <h2>Kenapa 50/30/20?</h2>
    <p><strong>Kebutuhan (50%)</strong> — yang wajib dibayar tiap bulan: makan, tagihan listrik dan air, transportasi, sekolah anak. <strong>Keinginan (30%)</strong> — yang bikin hidup menyenangkan tapi bisa ditunda: makan di luar, bioskop, langganan streaming. <strong>Tabungan (20%)</strong> — dana darurat, tujuan menabung, dan investasi; idealnya dipindah begitu gajian, bukan dari sisa.</p>
    <p class="muted">Angka ini patokan awal, bukan hukum. Keluarga dengan cicilan rumah besar mungkin butuh 60% untuk kebutuhan — yang penting tabungan tidak nol.</p>
  </section>`;
}

function resultHtml(income, needsPct, wantsPct) {
  const savePct = 100 - needsPct - wantsPct;
  const needs = Math.round((income * needsPct) / 100);
  const wants = Math.round((income * wantsPct) / 100);
  const save = Math.round((income * savePct) / 100);
  return `
    <div class="kv"><span>Kebutuhan — ${needsPct}%</span><b>${idr(needs)}</b></div>
    <div class="kv"><span>Keinginan — ${wantsPct}%</span><b>${idr(wants)}</b></div>
    <div class="kv"><span>Tabungan — ${savePct}%</span><b>${idr(save)}</b></div>
    <div class="bar" style="margin-top:10px"><span style="width:${needsPct}%;background:#2563a8"></span></div>
    <p class="small muted">Dari pemasukan ${idr(income)} per bulan.</p>`;
}

export function bind(state, rerender) {
  const income = totalIncome(state);
  const expense = totalExpense(state);
  const spent = spentByCategory(state);

  const needsCats = ['makanan', 'tagihan', 'transport', 'pendidikan', 'kesehatan'];
  const wantsCats = ['hiburan', 'lainnya'];
  const needsActual = needsCats.reduce((s, id) => s + (spent[id] || 0), 0);
  const wantsActual = wantsCats.reduce((s, id) => s + (spent[id] || 0), 0);
  const saveActual = Math.max(0, income - expense);

  const compare = document.getElementById('compare');
  if (compare) {
    compare.innerHTML = `
      <div class="kv"><span>Kebutuhan (makan, tagihan, transport, sekolah, kesehatan)</span><b>${idr(needsActual)} · ${pct(needsActual, income)}%</b></div>
      <div class="kv"><span>Keinginan (hiburan &amp; lain-lain)</span><b>${idr(wantsActual)} · ${pct(wantsActual, income)}%</b></div>
      <div class="kv"><span>Sisa untuk tabungan</span><b>${idr(saveActual)} · ${pct(saveActual, income)}%</b></div>
      <p class="small muted mt">Patokan 50/30/20 dari pemasukan ${idr(income)}: kebutuhan ${idr(Math.round(income * 0.5))}, keinginan ${idr(Math.round(income * 0.3))}, tabungan ${idr(Math.round(income * 0.2))}.</p>
      <p>${needsActual > income * 0.5
        ? '<span class="pill warn">Kebutuhan di atas 50% — wajar bila ada cicilan, tapi ruang tabung jadi sempit.</span>'
        : '<span class="pill good">Kebutuhan masih dalam 50% — bagus.</span>'}
      ${saveActual >= income * 0.2
        ? ' <span class="pill good">Tabungan mencapai 20% — sesuai patokan.</span>'
        : ' <span class="pill warn">Tabungan di bawah 20% — coba sisihkan di awal bulan.</span>'}</p>`;
  }

  const form = document.getElementById('calc-form');
  const result = document.getElementById('calc-result');
  const show = () => {
    const inc = Math.round(Number(document.getElementById('calc-income').value) || 0);
    const needs = Math.min(100, Math.max(0, Number(document.getElementById('calc-needs').value) || 0));
    const wants = Math.min(100 - needs, Math.max(0, Number(document.getElementById('calc-wants').value) || 0));
    document.getElementById('calc-save-pct').textContent = String(100 - needs - wants);
    if (result) result.innerHTML = resultHtml(inc, needs, wants);
  };
  if (form) {
    form.addEventListener('submit', (e) => { e.preventDefault(); show(); });
    form.addEventListener('input', show);
    show();
  }
}
