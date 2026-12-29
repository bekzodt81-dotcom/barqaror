/* Реал вақт, ҳолат, мурожаатлар ва маҳалла ҳаёти. Ҳамма нарса вақт функцияси: илова ёпиқ бўлса ҳам давом этади. */
import { PEOPLE, IDS } from './people.js';
import { CASES } from './cases.js';
export const H = 36e5, DAY = 864e5, LAT = 40.22, LON = 69.27, KEY = 'mahalla.v1';
let OFF = 0; export const setOff = v => { OFF = v; };
export const now = () => Date.now() + OFF;
export const hash = (...a) => { let h = 2166136261; for (const c of a.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
export const dkey = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const midnight = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; };
const at = (t, h, m = 0) => { const d = new Date(t); d.setHours(h, m, 0, 0); return +d; };

/* ---- қуёш ---- */
export function sun(t) {
  const r = Math.PI / 180, d = t / DAY - 10957.5, g = (357.529 + .98560028 * d) * r, q = 280.459 + .98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * r, e = 23.439 * r;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const ha = ((280.46061837 + 360.98564736629 * d + LON) * r) - ra, la = LAT * r;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
  return { alt, az }; // az: шимолдан соат йўналишида
}
let _st = {};
export function sunTimes(t) {
  const k = dkey(t); if (_st.k === k) return _st; let rise = 0, set = 0; const a = midnight(t);
  for (let i = 1; i < 288; i++) { const x = a + i * 3e5, p = sun(x - 3e5).alt + .0145, q = sun(x).alt + .0145; if (p < 0 && q >= 0) rise = x; if (p >= 0 && q < 0) set = x; }
  return _st = { k, rise, set };
}

/* ---- тақвим ---- */
let hijri = null; try { hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' }); hijri.formatToParts(new Date()); } catch (e) { hijri = null; }
const _dc = {};
export function dayInfo(t) {
  const k = dkey(t); if (_dc[k]) return _dc[k];
  const d = new Date(t), mon = d.getMonth() + 1, day = d.getDate(), wd = d.getDay(); let hm = 0, hd = 0;
  if (hijri) { const p = hijri.formatToParts(new Date(at(t, 12))); hm = +(p.find(x => x.type === 'month') || {}).value; hd = +(p.find(x => x.type === 'day') || {}).value; }
  const vac = (mon >= 6 && mon <= 8) || (mon === 12 && day >= 28) || (mon === 1 && day <= 10) || (mon === 3 && day >= 21 && day <= 28);
  const F = { '1-1': 'Янги йил', '1-14': 'Ватан ҳимоячилари куни', '3-8': 'Хотин-қизлар байрами', '3-21': 'Наврўз', '5-9': 'Хотира ва қадрлаш куни', '9-1': 'Мустақиллик куни', '10-1': 'Ўқитувчи ва мураббийлар куни', '12-8': 'Конституция куни', '12-31': 'Янги йил оқшоми' };
  let fest = F[mon + '-' + day] || ''; if (hm === 10 && hd <= 3) fest = 'Рамазон ҳайити'; if (hm === 12 && hd >= 10 && hd <= 12) fest = 'Қурбон ҳайити';
  return _dc[k] = { mon, day, wd, fest, ramazon: hm === 9, school: wd !== 0 && !vac && !fest, vac, tree: (mon === 12 && day >= 19) || (mon === 1 && day <= 10), gather: ['Наврўз', 'Янги йил оқшоми', 'Рамазон ҳайити', 'Қурбон ҳайити', 'Мустақиллик куни'].includes(fest),
    season: mon === 12 || mon < 3 ? 'winter' : mon < 6 ? 'spring' : mon < 9 ? 'summer' : 'autumn' };
}

/* ---- об-ҳаво: open-meteo, интернет бўлмаса мавсумий тахмин ---- */
export let W = { t: 0, code: 0, wind: 5, src: '' };
function guess(t) { const d = dayInfo(t), b = [1, 4, 11, 18, 24, 30, 32, 30, 24, 16, 8, 3][d.mon - 1], h = new Date(t).getHours(), r = hash('w', dkey(t)); const wet = r < [.3, .3, .3, .25, .15, .05, .02, .02, .05, .12, .22, .28][d.mon - 1]; const T = Math.round(b + Math.cos((h - 15) / 24 * 6.283) * 6 + (hash('tt', dkey(t)) - .5) * 6); return { t: T, code: wet ? (T < 1 ? 73 : 61) : r > .7 ? 3 : 0, wind: 6, src: 'тахмин' }; }
export async function weather() {
  let c = null; try { c = JSON.parse(localStorage.getItem('mahalla.w')); } catch (e) { }
  if (c && now() - c.at < 2 * H) W = c; else W = guess(now());
  if (OFF === 0 && (!c || now() - c.at > .5 * H)) try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code,wind_speed_10m`), j = (await r.json()).current;
    W = { t: Math.round(j.temperature_2m), code: j.weather_code, wind: j.wind_speed_10m, src: 'Бекобод, ҳозир', at: now() }; localStorage.setItem('mahalla.w', JSON.stringify(W));
  } catch (e) { }
  return W;
}
export const setW = w => { W = w; };
export const isSnow = () => (W.code >= 71 && W.code <= 77) || W.code === 85 || W.code === 86;
export const isRain = () => (W.code >= 51 && W.code <= 67) || (W.code >= 80 && W.code <= 82) || W.code >= 95;
export const isFog = () => W.code === 45 || W.code === 48;
export const isCloud = () => W.code >= 3;
export const wText = () => isSnow() ? 'қор' : W.code >= 95 ? 'момақалдироқ' : isRain() ? 'ёмғир' : isFog() ? 'туман' : W.code === 3 ? 'булутли' : W.code > 0 ? 'енгил булут' : 'очиқ';

/* ---- қурилишлар ---- */
export const PROJ = {
  lamps: { n: 'Кўча чироқлари', d: 'Кечаси кўча ёришади, катталар ҳам, болалар ҳам хотиржам.', $: 350, h: 10, f: [2, 3, 6, 0] },
  benches: { n: 'Чинор атрофида ўриндиқлар', d: 'Янги ўриндиқ ва гулзор. Гап узоқроқ давом этади.', $: 200, h: 6, f: [4, 2, 4, 0] },
  park: { n: 'Болалар майдончаси', d: 'Аттракцион, арғимчоқ, сирпанчиқ. Мадина кутиб чарчади.', $: 600, h: 26, f: [5, 5, 8, 0] },
  pitch: { n: 'Футбол майдони', d: 'Яшил қоплама ва ҳақиқий дарвоза. Жасурнинг голлари саноғи тезлашади.', $: 750, h: 30, f: [5, 4, 8, 0] },
  trees: { n: 'Терак ва мевали кўчатлар', d: 'Кўча бўйлаб 24 та кўчат. Соясидан сиз эмас, болалар баҳраманд бўлади.', $: 280, h: 18, f: [3, 4, 7, 0] },
  green: { n: 'Иссиқхона', d: 'Қишда ҳам кўкат. Эргаш деҳқон ҳар куни хазинага улуш қўшади.', $: 900, h: 40, f: [1, 3, 8, 0], inc: 18 },
  library: { n: 'Маҳалла кутубхонаси', d: 'Мактаб ёнида кичик кутубхона. Ҳалима бувининг эртаклари ҳам токчада.', $: 1100, h: 48, f: [5, 6, 10, 0] },
  river: { n: 'Дарё бўйида сўри', d: 'Сирдарё бўйида дам олиш жойи. Якшанба кунлари гавжум.', $: 1300, h: 60, f: [7, 5, 9, 0] },
};
export const RANKS = [[0, 'Янги оқсоқол'], [40, 'Гапи ўтадиган оқсоқол'], [100, 'Ҳурматли оқсоқол'], [200, 'Маҳалла таянчи'], [350, 'Эл оғаси'], [600, 'Афсонавий оқсоқол']];

/* ---- ҳолат ---- */
export let S = null;
export const fresh = name => ({ v: 1, name, start: now(), last: now(), st: [50, 50, 35], fund: 500, pts: 0, open: [], pend: [], queue: [], done: {}, set: {}, bond: {}, talk: {}, proj: {}, log: [], day: dkey(now()), plan: 0, news: 0, hist: [], snd: 1 });
export function load() { try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; } return S; }
export function init(name) { S = fresh(name); S.queue.push({ c: 'goat', at: now() + 2500 }, { c: 'love1', at: now() + 4 * 6e4 }); plan(); save(); }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
const clamp = v => Math.max(0, Math.min(100, v));
function fx(f) { for (let i = 0; i < 3; i++) S.st[i] = clamp(S.st[i] + f[i]); S.fund += f[3] || 0; S.pts += Math.max(0, f[0]) + Math.max(0, f[1]); }
export function log(ic, tx, t = now(), imp) { S.log.unshift({ t, ic, tx, imp: imp ? 1 : 0 }); if (S.log.length > 160) S.log.length = 160; }
export const projDone = id => S.proj[id] && S.proj[id].e <= now();
const ctx = t => { const d = dayInfo(t); const g = Math.abs(t - now()) < 5 * H ? W : guess(t); return { ...d, t: g.t, wet: g.code >= 51 && g.code < 71, proj: S.proj }; };

/* ҳар куни 3 та мурожаат: эрталаб, тушда, ишдан кейин. 3 кун олдинга режаланади (эслатмалар ҳам шундан) */
function plan() {
  const t0 = now();
  for (let i = 0; i < 3; i++) {
    const day = midnight(t0 + i * DAY + H); if (S.plan >= day) continue; S.plan = day;
    const used = new Set([...S.queue.map(q => q.c), ...S.open.map(q => q.c)]);
    [[8, 20], [12, 50], [20, 45]].forEach(([h, m], s) => {
      const when = at(day, h, m) + Math.floor(hash('pl', day, s) * 40) * 6e4; if (when < t0 + 2 * H) return;
      const c = ctx(when), pool = Object.keys(CASES).filter(k => { const x = CASES[k]; return !x.chain && !used.has(k) && !(S.done[k] > when - 26 * DAY) && !(k === 'love1' && S.done.love1) && !(k === 'dog' && S.set.dog) && (!x.on || x.on(c)); });
      if (!pool.length) return;
      const sp = pool.filter(k => CASES[k].on && !S.done[k]), src = sp.length && hash('sp', day, s) < .55 ? sp : pool;
      const k = src[Math.floor(hash('ck', day, s, S.start) * src.length)]; used.add(k); S.queue.push({ c: k, at: when });
    });
  }
}
/* ҳар кунги кичик янгиликлар */
const NEWS = [
  d => ['🍞', `Абдулла новвой бугун ${180 + Math.floor(hash('n', d) * 90)} та нон ёпди.`], () => ['♟️', 'Қодир бобо Исмоил домлани 14 юришда мот қилди.'], () => ['⚽', 'Жасур дафтарига яна уч голни ёзди.'],
  () => ['🧵', 'Лола янги атлас матони очди, бутун кўча келиб кўрди.'], () => ['🍵', 'Чойхонада бугун энг узоқ баҳс самовар ҳақида бўлди.'], () => ['🐔', 'Ҳалима бувининг товуғи дўкон эшиги олдида тухум қўйди. Шавкат уни қайтариб берди.'],
  () => ['🔧', 'Сардор бегона кишининг велосипедини текинга тузатиб берди.'], () => ['📚', 'Нилуфарнинг синфи шеър ёдлади. Кўча ҳам ёдлаб олди.'], () => ['🚐', 'Тоҳир бугун 60 дан ошиқ йўловчи ташиди.'], () => ['🎨', 'Мадина маҳалла харитасини чизди. Сизни энг каттаси қилиб.'],
  () => ['🌹', 'Исмоил домла атиргулларни қишга ўради.', m => m === 11 || m === 12], () => ['🌾', 'Эргаш деҳқон ерини айланиб чиқди ва «бўлади», деди.'], () => ['💊', 'Мавлуда ҳамшира кечқурун ҳам икки хонадонга кириб ўтди.'], () => ['📱', 'Бобур бугун 40 дақиқа телефонсиз юрди. Рекорд.'], () => ['🫖', 'Рустам янги чойнак олди, эскисини ташлашга кўзи қиймади.'],
];
/* вақтни now() гача суради; йўқлигингизда бўлган воқеаларни қайтаради */
export function advance() {
  const t = now(), out = []; plan();
  for (let g = 0; g < 500; g++) {
    const ev = [];
    S.queue.forEach(q => ev.push([q.at, 'q', q])); S.pend.forEach(p => ev.push([p.at, 'p', p])); S.open.forEach(o => ev.push([o.at + 40 * H, 'x', o]));
    Object.entries(S.proj).forEach(([id, p]) => { if (!p.d) ev.push([p.e, 'b', id]); });
    const nd = midnight(S.last) + DAY + 6 * H; ev.push([S.nd || nd, 'd', 0]);
    ev.sort((a, b) => a[0] - b[0]); const [tt, k, v] = ev[0]; if (tt > t) break;
    if (k === 'q') { S.queue.splice(S.queue.indexOf(v), 1); S.open.push({ c: v.c, at: tt }); out.push({ k, c: v.c, t: tt }); }
    else if (k === 'x') { S.open.splice(S.open.indexOf(v), 1); S.done[v.c] = tt; const p = PEOPLE[CASES[v.c].w].n; fx([-1, -3, 0, 0]); log('⌛', `${p} сизни кутиб, масалани ўзи ҳал қилди: ${qt(CASES[v.c].t)}.`, tt, 1); if (CASES[v.c].chain || v.c === 'love1') S.queue.push({ c: v.c, at: tt + 30 * H }); out.push({ k, c: v.c, t: tt }); }
    else if (k === 'p') {
      S.pend.splice(S.pend.indexOf(v), 1); const o = CASES[v.c].c[v.i]; fx(o.f); S.bond[CASES[v.c].w] = (S.bond[CASES[v.c].w] || 0) + 1;
      if (o.set) { S.set[o.set] = tt; if (o.set === 'wed') { S.wed = at(midnight(tt) + 5 * DAY, 17); log('💌', `Тўй куни белгиланди: ${fmtD(S.wed)}, соат 17:00. Майдонда, чинор тагида.`, tt, 1); } }
      if (o.nx) S.queue.push({ c: o.nx[0], at: dayTime(tt + o.nx[1] * H) });
      log('✉️', o.r, tt, 1); out.push({ k, c: v.c, r: o.r, f: o.f, t: tt });
    } else if (k === 'b') { S.proj[v].d = 1; fx(PROJ[v].f); log('🏗️', `Қурилиш битди: ${PROJ[v].n}.`, tt, 1); out.push({ k, id: v, t: tt }); }
    else { S.nd = tt + DAY; const inc = Math.round(24 + S.st[2] * .5 + S.st[0] * .2 + (projDone('green') ? 18 : 0)); S.fund += inc; S.st = S.st.map((x, i) => clamp(x - (x > 60 ? 2.6 : .3) * (i === 2 ? .6 : 1)));
      const n = NEWS[Math.floor(hash('nw', dkey(tt)) * NEWS.length)], r = n(dkey(tt)); if (!r[2] || r[2](new Date(tt).getMonth() + 1)) log(r[0], r[1], tt + 13 * H < t ? tt + 13 * H : tt);
      S.hist.push([dkey(tt), ...S.st.map(Math.round), S.fund]); if (S.hist.length > 60) S.hist.shift(); out.push({ k, inc, t: tt }); }
    if (S.wed && tt > S.wed && !S.set.married) wedding(out);
  }
  if (S.wed && t > S.wed && !S.set.married) wedding(out);
  S.last = t; save(); return out;
}
function wedding(out) { S.set.married = S.wed; fx([10, 6, 2, 0]); log('🎉', 'Сардор ва Нилуфарнинг тўйи бўлди! Эргаш деҳқон рақс тушди. Ҳа, Эргаш деҳқон.', S.wed, 1); out.push({ k: 'w', t: S.wed }); }
/* кейинги мурожаат кечаси келмасин */
const dayTime = t => { const h = new Date(t).getHours(); return h < 8 ? at(t, 8, 30) : h >= 22 ? at(t + DAY, 8, 40) : t; };
export const isWedding = (t = now()) => S.wed && t >= S.wed && t < S.wed + 5 * H;
export function decide(c, i) { const o = CASES[c].c[i]; if (o.$ && S.fund < o.$) return null; S.fund -= o.$ || 0; S.open = S.open.filter(x => x.c !== c); S.done[c] = now(); const p = { c, i, at: now() + o.h * H * (.85 + hash('d', now()) * .3) }; S.pend.push(p); save(); return p; }
export function build(id) { const p = PROJ[id]; if (S.proj[id] || S.fund < p.$ || Object.values(S.proj).some(x => x.e > now())) return false; S.fund -= p.$; S.proj[id] = { s: now(), e: now() + p.h * H }; log('🧱', `Қурилиш бошланди: ${p.n}.`); save(); return true; }

/* ---- кун тартиби ---- */
const parse = (h, m, p, a, k) => ({ m: h * 60 + m, p, a, k });
const _bc = {};
export function blocks(id, t) {
  const d = dayInfo(t), wed = S && S.wed && dkey(S.wed) === dkey(t), key = id + dkey(t) + (wed ? 'w' : '') + (S && S.set.married ? 'm' : ''); if (_bc[key]) return _bc[key];
  const P = PEOPLE[id], home = 'home' + (id === 'nilufar' && S && S.set.married ? 4 : P.home);
  let L = P.wk.map((b, i) => ({ ...b, m: b.m + (i ? Math.round((hash(id, dkey(t), i) - .5) * 16) : 0) }));
  const cut = (a, b, ...n) => { const after = [...L].reverse().find(x => x.m <= b); L = L.filter(x => x.m < a || x.m > b).concat(n.map(x => parse(...x)), after ? [{ ...after, m: b + 1 }] : []).sort((x, y) => x.m - y.m); };
  if (!d.school) {
    if (P.kid) cut(450, 790, [8, 0, '@home', d.wd ? 'таътилда, ухлаяпти' : 'якшанба, ухлаяпти', ''], [9, 10 + Math.floor(hash(id) * 30), id === 'madina' ? 'park' : 'pitch', 'ўйнаяпти', 'play']);
    if (id === 'nilufar') cut(430, 790, [8, 30, 'home', 'китоб ўқияпти', 'sit'], [11, 0, 'shop', 'бозорлик қиляпти', 'talk']);
  }
  if (d.wd === 0) { if (id === 'tohir') cut(420, 1090, [9, 0, 'river', 'балиқ тутяпти', 'sit'], [13, 0, '@home', 'дам оляпти', '']); if (id === 'mavluda') cut(465, 1070, [9, 30, 'square', 'сайр қиляпти', 'talk'], [11, 0, '@home', 'уй ишлари билан банд', '']); if (id === 'sardor') cut(470, 1010, [10, 0, 'river', 'балиқ тутяпти', 'sit'], [14, 0, 'work', 'мотоциклини тузатяпти', 'work']); }
  if (d.wd === 5 && !P.look.w && id !== 'tohir') cut(745, 820, [12, 30, '@mosque', 'жума намозида', '']);
  if (d.ramazon) { const i = new Date(sunTimes(t).set), m = i.getHours() * 60 + i.getMinutes(); if (['rustam', 'qodir', 'ismoil', 'tohir', 'ergash', 'abdulla'].includes(id)) cut(m - 15, m + 45, [Math.floor((m - 15) / 60), (m - 15) % 60, 'tea', 'ифтор дастурхонида', 'sit']); }
  if (d.gather || wed) cut(1025, 1260, [17, 5, 'square', wed ? 'тўйда' : d.fest === 'Янги йил оқшоми' ? 'арча атрофида' : 'байрамда', ['talk', 'play', 'stand'][Math.floor(hash(id, 'g') * 3)]]);
  L.forEach(b => { b.pl = b.p.replace('@', '').replace(/^home$/, home); b.in = b.p[0] === '@'; });
  return _bc[key] = L;
}
export function current(id, t) {
  const m0 = midnight(t), L = blocks(id, t), m = (t - m0) / 6e4; let i = 0; while (i + 1 < L.length && L[i + 1].m <= m) i++;
  const prev = i ? L[i - 1] : blocks(id, m0 - H).at(-1); return { b: L[i], i, s: m0 + L[i].m * 6e4, prev, next: L[i + 1] };
}

/* ---- суҳбат ---- */
const pick = (a, ...k) => a[Math.floor(hash(...k) * a.length)];
export function line(id) {
  const t = now(), d = dayInfo(t), c = current(id, t).b, h = new Date(t).getHours(), P = PEOPLE[id], o = [];
  if (P.kid) o.push('Ассалому алайкум, оқсоқол бобо!', 'Бобо, сиз ҳам ўйнайсизми?', 'Ойимга айтманг, хўпми?'); else o.push('Келинг, оқсоқол, келинг!', 'Соғлиғингиз яхшими, оқсоқол?', 'Сиз келсангиз, кўнгил тинчиди.');
  if (h < 9) o.push('Хайрли тонг! Бугун эрта чиқибсиз.', 'Тонг ҳавоси бошқача-да.'); if (h >= 20) o.push('Кеч бўлди, оқсоқол, сиз ҳам дам олинг.', 'Бир кун яна ўтди. Яхши ўтди.');
  if (isSnow()) o.push('Қор ёғяпти! Экинга барака, болага байрам.', 'Йўл сирпанчиқ, секин юринг.'); if (isRain()) o.push('Ёмғирда қолманг, киринг, чой бор.'); if (W.t > 34) o.push('Иссиқ-а! Чинор тагига ўтинг.'); if (W.t < -3) o.push('Совуқ суякка етяпти. Иссиқ кийининг.');
  if (d.fest) o.push(`${d.fest} муборак бўлсин!`, 'Байрамингиз қутлуғ бўлсин, оқсоқол!'); if (d.ramazon) o.push('Рўзангиз қабул бўлсин.'); if (d.tree) o.push('Арча чиройли бўлибди. Тепасини ким қийшайтирди экан?');
  if (S.wed && !S.set.married) o.push(`Тўйга ${Math.max(1, Math.ceil((S.wed - t) / DAY))} кун қолди! Нима кийсам экан?`); if (isWedding()) o.push('Тўйлар муборак! Қани, рақсга!'); if (S.set.married && t - S.set.married < 6 * DAY) o.push('Тўй зўр бўлди-а! Ҳали ҳам оёғим оғрияпти.');
  if (S.st[1] > 70) o.push('Сизга ишонамиз, оқсоқол. Буни айтмасам бўлмас.'); if (S.st[1] < 30) o.push('Ҳм. Салом.'); if (S.st[0] < 30) o.push('Маҳаллада кўнгиллар совуб қолди, сезяпсизми?');
  const b = Object.keys(S.proj).find(k => S.proj[k].e > t); if (b) o.push(`${PROJ[b].n}: қачон битади? Ҳамма кутяпти.`);
  if (c.k === 'work') o.push('Ишдан бош кўтаролмаяпман, лекин сизга вақт бор.');
  return pick(o, id, dkey(t), S.bond[id] || 0, h);
}
export function talk(id) {
  const k = dkey(now()), first = S.talk[id] !== k; let story = null, lv = S.bond[id] || 0;
  if (first) { S.talk[id] = k; S.bond[id] = ++lv; S.st[1] = clamp(S.st[1] + .4); S.pts += 1; const n = [2, 5, 9].indexOf(lv); if (n >= 0) story = n; save(); }
  return { tx: line(id), first, story };
}
/* мурожаат натижаси бонд бўсағасидан ошириб юборса ҳам, ҳикоя очиқ ҳисобланади */
export const stories = id => [2, 5, 9].filter(x => (S.bond[id] || 0) >= x).length;
export const qt = s => s.includes('«') ? s : `«${s}»`;
export const fmtT = t => { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const MN = ['январ', 'феврал', 'март', 'апрел', 'май', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'], WD = ['якшанба', 'душанба', 'сешанба', 'чоршанба', 'пайшанба', 'жума', 'шанба'];
export const fmtD = t => { const d = new Date(t); return `${d.getDate()} ${MN[d.getMonth()]}, ${WD[d.getDay()]}`; };
export const left = ms => { const m = Math.max(1, Math.round(ms / 6e4)); return m < 60 ? `${m} дақиқа` : m < 1440 ? `${Math.round(m / 60)} соат` : `${Math.round(m / 1440)} кун`; };
export { PEOPLE, IDS, CASES };
