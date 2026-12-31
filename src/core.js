// Режа мотори: соф функциялар, DOM'га боғлиқ эмас
export const END = '2027-12-31', DEF_START = '2027-01-01', GOAL = 100;
export const pad = n => String(n).padStart(2, '0');
export const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
export const diff = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
export const today = () => ds(new Date());

// Вариантнинг классик отжиманияга нисбатан нечта кўп/кам қилиниши
export const VF = { wall: 3, table: 1.9, knee: 1.5, classic: 1, wide: .9, neg: .6, narrow: .7, decline: .7, archer: .4 };
export const TYPES = {
  test: { n: 'Синов куни', why: 'Кучингизни ўлчаймиз. Техника бузилган заҳоти тўхтанг: режа шу натижага мослашади.', rest: 120, tempo: [1, 0, 1, 0] },
  volume: { n: 'Ҳажм куни', why: 'Кўп такрор, ўртача оғирлик. Йиллик сон ва чидамлилик шу куни йиғилади.', rest: 90, tempo: [2, 0, 1, 0] },
  easy: { n: 'Енгил кун', why: 'Мушак тикланади, одат узилмайди. Ҳар такрорни чиройли бажаринг.', rest: 60, tempo: [2, 1, 1, 0] },
  power: { n: 'Мушак куни', why: 'Оғирроқ тур ва секин тушиш. Кўкрак ва қўл мушаклари учун асосий кун.', rest: 120, tempo: [3, 1, 1, 0] },
  recover: { n: 'Тикланиш куни', why: 'Энг енгил кун. Бир неча дақиқа, холос: қон юради, серия давом этади.', rest: 45, tempo: [2, 0, 2, 0] },
  pyramid: { n: 'Пирамида куни', why: 'Сон кўтарилади, кейин тушади. Дам қисқа, чидамлилик ошади.', rest: 45, tempo: [1, 0, 1, 0] },
  peak: { n: 'Чўққи куни', why: 'Биринчи ёндашув узун: 100 тага олиб борадиган куч шу ерда ўсади.', rest: 150, tempo: [1, 0, 1, 0] },
};
export const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
export const THEMES = [
  ['Пойдевор', 'Тўғри техника ва ҳар кунги одат'], ['Одат', 'Бир хил вақт, бир хил жой'], ['Барқарорлик', 'Белни тик ушлаш, тўлиқ тушиш'],
  ['Куч', 'Тор ва кенг турлар қўшилади'], ['Чидам', 'Узун ёндашувлар'], ['Ярим йўл', 'Йилнинг ярми: сонни сарҳисоб қилиш'],
  ['Темир интизом', 'Иссиқда эрталаб бажариш'], ['Ҳажм', 'Кунлик сон энг тез ўсадиган ой'], ['Мушак', 'Секин темп, оғир турлар'],
  ['Синовлар', 'Узун ёндашувда нафасни бошқариш'], ['Чўққи олди', 'Чўққи кунига асосий эътибор'], ['Юзлик', 'Йил якуни: 31 декабрь синови'],
];
export const DOW = ['Якшанба', 'Душанба', 'Сешанба', 'Чоршанба', 'Пайшанба', 'Жума', 'Шанба'];
export const DOWS = ['Як', 'Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша'];

export const fresh = () => ({
  v: 1, start: DEF_START, m0: 7, max: 7, k: 1, yearGoal: 0, log: {}, tests: [], body: [], badges: {}, onboarded: false,
  set: { morning: '07:20', evening: '21:30', remind: true, sound: true, vib: true, warm: true }, sess: null,
});
export const totalDays = S => diff(S.start, END) + 1;
export const dayNo = (S, d) => diff(S.start, d) + 1;

// Мақсад чизиғи: чизиқли ва геометрик ўсишнинг ўртачаси
export function target(S, d) {
  const n = Math.max(1, totalDays(S) - 1), t = Math.min(1, Math.max(0, diff(S.start, d) / n)), a = Math.max(1, S.m0), g = Math.max(GOAL, a);
  return (a + (g - a) * t + a * Math.pow(g / a, t)) / 2;
}
export const isTest = (S, d) => d === S.start || d === END || (d.endsWith('-01') && diff(S.start, d) >= 14);
export function dayType(S, d) {
  if (isTest(S, d)) return 'test';
  if (d !== END && isTest(S, add(d, 1)) || (d > S.start && isTest(S, add(d, -1)))) return 'easy';
  return ['peak', 'volume', 'easy', 'power', 'recover', 'pyramid', 'easy'][pd(d).getDay()];
}
export const isDeload = (S, d) => { const w = Math.floor(diff(S.start, d) / 7); return w > 0 && w % 4 === 3; };

