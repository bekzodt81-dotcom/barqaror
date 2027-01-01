/* Танланган файл → асл нусха, экран нусхаси ва кичик расм. */
import * as C from './core.js';
import * as N from './native.js';
const blob = (c, q) => new Promise((y, n) => c.toBlob(b => b ? y(b) : n(Error('blob')), 'image/jpeg', q));
function fit(src, w, h, max, f) { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = f; x.drawImage(src, 0, 0, c.width, c.height); return c; }
function square(src, w, h, s, f) { const a = Math.min(w, h), c = document.createElement('canvas'); c.width = c.height = Math.min(s, a) || 1; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.filter = f; x.drawImage(src, (w - a) / 2, (h - a) / 2, a, a, 0, 0, c.width, c.height); return c; }
const wait = (el, ev, ms) => new Promise((y, n) => { const t = setTimeout(() => n(Error('time')), ms); el.addEventListener(ev, () => { clearTimeout(t); y(); }, { once: true }); el.addEventListener('error', () => { clearTimeout(t); n(Error('media')); }, { once: true }); });
export async function open(file) {
  const v = file.type.startsWith('video/') || /\.(mp4|mov|webm|3gp|mkv)$/i.test(file.name), u = URL.createObjectURL(file); let d = null;
  if (v) { if (file.size > 1.5e9) { URL.revokeObjectURL(u); throw Error('big'); } const e = document.createElement('video'); e.muted = true; e.playsInline = true; e.preload = 'auto'; e.src = u; await wait(e, 'loadeddata', 20000); const t = Math.min(.5, (e.duration || 1) / 3); e.currentTime = t; await wait(e, 'seeked', 10000).catch(() => { }); const c = fit(e, e.videoWidth, e.videoHeight, 1600, 'none'); e.removeAttribute('src'); return { file, u, t: 'v', src: c, w: c.width, h: c.height, dur: e.duration, f: '', date: stamp(file) }; }
  const i = new Image(); i.src = u; try { await i.decode(); } catch (e) { URL.revokeObjectURL(u); throw Error('media'); } try { d = C.exifDate(await file.slice(0, 262144).arrayBuffer()); } catch (e) { } const c = fit(i, i.naturalWidth, i.naturalHeight, 1600, 'none'); return { file, u, t: 'i', src: c, w: i.naturalWidth, h: i.naturalHeight, f: '', date: d || stamp(file) };
}
const stamp = f => f.lastModified && f.lastModified < Date.now() ? C.key(new Date(f.lastModified)) : C.today();
export async function store(x, prog) {
  const id = C.uid(), e = (x.file.name.split('.').pop() || '').toLowerCase(), ext = /^[a-z0-9]{2,5}$/.test(e) && e !== x.file.name.toLowerCase() ? e : x.t === 'v' ? 'mp4' : 'jpg', m = { id, t: x.t, x: ext, w: x.w, h: x.h, f: x.f }, [o, d, t] = C.files(m), f = x.t === 'v' ? 'none' : C.fx(x.f);
  try { await N.put(o, x.file, prog); await N.put(d, await blob(fit(x.src, x.src.width, x.src.height, 1600, f), .92)); await N.put(t, await blob(square(x.src, x.src.width, x.src.height, 420, C.fx(x.f)), .85)); } catch (err) { C.files(m).forEach(N.del); throw err; } return m;
}
export async function avatar(x) { const id = C.uid(); await N.put(`${id}.t.jpg`, await blob(square(x.src, x.src.width, x.src.height, 420, 'none'), .88)); return id; }
export const thumb = x => square(x.src, x.src.width, x.src.height, 120, 'none').toDataURL('image/jpeg', .8);
