import * as C from '../src/core.js'; import fs from 'fs';
const RD = Date; let NOW = '2027-01-01'; globalThis.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(NOW + 'T10:00:00'); } static now() { return new RD(NOW + 'T10:00:00').getTime(); } };
const until = process.argv[2], S = C.fresh(); S.yearGoal = C.calcGoal(S); S.onboarded = true; const T = C.fresh();
for (let i = 0; C.add(S.start, i) < until; i++) { NOW = C.add(S.start, i); if ([44, 45, 97].includes(i)) continue; const p = C.plan(S, NOW), m = Math.round(C.target(T, NOW) * .93);
  if (i === 70) { S.log[NOW] = { r: [], s: 'rest', p: p.total }; continue; } if (i % 37 === 20) { S.log[NOW] = { r: [5], v: 'wall', p: p.total, s: 'min' }; continue; }
  if (p.type === 'test') { S.log[NOW] = { r: [m], m, p: p.total, t: 'test', s: 'done', v: 'classic' }; C.setMax(S, m, NOW, true); } else { S.log[NOW] = { r: p.sets, p: p.total, t: p.type, v: p.v, s: 'done' }; C.applyFeedback(S, 'ok'); } C.checkBadges(S); }
S.body = [{ d: '2027-01-02', chest: 98, arm: 33.5, w: 78 }, { d: '2027-05-02', chest: 101, arm: 35, w: 77 }]; fs.writeFileSync(process.argv[3], JSON.stringify(S));
