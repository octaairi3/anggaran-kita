// State: loads the seed on first visit, then persists every change in
// localStorage so the site stays usable across visits. All money is IDR.
import { SEED } from './data.js';

const KEY = 'anggarankita-v1';

function clone(x) {
  return JSON.parse(JSON.stringify(x));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.categories)) return parsed;
    }
  } catch (_) { /* corrupted storage: fall back to the seed */ }
  const fresh = clone(SEED);
  saveState(fresh);
  return fresh;
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* private mode */ }
}

export function resetState() {
  const fresh = clone(SEED);
  saveState(fresh);
  return fresh;
}

export function totalIncome(state) {
  return state.transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
}

export function totalExpense(state) {
  return state.transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const c of state.categories) out[c.id] = 0;
  for (const t of state.transactions) {
    if (t.type === 'expense' && t.category && out[t.category] !== undefined) out[t.category] += t.amount;
  }
  return out;
}

export function totalBudget(state) {
  return state.categories.reduce((s, c) => s + c.budget, 0);
}

export function categoryById(state, id) {
  return state.categories.find((c) => c.id === id) || null;
}

export function addTransaction(state, tx) {
  const id = 't-' + Date.now().toString(36);
  state.transactions.push({ id, ...tx });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  saveState(state);
  return id;
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function setCategoryBudget(state, id, budget) {
  const c = categoryById(state, id);
  if (c) c.budget = Math.max(0, Math.round(budget));
  saveState(state);
}

export function addToGoal(state, id, amount) {
  const g = state.goals.find((x) => x.id === id);
  if (g) g.saved = Math.min(g.target, g.saved + Math.max(0, Math.round(amount)));
  saveState(state);
}

export function addGoal(state, goal) {
  const id = 'g-' + Date.now().toString(36);
  state.goals.push({ id, ...goal });
  saveState(state);
  return id;
}
