// Hash router: #/ -> dasbor, #/anggaran, #/transaksi, #/tujuan, #/laporan,
// #/kalkulator. Views load lazily so the first load stays small.
import { loadState, resetState } from './store.js';

const ROUTES = {
  '': () => import('./views-dashboard.js'),
  'anggaran': () => import('./views-budget.js'),
  'transaksi': () => import('./views-transactions.js'),
  'tujuan': () => import('./views-goals.js'),
  'laporan': () => import('./views-reports.js'),
  'kalkulator': () => import('./views-calculator.js'),
};

let state = loadState();
let txQuery = { q: '', cat: 'semua', type: 'semua', sort: 'dateDesc' };
let currentRoute = null;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [route] = raw.split('?');
  return route in ROUTES ? route : '';
}

function renderRoute(route) {
  const app = document.getElementById('app');
  const load = ROUTES[route];
  currentRoute = route;
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
  load().then((mod) => {
    if (currentRoute !== route) return; // user navigated away while loading
    const rerender = () => renderRoute(route);
    if (route === 'transaksi') {
      app.innerHTML = mod.render(state, txQuery);
      mod.bind(state, rerender, () => txQuery, (q) => { txQuery = { ...txQuery, ...q }; renderRoute(route); });
    } else {
      app.innerHTML = mod.render(state);
      if (mod.bind) mod.bind(state, rerender);
    }
    window.scrollTo(0, 0);
  }).catch(() => {
    app.innerHTML = '<div class="page-head"><h1>Halaman tidak ditemukan</h1><p>Maaf, halaman itu tidak ada. <a href="#/">Kembali ke Dasbor</a>.</p></div>';
  });
}

export function start() {
  document.getElementById('reset-data')?.addEventListener('click', () => {
    if (window.confirm('Kembalikan semua data ke contoh awal? Perubahan Anda akan hilang.')) {
      state = resetState();
      txQuery = { q: '', cat: 'semua', type: 'semua', sort: 'dateDesc' };
      renderRoute(parseHash());
    }
  });
  window.addEventListener('hashchange', () => renderRoute(parseHash()));
  renderRoute(parseHash());
}
