import * as C from '../src/core.js'; import assert from 'assert';
const RD = Date; let NOW = '2027-01-01';
globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(NOW + 'T10:00:00'); } static now() { return new RD(NOW + 'T10:00:00').getTime(); } };
const S = C.fresh(); S.yearGoal = C.calcGoal(S); console.log('year goal', S.yearGoal, 'days', C.totalDays(S));
assert.equal(C.totalDays(S), 365);
for (let i = 0; i < 17; i++) { const p = C.plan(S, C.add(S.start, i)); console.log(p.d, C.DOWS[C.pd(p.d).getDay()], p.type, p.v, p.sets.join('-'), '=' + p.total, p.min + 'мин', p.deload ? 'deload' : ''); }
console.log(C.MONTHS.map((m, i) => m.slice(0, 3) + ' ' + Math.round(C.target(S, `2027-${C.pad(i + 1)}-01`))).join(' | '), 'end', C.target(S, C.END));
// турли фойдаланувчилар
function sim(name, growth, fb, skip = () => 0) {
  const S = C.fresh(); S.yearGoal = C.calcGoal(S); let tests = [], mx = 0;
  for (let i = 0; i < 365; i++) { NOW = C.add(S.start, i); C.comeback(S); if (skip(i)) continue; const p = C.plan(S, NOW), tr = growth(i, S);
    assert(p.sets.every(x => x >= 1 && Number.isInteger(x)), NOW); const e = { r: p.sets, v: p.v, p: p.total, t: p.type };
    if (p.type === 'test') { const m = Math.max(1, Math.round(tr)); e.r = [m]; e.m = m; C.setMax(S, m, NOW, true); tests.push(m); } else { C.applyFeedback(S, fb(p, tr)); if (p.type !== 'test') mx = Math.max(mx, Math.max(...p.sets) / C.VF[p.v] / tr); }
    S.log[NOW] = e; }
  console.log(name, 'total', C.totalReps(S), 'streak', C.streak(S), 'best', C.bestStreak(S), 'tests', tests.join(','), 'peak set/true max', mx.toFixed(2), 'fc', JSON.stringify(C.forecast(S)), 'badges', C.checkBadges(S).length); return S; }
const T = C.fresh();
const real = (p, tr) => { const r = Math.max(...p.sets) / C.VF[p.v] / tr; return r > 1 ? 'fail' : r > .92 ? 'hard' : r < .3 ? 'easy' : 'ok'; };
let a = sim('ideal', i => C.target(T, C.add(T.start, i)), () => 'ok'); assert.equal(C.streak(a), 365);
sim('slow', i => 7 + 38 * i / 365, real); sim('stalled', i => 7 + i / 60, real);
let b = sim('gaps', i => C.target(T, C.add(T.start, i)) * .7, real, i => i > 60 && i < 70 || i === 200); assert(C.bestStreak(b) < 365);
sim('zero', i => 1 + 20 * i / 365, real);
NOW = '2027-03-10'; const L = C.fresh(); L.start = '2027-03-10'; assert.equal(C.totalDays(L), 297); assert.equal(C.dayType(L, '2027-03-10'), 'test'); assert(C.target(L, C.END) === 100); console.log('late start goal', C.calcGoal(L));
const R = C.fresh(); NOW = '2027-01-04'; R.log = { '2027-01-01': { r: [7], p: 7 }, '2027-01-02': { s: 'rest' }, '2027-01-03': { r: [2], p: 20 } }; assert.equal(C.streak(R), 2); assert.equal(C.status(R, '2027-01-03'), 'min'); assert.equal(C.restLeft(R, NOW), 1);
NOW = '2026-12-31'; const p0 = C.plan(C.fresh(), '2027-01-01'); assert.equal(p0.type, 'test'); assert.equal(C.streak(C.fresh()), 0);
console.log('OK');
