// Стул челленджи: отжимания режасига мослашган алоҳида режа
import * as C from './core.js';
export const GOAL = 30, TESTDAY = '15';
export const CTYPES = {
  legs: { n: 'Оёқ куни', why: 'Отжиманияда ишламайдиган катта мушаклар: сон ва думба.' },
  dips: { n: 'Трицепс куни', why: 'Отжимания енгил бўлган кунга қўйилган, шунда қўллар тикланишга улгуради.' },
  core: { n: 'Қорин куни', why: 'Кучли қорин отжиманияда белни тик ушлайди.' },
  legs2: { n: 'Бир оёқ куни', why: 'Ҳар оёқ алоҳида ишлайди: куч тенглашади.' },
  light: { n: 'Енгил трицепс', why: 'Осон тур, тоза техника. Эртага отжиманияда чўққи куни.' },
  test: { n: 'Стул синови', why: 'Стулдан тушиб-кўтарилиш бир мартада нечта? Режа шу натижага мослашади.' },
};
// такрор: битта ёндашув = даражанинг улуши; cap: битта ёндашув чегараси
export const CV = { dipk: { of: 'dip', f: 1.5, cap: 30 }, dip: { cap: 25 }, squat: { cap: 35 }, split: { cap: 40, even: 1 }, tuck: { cap: 30 }, bridge: { cap: 30 }, climb: { cap: 50, even: 1 } };
const BASE = { dip: 7, squat: 16, split: 12, tuck: 12, bridge: 14, climb: 20 };
export const fresh = () => ({ on: true, start: '', d0: 7, lv: { ...BASE }, log: {}, tests: [] });
export function ensure(S) { const f = fresh(); S.ch = { ...f, ...(S.ch || {}) }; S.ch.lv = { ...BASE, ...S.ch.lv }; if (!S.ch.start) { const n = C.today(); S.ch.start = n < S.start ? S.start : n > C.END ? C.END : n; } return S; }
// даража: бошланғич куч ўзгарса, қолган машқлар ҳам мутаносиб кўчади
export function setStart(S, dip) { S.ch.lv.dip = Math.max(1, dip); if (!S.ch.tests.length) S.ch.d0 = Math.max(1, dip); }
export function ctype(S, d) {
  if (!S.ch.on || d < S.ch.start || d > C.END) return null;
  if (d.slice(8) === TESTDAY && C.diff(S.ch.start, d) >= 7) return 'test';
  let w = C.pd(d).getDay(), t = [null, 'legs', 'dips', 'core', null, 'legs2', 'light'][w];
  // синов атрофида қўллар дам олади
  const near = C.isTest(S, d) || (d < C.END && C.isTest(S, C.add(d, 1))) || (d < C.END && C.add(d, 1).slice(8) === TESTDAY);
  if (near && (t === 'dips' || t === 'light')) t = 'legs';
  if (C.isTest(S, d)) t = null;
  return t;
}
export function target(S, d) { const a = S.ch.d0, g = Math.max(GOAL, a), n = Math.max(1, C.diff(S.ch.start, C.END)), t = Math.min(1, Math.max(0, C.diff(S.ch.start, d) / n)); return a + (g - a) * t; }
export function plan(S, d) {
  const type = ctype(S, d); if (!type) return null;
  const now = C.today(), grow = d > now ? target(S, d) / Math.max(1, target(S, now)) : 1, L = S.ch.lv, items = [];
  const put = (v, n, p) => { const k = CV[v], l = (L[k.of || v] || BASE[k.of || v]) * grow * (k.f || 1); let x = Math.min(k.cap, Math.max(k.even ? 4 : 2, Math.round(l * p))); if (k.even) x += x % 2; items.push({ v, sets: Array(n).fill(x) }); };
  if (type === 'legs') { put('squat', 3, .65); put('bridge', 3, .65); }
  if (type === 'dips') { put(L.dip * grow < 5 ? 'dipk' : 'dip', 3, .6); put('tuck', 2, .6); }
  if (type === 'core') { put('tuck', 3, .65); put('climb', 3, .65); }
  if (type === 'legs2') { put('split', 3, .65); put('bridge', 2, .65); }
  if (type === 'light') { put('dipk', 3, .45); put('squat', 2, .5); }
  if (type === 'test') items.push({ v: 'dip', sets: [Math.max(1, Math.round(Math.max(L.dip, Math.min(target(S, d), L.dip * 1.3))))] });
  if (C.isDeload(S, d) && type !== 'test') items[0].sets = items[0].sets.slice(0, 2);
  const flat = items.flatMap(i => i.sets.map(n => ({ v: i.v, n }))), total = flat.reduce((a, b) => a + b.n, 0);
  return { d, chair: 1, type: type === 'test' ? 'test' : 'chair', ct: type, items, vs: flat.map(x => x.v), sets: flat.map(x => x.n), total, rest: 60, tempo: [2, 0, 1, 0], min: Math.max(1, Math.ceil((total * 3 + (flat.length - 1) * 60) / 60)) };
}
export const sum = e => e ? (e.i || []).reduce((a, x) => a + x.n, 0) : 0;
export function status(S, d) { // done | miss | today | future | off | none
  const e = S.ch.log[d], n = C.today(); if (e && sum(e)) return e.m ? 'test' : 'done';
  if (!S.ch.on || !S.ch.start || d < S.ch.start || d > C.END) return 'none';
  if (!ctype(S, d)) return 'off'; return d === n ? 'today' : d > n ? 'future' : 'miss';
}
export function streak(S) { let c = 0, d = C.today(); if (status(S, d) === 'today') d = C.add(d, -1); for (; S.ch.start && d >= S.ch.start; d = C.add(d, -1)) { const s = status(S, d); if (s === 'done' || s === 'test') c++; else if (s === 'miss') break; } return c; }
export const total = (S, v) => Object.values(S.ch.log).reduce((a, e) => a + (v ? (e.i || []).filter(x => v.includes(x.v)).reduce((q, x) => q + x.n, 0) : sum(e)), 0);
export const days = S => Object.keys(S.ch.log).filter(d => sum(S.ch.log[d])).length;
const FB = { easy: .06, ok: .025, hard: 0, fail: -.08 };
// done: ҳар ёндашувда аслида қилинган сон
export function finish(S, p, done, f, pain) {
  const by = {}; done.forEach((n, i) => by[p.vs[i]] = (by[p.vs[i]] || 0) + n);
  const e = { i: Object.entries(by).filter(x => x[1] > 0).map(([v, n]) => ({ v, n })), p: p.total, t: p.ct, f, ts: Date.now() };
  if (p.ct === 'test') { e.m = done[0]; setTest(S, p.d, done[0]); }
  else for (const it of p.items) { const v = it.v, k = CV[v].of || v; let r = FB[f] || 0; const w = it.sets.reduce((a, b) => a + b, 0), g = by[v] || 0; if (g < .8 * w) r = Math.min(r, -.06); else if (g > 1.25 * w) r = Math.max(r, .06); S.ch.lv[k] = Math.max(1, Math.min(CV[v].cap * 1.6, S.ch.lv[k] * (1 + r) * (pain ? .8 : 1))); }
  if (e.i.length) S.ch.log[p.d] = e; return e;
}
export function setTest(S, d, m) { const c = S.ch; c.tests = c.tests.filter(t => t.d !== d).concat({ d, m }).sort((a, b) => a.d < b.d ? -1 : 1); if (c.tests[c.tests.length - 1].d === d) c.lv.dip = Math.max(1, m); }
export function del(S, d) { delete S.ch.log[d]; const c = S.ch, h = c.tests.length; c.tests = c.tests.filter(t => t.d !== d); if (c.tests.length !== h) c.lv.dip = c.tests.length ? c.tests[c.tests.length - 1].m : c.d0; }
export const best = S => Math.max(S.ch.d0, ...S.ch.tests.map(t => t.m));
