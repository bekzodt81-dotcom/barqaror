/* Жойлар, йўл тармоғи ва одамнинг исталган лаҳзадаги ўрни */
import { hash, current, H } from './sim.js';
export const HOMES = [[-28, -1], [-18, -1], [-8, -1], [8, -1], [18, -1], [28, -1], [-24, 1], [-8, 1], [8, 1], [24, 1]]; // [x, қатор: -1 шимол, 1 жануб]
export const PL = {
  bakery: { n: 'Новвойхона', at: [-14, -9], door: [-14, -6.2], node: [-14, 0], sp: [[-11.2, -4.4], [-13.2, -4.2], [-15.4, -4.4], [-12.4, -3.6]] },
  tea: { n: 'Чойхона', at: [10, -9], door: [10, -6.2], node: [10, 0], sp: [[6.4, -4.7], [7.6, -4.7], [9.9, -4.7], [11.1, -4.7], [13.4, -4.7], [14.6, -4.7]], sy: .55, wk: [[8.6, -5.7], [12.2, -5.7], [10.4, -3.3], [7, -3.3]] },
  square: { n: 'Майдон', at: [0, 0], node: [0, 0], sp: [[2.5, 2.8], [4.6, -1.2], [-3.4, 3.4], [-5.5, 1.2], [3.6, 5.2], [-1.6, 5.6], [5.8, 2.4], [-6.2, 4.2], [1, -4], [6.6, 5.4], [-4.4, 6.4], [3, -5.6]] },
  chinor: { n: 'Чинор', at: [-5.5, -5.5], node: [0, 0], sp: [[-3.9, -3.7], [-5.3, -3.3], [-7, -3.6], [-3.2, -5.2]], sy: .5 },
  school: { n: 'Мактаб', at: [-19, 10], door: [-19, 6.2], node: [-19, 0], sp: [[-22, 4.4], [-20.5, 4], [-17, 4.2], [-15.5, 4.8], [-18, 3.4]] },
  shop: { n: 'Дўкон', at: [-6.5, 9.6], door: [-6.5, 7.2], node: [-6, 0], sp: [[-8.2, 6.2], [-6.8, 5.9], [-5, 6.3], [-9.2, 7]] },
  idora: { n: 'Маҳалла идораси', at: [7, 10], door: [7, 7.2], node: [6, 0], sp: [[5.6, 6.2], [8.4, 6.2]] },
  mosque: { n: 'Масжид', at: [18, 11], door: [18, 6], node: [17, 0], sp: [[15.5, 4.8], [20.4, 4.9], [16.6, 3.8]] },
  work: { n: 'Устахона', at: [26.5, 9], door: [26.5, 6], node: [25, 0], sp: [[24.6, 4.4], [27.8, 4.2], [26, 3.6]] },
  clinic: { n: 'Тиббий пункт', at: [21, -9], door: [21, -6.2], node: [19.5, 0], sp: [[19.8, -5], [22, -4.8], [20.8, -4]] },
  pitch: { n: 'Футбол майдони', at: [-7, 15.4], node: [0, 15.4], sp: [[-10, 14], [-5, 14.4], [-7.4, 16.6], [-3.6, 16.4], [-9.6, 16.8], [-6.4, 13.6], [-8, 15.4]] },
  park: { n: 'Болалар боғчаси', at: [7, 15.4], node: [0, 15.4], sp: [[4, 14.4], [6, 16.6], [9, 14.2], [8, 16.4]] },
  field: { n: 'Дала', at: [-40, -6], node: [-36, 0], sp: [[-39, -3], [-42, -6], [-38.4, -9], [-41, -11], [-43, -3.4]] },
  river: { n: 'Дарё бўйи', at: [30, -29], node: [31, -26], sp: [[29.4, -28.4], [32.4, -28.6], [27, -28.5]], sy: .3 },
  van: { n: 'Машина', at: [30.6, 17], node: [30, 17], sp: [[28.8, 16], [28.8, 18], [30.5, 14.6]] },
  away: { n: 'Шаҳар йўли', at: [50, 0], door: [49, 0], node: [46, 0], sp: [[49, 0]] },
};
HOMES.forEach(([x, r], i) => { PL['home' + i] = r < 0 ? { n: 'Уй', at: [x, -23], door: [x, -20.4], node: [x, -16], sp: [[x - 1.8, -18.9], [x + 1.9, -19], [x + .4, -18.4], [x - 2.6, -19.6]] } : { n: 'Уй', at: [x, 28], door: [x, 25.3], node: [x, 20], sp: [[x - 1.8, 23.4], [x + 1.9, 23.6], [x + .4, 22.8], [x + 2.6, 24]] }; });
/* тармоқ */
const N = [], IDX = {}, E = [], key = p => p.join(','); const node = p => { const k = key(p); if (!(k in IDX)) { IDX[k] = N.length; N.push(p); E.push([]); } return IDX[k]; };
const chain = L => L.slice(1).forEach((p, i) => { const a = node(L[i]), b = node(p), d = Math.hypot(N[a][0] - N[b][0], N[a][1] - N[b][1]); E[a].push([b, d]); E[b].push([a, d]); });
chain([-36, -30, -19, -14, -6, 0, 6, 10, 17, 19.5, 25, 30, 46].map(x => [x, 0]));
chain([-30, -28, -18, -8, 0, 8, 18, 28, 30].map(x => [x, -16])); chain([-30, -24, -8, 0, 8, 24, 30].map(x => [x, 20]));
chain([[-30, -16], [-30, 0], [-30, 20]]); chain([[0, -16], [0, 0], [0, 15.4], [0, 20]]); chain([[30, -26], [30, -16], [30, 0], [30, 17], [30, 20]]); chain([[30, -26], [31, -26]]);
export const NODES = N;
const rc = {};
function graph(a, b) {
  const k = a + '_' + b; if (rc[k]) return rc[k]; const D = N.map(() => 1e9), P = [], q = new Set(N.keys()); D[a] = 0;
  while (q.size) { let u = -1; q.forEach(i => { if (u < 0 || D[i] < D[u]) u = i; }); q.delete(u); if (u === b) break; for (const [v, w] of E[u]) if (D[u] + w < D[v]) { D[v] = D[u] + w; P[v] = u; } }
  const r = []; for (let u = b; u !== undefined; u = P[u]) r.unshift(N[u]); return rc[k] = r;
}
export function route(A, pa, B, pb) { if (A === B) return [pa, pb]; const g = graph(node(PL[A].node), node(PL[B].node)); return [pa, ...g, pb]; }
export function along(R, d) { for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= L && L > 0) return { x: a[0] + (b[0] - a[0]) * d / L, z: a[1] + (b[1] - a[1]) * d / L, dir: Math.atan2(b[0] - a[0], b[1] - a[1]) }; d -= L; } return null; }
const spot = (id, b, s, k) => { const p = PL[b.pl]; if (b.in) return p.door || p.sp[0]; const L = b.k !== 'sit' && p.wk ? p.wk : p.sp; const base = Math.floor(hash(id, b.pl) * L.length); if (b.k === 'sit') return L[(base + Math.floor(hash(id, s) * 2)) % L.length]; const q = L[(base + Math.floor(hash(id, s, k) * L.length)) % L.length]; return [q[0] + (hash(id, 'x', k, s) - .5) * .9, q[1] + (hash(id, 'z', k, s) - .5) * .7]; };
export function where(id, t) {
  const c = current(id, t), b = c.b, v = b.k === 'play' ? 3.2 : 1.55, first = 105e3, P = b.k === 'play' ? 5e3 + hash(id) * 2e3 : b.k === 'sit' || b.in ? 1e12 : 26e3 + hash(id, 'P') * 22e3;
  const el = t - c.s; let k, R, s0;
  if (el < first) { k = 0; s0 = c.s; const pb = c.prev, a = spot(id, pb, 'p', 0), z = spot(id, b, c.s, 0); R = route(pb.pl, a, b.pl, z); }
  else { k = 1 + Math.floor((el - first) / P); s0 = c.s + first + (k - 1) * P; const a = spot(id, b, c.s, k - 1), z = spot(id, b, c.s, k); R = [a, z]; }
  const w = along(R, (t - s0) / 1000 * (k ? v : 1.7)), end = R.at(-1), q = R.at(-2);
  if (w) return { ...w, y: 0, go: 1, run: k && b.k === 'play' ? 1 : 0, b, show: 1 };
  const p = PL[b.pl], face = b.k === 'sit' ? (b.pl === 'tea' ? 0 : b.pl === 'river' ? Math.PI : hash(id, 'f') - .5) : b.k === 'talk' || b.pl === 'square' ? Math.atan2(p.at[0] - end[0], p.at[1] - end[1]) + (hash(id, k) - .5) : Math.atan2(end[0] - q[0], end[1] - q[1]);
  return { x: end[0], z: end[1], y: b.k === 'sit' ? p.sy || .28 : 0, dir: face, go: 0, b, show: b.in ? 0 : 1 };
}
