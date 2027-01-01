/* Сиёҳ: чизиқ → вектор контур, қоғоздаги имзони ажратиш, қатлам ўлчамлари. */
import { getStroke } from 'perfect-freehand';
const f1 = n => Math.round(n * 10) / 10;
export function strokePath(pts, size) {
  const o = getStroke(pts, { size, thinning: .62, smoothing: .55, streamline: .42, simulatePressure: true, last: true }); if (o.length < 3) return '';
  let d = `M${f1(o[0][0])} ${f1(o[0][1])}Q`; for (let i = 0; i < o.length; i++) { const [a, b] = o[i], [c, e] = o[(i + 1) % o.length]; d += `${f1(a)} ${f1(b)} ${f1((a + c) / 2)} ${f1((b + e) / 2)} `; } return d + 'Z';
}
export function bounds(strokes, pad) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const s of strokes) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return { x: f1(a - pad), y: f1(b - pad), w: f1(c - a + 2 * pad), h: f1(d - b + 2 * pad) }; }
/* Қоғоз фони жойига қараб ўзгаради (соя), шунинг учун ҳар нуқта ўз атрофи билан солиштирилади */
export function extract(px, w, h, force = .5) {
  const L = new Float32Array(w * h), I = new Float64Array((w + 1) * (h + 1)); for (let i = 0; i < L.length; i++) L[i] = Math.min(px[i * 4], .299 * px[i * 4] + .587 * px[i * 4 + 1] + .114 * px[i * 4 + 2]);
  for (let y = 0; y < h; y++) { let r = 0; for (let x = 0; x < w; x++) { r += L[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + r; } }
  const R = Math.max(12, Math.round(Math.max(w, h) / 14)), A = new Uint8ClampedArray(w * h), t = 52 - force * 42, rows = new Uint32Array(h), cols = new Uint32Array(w);
  for (let y = 0; y < h; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1); for (let x = 0; x < w; x++) { const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), m = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((y1 - y0) * (x1 - x0)), v = (m - L[y * w + x] - t) / 34 * 255; A[y * w + x] = v; if (v > 110) { rows[y]++; cols[x]++; } } }
  const ed = (a, n) => { let i = 0, j = n - 1; while (i < n && a[i] < 2) i++; while (j > i && a[j] < 2) j--; return [i, j]; }, [y0, y1] = ed(rows, h), [x0, x1] = ed(cols, w); if (x1 - x0 < 8 || y1 - y0 < 4) return null;
  const p = 6, X = Math.max(0, x0 - p), Y = Math.max(0, y0 - p), W = Math.min(w, x1 + p) - X, H = Math.min(h, y1 + p) - Y, out = new Uint8ClampedArray(W * H); for (let y = 0; y < H; y++) out.set(A.subarray((Y + y) * w + X, (Y + y) * w + X + W), y * W); return { a: out, w: W, h: H };
}
/* Буралган тўртбурчак ичидами */
export const inside = (l, b, x, y, pad = 0) => { const r = -l.rot * Math.PI / 180, dx = x - l.x, dy = y - l.y, u = dx * Math.cos(r) - dy * Math.sin(r), v = dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(u) <= b.w / 2 + pad && Math.abs(v) <= b.h / 2 + pad; };
export const snap = a => { a = ((a + 180) % 360 + 360) % 360 - 180; for (const k of [-180, -90, 0, 90, 180]) if (Math.abs(a - k) < 3) return k === -180 ? 180 : k; return f1(a); };
/* Расм 90° ўнгга бурилганда қатламлар ҳам ўз жойида қолади */
export const turn = (l, W, H) => ({ ...l, x: H - l.y, y: l.x, rot: snap(l.rot + 90) });
export function makePdf(b, iw, ih) {
  const k = iw > ih ? 842 / iw : 595 / iw, w = +(iw * k).toFixed(2), h = +(ih * k).toFixed(2), E = new TextEncoder(), P = [], pos = []; let len = 0; const put = x => { x = typeof x === 'string' ? E.encode(x) : x; P.push(x); len += x.length; }, c = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  put('%PDF-1.4\n'); [['<</Type/Catalog/Pages 2 0 R>>'], ['<</Type/Pages/Count 1/Kids[3 0 R]>>'], [`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I 5 0 R>>>>/Contents 4 0 R>>`], [`<</Length ${c.length}>>`, c], [`<</Type/XObject/Subtype/Image/Width ${iw}/Height ${ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>`, b]].forEach(([s, d], i) => { pos.push(len); put(`${i + 1} 0 obj\n${s}\n`); if (d) { put('stream\n'); put(d); put('\nendstream\n'); } put('endobj\n'); });
  const xr = len; put('xref\n0 6\n0000000000 65535 f \n' + pos.map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`); const o = new Uint8Array(len); let i = 0; for (const x of P) { o.set(x, i); i += x.length; } return o;
}
