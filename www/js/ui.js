/* Интизом — UI ёрдамчилари, навигация, ойналар, графиклар */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const view = { tab: 'today', sub: null, arg: null };
const TABS = [['today', '🏠'], ['day', '🗓'], ['sport', '💪'], ['money', '💰'], ['growth', '🌱']];

function go(tab, sub, arg) { view.tab = tab; view.sub = sub || null; view.arg = arg; render(); window.scrollTo(0, 0); }
function back() { if (view.sub) { view.sub = null; view.arg = null; render(); } }
function render() {
  const pg = PAGES[view.sub || view.tab];
  $('#app').innerHTML = pg ? pg(view.arg) : '';
  if (window.liveTick) liveTick();
  $('#nav').innerHTML = TABS.map(([k, ic]) => `<button class="${view.tab === k && !view.sub ? 'on' : ''}" onclick="go('${k}')"><span>${ic}</span><b>${t(k === 'day' ? 'day' : k)}</b></button>`).join('');
  $('#nav').classList.toggle('hidden', !!(view.sub === 'session' || view.sub === 'onboard'));
  $('#sosbtn').classList.toggle('hidden', !(view.tab === 'today' && !view.sub));
}
function topbar(title, opts) {
  opts = opts || {};
  return `<div class="top">${view.sub ? `<button class="ib" onclick="back()">←</button>` : ''}<h1>${title}</h1>${opts.right || ''}</div>`;
}
function toast(msg, ms) {
  const el = document.createElement('div'); el.className = 'toast'; el.innerHTML = msg; document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms || 2400);
}
function sheet(html, cls) {
  closeSheet();
  const w = document.createElement('div'); w.className = 'sheet-wrap'; w.id = 'sheet';
  w.innerHTML = `<div class="sheet ${cls || ''}"><div class="grab"></div>${html}</div>`;
  w.addEventListener('click', e => { if (e.target === w) closeSheet(); });
  document.body.appendChild(w); requestAnimationFrame(() => w.classList.add('show'));
}
function closeSheet() { const w = $('#sheet'); if (w) { w.remove(); } }
function confirmSheet(msg, okText, fn) {
  window._cf = fn;
  sheet(`<h2 class="sh-t">${msg}</h2><div class="row mt"><button class="btn ghost sp" onclick="closeSheet()">${t('cancel')}</button><button class="btn red sp" onclick="closeSheet();window._cf()">${okText}</button></div>`);
}
function haptic() { try { const H = plug('Haptics'); if (H) H.impact({ style: 'LIGHT' }); else if (navigator.vibrate) navigator.vibrate(10); } catch (e) { } }

function ring(pct, size, stroke, color, inner) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, off = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${stroke}"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color || 'var(--acc)'}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dashoffset .6s"/>${inner ? `<text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" fill="currentColor" font-size="${size / 4.2}" font-weight="800">${inner}</text>` : ''}</svg>`;
}
function bars(vals, labels, opts) {
  opts = opts || {}; const W = 320, H = opts.h || 120, n = vals.length, bw = W / n;
  const max = opts.max || Math.max(1, ...vals.map(v => v || 0));
  let s = `<svg viewBox="0 0 ${W} ${H + 18}" class="chart">`;
  if (opts.line != null) { const y = H - opts.line / max * H; s += `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--yel)" stroke-dasharray="4 4" stroke-width="1.5"/>`; }
  vals.forEach((v, i) => {
    const h = v == null ? 0 : Math.max(2, v / max * H); const col = typeof opts.color === 'function' ? opts.color(v, i) : (opts.color || 'var(--acc)');
    s += `<rect x="${i * bw + bw * .18}" y="${H - h}" width="${bw * .64}" height="${h}" rx="${Math.min(4, bw * .3)}" fill="${v == null ? 'var(--card2)' : col}"/>`;
    if (labels && labels[i] != null && (n <= 14 || i % Math.ceil(n / 10) === 0)) s += `<text x="${i * bw + bw / 2}" y="${H + 14}" text-anchor="middle" font-size="10" fill="var(--tx3)">${labels[i]}</text>`;
  });
  return s + '</svg>';
}
function heatmap(weeks) {
  const td = todayStr(); const end = parseD(td); const startD = new Date(end); startD.setDate(end.getDate() - end.getDay() - (weeks - 1) * 7);
  let s = `<div class="heat">`;
  for (let w = 0; w < weeks; w++) {
    s += '<div class="hcol">';
    for (let i = 0; i < 7; i++) {
      const d = new Date(startD); d.setDate(startD.getDate() + w * 7 + i); const ds = dstr(d);
      const sc = ds > td || ds < S.settings.startDate ? null : dayScore(ds);
      const lv = sc == null ? 0 : sc >= 90 ? 4 : sc >= 70 ? 3 : sc >= 40 ? 2 : 1;
      s += `<i class="l${ds > td ? 'x' : lv}" title="${ds} ${sc == null ? '' : sc + '%'}"></i>`;
    }
    s += '</div>';
  }
  return s + '</div>';
}
function pbar(pct, cls) { return `<div class="pbar ${cls || ''}"><i style="width:${Math.min(100, Math.max(0, pct)).toFixed(1)}%"></i></div>`; }
function num(v) { return Number(String(v).replace(/[^\d.]/g, '')) || 0; }
function fmtInput(el) { const p = el.selectionStart, raw = el.value.replace(/\D/g, ''); el.value = raw ? fmtNum(+raw) : ''; }
