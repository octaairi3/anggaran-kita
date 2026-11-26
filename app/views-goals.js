// Tujuan menabung: progres tiap tujuan, tambah dana, dan buat tujuan baru.
import { idr, idrShort, pct, monthName, escapeHtml } from './format.js';
import { addToGoal, addGoal } from './store.js';

// Notice shown once after a save (survives the re-render that follows it).
let savedNotice = '';

export function render(state) {
  const notice = savedNotice;
  savedNotice = '';
  const total = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="page-head">
    <h1>Tujuan Menabung</h1>
    <p>Menabung jadi nyata kalau ada nama dan angkanya. Total terkumpul <strong>${idr(total)}</strong> dari target <strong>${idr(target)}</strong> (${pct(total, target)}%).</p>
  </div>

  <div class="grid grid-2">
    ${state.goals.map((g) => {
      const p = pct(g.saved, g.target);
      const remaining = g.target - g.saved;
      return `<section class="card">
        <div class="goal-head"><strong>${escapeHtml(g.name)}</strong><span class="pill ${p >= 100 ? 'good' : p >= 50 ? 'info' : 'warn'}">${p}% tercapai</span></div>
        <p class="muted small">${escapeHtml(g.note)} Target selesai ${escapeHtml(monthName(g.deadline))}.</p>
        <div class="goal-amount"><strong>${idr(g.saved)}</strong> <span class="muted">dari ${idr(g.target)}</span></div>
        <div class="bar" style="margin:8px 0 6px"><span style="width:${Math.min(100, p)}%;background:${g.color}"></span></div>
        <p class="small muted">${remaining > 0 ? `Sisa ${idr(remaining)} lagi.` : 'Target tercapai! 🎉'}</p>
        ${remaining > 0 ? `<div class="goal-actions">
          <label class="small" for="add-${g.id}">Tambah dana (Rp)</label>
          <input type="number" id="add-${g.id}" data-goal-amount="${g.id}" min="10000" step="10000" placeholder="100000">
          <button class="btn btn-small" type="button" data-add-goal="${g.id}">Tambah</button>
        </div>` : ''}
      </section>`;
    }).join('')}
  </div>

  <section class="card mt">
    <h2>Buat tujuan baru</h2>
    <form id="add-goal-form">
      <div class="form-row">
        <div class="field">
          <label for="goal-name">Nama tujuan</label>
          <input type="text" id="goal-name" required maxlength="50" placeholder="mis. Umroh orang tua">
        </div>
        <div class="field">
          <label for="goal-target">Target dana (Rp)</label>
          <input type="number" id="goal-target" required min="100000" step="50000" placeholder="10000000">
        </div>
      </div>
      <div class="form-row">
        <div class="field">
          <label for="goal-saved">Sudah terkumpul (Rp)</label>
          <input type="number" id="goal-saved" min="0" step="50000" value="0">
        </div>
        <div class="field">
          <label for="goal-deadline">Target selesai (bulan)</label>
          <input type="month" id="goal-deadline" required value="2027-12" min="2026-12" max="2030-12">
        </div>
      </div>
      <div class="field">
        <label for="goal-note">Catatan singkat</label>
        <input type="text" id="goal-note" maxlength="90" placeholder="mis. Ditabung dari sisa gaji tiap bulan.">
      </div>
      <p id="goal-msg" class="notice ok" ${notice ? '' : 'hidden'}>${notice ? escapeHtml(notice) : 'Tujuan baru ditambahkan.'}</p>
      <button class="btn" type="submit">Simpan tujuan</button>
    </form>
  </section>`;
}

export function bind(state, rerender) {
  document.querySelectorAll('[data-add-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.addGoal;
      const input = document.querySelector(`[data-goal-amount="${id}"]`);
      const amount = Number(input.value);
      if (!Number.isFinite(amount) || amount <= 0) return;
      addToGoal(state, id, amount);
      rerender();
    });
  });
  const form = document.getElementById('add-goal-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('goal-name').value.trim();
      const target = Math.round(Number(document.getElementById('goal-target').value));
      const saved = Math.round(Number(document.getElementById('goal-saved').value) || 0);
      const deadline = document.getElementById('goal-deadline').value;
      const note = document.getElementById('goal-note').value.trim();
      if (!name || !Number.isFinite(target) || target <= 0 || !deadline) return;
      addGoal(state, { name, target, saved: Math.min(saved, target), deadline, color: '#2563a8', note: note || 'Tujuan baru keluarga.' });
      savedNotice = `Tujuan "${name}" ditambahkan dengan target ${idr(target)}.`;
      form.reset();
      rerender();
    });
  }
}
