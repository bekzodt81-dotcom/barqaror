export const MN = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const p2 = n => String(n).padStart(2, '0');
export const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); }, today = () => key(new Date());
export const fdate = s => { const d = pd(s), t = today(); return s === t ? 'бугун' : `${d.getDate()} ${MN[d.getMonth()]}${s.slice(0, 4) === t.slice(0, 4) ? '' : ' ' + d.getFullYear()}`; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const fresh = () => ({ v: 1, me: { name: '', bio: '', av: null }, posts: [], stories: [], secs: [], trash: [], set: { pin: null, salt: null, bio: false, mem: false }, backup: null });
export const valid = o => !!(o && o.v === 1 && Array.isArray(o.posts) && Array.isArray(o.stories) && Array.isArray(o.secs) && [...o.posts].every(p => p.id && p.date && Array.isArray(p.m) && p.m.every(x => /^[a-z0-9]+$/.test(x.id))) && o.stories.every(s => /^[a-z0-9]+$/.test(s.m?.id)));
export const FX = [['', 'Асл', 'none'], ['tiniq', 'Тиниқ', 'contrast(1.12) saturate(1.22)'], ['iliq', 'Илиқ', 'sepia(.22) saturate(1.25) brightness(1.04)'], ['salqin', 'Салқин', 'hue-rotate(-8deg) saturate(.9) brightness(1.05)'], ['yumshoq', 'Юмшоқ', 'contrast(.88) brightness(1.08) saturate(.92)'], ['toq', 'Тўқ', 'contrast(1.22) brightness(.93) saturate(1.1)'], ['eski', 'Эски', 'sepia(.45) contrast(.9) brightness(1.05)'], ['oq', 'Оқ-қора', 'grayscale(1) contrast(1.1)']];
export const fx = k => (FX.find(f => f[0] === k) || FX[0])[2];
export const tags = s => [...new Set((s.match(/#[\p{L}\d_ʻʼ'’]+/gu) || []).map(t => t.toLowerCase()))];
export const sorted = L => [...L].sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at);
export function find(S, q, f = {}) { const w = q.trim().toLowerCase().split(/\s+/).filter(Boolean); return sorted(S.posts.filter(p => (!f.fav || p.fav) && (!f.vid || p.m.some(m => m.t === 'v')) && (!f.sec || (p.secs || []).includes(f.sec)) && w.every(x => x[0] === '#' ? tags(p.text).some(t => t.startsWith(x)) : `${p.text} ${p.place} ${(p.notes || []).map(n => n.x).join(' ')} ${MN[+p.date.slice(5, 7) - 1]} ${p.date.slice(0, 4)}`.toLowerCase().includes(x)))); }
/* Ўтган йилларда шу куни. 29 февраль бошқа йилларда 28 февралда эсланади */
export function memories(S, d = today()) { const y = +d.slice(0, 4), md = d.slice(5), leap = new Date(y, 1, 29).getMonth() === 1; return sorted(S.posts.filter(p => +p.date.slice(0, 4) < y && (p.date.slice(5) === md || (!leap && md === '02-28' && p.date.slice(5) === '02-29')))); }
export const live = (S, now = Date.now()) => S.stories.filter(s => now - s.at < 864e5 && now >= s.at - 6e4).sort((a, b) => a.at - b.at);
export const allMedia = S => [...S.posts.flatMap(p => p.m), ...S.stories.map(s => s.m)];
export const files = m => [`${m.id}.o.${m.x}`, `${m.id}.d.jpg`, `${m.id}.t.jpg`];
/* JPEG ичидаги суратга олинган сана */
export function exifDate(b) {
  const v = new DataView(b); if (v.byteLength < 12 || v.getUint16(0) !== 0xFFD8) return null; let o = 2;
  try { while (o + 4 < v.byteLength) { const m = v.getUint16(o), n = v.getUint16(o + 2); if (m === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) { const t = o + 10, le = v.getUint16(t) === 0x4949, u2 = p => v.getUint16(t + p, le), u4 = p => v.getUint32(t + p, le), dir = (p, tag) => { const c = u2(p); for (let i = 0; i < c; i++) { const e = p + 2 + i * 12; if (u2(e) === tag) return u4(e + 8); } return 0; }, sub = dir(u4(4), 0x8769), s = (sub && dir(sub, 0x9003)) || dir(u4(4), 0x132); if (!s) return null; let r = ''; for (let i = 0; i < 10; i++) r += String.fromCharCode(v.getUint8(t + s + i)); const d = r.replace(/:/g, '-'); return /^(19|20)\d\d-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(d) ? d : null; } if ((m & 0xFF00) !== 0xFF00 || m === 0xFFDA) return null; o += 2 + n; } } catch (e) { } return null;
}
/* ——— ZIP (сиқмасдан, оқим билан): катта видеолар хотирага тўлиқ юкланмайди ——— */
const TB = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
const E = new TextEncoder(), rec = (n, f) => { const b = new Uint8Array(n), v = new DataView(b.buffer); f(v); return b; };
export async function zip(list, sink, prog) { // list: [{name, chunks: async iterable}]
  let pos = 0, cd = []; const put = async b => { await sink(b); pos += b.length; };
  for (const [i, f] of list.entries()) {
    const nm = E.encode(f.name), at = pos; await put(rec(30, v => { v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0808, true); v.setUint16(12, 0x5421, true); v.setUint16(26, nm.length, true); })); await put(nm); let c = 0xFFFFFFFF, n = 0;
    for await (const b of f.chunks()) { for (let j = 0; j < b.length; j++) c = TB[(c ^ b[j]) & 255] ^ (c >>> 8); n += b.length; await put(b); } c = (c ^ 0xFFFFFFFF) >>> 0;
    if (pos > 4.2e9) throw Error('big'); await put(rec(16, v => { v.setUint32(0, 0x08074b50, true); v.setUint32(4, c, true); v.setUint32(8, n, true); v.setUint32(12, n, true); })); cd.push([nm, at, c, n]); prog && prog((i + 1) / list.length);
  }
  const s = pos; for (const [nm, at, c, n] of cd) { await put(rec(46, v => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); v.setUint16(6, 20, true); v.setUint16(8, 0x0808, true); v.setUint16(14, 0x5421, true); v.setUint32(16, c, true); v.setUint32(20, n, true); v.setUint32(24, n, true); v.setUint16(28, nm.length, true); v.setUint32(42, at, true); })); await put(nm); }
  const z = pos - s; await put(rec(22, v => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, cd.length, true); v.setUint16(10, cd.length, true); v.setUint32(12, z, true); v.setUint32(16, s, true); }));
}
export async function unzip(blob) { // → Map(name → Blob)
  const rd = async (a, n) => new DataView(await blob.slice(a, a + n).arrayBuffer()), tl = Math.min(blob.size, 65557), t = await rd(blob.size - tl, tl); let i = tl - 22; while (i >= 0 && t.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw Error('zip');
  const n = t.getUint16(i + 10, true), d = await rd(t.getUint32(i + 16, true), t.getUint32(i + 12, true)), M = new Map(), D = new TextDecoder(); let p = 0;
  for (let k = 0; k < n; k++) { const meth = d.getUint16(p + 10, true), size = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), name = D.decode(new Uint8Array(d.buffer, p + 46, nl)), at = d.getUint32(p + 42, true); if (meth) throw Error('zip'); const h = await rd(at, 30), st = at + 30 + h.getUint16(26, true) + h.getUint16(28, true); M.set(name, blob.slice(st, st + size)); p += 46 + nl + d.getUint16(p + 30, true) + d.getUint16(p + 32, true); } return M;
}
