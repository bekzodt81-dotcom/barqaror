// 14 кадрдан силлиқ такрорланувчи машқ кўриниши
const N = 14, cache = {}; let live = [];
const load = k => cache[k] || (cache[k] = Array.from({ length: N }, (_, i) => { const m = new Image(); m.src = `m/${k}_${String(i).padStart(2, '0')}.webp`; return m; }));
export function mountClips(root) {
  live = live.filter(c => c.isConnected);
  root.querySelectorAll('canvas[data-clip]').forEach(c => { if (c._on) return; c._on = 1; c._im = load(c.dataset.clip); c._t = (c.dataset.tempo || '2,0,1,0').split(',').map(Number); c._s = performance.now(); live.push(c); });
  if (live.length && !raf) raf = requestAnimationFrame(tick);
}
let raf = 0; const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = u => u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2;
function tick(now) {
  raf = 0; live = live.filter(c => c.isConnected); if (!live.length) return;
  for (const c of live) {
    const [a, b, d, e] = c._t, T = a + b + d + e + .35; let t = ((now - c._s) / 1000) % T, u;
    if (t < a) u = ease(t / a); else if (t < a + b) u = 1; else if (t < a + b + d) u = 1 - ease((t - a - b) / d); else u = 0;
    if (calm) u = Math.floor(now / 2000) % 2; const x = u * (N - 1), i = Math.round(x), im = c._im[i];
    if (c._i !== i && im.complete && im.naturalWidth) { c._i = i; const g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); c.style.opacity = 1; }
  }
  raf = requestAnimationFrame(tick);
}
