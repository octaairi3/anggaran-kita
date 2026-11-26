// Small SVG chart builders. Pure functions: data in, SVG string out.
// No libraries, no network.
import { idrShort, escapeHtml } from './format.js';

// Vertical bars: [{label, value, color}]. Values are shown as Rp short labels.
export function barChart(items, { height = 220, width = 640 } = {}) {
  const max = Math.max(1, ...items.map((i) => i.value));
  const n = items.length;
  const gap = 14;
  const bw = Math.max(18, (width - gap * (n + 1)) / n);
  const plotH = height - 52;
  let bars = '';
  let labels = '';
  items.forEach((item, i) => {
    const h = Math.max(2, (item.value / max) * plotH);
    const x = gap + i * (bw + gap);
    const y = 26 + (plotH - h);
    bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="${item.color}"><title>${escapeHtml(item.label)}: ${idrShort(item.value)}</title></rect>`;
    bars += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="11" fill="#1c2b26">${idrShort(item.value)}</text>`;
    labels += `<text x="${(x + bw / 2).toFixed(1)}" y="${(height - 22).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#5b6f66">${escapeHtml(item.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik batang">${bars}${labels}</svg>`;
}

// Grouped bars (two series per label) for income vs expense trends.
export function groupedBarChart(items, { height = 230, width = 640 } = {}) {
  const max = Math.max(1, ...items.flatMap((i) => [i.a, i.b]));
  const n = items.length;
  const gap = 18;
  const groupW = (width - gap * (n + 1)) / n;
  const bw = Math.max(12, (groupW - 6) / 2);
  const plotH = height - 52;
  let out = '';
  items.forEach((item, i) => {
    const x0 = gap + i * (groupW + gap);
    const pairs = [
      { v: item.a, color: '#1e7d4f' },
      { v: item.b, color: '#c2417a' },
    ];
    pairs.forEach((p, j) => {
      const h = Math.max(2, (p.v / max) * plotH);
      const x = x0 + j * (bw + 6);
      const y = 26 + (plotH - h);
      out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="3" fill="${p.color}"><title>${escapeHtml(item.label)}: ${idrShort(p.v)}</title></rect>`;
    });
    out += `<text x="${(x0 + groupW / 2).toFixed(1)}" y="${(height - 22).toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#5b6f66">${escapeHtml(item.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Grafik pemasukan dan pengeluaran">${out}</svg>`;
}

// Donut: [{label, value, color}]. Centre text is supplied by the caller.
export function donut(items, { size = 210, centre = '' } = {}) {
  const total = items.reduce((s, i) => s + i.value, 0) || 1;
  const r = 80;
  const cx = size / 2;
  const cy = size / 2;
  let angle = -Math.PI / 2;
  let paths = '';
  for (const item of items) {
    if (!item.value) continue;
    const frac = item.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    paths += `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${item.color}"><title>${escapeHtml(item.label)}: ${idrShort(item.value)}</title></path>`;
    angle = a1;
  }
  const hole = `<circle cx="${cx}" cy="${cy}" r="52" fill="#fff"/>`;
  const text = centre
    ? `<text x="${cx}" y="${cy - 2}" text-anchor="middle" font-size="13" font-weight="700" fill="#1c2b26">${escapeHtml(centre)}</text>`
    : '';
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Grafik lingkaran">${paths}${hole}${text}</svg>`;
}
