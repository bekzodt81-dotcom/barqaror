import * as C from './core.js';
import * as H from './chair.js';
import { VARS, CVARS, SAFE, ERR, WARM, KNOW, LINES } from './data.js';
import * as N from './native.js';
import { mountClips } from './clip.js';
import './app.css';
const $ = (q, r = document) => r.querySelector(q), F = n => Math.round(n).toLocaleString('ru-RU').replace(/[\u00a0\u202f]/g, ' ');
const dm = d => { const x = C.pd(d); return `${x.getDate()} ${C.MONTHS[x.getMonth()].toLowerCase()}`; };
const VV = { ...VARS, ...CVARS };
let S, wmode = 'push', tab = 'today', sheet = null, iv = 0, lastDay = C.today(), flash = null, scrollMem = {};
const save = () => { N.saveState(S); }, T = () => C.today();
const I = {
  today: '<path d="M5 4v16M9.5 4v16M14 4v16M18.5 4v16M2.5 17 21.5 7"/>', plan: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V8M15.5 3.5V8"/>', moves: '<path d="M2.5 17.5h19M4 15.5l9-5 5 .5M13 10.5l1 6"/><circle cx="20" cy="9" r="1.8"/>',
  stats: '<path d="M3.5 20.5h17M5 15l4.5-4 3.5 2.5 6-8"/>', gear: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.500" cy="17" r="2.300"/>', back: '<path d="M15 5l-7 7 7 7"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', chev: '<path d="M9 5l7 7-7 7"/>',
  min: '<path d="M5 12h14"/>', plus: '<path d="M5 12h14M12 5v14"/>', share: '<path d="M12 15V4M8 7.500 12 3.500l4 4M5 12v8h14v-8"/>', lock: '<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>',
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

/* ---------- девордаги чизиқлар ---------- */
const rnd = s => { let x = Math.sin(s * 127.1) * 43758.5453; return x - Math.floor(x); };
function stroke(x, h, i, five, seed) { // бешинчиси қия
  const a = (rnd(seed) - .5) * 2.4, b = (rnd(seed + 9) - .5) * 2.4, c = (rnd(seed + 5) - .5) * 2;
  if (five) return `M${x - 38 + a} ${h * .82 + b}Q${x - 18} ${h * .5 + c} ${x + 2 + b} ${h * .16 + a}`;
  return `M${x + a} ${3 + rnd(seed + 3) * 3}Q${x + c} ${h / 2} ${x + b} ${h - 3 - rnd(seed + 7) * 3}`;
}
function wallRow(m, w = 340, h = 34, ch = false) {
  const last = new Date(2027, m + 1, 0).getDate(), now = T(); let p = '';
  for (let i = 1; i <= last; i++) {
    const d = `2027-${C.pad(m + 1)}-${C.pad(i)}`, g = Math.floor((i - 1) / 5), k = (i - 1) % 5, x = 6 + g * 49 + k * 9 + (k === 4 ? 0 : 0), st = ch ? H.status(S, d) : C.status(S, d);
    const cls = !ch && C.isTest(S, d) && st === 'done' ? 'test' : st;
    p += `<path class="s ${cls}${d === now ? ' now' : ''}" d="${stroke(x, h, i, k === 4, m * 40 + i)}"/>`;
  }
  return `<svg class="wall" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMinYMid meet">${p}</svg>`;
}
const wallWidth = 312;

/* ---------- умумий бўлаклар ---------- */
const clip = (v, t, cls = '') => `<div class="clip ${cls}"><canvas width="720" height="480" data-clip="${VV[v].clip || v}" data-tempo="${(v === 'neg' ? [4, 0, 1, 0] : VV[v].tempo || t || [2, 0, 1, 0]).join()}" role="img" aria-label="${VV[v].n}"></canvas></div>`;
const stepper = (id, val, u = '') => `<div class="step"><button data-h="${id}:-1" aria-label="Камайтириш">${ic('min')}</button><label><input id="${id}" type="number" inputmode="numeric" min="0" max="2000" value="${val}"><i>${u}</i></label><button data-h="${id}:1" aria-label="Кўпайтириш">${ic('plus')}</button></div>`;
const val = id => Math.max(0, Math.min(2000, parseInt($('#' + id)?.value, 10) || 0));
const top = (t, sub = '', right = '') => `<header class="top"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${right}</header>`;
const setsLine = p => p.sets.map(x => `<b>${x}</b>`).join('');
const typeOf = d => C.TYPES[C.dayType(S, d)].n;

/* ---------- Бугун ---------- */
function vToday() {
  const d = T(), gear = `<button class="icb" data-a="sheet:settings" aria-label="Созламалар">${ic('gear')}</button>`, x = C.pd(d);
  const head = (t, s) => top(t, s, gear);
  if (d < S.start) {
    const n = C.diff(d, S.start), p = C.plan(S, S.start);
    return head(n === 1 ? 'Эртага бошланади' : `${n} кундан кейин`, `${C.DOW[C.pd(S.start).getDay()]}, ${dm(S.start)}`) + clip('classic', [2, 0, 1, 0], 'hero') +
      `<section class="pad"><h2>Биринчи кун: синов</h2><p class="mut">Бир мартада нечта қила олишингизни ўлчаймиз. Ҳозирги тахмин ${S.max} та. Бутун йиллик режа шу натижадан ҳисобланади.</p>
      <button class="btn ghost" data-a="tab:moves">Тўғри техникани кўриш</button>
      <button class="link" data-a="startnow">Бугундан бошлаш</button></section>` + yearStrip();
  }
  if (d > C.END) return head('Йил якунланди', `${C.activeDays(S)} кун, ${F(C.totalReps(S))} та отжимания`) + `<section class="pad"><p class="big">${S.max}</p><p class="mut">бир мартадаги рекорд. Йил бошида ${S.m0} та эди.</p><button class="btn" data-a="share">Деворни улашиш</button></section>` + yearStrip();
  const p = planOf(d), st = C.status(S, d), e = S.log[d], k = C.dayNo(S, d), str = C.streak(S), t = C.TYPES[p.type];
  let h = head(`${k}-кун`, `${C.DOW[x.getDay()]}, ${dm(d)}`);
  if (S.sess && S.sess.d === d && !S.sess.p.chair) h += `<button class="resume" data-a="resume"><span>Машғулот тўхтаб турибди</span><b>Давом эттириш</b></button>`;
  if (['done', 'min', 'rest'].includes(st)) {
    const s = C.sum(e), nx = C.add(d, 1), np = nx <= C.END ? C.plan(S, nx) : null, rest = st === 'rest';
    h += `<section class="donebox">${doneMark(k)}<div class="dn">${rest ? 'Дам куни' : `<span class="big">${F(s)}</span><span>та бугун</span>`}</div>
      <p>${rest ? 'Серия сақланди. Ўзингизни яхши ҳис қилсангиз, девордан бир нечта қилиб қўйинг.' : e.m ? `Синов натижаси: бир мартада <b>${e.m}</b> та. Режа янгиланди.` : st === 'min' ? `Минимал кун. Серия сақланди, режада ${e.p} та эди.` : s > e.p ? `Режадан ${F(s - e.p)} та кўп.` : s === e.p ? 'Режа тўлиқ бажарилди.' : `Режанинг ${Math.round(s / e.p * 100)} фоизи бажарилди.`}</p></section>
      <section class="pad"><div class="row2"><button class="btn ghost" data-a="sheet:extra">Яна қўшиш</button><button class="btn ghost" data-a="day:${d}">Тузатиш</button></div>
      ${np ? `<button class="next" data-a="day:${nx}"><span>Эртага</span><b>${C.TYPES[np.type].n}</b><em>${np.type === 'test' ? 'синов' : `${VARS[np.v].n}, ${np.total} та`}</em>${ic('chev')}</button>` : ''}</section>`;
  } else {
    h += clip(p.v, p.tempo, 'hero') + `<section class="pad lead"><div class="lead1"><div><h2>${t.n}</h2><p class="mut">${VARS[p.v].n}${p.type === 'test' ? '' : ` · ${p.min} дақиқа`}${p.deload ? ' · енгиллаштирилган ҳафта' : ''}</p></div>
      <div class="tot"><span class="big">${p.type === 'test' ? 'макс' : p.total}</span></div></div>
      ${p.type === 'test' ? `<p class="mut">Мақсад: ${p.sets[0]} та ёки ундан кўп.</p>` : `<div class="sets" style="--n:${p.sets.length}">${setsLine(p)}</div>`}
      <button class="btn" data-a="start">Бошлаш</button>
      <div class="row2"><button class="btn ghost" data-a="sheet:quick">Сонини киритиш</button><button class="btn ghost" data-a="sheet:hard">Бугун қийин</button></div>
      <p class="why">${t.why}</p></section>`;
  }
  h += vChairCard(d);
  const miss = k > 1 && C.status(S, C.add(d, -1)) === 'miss';
  h += `<section class="pad">${miss ? `<button class="next warn" data-a="day:${C.add(d, -1)}"><span>Кеча</span><b>Чизиқ йўқ</b><em>бажарган бўлсангиз, киритинг</em>${ic('chev')}</button>` : ''}
    <div class="trio"><div><b>${str}</b><span>кун узлуксиз</span></div><div><b>${S.max}</b><span>бир мартада</span></div><div><b>${F(C.totalReps(S))}</b><span>${F(S.yearGoal)} тадан</span></div></div></section>` + yearStrip();
  return h + `<p class="quote">${LINES[k % LINES.length]}</p>`;
}
function chairLines(p) { return p.items.map(x => `<li><img src="m/${CVARS[x.v].clip || x.v}_08.webp" alt=""><span>${CVARS[x.v].n}${x.w ? `<em>${H.kg(x.w)} кг${H.CV[x.v].one ? ', битта гантел' : ' дан иккита'}</em>` : ''}</span><b>${x.sets.length} × ${x.sets[0]}</b></li>`).join(''); }
function vChairCard(d) {
  if (!S.ch.on) return '';
  const p = H.plan(S, d), e = S.ch.log[d], live = S.sess && S.sess.d === d && S.sess.p.chair;
  let b;
  if (e) b = `<p class="mut">${e.i.map(x => `${CVARS[x.v].sh}: <strong>${x.n}</strong>${x.w ? ` (${H.kg(x.w)} кг)` : ''}`).join(', ')}. ${e.t === 'test' ? 'Синов натижаси сақланди.' : `Жами ${F(H.sum(e))} та.`}</p><button class="btn ghost" data-a="cday:${d}">Тузатиш</button>`;
  else if (!p) { let n = C.add(d, 1); while (n <= C.END && !H.plan(S, n)) n = C.add(n, 1); b = `<p class="mut">${C.isTest(S, d) ? 'Бугун отжимания синови, қолган машқлар дам олади.' : 'Бугун куч машқи йўқ, тана дам олади.'}${n <= C.END ? ` Кейингиси: ${C.DOW[C.pd(n).getDay()].toLowerCase()}, ${H.CTYPES[H.ctype(S, n)].n.toLowerCase()}.` : ''}</p>`; }
  else b = `<ul class="cl">${chairLines(p)}</ul><button class="btn ${C.status(S, d) === 'today' ? 'ghost' : ''}" data-a="${live ? 'resume' : 'cstart'}">${live ? 'Давом эттириш' : 'Куч машқини бошлаш'}</button><button class="link" data-a="cday:${d}">Сонини қўлда киритиш</button>`;
  return `<section class="pad chairc"><div class="lead1"><div><h2>${e ? 'Куч машқи чизилди' : p ? H.CTYPES[p.ct].n : 'Куч машқи'}</h2>${p && !e ? `<p class="mut">${p.min} дақиқа. ${H.CTYPES[p.ct].why}</p>` : ''}</div></div>${b}</section>`;
}
function doneMark(k) { const g = (k - 1) % 5 + 1; let p = ''; for (let i = 1; i <= g; i++) p += `<path class="${i === g ? 'fresh' : ''}" pathLength="1" d="${stroke(8 + (i - 1) * 9, 40, i, i === 5, k + i)}"/>`; return `<svg class="mark" viewBox="-4 0 60 42">${p}</svg>`; }
function yearStrip() {
  const m = C.pd(T() < S.start ? S.start : T() > C.END ? C.END : T()).getMonth(), th = C.THEMES[m];
  return `<button class="month" data-a="month:${m}"><div><b>${C.MONTHS[m]}</b><span>${th[0]}. ${th[1]}.</span></div>${wallRow(m, wallWidth)}</button>`;
}
/* Кун режаси: бошланган машғулот бўлса, ўша сақланган режа */
const planOf = d => S.sess && S.sess.d === d && !S.sess.p.chair ? S.sess.p : C.plan(S, d);

/* ---------- Режа ---------- */
const seg = () => S.ch.on ? `<div class="seg" role="group"><button class="${wmode === 'push' ? 'on' : ''}" aria-pressed="${wmode === 'push'}" data-a="wm:push">Отжимания</button><button class="${wmode === 'chair' ? 'on' : ''}" aria-pressed="${wmode === 'chair'}" data-a="wm:chair">Куч</button></div>` : '';
function vPlanChair() {
  const now = T(); let h = top('Куч девори', `${H.days(S)} машғулот чизилди`, `<button class="icb" data-a="share" aria-label="Улашиш">${ic('share')}</button>`) + seg() + '<div class="walls">';
  for (let m = 0; m < 12; m++) { const a = `2027-${C.pad(m + 1)}-01`, z = C.ds(new Date(2027, m + 1, 0, 12)); if (z < S.ch.start) continue; const s = Object.keys(S.ch.log).filter(d => d.slice(0, 7) === a.slice(0, 7)).reduce((q, d) => q + H.sum(S.ch.log[d]), 0);
    h += `<button class="mrow ${now >= a && now <= z ? 'cur' : ''}" data-a="cmonth:${m}"><span class="mh"><b>${C.MONTHS[m]}</b><em>${s ? F(s) + ' та' : `тортилиш ${Math.round(H.target(S, z, 'pull'))}`}</em></span>${wallRow(m, wallWidth, 34, true)}</button>`; }
  h += `</div><section class="pad legend"><span><i class="done"></i>бажарилган</span><span><i class="test"></i>синов</span><span><i class="off"></i>дам куни</span><span><i class="miss"></i>чизилмаган</span></section><section class="pad"><h2>Ҳафта тартиби</h2><ul class="week">`;
  for (const [w, t] of [[1, 'legs'], [2, 'upper'], [3, 'core'], [4, 'bands'], [5, 'back'], [6, 'light']]) h += `<li><b>${C.DOWS[w]}</b><div><strong>${H.CTYPES[t].n}</strong><span>${H.CTYPES[t].why}</span></div></li>`;
  return h + `</ul><p class="mut">Якшанба дам. Ҳар ойнинг 15-санасида турник ва стул синови бор. Отжимания билан бирга кунига 30 дақиқадан ошмайди: вақт етмаса, дастур ёндашувни ўзи қисқартиради.</p></section>`;
}
function shCMonth(m) {
  const n = new Date(2027, m + 1, 0).getDate(), off = (new Date(2027, m, 1).getDay() + 6) % 7; let g = [1, 2, 3, 4, 5, 6, 0].map(w => `<span class="dw">${C.DOWS[w]}</span>`).join('') + '<i></i>'.repeat(off);
  for (let i = 1; i <= n; i++) { const d = `2027-${C.pad(m + 1)}-${C.pad(i)}`, st = H.status(S, d), p = H.plan(S, d), no = ['none', 'off'].includes(st); g += `<button class="dc ${st === 'test' ? 'done ts' : st} ${p?.ct === 'test' ? 'ts' : ''} ${d === T() ? 'now' : ''}" ${no ? 'disabled' : ''} data-a="cday:${d}"><b>${i}</b><span>${st === 'none' ? '' : st === 'off' ? 'дам' : S.ch.log[d] ? H.sum(S.ch.log[d]) : p.ct === 'test' ? 'синов' : p.total}</span></button>`; }
  return shead(C.MONTHS[m], 'Куч машқлари') + `<div class="cal">${g}</div>`;
}
function shCDay(d) {
  const p = H.plan(S, d), e = S.ch.log[d], ty = H.CTYPES[e?.t || p.ct]; let h = shead(dm(d), `Куч. ${ty.n}`);
  if (d > T()) return h + clip(p.items[0].v, p.tempo) + `<ul class="cl">${chairLines(p)}</ul><p class="mut">${ty.why}</p>`;
  const it = e ? e.i : p.items.map(x => ({ v: x.v, w: x.w, n: x.sets.reduce((a, b) => a + b, 0) }));
  return h + `<p class="lead">${(e ? e.t === 'test' : p.ct === 'test') ? 'Бир мартада нечта қилдингиз?' : 'Ҳар бир машқдан жами нечта қилдингиз?'}</p>` + it.map((x, i) => `<h3>${CVARS[x.v].n}${x.w ? `, ${H.kg(x.w)} кг` : ''}</h3>${stepper('cv' + i, x.n, 'та')}`).join('') + `<button class="btn" data-a="savecday:${d}">Сақлаш</button>${e ? `<button class="link bad" data-a="delcday:${d}">Бу машғулотни ўчириш</button>` : ''}`;
}
function vPlan() {
  if (wmode === 'chair' && S.ch.on) return vPlanChair();
  const tot = C.totalReps(S), now = T();
  let h = top('Йил девори', `${C.activeDays(S)} / ${C.totalDays(S)} кун чизилди`, `<button class="icb" data-a="share" aria-label="Улашиш">${ic('share')}</button>`) + seg();
  h += `<section class="pad"><div class="goal"><div><b>${F(tot)}</b><span>${F(S.yearGoal)} тадан</span></div><div class="bar"><i style="width:${Math.min(100, tot / S.yearGoal * 100)}%"></i></div></div></section><div class="walls">`;
  for (let m = 0; m < 12; m++) {
    const a = `2027-${C.pad(m + 1)}-01`, z = C.ds(new Date(2027, m + 1, 0, 12)); if (z < S.start) continue;
    const s = Object.keys(S.log).filter(d => d.slice(0, 7) === a.slice(0, 7)).reduce((q, d) => q + C.sum(S.log[d]), 0);
    h += `<button class="mrow ${now >= a && now <= z ? 'cur' : ''}" data-a="month:${m}"><span class="mh"><b>${C.MONTHS[m]}</b><em>${s ? F(s) + ' та' : `мақсад ${Math.round(C.target(S, z))}`}</em></span>${wallRow(m, wallWidth)}</button>`;
  }
  h += `</div><section class="pad legend"><span><i class="done"></i>бажарилган</span><span><i class="min"></i>минимал</span><span><i class="test"></i>синов</span><span><i class="rest"></i>дам</span><span><i class="miss"></i>чизилмаган</span></section>`;
  h += `<section class="pad"><h2>Ҳафта тартиби</h2><ul class="week">` + [1, 2, 3, 4, 5, 6, 0].map(w => { const ty = ['peak', 'volume', 'easy', 'power', 'recover', 'pyramid', 'easy'][w]; return `<li><b>${C.DOWS[w]}</b><div><strong>${C.TYPES[ty].n}</strong><span>${C.TYPES[ty].why}</span></div></li>`; }).join('') + `</ul><p class="mut">Ҳар ойнинг 1-санасида синов бор, ундан олдинги ва кейинги кун енгил. Ҳар тўртинчи ҳафта ҳажм камаяди.</p></section>`;
  return h;
}
function shMonth(m) {
  const n = new Date(2027, m + 1, 0).getDate(), off = (new Date(2027, m, 1).getDay() + 6) % 7, end = C.ds(new Date(2027, m + 1, 0, 12));
  let g = [1, 2, 3, 4, 5, 6, 0].map(w => `<span class="dw">${C.DOWS[w]}</span>`).join('') + '<i></i>'.repeat(off);
  for (let i = 1; i <= n; i++) { const d = `2027-${C.pad(m + 1)}-${C.pad(i)}`, st = C.status(S, d), t = C.isTest(S, d); g += `<button class="dc ${st} ${t ? 'ts' : ''} ${d === T() ? 'now' : ''}" ${st === 'none' ? 'disabled' : ''} data-a="day:${d}"><b>${i}</b><span>${st === 'none' ? '' : ['done', 'min'].includes(st) ? C.sum(S.log[d]) : st === 'rest' ? 'дам' : t ? 'синов' : C.plan(S, d).total}</span></button>`; }
  return shead(C.MONTHS[m], `${C.THEMES[m][0]}: ${C.THEMES[m][1].toLowerCase()}`) + `<div class="cal">${g}</div><p class="mut">Ой охирига мақсад: бир мартада ${Math.round(C.target(S, end))} та. Келажак кунлардаги сон тахминий, натижангизга қараб ўзгаради.</p>`;
}
const shead = (t, s = '') => `<div class="sh"><div><h2>${t}</h2>${s ? `<p>${s}</p>` : ''}</div><button class="icb" data-a="close" aria-label="Ёпиш">${ic('x')}</button></div>`;
function shDay(d) {
  const p = C.plan(S, d), e = S.log[d], fut = d > T(), t = C.TYPES[p.type], test = p.type === 'test', st = C.status(S, d);
  let h = shead(dm(d), `${C.dayNo(S, d)}-кун. ${t.n}`);
  if (fut) return h + clip(p.v, p.tempo) + `<p class="lead">${VARS[p.v].n}${test ? '' : `, жами <b>${p.total}</b> та`}</p>${test ? '' : `<div class="sets" style="--n:${p.sets.length}">${setsLine(p)}</div>`}<p class="mut">${t.why}</p>`;
  h += `<p class="lead">${test ? 'Бир мартада нечта қилдингиз?' : 'Шу куни жами нечта қилдингиз?'}</p>${stepper('dv', e ? (test && e.m ? e.m : C.sum(e)) : test ? S.max : p.total, 'та')}
    <button class="btn" data-a="saveday:${d}">Сақлаш</button>`;
  if (st !== 'rest' && !(e && C.sum(e)) && C.restLeft(S, d) > 0) h += `<button class="btn ghost" data-a="rest:${d}">Дам куни деб белгилаш</button><p class="mut">Касаллик ёки оғриқ учун. Бу ойда ${C.restLeft(S, d)} та қолди, серия узилмайди.</p>`;
  if (e) h += `<button class="link bad" data-a="delday:${d}">Бу кунни ўчириш</button>`;
  return h;
}

/* ---------- Машқлар ---------- */
function vMoves() {
  const lv = Object.entries(VARS), cur = S.max;
  return top('Машқлар', 'Отжимания, турник, гантел, ролик, эспандер, стул') + `<section class="pad"><h2>Кўп учрайдиган хатолар</h2></section><div class="errs">` + ERR.map(x => `<figure><div class="two"><div class="no"><img src="m/${x.a}.webp" alt="Хато: ${x.t}"><span>хато</span></div><div class="yes"><img src="m/${x.b}.webp" alt="Тўғри ҳолат"><span>тўғри</span></div></div><figcaption><b>${x.t}</b>${x.d}</figcaption></figure>`).join('') + `</div>
  <section class="pad"><h2>Отжимания турлари</h2></section><div class="vars">` + lv.map(([k, v]) => `<button data-a="var:${k}"><img src="m/${v.clip || k}_${k === 'neg' ? '07' : '09'}.webp" alt=""><span><b>${v.n}</b><em>${v.mus}</em></span>${ic('chev')}</button>`).join('') + `</div>
${Object.entries(H.EQ).map(([g, t]) => `<section class="pad"><h2>${t}</h2><p class="mut">${SAFE[g]}</p></section><div class="vars">${Object.entries(CVARS).filter(([, v]) => (v.g || 'chair') === g).map(([k, v]) => `<button data-a="var:${k}"><img src="m/${v.clip || k}_09.webp" alt=""><span><b>${v.n}</b><em>${v.mus}</em></span>${ic('chev')}</button>`).join('')}</div>`).join('')}
  <section class="pad"><h2>Билиб қўйинг</h2>${KNOW.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;
}
function shVar(k) { const v = VV[k]; return shead(v.n, v.mus) + clip(k) + `<ol class="how">${v.how.map(x => `<li>${x}</li>`).join('')}</ol><p class="tip">${v.tip}</p>`; }

/* ---------- Натижа ---------- */
function vStats() {
  const now = T(), tot = C.totalReps(S), act = C.activeDays(S), d1 = now > C.END ? C.END : now, pace = now >= S.start ? C.paceTotal(S, C.add(d1, S.log[d1] || now > C.END ? 0 : -1)) : 0, df = tot - pace, fc = C.forecast(S);
  let h = top('Натижа', now < S.start ? 'Биринчи синовдан кейин тўлади' : `${C.dayNo(S, d1)}-кун`);
  h += `<section class="pad"><h2>100 тагача йўл</h2>${chartMax()}<p class="mut">${fc ? fc.reached ? 'Юзликка етдингиз. Энди уни сақлаб туриш вазифаси қолди.' : `Охирги синовлар суръатида йил охирида тахминан ${fc.end} та бўлади${fc.date && fc.date < '2029-01-01' ? `, 100 тага ${C.pd(fc.date).getFullYear()} йил ${C.MONTHS[C.pd(fc.date).getMonth()].toLowerCase()} ойида етасиз` : ''}.` : 'Узуқ чизиқ мақсад, нуқталар сизнинг ойлик синовларингиз. Прогноз иккинчи синовдан кейин чиқади.'}</p></section>`;
  h += `<section class="pad"><h2>Йиллик сон</h2><div class="goal"><div><b>${F(tot)}</b><span>${F(S.yearGoal)} тадан</span></div><div class="bar"><i style="width:${Math.min(100, tot / S.yearGoal * 100)}%"></i><u style="left:${Math.min(100, pace / S.yearGoal * 100)}%"></u></div></div>
    <p class="mut">${pace ? df >= 0 ? `Режадан ${F(df)} та олдиндасиз.` : `Режадан ${F(-df)} та ортдасиз. Ҳафтасига ${Math.max(1, Math.ceil(-df / Math.max(1, C.diff(now, C.END) / 7)))} та қўшсангиз, йил охиригача етиб оласиз.` : 'Оқ белги бугун қаерда бўлиш кераклигини кўрсатади.'}</p></section>`;
  h += `<section class="pad"><h2>Ҳафталар</h2>${chartWeeks()}</section>`;
  const best = Object.entries(S.log).reduce((a, [d, e]) => C.sum(e) > a[1] ? [d, C.sum(e)] : a, ['', 0]);
  h += `<section class="pad"><dl class="facts"><div><dt>Узлуксиз серия</dt><dd>${C.streak(S)} кун</dd></div><div><dt>Энг узун серия</dt><dd>${C.bestStreak(S)} кун</dd></div><div><dt>Ўртача бир кунда</dt><dd>${act ? F(tot / act) : 0} та</dd></div><div><dt>Энг кўп бир кунда</dt><dd>${best[1] ? `${F(best[1])} та, ${dm(best[0])}` : '0'}</dd></div></dl></section>`;
  if (S.ch.on) { const g = [['Тортиш', ['pull', 'pullb', 'pulln', 'brow', 'row']], ['Трицепс', ['dip', 'dipk']], ['Оёқ ва думба', ['squat', 'split', 'goblet', 'rdl', 'bridge']], ['Қорин', ['tuck', 'climb', 'roll', 'rollw']], ['Қўл ва елка', ['curl', 'lat', 'apart']]], c = S.ch, ts = [...c.pt.map(t => [t.d, `турник ${t.m}`]), ...c.tests.map(t => [t.d, `стул ${t.m}`])].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-4);
    const goal = (n, v, g) => `<div class="gl"><span>${n}</span><b>${v}</b><em>/ ${g}</em><i style="width:${Math.min(100, v / g * 100)}%"></i></div>`;
    h += `<section class="pad"><h2>Куч</h2>${c.eq.bar ? goal('Тортилиш, бир мартада', H.best(S, 'pull'), H.GOALS.pull) : ''}${c.eq.chair ? goal('Стулдан тушиш', H.best(S), H.GOALS.dip) : ''}${c.eq.roll ? goal('Ролик, ҳисобланган куч', Math.floor(c.lv.roll), H.GOALS.roll) : ''}<div class="trio"><div><b>${H.streak(S)}</b><span>машғулот кетма-кет</span></div><div><b>${F(H.total(S))}</b><span>жами такрор</span></div><div><b>${F(H.tonnage(S))}</b><span>кг кўтарилди</span></div></div>
      <dl class="facts">${g.map(([n, v]) => `<div><dt>${n}</dt><dd>${F(H.total(S, v))} та</dd></div>`).join('')}</dl><p class="mut">${ts.length ? `Синовлар: ${ts.map(t => `${dm(t[0])}, ${t[1]}`).join('; ')}.` : 'Биринчи куч синови 15-санада.'}</p></section>`; }
  const b = S.body, L = b[b.length - 1], f0 = b[0], dl = (k, u) => L && L[k] ? `<div><b>${L[k]}</b><span>${{ chest: 'кўкрак, см', arm: 'қўл, см', w: 'вазн, кг' }[k]}</span>${b.length > 1 && f0[k] ? `<em>${L[k] - f0[k] >= 0 ? '+' : '−'}${Math.abs(L[k] - f0[k]).toFixed(1).replace('.0', '')}</em>` : ''}</div>` : '';
  h += `<section class="pad"><h2>Мушак ўлчовлари</h2>${L ? `<div class="trio">${dl('chest')}${dl('arm')}${dl('w')}</div><p class="mut">Охирги ўлчов: ${dm(L.d)}. Ойига бир марта, эрталаб ўлчанг.</p>` : '<p class="mut">Ойига бир марта кўкрак ва қўл айланасини ўлчасангиз, мушак ўсишини сонда кўрасиз.</p>'}<button class="btn ghost" data-a="sheet:body">Ўлчов киритиш</button></section>`;
  h += `<section class="pad"><h2>Белгилар</h2>${['Серия', 'Жами сон', 'Рекорд'].map(g => `<h3>${g}</h3><div class="bad6">${C.BADGES.filter(x => x.g === g).map(x => { const r = Math.min(1, x.f(S)), on = S.badges[x.id]; return `<div class="${on ? 'on' : ''}" title="${x.h}"><b>${x.id.slice(1).replace(/000$/, 'к')}</b><span>${x.t}</span><i style="width:${r * 100}%"></i></div>`; }).join('')}</div>`).join('')}</section>`;
  return h;
}
function chartMax() {
  const W = 340, H = 180, L = 26, B = 20, n = C.totalDays(S) - 1, X = d => L + (W - L - 10) * Math.max(0, Math.min(1, C.diff(S.start, d) / n)), hi = Math.max(100, ...S.tests.map(t => t.m)) * 1.05, Y = v => 8 + (H - B - 8) * (1 - v / hi);
  let g = ''; for (const v of [0, 25, 50, 75, 100]) g += `<line x1="${L}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  let p = ''; for (let i = 0; i <= 24; i++) { const d = C.add(S.start, Math.round(n * i / 24)); p += `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(C.target(S, d)).toFixed(1)}`; }
  const ms = [0, 3, 6, 9, 11].filter(m => `2027-${C.pad(m + 1)}-15` > S.start).map(m => `<text x="${X(`2027-${C.pad(m + 1)}-01`)}" y="${H - 3}" text-anchor="${m === 11 ? 'middle' : m ? 'middle' : 'start'}">${C.MONTHS[m].slice(0, 3).toLowerCase()}</text>`).join('');
  const t = S.tests, pts = t.map(q => `${X(q.d).toFixed(1)},${Y(q.m).toFixed(1)}`), last = t[t.length - 1];
  return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="Мақсад ва синов натижалари"><g class="gr">${g}${ms}</g><path class="tg" d="${p}"/>${t.length > 1 ? `<polyline class="ac" points="${pts.join(' ')}"/>` : ''}${t.map(q => `<circle cx="${X(q.d)}" cy="${Y(q.m)}" r="4"/>`).join('')}${last ? `<text class="lb" x="${Math.min(W - 24, X(last.d) + 8)}" y="${Y(last.m) - 8}">${last.m}</text>` : ''}</svg>`;
}
function chartWeeks() {
  const now = T() < S.start ? S.start : T(), mon = C.add(now, -((C.pd(now).getDay() + 6) % 7)), w = [];
  for (let i = 9; i >= 0; i--) { const a = C.add(mon, -7 * i); let s = 0, p = 0; for (let j = 0; j < 7; j++) { const d = C.add(a, j); s += C.sum(S.log[d]); } w.push([a, s]); }
  const hi = Math.max(20, ...w.map(x => x[1]));
  return `<div class="wk">${w.map(([a, s], i) => `<div class="${i === 9 ? 'cur' : ''}"><b>${s || ''}</b><i style="height:${Math.max(2, s / hi * 96)}px"></i><span>${a < C.add(S.start, -6) ? '' : C.pd(a).getDate() + '.' + C.pad(C.pd(a).getMonth() + 1)}</span></div>`).join('')}</div>`;
}

/* ---------- варақлар ---------- */
const varOpts = v => `<label class="fld"><span>Тури</span><select id="qv">${Object.entries(VARS).map(([k, x]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${x.n}</option>`).join('')}</select></label>`;
function shQuick() { const p = C.plan(S, T()), t = p.type === 'test'; return shead(t ? 'Синов натижаси' : 'Бугунги сон', t ? 'Бир мартада, классик турда' : `Режада ${p.total} та`) + stepper('qn', t ? S.max : p.total, 'та') + (t ? '' : varOpts(p.v)) + `<button class="btn" data-a="savequick">Сақлаш</button>`; }
function shExtra() { return shead('Яна қўшиш', 'Кун давомида қилганларингиз') + stepper('xn', 5, 'та') + `<button class="btn" data-a="saveextra">Қўшиш</button>`; }
function shHard() {
  const l = C.restLeft(S, T());
  return shead('Бугун қийин', 'Серияни сақлашнинг учта йўли') + `<div class="opts"><button data-a="min"><b>Девордан 5 та</b><span>Бир дақиқа. Серия давом этади.</span></button><button data-a="lighter"><b>Ярим юклама</b><span>Режа сақланади, ёндашувлардаги сон икки баробар камаяди.</span></button><button data-a="rest:${T()}" ${l > 0 ? '' : 'disabled'}><b>Дам куни</b><span>${l > 0 ? `Касаллик ёки оғриқ учун. Бу ойда ${l} та қолди.` : 'Бу ойдаги иккала дам куни ишлатилган.'}</span></button></div><p class="mut">Кўкракда оғриқ, нафас қисиши ёки бош айланиши бўлса, машқ қилманг ва шифокорга мурожаат қилинг.</p>`;
}
function shBody() { const L = S.body[S.body.length - 1] || {}; const f = (id, l, v) => `<label class="fld"><span>${l}</span><input id="${id}" type="number" step="0.1" inputmode="decimal" value="${v || ''}" placeholder="киритилмаган"></label>`; return shead('Ўлчов киритиш', dm(T())) + f('bc', 'Кўкрак айланаси, см', L.chest) + f('ba', 'Қўл айланаси (таранг), см', L.arm) + f('bw', 'Вазн, кг', L.w) + `<button class="btn" data-a="savebody">Сақлаш</button>`; }
function shSettings() {
  const s = S.set, sw = (k, l, sub) => `<label class="sw"><span>${l}${sub ? `<em>${sub}</em>` : ''}</span><input type="checkbox" data-c="${k}" ${s[k] ? 'checked' : ''}></label>`;
  return shead('Созламалар') + sw('remind', 'Кунлик эслатма') + `<div class="row2"><label class="fld"><span>Асосий эслатма</span><input type="time" data-c="morning" value="${s.morning}"></label><label class="fld"><span>Кечки эслатма</span><input type="time" data-c="evening" value="${s.evening}"></label></div><button class="btn ghost" data-a="testnotif">Эслатмани синаб кўриш</button>` +
    sw('sound', 'Дам тугаганда овоз') + sw('vib', 'Тебраниш') + sw('warm', 'Машқдан олдин қиздириниш') +
    `<h3>Режа</h3><label class="fld"><span>Бир мартадаги кучим</span><input id="smax" type="number" inputmode="numeric" value="${S.max}"></label><label class="fld"><span>Йиллик жами мақсад</span><input id="sgoal" type="number" inputmode="numeric" step="500" value="${S.yearGoal}"></label><button class="btn ghost" data-a="saveplan">Режани қайта ҳисоблаш</button>
    <h3>Куч машқлари</h3><label class="sw"><span>Куч бўлими<em>Ҳафтасига 6 кун, отжимания билан бирга 30 дақиқагача</em></span><input type="checkbox" data-ch="on" ${S.ch.on ? 'checked' : ''}></label>${Object.entries(H.EQ).map(([k, n]) => `<label class="sw sub"><span>${n}</span><input type="checkbox" data-eq="${k}" ${S.ch.eq[k] ? 'checked' : ''}></label>`).join('')}
    <p class="mut">Ёнингизда йўқ жиҳозни ўчиринг: дастур ўрнига бошқа машқ қўяди.</p>
    <div class="row2"><label class="fld"><span>Тортилиш, та</span><input id="cpull" type="number" inputmode="numeric" value="${Math.round(S.ch.lv.pull)}"></label><label class="fld"><span>Ролик, та</span><input id="croll" type="number" inputmode="numeric" value="${Math.round(S.ch.lv.roll)}"></label><label class="fld"><span>Стулдан тушиш, та</span><input id="cdip" type="number" inputmode="numeric" value="${Math.round(S.ch.lv.dip)}"></label><label class="fld"><span>Битта гантел, энг кўпи кг</span><input id="cwmax" type="number" inputmode="decimal" value="${S.ch.wmax}"></label></div><button class="btn ghost" data-a="savechair">Сақлаш</button>
    <h3>Захира</h3><p class="mut">Маълумот фақат шу телефонда сақланади. Ойига бир марта файлга чиқариб қўйинг.</p><div class="row2"><button class="btn ghost" data-a="export">Файлга чиқариш</button><label class="btn ghost">Файлдан тиклаш<input type="file" id="imp" accept=".json,application/json" hidden></label></div>
    <button class="link bad" data-a="sheet:reset">Ҳаммасини ўчириб, қайта бошлаш</button>`;
}
function shReset() { return shead('Ҳаммасини ўчириш') + `<p class="lead">Барча чизиқлар, синовлар ва ўлчовлар ўчади. Буни қайтариб бўлмайди.</p><button class="btn bad" data-a="reset">Ҳаммасини ўчириш</button><button class="btn ghost" data-a="close">Бекор қилиш</button>`; }
const SH = { quick: shQuick, extra: shExtra, hard: shHard, body: shBody, settings: shSettings, reset: shReset };
function openSheet(kind, arg) { sheet = { kind, arg }; drawSheet(); }
function drawSheet() {
  let el = $('#sheet'); if (!sheet) { el.className = ''; el.innerHTML = ''; return; }
  el.innerHTML = `<div class="scrim" data-a="close"></div><div class="card" role="dialog" aria-modal="true">${sheet.kind === 'month' ? shMonth(sheet.arg) : sheet.kind === 'day' ? shDay(sheet.arg) : sheet.kind === 'cmonth' ? shCMonth(sheet.arg) : sheet.kind === 'cday' ? shCDay(sheet.arg) : sheet.kind === 'var' ? shVar(sheet.arg) : SH[sheet.kind]()}</div>`; el.className = 'on'; mountClips(el);
}
const closeSheet = () => { sheet = null; drawSheet(); };
let tt; function toast(m) { const e = $('#toast'); e.textContent = m; e.className = 'on'; clearTimeout(tt); tt = setTimeout(() => e.className = '', 2800); }

/* ---------- машғулот ---------- */
function startChair() {
  const d = T(), p = H.plan(S, d); if (!p) return; if (S.sess && !S.sess.p.chair && S.sess.done.length) return toast('Аввал отжимания машғулотини тугатинг');
  const w = S.set.warm && C.status(S, d) === 'today'; // отжиманиядан кейин тана қизиган
  S.sess = { d, p, i: 0, done: [], phase: w ? 'warm' : 'set', wi: 0, until: w ? Date.now() + WARM[0][2] * 1000 : 0 }; inSess = true; save(); N.awake(true); render(); scrollTo(0, 0);
}
function startSess(half) {
  if (S.sess && S.sess.p.chair && S.sess.done.length) { inSess = false; return toast('Аввал куч машқини тугатинг'); }
  const d = T(), p = C.plan(S, d); if (half) { p.sets = p.sets.map(x => Math.max(1, Math.round(x / 2))); p.half = 1; }
  S.sess = { d, p, i: 0, done: [], phase: S.set.warm ? 'warm' : 'set', wi: 0, until: S.set.warm ? Date.now() + WARM[0][2] * 1000 : 0 }; save(); N.awake(true); render();
}
function vSess() {
  const q = S.sess, p = q.p, test = p.type === 'test', n = p.sets.length, v = p.vs ? p.vs[Math.min(q.i, n - 1)] : p.v, nx = v !== (p.vs ? p.vs[q.i - 1] : p.v);
  const bar = `<header class="stop"><button class="icb" data-a="pause" aria-label="Чиқиш">${ic('back')}</button><div class="dots">${p.sets.map((x, i) => `<i class="${i < q.done.length ? 'on' : i === q.i && q.phase !== 'warm' ? 'cur' : ''}"></i>`).join('')}</div><span>${q.phase === 'warm' ? 'қиздириниш' : `${Math.min(q.i + 1, n)} / ${n}`}</span></header>`;
  if (q.phase === 'warm') { const w = WARM[q.wi]; return bar + `<div class="mid"><p class="mut">${q.wi + 1} / ${WARM.length}</p><h1>${w[0]}</h1><p class="mut">${w[1]}</p>${ring(w[2])}</div><div class="foot"><button class="btn" data-a="warmnext">Кейингиси</button><button class="link" data-a="warmskip">Қиздиринишни ўтказиб юбориш</button></div>`; }
  if (q.phase === 'set') return bar + clip(v, p.tempo, 'hero') + `<div class="mid tight"><h1>${VV[v].n}</h1><p class="mut">${test ? 'Техника бузилгунча. Кейин аниқ сонни киритинг.' : p.chair ? VV[v].cue : p.v === 'neg' ? 'Тўрт сония тушинг, пастда тиззага таяниб кўтарилинг' : `${p.tempo[0] > 1 ? `${p.tempo[0]} сония тушинг` : 'Бир текис темпда'}${p.v === 'archer' ? ', сон иккала томон учун жами' : ''}`}</p>${p.chair && H.CV[v].w ? `<div class="kg"><button data-a="kg-:${v}" aria-label="Вазнни камайтириш">${ic('min')}</button><span><b>${H.kg(S.ch.w[v])}</b> кг ${H.CV[v].one ? 'битта гантел' : 'ҳар қўлда'}</span><button data-a="kg+:${v}" aria-label="Вазнни ошириш">${ic('plus')}</button></div>` : ''}${stepper('sv', q.val ?? p.sets[q.i], test ? 'та' : 'та')}</div><div class="foot"><button class="btn" data-a="setdone">Бажардим</button><button class="link" data-a="painend">Оғриқ бор, тугатиш</button></div>`;
  if (q.phase === 'rest') return bar + `<div class="mid"><p class="mut">Дам. ${nx && p.chair ? `Кейинги машқ: ${VV[v].n}, ${p.sets[q.i]} та` : `${q.i + 1}-ёндашув: ${p.sets[q.i]} та`}</p>${ring(q.len || p.rest)}<div class="row2 nar"><button class="btn ghost" data-a="rest-:15">−15 с</button><button class="btn ghost" data-a="rest+:15">+15 с</button></div></div><div class="foot"><button class="btn" data-a="restskip">Давом этиш</button></div>`;
  return bar + `<div class="mid"><p class="big">${F(q.done.reduce((a, b) => a + b, 0))}</p><h1>Қандай бўлди?</h1><p class="mut">Жавобингиз эртанги сонни белгилайди.</p></div><div class="foot opts"><button data-a="fb:easy"><b>Енгил</b><span>яна анча қила олардим</span></button><button data-a="fb:ok"><b>Меъёрида</b><span>2–4 та куч қолди</span></button><button data-a="fb:hard"><b>Оғир</b><span>зўрға тугатдим</span></button><button data-a="fb:fail"><b>Етмади</b><span>режани бажара олмадим</span></button></div>`;
}
function kgStep(v, s) { const q = S.sess; if ($('#sv')) q.val = val('sv'); S.ch.w[v] = Math.max(.5, Math.min(S.ch.wmax, S.ch.w[v] + s * .5)); save(); render(); }
const ring = len => `<div class="ring" data-len="${len}"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle class="p" cx="60" cy="60" r="54" pathLength="1"/></svg><b id="cd"></b></div>`;
function tickSess() {
  const q = S.sess; if (!q || !inSess || !['warm', 'rest'].includes(q.phase)) return;
  const left = Math.max(0, q.until - Date.now()), s = Math.ceil(left / 1000), el = $('#cd'); if (!el) return;
  if (el.textContent !== String(s)) { el.textContent = s; if (s > 0 && s <= 3) N.beep(S, 620, .08); }
  $('.ring .p').style.strokeDashoffset = 1 - left / 1000 / +$('.ring').dataset.len;
  if (left <= 0) { N.beep(S, 990, .3); N.buzz(S, 350); q.phase === 'warm' ? warmNext() : toSet(); }
}
function warmNext() { const q = S.sess; q.wi++; if (q.wi >= WARM.length) toSet(); else { q.until = Date.now() + WARM[q.wi][2] * 1000; save(); render(); } }
function toSet() { const q = S.sess; N.cancelRest(); q.phase = 'set'; q.val = undefined; q.until = 0; save(); render(); }
function setDone() {
  const q = S.sess, v = val('sv'), p = q.p; q.done.push(v); q.val = undefined; N.buzz(S, 60); N.beep(S, 760, .1);
  if (p.type === 'test') { if (!v) { q.done.pop(); return toast('Камида 1 та киритинг'); } if (q.i + 1 >= p.sets.length) return finish('ok'); }
  if (p.v === 'classic' && v > S.max) { C.setMax(S, v, q.d, false); toast(`Янги рекорд: ${v} та`); }
  q.i++; if (q.i >= p.sets.length) q.phase = 'fb'; else { q.phase = 'rest'; q.len = p.rests ? p.rests[q.i - 1] : p.rest; q.until = Date.now() + q.len * 1000; N.restNotif(q.len * 1000, `${q.i + 1}-ёндашув: ${p.sets[q.i]} та`); }
  save(); render();
}
function put(d, o) { const old = S.log[d] || {}; S.log[d] = { ...old, ...o, ts: Date.now() }; }
function finish(f, pain) {
  const q = S.sess, p = q.p, tot = q.done.reduce((a, b) => a + b, 0); N.awake(false); N.cancelRest();
  if (p.chair) { if (tot) H.finish(S, p, q.done, f, pain); S.sess = null; inSess = false; tab = 'today'; after(tot ? p.type === 'test' ? `Синов: ${q.done.map((n, i) => `${CVARS[p.vs[i]].sh.toLowerCase()} ${n}`).join(', ')}. Режа янгиланди.` : 'Куч чизиғи чизилди.' : ''); if (pain) toast('Куч юкламаси пасайтирилди. Оғриқ ўтмаса, шифокорга кўрининг.'); return; }
  if (p.type === 'test') { const m = q.done[0]; put(q.d, { r: [m], v: 'classic', p: p.total, t: 'test', m, s: 'done' }); C.setMax(S, m, q.d, true); if (S.tests.length === 1) S.yearGoal = C.calcGoal(S); }
  else if (tot > 0) { put(q.d, { r: q.done, v: p.v, p: p.total, t: p.type, f, s: 'done' }); if (!p.half) C.applyFeedback(S, f, pain); else if (pain) S.k = Math.max(.55, S.k * .85); }
  S.sess = null; inSess = false; tab = 'today'; after(tot ? (tot >= p.total ? 'Чизилди. Режа тўлиқ бажарилди.' : 'Чизилди.') : '');
  if (pain) toast('Юклама пасайтирилди. Оғриқ ўтмаса, шифокорга кўрининг.');
}
function after(msg) { const nb = C.checkBadges(S); save(); N.reschedule(S); closeSheet(); render(); if (nb.length) { N.beep(S, 660, .12); N.beep(S, 880, .12, .13); N.beep(S, 1100, .25, .26); toast(`Янги белги: ${nb.map(b => b.t).join(', ')}`); } else if (msg) toast(msg); }
function logDay(d, n, v) {
  const p = C.plan(S, d); if (S.sess?.d === d && !S.sess.p.chair) S.sess = null;
  if (!n) { if (S.log[d]) delDay(d); return after('Сақланди'); }
  if (p.type === 'test') { S.log[d] = { r: [n], v: 'classic', p: S.log[d]?.p || p.total, t: 'test', m: n, s: 'done', ts: Date.now() }; C.setMax(S, n, d, true); if (S.tests.length === 1) S.yearGoal = C.calcGoal(S); }
  else { if (d === T() && !S.log[d]) C.applyFeedback(S, n >= p.total ? 'ok' : n >= .7 * p.total ? 'hard' : 'fail'); S.log[d] = { r: [n], v: v || S.log[d]?.v || p.v, p: S.log[d]?.p || p.total, t: p.type, s: 'done', ts: Date.now() }; }
  after('Сақланди');
}
function delDay(d) { delete S.log[d]; const h = S.tests.length; S.tests = S.tests.filter(t => t.d !== d); if (S.tests.length !== h) { const l = S.tests[S.tests.length - 1]; S.max = l ? l.m : S.m0; if (S.tests.length) S.m0 = S.tests[0].m; } }

/* ---------- бошланиш ---------- */
let ob = { m: 7, h: false };
function vOnb() {
  return `<div class="onb"><svg class="logo" viewBox="-4 0 56 42">${[1, 2, 3, 4, 5].map(i => `<path pathLength="1" style="animation-delay:${i * .16}s" d="${stroke(8 + (i - 1) * 9, 40, i, i === 5, i)}"/>`).join('')}</svg><h1>Отжимания 2027</h1><p class="lead">Ҳар кун битта чизиқ. 31 декабргача девор тўлади.</p>
  <h3>Ҳозир бир мартада нечта қиласиз?</h3>${stepper('om', ob.m, 'та')}
  <div class="row2"><label class="fld"><span>Асосий эслатма</span><input type="time" id="ot" value="${S.set.morning}"></label><label class="fld"><span>Кечки эслатма</span><input type="time" id="oe" value="${S.set.evening}"></label></div>
  <label class="sw"><span>Соғлиғим машқ қилишга имкон беради<em>Юрак касаллиги, юқори босим, жарроҳлик ёки бўғим жароҳати бўлса, аввал шифокор билан маслаҳатлашинг.</em></span><input type="checkbox" id="oh" ${ob.h ? 'checked' : ''}></label>
  <button class="btn" data-a="onb">Режани тузиш</button><label class="link">Захира файлдан тиклаш<input type="file" id="imp" accept=".json,application/json" hidden></label></div>`;
}
/* ---------- чизиш ---------- */
let inSess = false;
const V = { today: vToday, plan: vPlan, moves: vMoves, stats: vStats };
function render() {
  const m = $('#main'); if (!S.onboarded) { document.body.dataset.v = 'onb'; m.innerHTML = vOnb(); $('#nav').innerHTML = ''; return; }
  if (S.sess && inSess) { document.body.dataset.v = 'sess'; m.innerHTML = vSess(); $('#nav').innerHTML = ''; mountClips(m); tickSess(); return; }
  document.body.dataset.v = tab; m.innerHTML = V[tab]();
  $('#nav').innerHTML = [['today', 'Бугун'], ['plan', 'Режа'], ['moves', 'Машқлар'], ['stats', 'Натижа']].map(([k, l]) => `<button class="${tab === k ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''} data-a="tab:${k}">${ic(k)}<span>${l}</span></button>`).join(''); mountClips(m);
}
function poster() {
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.fillStyle = '#18362f'; g.fillRect(0, 0, W, H);
  const fd = '"Fira Sans Extra Condensed",sans-serif', ft = '"Golos Text Variable",sans-serif'; g.fillStyle = '#f3f0e4'; g.font = `800 150px ${fd}`; g.fillText('365 кун', 70, 180); g.font = `500 34px ${ft}`; g.fillStyle = '#a9c4bb'; g.fillText(chm ? 'Куч 2027' : 'Отжимания 2027', 74, 235);
  const chm = wmode === 'chair' && S.ch.on, col = { off: '#26483f', done: '#f3f0e4', min: '#8fc9dc', test: '#ffd24d', rest: '#6f958a', miss: '#ef8b78', today: '#ffd24d', future: '#33594f', none: '#26483f' };
  g.lineCap = 'round'; for (let m = 0; m < 12; m++) { const x0 = 70 + (m % 2) * 490, y0 = 300 + Math.floor(m / 2) * 135; g.fillStyle = '#a9c4bb'; g.font = `600 26px ${ft}`; g.fillText(C.MONTHS[m], x0, y0); g.save(); g.translate(x0 - 6, y0 + 14); g.scale(1.45, 1.75); const n = new Date(2027, m + 1, 0).getDate();
    for (let i = 1; i <= n; i++) { const d = `2027-${C.pad(m + 1)}-${C.pad(i)}`, s = chm ? H.status(S, d) : C.status(S, d), k = (i - 1) % 5; g.strokeStyle = col[!chm && C.isTest(S, d) && s === 'done' ? 'test' : s]; g.lineWidth = 2.6; g.stroke(new Path2D(stroke(6 + Math.floor((i - 1) / 5) * 49 + k * 9, 34, i, k === 4, m * 40 + i))); } g.restore(); }
  (chm ? [[F(H.total(S)), 'жами'], [String(H.days(S)), 'машғулот'], [String(H.best(S, S.ch.eq.bar ? 'pull' : 'dip')), S.ch.eq.bar ? 'тортилиш' : 'бир мартада']] : [[F(C.totalReps(S)), 'жами'], [String(C.streak(S)), 'кун узлуксиз'], [String(S.max), 'бир мартада']]).forEach(([a, b], i) => { g.fillStyle = '#ffd24d'; g.font = `800 120px ${fd}`; g.fillText(a, 70 + i * 340, 1230); g.fillStyle = '#a9c4bb'; g.font = `500 28px ${ft}`; g.fillText(b, 74 + i * 340, 1280); });
  return new Promise(r => c.toBlob(r, 'image/png'));
}
const A = {
  cstart: startChair, cday: d => openSheet('cday', d), cmonth: m => openSheet('cmonth', +m), wm: k => { wmode = k; render(); },
  savecday: d => { const p = H.plan(S, d), e = S.ch.log[d], it = e ? e.i : p.items, i = it.map((x, j) => ({ v: x.v, n: val('cv' + j), ...(x.w ? { w: x.w } : {}) })).filter(x => x.n), test = e ? e.t === 'test' : p.ct === 'test'; if (!i.length) return toast('Сонни киритинг'); if (S.sess?.d === d && S.sess.p.chair) S.sess = null; S.ch.log[d] = { i, p: e?.p || p.total, t: e?.t || p.ct, ts: Date.now() }; if (test) i.forEach(x => H.setTest(S, x.v, d, x.n)); after('Сақланди'); },
  delcday: d => { H.del(S, d); after('Ўчирилди'); }, savechair: () => { const q = { dip: val('cdip'), pull: val('cpull'), roll: val('croll') }, w = parseFloat(String($('#cwmax').value).replace(',', '.')) || 0; if (w < 1 || w > 60) return toast('Гантел вазнини текширинг'); for (const k in q) if (q[k] !== Math.round(S.ch.lv[k])) H.setStart(S, k, q[k]); S.ch.wmax = w; for (const v in S.ch.w) S.ch.w[v] = Math.min(S.ch.w[v], w); after('Куч режаси янгиланди'); },
  'kg-': v => kgStep(v, -1), 'kg+': v => kgStep(v, 1),
  tab: k => { scrollMem[tab] = scrollY; tab = k; render(); scrollTo(0, k === 'today' ? 0 : scrollMem[k] || 0); }, sheet: k => openSheet(k), close: closeSheet, month: m => openSheet('month', +m), day: d => openSheet('day', d), var: k => openSheet('var', k),
  start: () => { inSess = true; startSess(); }, resume: () => { const q = S.sess; inSess = true; if (['warm', 'rest'].includes(q.phase) && q.until < Date.now()) { q.phase = 'set'; } N.awake(true); render(); }, lighter: () => { closeSheet(); inSess = true; startSess(true); },
  pause: () => { const q = S.sess; if (q.phase === 'set' && $('#sv')) q.val = val('sv'); inSess = false; N.awake(false); if (!q.done.length) S.sess = null; save(); render(); },
  warmnext: warmNext, warmskip: toSet, setdone: setDone, restskip: toSet, 'rest+': n => { const q = S.sess; q.until += n * 1000; q.len += +n; N.restNotif(q.until - Date.now(), `${q.i + 1}-ёндашув`); save(); render(); }, 'rest-': n => { const q = S.sess; q.until = Math.max(Date.now() + 1000, q.until - n * 1000); N.restNotif(q.until - Date.now(), `${q.i + 1}-ёндашув`); save(); tickSess(); },
  fb: f => finish(f), painend: () => { if (S.sess.p.chair && S.sess.done.length) return finish('hard', true); if (S.sess.p.type === 'test') { if (S.sess.p.chair) { const k = S.sess.p.vs[S.sess.i]; S.ch.lv[k] = Math.max(1, S.ch.lv[k] * .8); } else S.k = Math.max(.55, S.k * .85); S.sess = null; inSess = false; N.awake(false); save(); render(); return toast('Синов тўхтатилди. Оғриқ ўтмаса, шифокорга кўрининг.'); } finish('hard', true); },
  savequick: () => { const n = val('qn'); if (!n) return toast('Сонни киритинг'); logDay(T(), n, $('#qv')?.value); }, saveextra: () => { const e = S.log[T()], n = val('xn'); if (!n) return toast('Сонни киритинг'); if (!e.p) e.p = C.plan(S, T()).total; e.x = (e.x || 0) + n; if (e.s === 'rest') e.s = 'done'; after(`${n} та қўшилди`); },
  saveday: d => logDay(d, val('dv')), delday: d => { delDay(d); after('Ўчирилди'); }, rest: d => { if (C.restLeft(S, d) <= 0) return; if (S.sess?.d === d && !S.sess.p.chair) S.sess = null; S.log[d] = { r: [], s: 'rest', p: C.plan(S, d).total, ts: Date.now() }; after('Дам куни белгиланди'); },
  min: () => { if (!S.sess?.p.chair) S.sess = null; const p = C.plan(S, T()); S.log[T()] = { r: [5], v: 'wall', p: Math.max(11, p.total), t: p.type, s: 'min', ts: Date.now() }; after('Серия сақланди'); },
  savebody: () => { const g = i => parseFloat(String($('#' + i).value).replace(',', '.')) || 0, o = { d: T(), chest: g('bc'), arm: g('ba'), w: g('bw') }; if (!o.chest && !o.arm && !o.w) return toast('Камида битта ўлчов киритинг'); S.body = S.body.filter(b => b.d !== o.d).concat(o).sort((a, b) => a.d < b.d ? -1 : 1); after('Сақланди'); },
  saveplan: () => { const m = val('smax'), g = Math.min(500000, parseInt($('#sgoal').value, 10) || 0); if (!m || g < 100) return toast('Сонларни текширинг'); if (m !== S.max) { S.max = m; S.k = 1; if (!S.tests.length) S.m0 = m; } if (g !== S.yearGoal) S.yearGoal = g; else if (!S.tests.length) S.yearGoal = C.calcGoal(S); after('Режа янгиланди'); },
  testnotif: async () => { const r = await N.testNotif(); toast(r === 'ok' ? '3 сониядан кейин келади' : r === 'no' ? 'Телефон созламаларида эслатмага рухсат беринг' : 'Эслатма фақат телефонда ишлайди'); }, export: () => N.exportFile(S).catch(() => { }), share: async () => { await document.fonts.ready; N.sharePng(await poster(), wmode === 'chair' ? `Куч: ${H.days(S)} машғулот` : `${C.activeDays(S)} кун, ${F(C.totalReps(S))} та отжимания`).catch(() => { }); },
  reset: () => { S = H.ensure(C.fresh()); wmode = 'push'; inSess = false; tab = 'today'; closeSheet(); save(); render(); }, startnow: () => { S.start = T() < '2027-01-01' ? T() : S.start; S.ch.start = S.start; S.yearGoal = C.calcGoal(S); after('Биринчи кун бугун'); },
  onb: async () => { if (!$('#oh').checked) return toast('Аввал соғлиқ бандини тасдиқланг'); const m = val('om'); S.m0 = S.max = Math.max(1, m); S.set.morning = $('#ot').value || S.set.morning; S.set.evening = $('#oe').value || S.set.evening; const n = T(); S.start = n > '2027-01-03' && n <= C.END ? n : C.DEF_START; S.yearGoal = C.calcGoal(S); S.ch.start = S.start; S.onboarded = true; save(); render(); scrollTo(0, 0); await N.askPerm(); N.reschedule(S, 100); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, ...r] = b.dataset.a.split(':'); A[a]?.(r.join(':')); });
let hold; const stop = () => { clearTimeout(hold); hold = 0; };
document.addEventListener('pointerdown', e => { const b = e.target.closest('[data-h]'); if (!b) return; const [id, s] = b.dataset.h.split(':'); let w = 380; const go = () => { const i = $('#' + id); if (!i) return; i.value = Math.max(0, Math.min(2000, (parseInt(i.value, 10) || 0) + +s)); N.buzz(S, 12); hold = setTimeout(go, w); w = Math.max(55, w * .72); }; go(); });
document.addEventListener('keydown', e => { const b = e.target.closest?.('[data-h]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const [id, s] = b.dataset.h.split(':'), i = $('#' + id); i.value = Math.max(0, (parseInt(i.value, 10) || 0) + +s); } if (e.key === 'Escape' && sheet) closeSheet(); });
['pointerup', 'pointercancel', 'pointerleave', 'blur'].forEach(n => addEventListener(n, stop, true)); document.addEventListener('contextmenu', e => { if (e.target.closest('[data-h]')) e.preventDefault(); });
document.addEventListener('focusin', e => { if (e.target.matches('.step input')) e.target.select(); });
document.addEventListener('change', e => {
  const t = e.target; if (t.dataset.ch) { S.ch.on = t.checked; if (!t.checked) { wmode = 'push'; if (S.sess?.p.chair) S.sess = null; } save(); N.reschedule(S); render(); }
  if (t.dataset.eq) { S.ch.eq[t.dataset.eq] = t.checked; if (S.sess?.p.chair) S.sess = null; save(); N.reschedule(S); render(); }
  if (t.dataset.c) { S.set[t.dataset.c] = t.type === 'checkbox' ? t.checked : t.value || S.set[t.dataset.c]; save(); N.reschedule(S); if (t.dataset.c === 'remind' && t.checked) N.askPerm().then(() => N.reschedule(S)); }
  if (t.id === 'oh') ob.h = t.checked;
  if (t.id === 'imp' && t.files[0]) { const r = new FileReader(); r.onload = () => { try { const o = JSON.parse(r.result); if (!o || typeof o.log !== 'object' || !o.start || !o.set) throw 0; const f = C.fresh(); S = { ...f, ...o, set: { ...f.set, ...o.set }, sess: null, onboarded: true }; H.ensure(S); inSess = false; after('Маълумот тикланди'); } catch (x) { toast('Бу файл захира файли эмас'); } }; r.readAsText(t.files[0]); }
});
N.onBack(() => { if (sheet) { closeSheet(); return true; } if (inSess) { A.pause(); return true; } if (S.onboarded && tab !== 'today') { A.tab('today'); return true; } return false; });
function newDay() { if (T() !== lastDay && !(inSess && S.sess)) { lastDay = T(); if (S.sess && S.sess.d !== T()) { const q = S.sess, t = q.done.reduce((a, b) => a + b, 0); if (t && q.p.chair) H.finish(S, q.p, q.done, 'ok'); else if (t) put(q.d, { r: q.done, v: q.p.v, p: q.p.total, t: q.p.type, s: 'done', ...(q.p.type === 'test' ? { m: q.done[0] } : {}) }); S.sess = null; inSess = false; } enter(); render(); } }
function enter() { const g = S.onboarded ? C.comeback(S) : 0; if (g) toast(`${g} кун танаффус бўлди. Юклама енгиллаштирилди.`); save(); N.reschedule(S); }
(async () => { S = H.ensure(await N.loadState()); if (S.sess && S.sess.d !== T()) { lastDay = S.sess.d; newDay(); } else { if (S.onboarded) enter(); render(); } setInterval(() => { tickSess(); }, 200); setInterval(newDay, 20000); N.onResume(() => { newDay(); tickSess(); if (S.onboarded) save(); }); window.__S = () => S; })();
