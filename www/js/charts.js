/* Yengil SVG grafiklar (internetsiz ishlaydi) */
'use strict';
function ringSVG(pct, color = 'var(--acc)', size = 74, stroke = 8, label = '') {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct));
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--card2)" stroke-width="${stroke}"/>
  <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"
   stroke-dasharray="${c * p / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
  <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" style="fill:var(--tx);font-size:${size / 5}px;font-weight:700">${label}</text></svg>`;
}
function donutSVG(items, size = 170, center = '') {
  const total = items.reduce((s, i) => s + i.v, 0); const r = size / 2 - 14, c = 2 * Math.PI * r; let off = 0;
  if (!total) return '';
  const segs = items.map(i => { const len = c * i.v / total; const s = `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${i.color}" stroke-width="24" stroke-dasharray="${Math.max(0, len - 1.5)} ${c}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size / 2} ${size / 2})"/>`; off += len; return s; }).join('');
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${segs}
   <text x="50%" y="46%" text-anchor="middle" style="fill:var(--tx2);font-size:11px">Jami</text>
   <text x="50%" y="58%" text-anchor="middle" style="fill:var(--tx);font-size:15px;font-weight:700">${center}</text></svg>`;
}
/* juft ustunlar: [{label, a, b}] a=kirim b=chiqim */
function barsSVG(data, w = 330, h = 170) {
  const max = Math.max(1, ...data.flatMap(d => [d.a, d.b])); const pl = 4, pb = 20, bw = (w - pl) / data.length;
  const bars = data.map((d, i) => {
    const x = pl + i * bw, ha = (h - pb - 10) * d.a / max, hb = (h - pb - 10) * d.b / max, cw = Math.min(14, bw / 3.2);
    return `<rect x="${x + bw / 2 - cw - 1}" y="${h - pb - ha}" width="${cw}" height="${ha}" rx="3" fill="var(--acc)"/>
    <rect x="${x + bw / 2 + 1}" y="${h - pb - hb}" width="${cw}" height="${hb}" rx="3" fill="var(--red)"/>
    <text x="${x + bw / 2}" y="${h - 5}" text-anchor="middle">${d.label}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%">${bars}</svg>`;
}
function lineSVG(vals, labels, w = 330, h = 140, color = 'var(--acc)') {
  if (vals.length < 2) return '';
  const max = Math.max(...vals), min = Math.min(0, ...vals), pb = 18, rng = max - min || 1;
  const px = i => 16 + i * (w - 32) / (vals.length - 1), py = v => 8 + (h - pb - 16) * (1 - (v - min) / rng);
  const pts = vals.map((v, i) => `${px(i)},${py(v)}`).join(' ');
  const area = `16,${py(min)} ${pts} ${px(vals.length - 1)},${py(min)}`;
  const step = Math.ceil(labels.length / 7);
  const lb = labels.map((l, i) => i % step === 0 || i === labels.length - 1 ? `<text x="${px(i)}" y="${h - 3}" text-anchor="middle">${l}</text>` : '').join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%"><polygon points="${area}" fill="${color}" opacity=".13"/>
  <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${lb}</svg>`;
}
