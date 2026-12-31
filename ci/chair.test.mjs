import * as C from '../src/core.js'; import * as H from '../src/chair.js'; import assert from 'assert';
const RD = Date; let NOW = '2027-01-01'; globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(NOW + 'T10:00:00'); } static now() { return new RD(NOW + 'T10:00:00').getTime(); } };
const old = { ...C.fresh(), onboarded: true, log: { '2027-01-01': { r: [8], m: 8, p: 7, t: 'test' } } }; H.ensure(old); assert.equal(old.ch.start, '2027-01-01'); assert.equal(old.log['2027-01-01'].m, 8);
const S = H.ensure(C.fresh());
for (let i = 0; i < 18; i++) { const d = C.add('2027-01-01', i), p = H.plan(S, d); console.log(d, C.DOWS[C.pd(d).getDay()], C.dayType(S, d).padEnd(8), p ? `${p.ct}: ${p.items.map(x => x.v + ' ' + x.sets.join('-')).join(', ')} (${p.min} мин)` : '-'); }
for (const [name, fb, g] of [['ok', () => 'ok', i => 7 + 23 * i / 365], ['hard', () => 'hard', i => 7], ['easy', () => 'easy', i => 7 + 40 * i / 365]]) {
  NOW = '2027-01-01'; const S = H.ensure(C.fresh()); let n = 0, tests = 0;
  for (let i = 0; i < 365; i++) { NOW = C.add('2027-01-01', i); const t = C.dayType(S, NOW), p = H.plan(S, NOW); if (!p) continue; n++; if (p.ct === 'dips' || p.ct === 'test') { assert(!C.isTest(S, NOW)); assert(NOW === C.END || !C.isTest(S, C.add(NOW, 1))); } if (p.ct === 'dips') assert(!['volume', 'power', 'peak', 'test'].includes(t), NOW + t);
    assert(p.sets.every(x => Number.isInteger(x) && x >= 1 && x <= 50)); if (p.ct === 'test') tests++; H.finish(S, p, p.ct === 'test' ? [Math.round(g(i))] : p.sets, fb()); }
  console.log(name, 'days', n, 'tests', tests, 'total', H.total(S), 'streak', H.streak(S), JSON.stringify(Object.fromEntries(Object.entries(S.ch.lv).map(([k, v]) => [k, Math.round(v)])))); assert.equal(H.streak(S), n); }
NOW = '2027-02-01'; const D = H.ensure(C.fresh()); assert.equal(D.ch.start, NOW); H.setTest(D, '2027-02-15', 12); assert.equal(D.ch.lv.dip, 12); H.del(D, '2027-02-15'); assert.equal(D.ch.lv.dip, 7); console.log('OK');
