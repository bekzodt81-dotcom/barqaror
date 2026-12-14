/* Машқ анимацияси: икки поза орасида силлиқ ҳаракатланувчи фигура (интернетсиз) */
'use strict';
const FIG_ANIMS = new Set();
function figureSVG(exId, size) {
  const id = 'fg' + Math.random().toString(36).slice(2, 8);
  setTimeout(() => startFigure(id, exId), 0);
  return `<svg id="${id}" class="fig" viewBox="0 -24 200 182" width="${size || '100%'}" preserveAspectRatio="xMidYMid meet"></svg>`;
}
function lerp(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
function poseAt(ex, k) {
  const o = {}; const keys = new Set([...Object.keys(ex.a), ...Object.keys(ex.b)]);
  for (const j of keys) o[j] = lerp(ex.a[j] || ex.b[j], ex.b[j] || ex.a[j], k);
  return o;
}
function drawFigure(ex, p) {
  const acc = 'var(--acc)', dim = 'var(--tx3)', body = 'var(--tx)';
  const L = (a, b, c, w) => `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const C = (a, r, c, f) => `<circle cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="${r}" ${f ? `fill="${c}"` : `fill="none" stroke="${c}" stroke-width="5"`}/>`;
  const M = q => [200 - q[0], q[1]];
  let s = `<line x1="4" y1="152" x2="196" y2="152" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/>`;
  const eq = ex.eq || [];
  if (eq.includes('bar')) s += L([62, 0], [138, 0], 'var(--tx2)', 4) + L([62, 0], [62, 152], 'var(--line)', 3) + L([138, 0], [138, 152], 'var(--line)', 3);
  if (eq.includes('band')) s += `<line x1="196" y1="40" x2="${p.ha[0].toFixed(1)}" y2="${p.ha[1].toFixed(1)}" stroke="var(--yel)" stroke-width="2.5" stroke-dasharray="5 3"/>` + L([194, 10], [194, 152], 'var(--line)', 4);
  const ft2 = p.ft2 || p.ft, kn2 = p.kn2 || p.kn, el2 = p.el2 || p.el, ha2 = p.ha2 || p.ha;
  if (ex.front) {
    const neck = [100, p.sh[1]], hipc = [100, p.hip[1]];
    s += L(neck, hipc, body, 7) + L(p.sh, M(p.sh), body, 6) + L(p.hip, M(p.hip), body, 6);
    for (const side of [q => q, M]) {
      s += L(side(p.hip), side(p.kn), body, 6) + L(side(p.kn), side(p.ft), body, 6);
      s += L(side(p.sh), side(p.el), acc, 6) + L(side(p.el), side(p.ha), acc, 6);
      if (eq.includes('db')) s += dumbbell(side(p.ha), true);
    }
    s += C(p.head, 11, body, true);
    return s;
  }
  // орқа томондаги оёқ/қўл (хира)
  s += L(p.hip, kn2, dim, 6) + L(kn2, ft2, dim, 6);
  if (p.el2) s += L(p.sh, el2, dim, 6) + L(el2, ha2, dim, 6);
  s += L(p.sh, p.hip, body, 8);
  s += L(p.hip, p.kn, body, 6.5) + L(p.kn, p.ft, body, 6.5);
  s += C(p.head, 11, body, true);
  s += L(p.sh, p.el, acc, 6.5) + L(p.el, p.ha, acc, 6.5);
  if (eq.includes('db')) s += dumbbell(p.ha);
  if (eq.includes('bb')) s += `<circle cx="${p.ha[0].toFixed(1)}" cy="${p.ha[1].toFixed(1)}" r="15" fill="var(--card2)" stroke="var(--tx2)" stroke-width="4"/><circle cx="${p.ha[0].toFixed(1)}" cy="${p.ha[1].toFixed(1)}" r="3" fill="var(--tx2)"/>`;
  if (eq.includes('roller')) s += `<circle cx="${p.ha[0].toFixed(1)}" cy="${(p.ha[1] - 1).toFixed(1)}" r="8" fill="none" stroke="var(--yel)" stroke-width="4"/>`;
  return s;
}
function dumbbell(h, front) {
  const [x, y] = h;
  if (front) return `<rect x="${(x - 3).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="6" height="18" rx="2" fill="var(--yel)"/>`;
  return `<rect x="${(x - 10).toFixed(1)}" y="${(y - 2).toFixed(1)}" width="20" height="4" rx="2" fill="var(--tx2)"/><rect x="${(x - 12).toFixed(1)}" y="${(y - 6).toFixed(1)}" width="6" height="12" rx="2" fill="var(--yel)"/><rect x="${(x + 6).toFixed(1)}" y="${(y - 6).toFixed(1)}" width="6" height="12" rx="2" fill="var(--yel)"/>`;
}
function startFigure(id, exId) {
  const el = document.getElementById(id), ex = EX[exId]; if (!el || !ex) return;
  const period = exId === 'plank' ? 3000 : exId === 'jacks' ? 1100 : 2600;
  const a = { el, ex, period, t0: performance.now() };
  FIG_ANIMS.add(a);
  if (FIG_ANIMS.size === 1) requestAnimationFrame(figLoop);
}
function figLoop(now) {
  for (const a of FIG_ANIMS) {
    if (!a.el.isConnected) { FIG_ANIMS.delete(a); continue; }
    const ph = ((now - a.t0) % a.period) / a.period;
    // юқорида/пастда қисқа тўхташ
    let k = ph < 0.5 ? ph * 2 : (1 - ph) * 2; k = Math.min(1, Math.max(0, (k - 0.1) / 0.8));
    k = 0.5 - Math.cos(k * Math.PI) / 2;
    a.el.innerHTML = drawFigure(a.ex, poseAt(a.ex, k));
  }
  if (FIG_ANIMS.size) requestAnimationFrame(figLoop);
}