function pickVar(type, M, d) {
  const w = Math.floor(diff(DEF_START, d) / 7);
  if (type === 'recover') return M < 5 ? 'wall' : M < 25 ? 'table' : 'knee';
  if (type === 'easy') return M < 5 ? 'wall' : M < 12 ? 'table' : M < 20 ? 'knee' : pd(d).getDay() === 6 ? 'wide' : 'classic';
  if (type === 'power') return M < 3 ? 'table' : M < 12 ? 'neg' : M < 25 ? ['neg', 'narrow'][w % 2 ? 1 : 0] : M < 45 ? ['narrow', 'decline'][w % 2 ? 1 : 0] : ['decline', 'narrow', 'archer'][((w % 3) + 3) % 3];
  if (M < 4) return M < 2 ? 'table' : 'knee';
  return 'classic';
}
// mx: режа учун кучнинг ҳисобланган қиймати. Берилмаса, бугунги ҳолат олинади, келажак учун прогноз қилинади
export function plan(S, d, mx) {
  const type = dayType(S, d), M0 = Math.max(1, S.max);
  let M = mx;
  if (M == null) {
    const now = today(), base = d > now ? Math.max(1, target(S, d) / Math.max(1, target(S, now < S.start ? S.start : now))) : 1;
    M = Math.min(GOAL * 1.1, M0 * S.k * base);
  }
  const v = type === 'test' ? 'classic' : pickVar(type, M, d), f = VF[v], T = TYPES[type];
  const n = (p, lo = 2) => Math.max(lo, Math.round(M * f * p));
  let sets;
  if (type === 'test') sets = [Math.max(1, d === END ? GOAL : Math.round(Math.max(M0, Math.min(target(S, d), M0 * 1.3))))];
  else if (type === 'volume') sets = Array(5).fill(n(.55));
  else if (type === 'easy') sets = Array(3).fill(n(.4));
  else if (type === 'recover') sets = Array(2).fill(n(.35));
  else if (type === 'power') sets = Array(4).fill(n(.62));
  else if (type === 'pyramid') sets = [.2, .3, .4, .5, .4, .3, .2].map(p => n(p, 1));
  else sets = [n(.85), n(.5), n(.5)];
  const deload = type !== 'test' && isDeload(S, d);
  if (deload && sets.length > 2) sets = type === 'pyramid' ? sets.slice(0, 5) : sets.slice(0, -1);
  if (v !== 'classic') sets = sets.map(x => Math.min(x, 40));
  if (v === 'archer') sets = sets.map(x => x + x % 2);
  const total = sets.reduce((a, b) => a + b, 0), spr = T.tempo.reduce((a, b) => a + b, 0);
  return { d, type, v, sets, total, rest: T.rest, tempo: v === 'neg' ? [4, 0, 1, 0] : T.tempo, deload, min: Math.max(1, Math.ceil((total * spr + (sets.length - 1) * T.rest) / 60)) };
}
export const sum = e => e ? (e.r || []).reduce((a, b) => a + b, 0) + (e.x || 0) : 0;
export function status(S, d) { // done | min | rest | miss | today | future | none
  const e = S.log[d], n = today();
  if (e) { if (e.s === 'rest' && !sum(e)) return 'rest'; const t = sum(e); if (t > 0) return e.m || t >= .5 * (e.p || 1) ? 'done' : 'min'; }
  if (d < S.start || d > END) return 'none';
  return d === n ? 'today' : d > n ? 'future' : 'miss';
}
export function streak(S) {
  let d = today(), c = 0; const st = x => status(S, x);
  if (!['done', 'min', 'rest'].includes(st(d))) d = add(d, -1);
  for (; d >= S.start; d = add(d, -1)) { const s = st(d); if (s === 'done' || s === 'min') c++; else if (s !== 'rest') break; }
  return c;
}
export function bestStreak(S) {
  let b = 0, c = 0; const n = today();
  for (let d = S.start; d <= n && d <= END; d = add(d, 1)) { const s = status(S, d); if (s === 'done' || s === 'min') b = Math.max(b, ++c); else if (s === 'miss') c = 0; }
  return b;
}
export const totalReps = S => Object.values(S.log).reduce((a, e) => a + sum(e), 0);
export const activeDays = S => Object.keys(S.log).filter(d => sum(S.log[d]) > 0).length;
export const restLeft = (S, d) => 2 - Object.keys(S.log).filter(x => x.slice(0, 7) === d.slice(0, 7) && x !== d && S.log[x].s === 'rest' && !sum(S.log[x])).length;

