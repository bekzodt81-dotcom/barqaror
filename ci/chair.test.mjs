import * as C from '../src/core.js'; import * as H from '../src/chair.js'; import assert from 'assert';
const RD = Date; let NOW = '2027-01-01'; globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(NOW + 'T10:00:00'); } static now() { return new RD(NOW + 'T10:00:00').getTime(); } };
const show = p => p ? `${p.ct}: ${p.items.map(x => `${x.v} ${x.sets.join('-')}${x.w ? '@' + x.w : ''}`).join(', ')} (${p.min} мин)` : '-';
{ // 1.0.2 версия маълумоти
  const o = { ...C.fresh(), onboarded: true, ch: { on: true, start: '2027-01-01', d0: 7, lv: { dip: 9, squat: 17 }, log: { '2027-01-02': { i: [{ v: 'dipk', n: 15 }], t: 'light' } }, tests: [{ d: '2027-01-15', m: 9 }] } }; H.ensure(o);
  assert.equal(o.ch.lv.dip, 9); assert.equal(o.ch.lv.pull, 4); assert.equal(o.ch.lv.roll, 2); assert.equal(o.ch.w.curl, 5); assert(o.ch.eq.bar); assert.equal(H.sum(o.ch.log['2027-01-02']), 15); }
const S0 = H.ensure(C.fresh()); for (let i = 0; i < 17; i++) { const d = C.add('2027-01-01', i), q = C.plan(S0, d); console.log(d, C.DOWS[C.pd(d).getDay()], q.type.padEnd(8), show(H.plan(S0, d))); }
for (const [name, fb, g, eq] of [['ok', () => 'ok', i => [4 + 11 * i / 365, 7 + 23 * i / 365]], ['hard', () => 'hard', () => [4, 7]], ['easy', () => 'easy', i => [4 + 16 * i / 365, 7 + 33 * i / 365]], ['fail', () => 'fail', () => [2, 4]], ['bar only', () => 'ok', i => [4, 7], { bar: true }], ['no band', () => 'ok', i => [2, 7], { bar: true, db: true, chair: true }]]) {
  NOW = '2027-01-01'; const S = H.ensure(C.fresh()); if (eq) S.ch.eq = { bar: false, db: false, roll: false, band: false, chair: false, ...eq }; const T = C.fresh(); let n = 0, tests = 0, over = 0, mx = 0, avg = 0;
  for (let i = 0; i < 365; i++) {
    NOW = C.add('2027-01-01', i); const q = C.plan(S, NOW), p = H.plan(S, NOW), t = q.type;
    if (p) { n++; const tot = q.min + p.min + H.WARMUP; avg += tot; mx = Math.max(mx, tot); if (tot > 31.5) over++; for (const it of p.items) { assert(H.CV[it.v].eq.every(e => S.ch.eq[e]), it.v); assert(it.sets.every(x => Number.isInteger(x) && x >= 1 && x <= 50)); if (it.w) assert(it.w >= 1 && it.w <= 15); if (it.v === 'dip' && p.ct !== 'test') assert(['easy', 'recover'].includes(t), NOW + t); }
      if (p.ct === 'test') { tests++; const r = g(i); H.finish(S, p, p.vs.map(v => Math.round(v === 'pull' ? r[0] : r[1])), 'ok'); } else H.finish(S, p, p.sets, fb()); }
    if (t === 'test') C.setMax(S, Math.round(C.target(T, NOW)), NOW, true); else C.applyFeedback(S, 'ok');
  }
  console.log(name.padEnd(8), 'кун', n, 'синов', tests, 'ўртача', (avg / n).toFixed(1), 'макс', mx, 'ортиқ', over, 'жами', H.total(S), 'тонна', H.tonnage(S) / 1000, JSON.stringify(Object.fromEntries(['dip', 'pull', 'roll'].map(k => [k, Math.round(S.ch.lv[k])]))), JSON.stringify(S.ch.w)); assert.equal(H.streak(S), n); if (!eq) assert(over <= 12, 'вақт ' + over);
}
NOW = '2027-02-01'; const D = H.ensure(C.fresh()); H.setTest(D, 'pull', '2027-02-15', 9); assert.equal(D.ch.lv.pull, 9); H.del(D, '2027-02-15'); assert.equal(D.ch.lv.pull, 4); console.log('OK');
