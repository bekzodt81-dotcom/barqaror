// Куч бўлими: стул, турник, ролик, эспандер, гантел. Отжимания режасига мослашади
import * as C from './core.js';
export const GOALS = { dip: 30, pull: 15, roll: 15 }, TESTDAY = '15', LIMIT = 30, WARMUP = 1.5;
export const EQ = { bar: 'Турник', db: 'Гантел', roll: 'Пресс ролиги', band: 'Эспандер', chair: 'Стул' };
export const CTYPES = {
  legs: { n: 'Оёқ ва қорин', why: 'Отжиманияда ишламайдиган катта мушаклар ва қорин.' },
  upper: { n: 'Тортиш ва трицепс', why: 'Отжимания енгил кунга қўйилган, шунда қўллар тикланишга улгуради.' },
  core: { n: 'Қорин ва бел', why: 'Кучли қорин отжиманияда белни тик ушлайди.' },
  bands: { n: 'Елка соғлиғи', why: 'Қисқа ва енгил. Елкани орқага очади, гавдани тиклайди.' },
  back: { n: 'Орқа ва бицепс', why: 'Кўкрак билан орқа тенг ривожланади.' },
  light: { n: 'Орқа занжир ва елка', why: 'Енгил вазн, тоза техника. Эртага отжиманияда чўққи куни.' },
  test: { n: 'Куч синови', why: 'Бир мартада нечта? Режа шу натижага мослашади.' },
  dips: { n: 'Трицепс куни' }, legs2: { n: 'Бир оёқ куни' },
};
// f: асосий кучга нисбатан сон, cap: битта ёндашув чегараси, of: қайси куч бўйича
export const CV = {
  dipk: { eq: ['chair'], of: 'dip', f: 1.5, cap: 30 }, dip: { eq: ['chair'], cap: 25 }, squat: { eq: ['chair'], cap: 35 }, split: { eq: ['chair'], cap: 40, even: 1 }, tuck: { eq: ['chair'], cap: 30 }, bridge: { eq: ['chair'], cap: 30 }, climb: { eq: ['chair'], cap: 50, even: 1 },
  pull: { eq: ['bar'], cap: 15, rest: 90 }, pulln: { eq: ['bar'], of: 'pull', f: .7, cap: 8, rest: 90 }, pullb: { eq: ['bar', 'band'], of: 'pull', f: 1.8, cap: 15, rest: 75 },
  roll: { eq: ['roll'], cap: 20 }, rollw: { eq: ['roll'], of: 'roll', f: 2.4, cap: 15 },
  apart: { eq: ['band'], cap: 25, rest: 45 }, brow: { eq: ['band'], cap: 25, rest: 45 },
  goblet: { eq: ['db'], w: 8, lo: 8, hi: 15, st: 1, one: 1 }, row: { eq: ['db'], w: 7, lo: 8, hi: 12, st: 1 }, rdl: { eq: ['db'], w: 7, lo: 8, hi: 12, st: 1 }, curl: { eq: ['db'], w: 5, lo: 8, hi: 12, st: 1 }, lat: { eq: ['db'], w: 2, lo: 10, hi: 15, st: .5 },
};
const BASE = { dip: 7, squat: 16, split: 12, tuck: 12, bridge: 14, climb: 20, pull: 4, roll: 2, apart: 18, brow: 18 };
const MAXL = { dip: 40, squat: 56, split: 64, tuck: 48, bridge: 48, climb: 80, pull: 24, roll: 32, apart: 40, brow: 40 };
const dbs = Object.keys(CV).filter(v => CV[v].w), from = k => Object.fromEntries(dbs.map(v => [v, CV[v][k]]));
export const fresh = () => ({ on: true, start: '', d0: 7, p0: 4, r0: 2, lv: { ...BASE }, w: from('w'), rp: from('lo'), wmax: 15, eq: { bar: true, db: true, roll: true, band: true, chair: true }, log: {}, tests: [], pt: [] });
export function ensure(S) {
  const f = fresh(), o = S.ch || {}; S.ch = { ...f, ...o }; for (const k of ['lv', 'w', 'rp', 'eq']) S.ch[k] = { ...f[k], ...(o[k] || {}) };
  if (!S.ch.start) { const n = C.today(); S.ch.start = n < S.start ? S.start : n > C.END ? C.END : n; } return S;
}
export function setStart(S, k, m) { const c = S.ch, b = { dip: 'd0', pull: 'p0', roll: 'r0' }[k]; c.lv[k] = Math.max(1, m); if (!(k === 'dip' ? c.tests : k === 'pull' ? c.pt : []).length) c[b] = Math.max(1, m); }
const has = (S, v) => CV[v].eq.every(e => S.ch.eq[e]);
const isT = (S, d) => S.ch.on && d.slice(8) === TESTDAY && d <= C.END && C.diff(S.ch.start, d) >= 7 && (S.ch.eq.bar || S.ch.eq.chair);
export function ctype(S, d) {
  if (!S.ch.on || !Object.values(S.ch.eq).some(Boolean) || d < S.ch.start || d > C.END || C.isTest(S, d)) return null;
  if (isT(S, d)) return 'test';
  const t = [null, 'legs', 'upper', 'core', 'bands', 'back', 'light'][C.pd(d).getDay()];
  if (t && isT(S, C.add(d, 1)) && t !== 'legs' && t !== 'core') return S.ch.eq.band ? 'bands' : null; // синов олдидан қўллар дам олади
  if (t === 'bands' && !S.ch.eq.band) return null;
  return t;
}
export function target(S, d, k = 'dip') { const c = S.ch, a = k === 'pull' ? c.p0 : k === 'roll' ? c.r0 : c.d0, g = Math.max(GOALS[k], a), n = Math.max(1, C.diff(c.start, C.END)), t = Math.min(1, Math.max(0, C.diff(c.start, d) / n)); return a + (g - a) * t; }
export const secs = p => p.sets.reduce((a, n, i) => a + n * 3.2 + (i < p.sets.length - 1 ? p.rests[i] : 0), 0);
export function plan(S, d) {
  const type = ctype(S, d); if (!type) return null;
  const now = C.today(), L = S.ch.lv, items = [];
  const grow = k => d > now ? target(S, d, GOALS[k] ? k : 'dip') / Math.max(1, target(S, now, GOALS[k] ? k : 'dip')) : 1;
  const armsOff = d > S.start && C.isTest(S, C.add(d, -1)) || d < C.END && C.isTest(S, C.add(d, 1));
  const lev = k => Math.min(MAXL[k], L[k] * grow(k));
  const put = (cand, n, p = .65) => {
    const v = cand.find(x => has(S, x) && !items.some(i => i.v === x)); if (!v) return; const k = CV[v];
    if (k.w) return items.push({ v, w: S.ch.w[v], sets: Array(n).fill(S.ch.rp[v]) });
    let x = Math.min(k.cap, Math.max(k.even ? 4 : /^pull/.test(v) ? 1 : 2, Math.round(lev(k.of || v) * (k.f || 1) * p))); if (k.even) x += x % 2; items.push({ v, sets: Array(n).fill(x) });
  };
  const pull = lev('pull') < 3 ? ['pullb', 'pulln'] : ['pull'], roll = lev('roll') < 6 ? ['rollw'] : ['roll'], dip = lev('dip') < 5 ? ['dipk'] : ['dip'];
  if (type === 'legs') { put(['goblet', 'squat'], 3); put([...roll, 'tuck'], 3); put(['split', 'rdl'], 2); }
  if (type === 'upper') { put(pull, 4, .6); if (!armsOff) put(dip, 3, .6); put(['row', 'brow'], 3); }
  if (type === 'core') { put(['bridge', 'rdl'], 3); put(['tuck', ...roll], 3); put(['climb', 'apart'], 2); }
  if (type === 'bands') { put(['apart'], 2, .7); put(['brow'], 2, .7); }
  if (type === 'back') { put(['pullb', 'pulln'], 3, .65); put(['curl', 'brow'], 3); put([...roll, 'tuck'], 2); }
  if (type === 'light') { put(['rdl', 'bridge'], 3); put(['lat', 'apart'], 3); if (!armsOff) put(['dipk'], 2, .45); }
  if (type === 'test') { const g = k => Math.max(1, Math.round(Math.max(L[k], Math.min(target(S, d, k), L[k] * 1.3)))); if (S.ch.eq.bar) items.push({ v: 'pull', sets: [g('pull')] }); if (S.ch.eq.chair) items.push({ v: 'dip', sets: [g('dip')] }); }
  if (!items.length) return null;
  if (C.isDeload(S, d) && type !== 'test') items.forEach(i => { if (i.sets.length > 2) i.sets.pop(); });
  const build = () => { const fl = items.flatMap(i => i.sets.map(n => ({ v: i.v, n }))); return { vs: fl.map(x => x.v), sets: fl.map(x => x.n), rests: fl.map(x => type === 'test' ? 150 : CV[x.v].rest || 60) }; };
  let b = build(); const push = C.plan(S, d), room = Math.max(7, LIMIT - (push ? push.min : 0) - WARMUP) * 60;
  while (type !== 'test' && secs(b) > room) { const l = items.filter(i => i.sets.length > 2).sort((x, y) => y.sets.length - x.sets.length || y.sets[0] - x.sets[0])[0]; if (l) l.sets.pop(); else if (items.length > 1) items.pop(); else break; b = build(); }
  return { d, chair: 1, type: type === 'test' ? 'test' : 'chair', ct: type, items, ...b, total: b.sets.reduce((a, x) => a + x, 0), rest: 60, tempo: [2, 0, 1, 0], min: Math.max(1, Math.round(secs(b) / 60)) };
}
export const sum = e => e ? (e.i || []).reduce((a, x) => a + x.n, 0) : 0;
export function status(S, d) { // done | test | miss | today | future | off | none
  const e = S.ch.log[d], n = C.today(); if (e && sum(e)) return e.t === 'test' || e.m ? 'test' : 'done';
  if (!S.ch.on || !S.ch.start || d < S.ch.start || d > C.END) return 'none';
  if (!plan(S, d)) return 'off'; return d === n ? 'today' : d > n ? 'future' : 'miss';
}
export function streak(S) { let c = 0, d = C.today(); if (status(S, d) === 'today') d = C.add(d, -1); for (; S.ch.start && d >= S.ch.start; d = C.add(d, -1)) { const s = status(S, d); if (s === 'done' || s === 'test') c++; else if (s === 'miss') break; } return c; }
export const total = (S, v) => Object.values(S.ch.log).reduce((a, e) => a + (v ? (e.i || []).filter(x => v.includes(x.v)).reduce((q, x) => q + x.n, 0) : sum(e)), 0);
export const tonnage = S => Math.round(Object.values(S.ch.log).reduce((a, e) => a + (e.i || []).reduce((q, x) => q + (x.w ? x.n * x.w * (CV[x.v].one ? 1 : 2) : 0), 0), 0));
export const days = S => Object.keys(S.ch.log).filter(d => sum(S.ch.log[d])).length;
const FB = { easy: .06, ok: .025, hard: 0, fail: -.08 };
function dbStep(S, v, f, ratio, pain) { // аввал такрор ошади, кейин вазн
  const c = S.ch, k = CV[v]; if (pain) { c.w[v] = Math.max(1, Math.round(c.w[v] * .7 * 2) / 2); c.rp[v] = k.lo; return; }
  if (f === 'fail' || ratio < .8) { if (c.rp[v] > k.lo) c.rp[v] = k.lo; else c.w[v] = Math.max(1, c.w[v] - k.st); return; }
  if (f === 'hard') return;
  c.rp[v] += f === 'easy' ? 2 : 1; if (c.rp[v] > k.hi) { if (c.w[v] + k.st <= c.wmax) { c.w[v] += k.st; c.rp[v] = k.lo; } else c.rp[v] = Math.min(25, c.rp[v]); }
}
export function finish(S, p, done, f, pain) {
  const by = {}, c = S.ch; done.forEach((n, i) => by[p.vs[i]] = (by[p.vs[i]] || 0) + n);
  const e = { i: Object.entries(by).filter(x => x[1] > 0).map(([v, n]) => ({ v, n, ...(CV[v].w ? { w: c.w[v] } : {}) })), p: p.total, t: p.ct, f, ts: Date.now() };
  if (p.ct === 'test') { for (const v of ['pull', 'dip']) if (by[v] && !pain) setTest(S, v, p.d, by[v]); if (pain) for (const v of ['pull', 'dip']) c.lv[v] = Math.max(1, c.lv[v] * .8); }
  else for (const it of p.items) {
    const v = it.v, k = CV[v].of || v, g = by[v]; if (g == null) continue; // бошланмаган машқ ўзгармайди
    const ratio = g / it.sets.reduce((a, b) => a + b, 0); if (CV[v].w) { dbStep(S, v, f, ratio, pain); continue; }
    let r = FB[f] || 0; if (ratio < .8) r = Math.min(r, -.06); else if (ratio > 1.25) r = Math.max(r, .06); c.lv[k] = Math.max(1, Math.min(MAXL[k], c.lv[k] * (1 + r) * (pain ? .8 : 1)));
  }
  if (e.i.length) c.log[p.d] = e; return e;
}
const TK = { dip: 'tests', pull: 'pt' };
export function setTest(S, v, d, m) { const c = S.ch, k = TK[v]; c[k] = c[k].filter(t => t.d !== d).concat({ d, m }).sort((a, b) => a.d < b.d ? -1 : 1); if (c[k][c[k].length - 1].d === d) c.lv[v] = Math.max(1, m); }
export function del(S, d) { const c = S.ch; delete c.log[d]; for (const v of ['dip', 'pull']) { const k = TK[v], h = c[k].length; c[k] = c[k].filter(t => t.d !== d); if (c[k].length !== h) c.lv[v] = c[k].length ? c[k][c[k].length - 1].m : v === 'dip' ? c.d0 : c.p0; } }
export const best = (S, v = 'dip') => Math.max(v === 'dip' ? S.ch.d0 : S.ch.p0, ...S.ch[TK[v]].map(t => t.m));
export const kg = w => String(w).replace('.', ',');