// Кун якунидан кейин мослашиш
const FB = { easy: .025, ok: .008, hard: -.015, fail: -.05 };
export function setMax(S, m, d, isTestDay) {
  if (isTestDay) {
    S.tests = S.tests.filter(t => t.d !== d).concat({ d, m }).sort((a, b) => a.d < b.d ? -1 : 1);
    if (S.tests.length === 1) S.m0 = Math.max(1, m);
    if (S.tests[S.tests.length - 1].d === d) { S.max = Math.max(1, m); S.k = 1; }
  } else if (m > S.max) { S.k = Math.max(.9, S.k * S.max / m); S.max = m; }
}
export function applyFeedback(S, f, pain) {
  S.k = Math.min(1.35, Math.max(.55, S.k * (1 + (FB[f] || 0)) * (pain ? .85 : 1)));
}
// Танаффусдан қайтганда юкни пасайтириш (кун учун бир марта)
export function comeback(S) {
  const n = today(); if (S.cb === n || n <= S.start || n > END) return 0;
  let gap = 0; for (let d = add(n, -1); d >= S.start && sum(S.log[d]) === 0; d = add(d, -1)) gap++;
  S.cb = n;
  if (gap >= 3 && !S.log[n]) { S.k = Math.max(.55, S.k * Math.max(.65, 1 - .05 * gap)); return gap; }
  return 0;
}
export function forecast(S) { // ҳақиқий синовлар бўйича
  const t = S.tests; if (t.length < 2) return null;
  const a = t[Math.max(0, t.length - 3)], b = t[t.length - 1], dd = diff(a.d, b.d); if (dd < 10) return null;
  const rate = (b.m - a.m) / dd; if (b.m >= GOAL) return { reached: true };
  return { rate, end: Math.max(0, Math.round(b.m + rate * Math.max(0, diff(b.d, END)))), date: rate > 0.005 ? add(b.d, Math.ceil((GOAL - b.m) / rate)) : null };
}
export function projectTotal(S) { // режа бўйича йил охиригача жами
  let t = 0; for (let d = S.start; d <= END; d = add(d, 1)) t += plan(S, d, target(S, d)).total; return t;
}
export const calcGoal = S => Math.max(1000, Math.round(projectTotal(S) / 1000) * 1000);
export const paceTotal = (S, d) => { let t = 0, T = 0; for (let x = S.start; x <= END; x = add(x, 1)) { const p = plan(S, x, target(S, x)).total; T += p; if (x <= d) t += p; } return Math.round(S.yearGoal * t / T); };

export const BADGES = [
  ...[[3, 'Уч чизиқ'], [7, 'Бир ҳафта'], [30, 'Бир ой'], [100, 'Юз кун'], [200, 'Икки юз кун'], [365, 'Узилмаган йил']].map(([n, t]) => ({ id: 's' + n, t, h: `${n} кун узлуксиз`, g: 'Серия', f: S => bestStreak(S) / n })),
  ...[[100, 'Илк юзта'], [1000, 'Мингта'], [5000, 'Беш минг'], [10000, 'Ўн минг'], [20000, 'Йигирма минг'], [30000, 'Ўттиз минг']].map(([n, t]) => ({ id: 't' + n, t, h: `Жами ${n.toLocaleString('ru')} та`, g: 'Жами сон', f: S => totalReps(S) / n })),
  ...[[10, 'Ўнлик'], [20, 'Йигирма'], [30, 'Ўттиз'], [50, 'Эллик'], [75, 'Етмиш беш'], [100, 'Юзлик']].map(([n, t]) => ({ id: 'm' + n, t, h: `Бир мартада ${n} та`, g: 'Рекорд', f: S => (S.tests.length ? S.max : 0) / n })),
];
export function checkBadges(S) { const nw = []; for (const b of BADGES) if (!S.badges[b.id] && b.f(S) >= 1) { S.badges[b.id] = today(); nw.push(b); } return nw; }
