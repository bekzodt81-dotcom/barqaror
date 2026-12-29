import { $, H, D, esc, now, addOff, buzz, load, store, sheet, shut, open, ban, notify, back, hm, dm, dk, mid, addD, left } from './kit.js';
import { CASES as BASE } from './cases.js';
const KEY = 'det.v1', S = load(KEY, { t0: now(), c: {}, xt: [] }), save = () => store(KEY, S);
/* Янги ишлар дастурни қайта ўрнатмасдан ҳам қўшилади */
const SRC = 'https://raw.githubusercontent.com/bekzodt81-dotcom/barqaror/detektiv/cases/index.json';
const okCase = c => c && typeof c.id === 'string' && /^[a-z0-9]{2,20}$/.test(c.id) && c.p && Array.isArray(c.ev) && c.q && Array.isArray(c.x) && c.p[c.w] && Array.isArray(c.how) && !BASE.some(b => b.id === c.id);
const ALL = () => [...BASE, ...S.xt];
const opens = i => { if (!i) return S.t0; const d = new Date(S.t0), wd = (d.getDay() + 6) % 7; let m = addD(mid(S.t0), 7 - wd); if (m - S.t0 < 3 * D) m = addD(m, 7); return addD(m, 7 * (i - 1)) + 9 * H; };
const cur = () => { let k = 0; ALL().forEach((_, i) => { if (opens(i) <= now()) k = i; }); return k; };
const st = c => S.c[c.id] = S.c[c.id] || { a: {}, x: {}, seen: {}, miss: 0, acc: 0 };
const dl = i => { const o = opens(i); return addD(mid(o), 6) + 21 * H; };
const tm = (i, e) => typeof e[1] === 'number' ? opens(i) + e[1] * 6e4 : addD(mid(opens(i)), e[0]) + (+e[1].slice(0, 2) * 60 + +e[1].slice(3)) * 6e4;
/* ҳамма хабарлар: [вақт, ким, матн, калит, меникими] */
function msgs(i) {
  const c = ALL()[i], s = st(c), o = [];
  c.ev.forEach((e, k) => o.push({ t: tm(i, e), w: e[2], x: e[3], k: e[4] || 'e' + k }));
  Object.entries(s.a).forEach(([k, t]) => { const [w, j] = k.split('.'), q = c.q[w][j]; o.push({ t, w, x: q[0], me: 1, k: 'm' + k }); o.push({ t: t + q[2] * 6e4, w, x: q[1], k: q[3] }); });
  Object.entries(s.x).forEach(([k, t]) => { const x = c.x[k]; o.push({ t: t - 1, w: x[2], x: 'Бир гапни тушунтиринг. ' + x[4] + '.', me: 1, k: 'y' + k }); o.push({ t: t + 4e3, w: x[2], x: x[3], k: 'z' + k, hot: 1 }); });
  return o.sort((a, b) => a.t - b.t);
}
const vis = i => msgs(i).filter(m => m.t <= now()), unread = (i, w) => vis(i).filter(m => m.w === w && !m.me && m.t > (st(ALL()[i]).seen[w] || 0)).length;
const main = c => c.x.map((x, k) => x[5] ? k : -1).filter(k => k >= 0), got = c => main(c).filter(k => st(c).x[k]).length, can = (i, c) => got(c) === main(c).length || now() > dl(i) || c.ev.every(e => tm(i, e) <= now());
let v = { p: 'home' }, sel = [];
const av = (c, w, z = 46) => `<span class="av" style="background:${/^#[0-9a-f]{6}$/i.test(c.p[w][2]) ? c.p[w][2] : '#456'};width:${z}px;height:${z}px">${esc(c.p[w][0][0])}</span>`;
const stars = n => `<span class="str" aria-label="${n} юлдуз">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s></span>`;
function home() {
  const n = cur(), A = ALL(), sol = A.filter(c => (S.c[c.id] || {}).end).length;
  const past = A.map((c, i) => [c, i]).filter(([, i]) => i < n).reverse(), nx = A[n + 1];
  return `<main><header><h1>Детектив чат</h1><p>${sol ? `${sol} та иш ёпилди` : 'Ҳафтада битта иш. Далил сўзларда яширинган.'}</p></header>${card(A[n], n, 1)}
  <div class="nx">${nx ? `<b>Кейинги иш: ${left(opens(n + 1) - now())}дан кейин</b><span>${dm(opens(n + 1))}, душанба, 09:00</span>` : '<b>Янги иш тайёрланяпти</b><span>Чиққанда шу ерда кўринади</span>'}</div>${past.length ? `<h2>Архив</h2>${past.map(([c, i]) => card(c, i)).join('')}` : ''}<button class="ln" data-a="how">Қандай ўйналади</button></main>`;
}
function card(c, i, big) { const s = st(c), u = Object.keys(c.p).reduce((a, w) => a + unread(i, w), 0); return `<button class="cs ${big ? 'bg' : ''} ${s.end ? 'dn' : ''}" data-a="case" data-v="${i}"><small>${i + 1}-иш. ${esc(c.pl)}</small><b>${esc(c.n)}</b><p>${esc(s.end ? c.end : c.in)}</p>${s.end ? stars(s.end) : `<em>${u ? `${u} янги хабар` : `${got(c)}/${main(c).length} асосий зиддият`}</em>`}</button>`; }
function room(i) {
  const c = ALL()[i], s = st(c), m = vis(i); const L = Object.keys(c.p).map(w => { const x = m.filter(q => q.w === w).at(-1); return [w, x]; }).filter(x => x[1]).sort((a, b) => b[1].t - a[1].t), nw = c.ev.map(e => tm(i, e)).filter(t => t > now())[0];
  return `<header class="hd"><button data-a="home" aria-label="Орқага">‹</button><div><b>${esc(c.n)}</b><small>${s.end ? 'Иш ёпилган' : now() < dl(i) ? `Муддат: ${left(dl(i) - now())}` : 'Муддат тугади, хулоса чиқаринг'}</small></div></header><main>
  ${L.map(([w, x]) => { const u = unread(i, w); return `<button class="ch" data-a="chat" data-v="${w}">${av(c, w)}<span><b>${esc(c.p[w][0])}</b><small>${x.me ? 'Сиз: ' : ''}${esc(x.x)}</small></span><i><time>${dk(x.t) === dk(now()) ? hm(x.t) : dm(x.t).split(' ')[0] + '.' + String(new Date(x.t).getMonth() + 1).padStart(2, '0')}</time>${u ? `<em>${u}</em>` : ''}</i></button>`; }).join('')}
  ${!s.end && nw ? `<p class="mu">Бу иш давом этяпти. Кейинги хабар ${left(nw - now())}дан кейин келиши мумкин.</p>` : ''}
  <h2>Топилган зиддиятлар</h2>${Object.keys(s.x).length ? `<ul class="fx">${Object.keys(s.x).map(k => `<li class="${c.x[k][5] ? 'k' : ''}">${esc(c.x[k][4])}</li>`).join('')}</ul>` : '<p class="mu">Чатдаги икки гапни босиб белгиланг. Улар бир-бирига тўғри келмаса, одам тушунтириш беришга мажбур.</p>'}
  ${s.end ? `<div class="end"><h2>Ечим</h2><p>${esc(c.end)}</p>${stars(s.end)}</div>` : `<button class="go" data-a="acc" ${can(i, c) ? '' : 'disabled'}>Айбдорни айтиш<small>${can(i, c) ? 'Хулосангиз тайёрми?' : `Аввал ${main(c).length} та асосий зиддиятни топинг`}</small></button>`}</main>`;
}
function chat(i, w) {
  const c = ALL()[i], s = st(c), m = vis(i).filter(x => x.w === w); let d = ''; const wait = Object.entries(s.a).some(([k, t]) => k.startsWith(w + '.') && t + c.q[w][k.split('.')[1]][2] * 6e4 > now()), Q = c.q[w].map((q, j) => [q, j]).filter(([, j]) => !s.a[w + '.' + j]);
  return `<header class="hd"><button data-a="room" aria-label="Орқага">‹</button>${av(c, w, 40)}<div><b>${esc(c.p[w][0])}</b><small>${esc(c.p[w][1])}</small></div></header><main class="ct">${m.map(x => { const k = dk(x.t), h = k !== d ? `<p class="dd">${k === dk(now()) ? 'Бугун' : dm(x.t)}</p>` : ''; d = k; return `${h}<${x.me ? 'div' : 'button data-a="pin" data-v="' + x.k + '"'} class="ms ${x.me ? 'me' : ''} ${sel.includes(x.k) ? 'on' : ''} ${x.hot ? 'ht' : ''}"><span>${esc(x.x)}</span><time>${hm(x.t)}</time></${x.me ? 'div' : 'button'}>`; }).join('')}
  ${wait ? '<p class="dd">Жавоб ёзишини кутинг</p>' : ''}${!s.end && Q.length ? `<div class="qs">${Q.map(([q, j]) => `<button data-a="ask" data-v="${j}">${esc(q[0])}</button>`).join('')}</div>` : ''}</main>`;
}
const bar = i => { if (!sel.length || st(ALL()[i]).end) return ''; const c = ALL()[i], m = vis(i); return `<div class="br"><div>${sel.map(k => { const x = m.find(q => q.k === k); return x ? `<p><b>${esc(c.p[x.w][0])}:</b> ${esc(x.x)}</p>` : ''; }).join('')}</div>${sel.length === 2 ? '<button data-a="face">Зиддият бор</button>' : '<small>Энди иккинчи гапни белгиланг, бошқа чатда ҳам бўлиши мумкин</small>'}<button class="xx" data-a="clr">Бекор қилиш</button></div>`; };
function paint(bot) { const c = $('#app'); c.innerHTML = v.p === 'home' ? home() : (v.p === 'room' ? room(v.i) : chat(v.i, v.w)) + bar(v.i); c.style.paddingBottom = sel.length ? '210px' : ''; if (v.p === 'chat') { const s = st(ALL()[v.i]); s.seen[v.w] = now(); save(); if (bot) scrollTo(0, document.body.scrollHeight); } sg = sig(); }
const sig = () => [cur(), v.p === 'home' ? 0 : vis(v.i).length].join(); let sg = '';
const accuse = (c, W, Y) => sheet(`<h2>Ким айбдор?</h2>${Object.keys(c.p).filter(w => w !== 'client').map(w => `<button class="rd ${W === w ? 'on' : ''}" data-a="aw" data-v="${w}">${esc(c.p[w][0])}, ${esc(c.p[w][1].toLowerCase())}</button>`).join('')}<h2>Қандай қилган?</h2>${c.how[0].map((h, j) => `<button class="rd ${Y === j ? 'on' : ''}" data-a="ay" data-v="${j}">${esc(h)}</button>`).join('')}<button class="go" data-a="fin" ${W && Y != null ? '' : 'disabled'}>Хулоса чиқариш</button>`);
let W = null, Y = null;
document.addEventListener('click', e => {
  if (e.target === $('#sh')) return shut(); const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, x = b.dataset.v, c = v.i != null && ALL()[v.i], s = c && st(c); buzz();
  if (a === 'home') { v = { p: 'home' }; sel = []; paint(); scrollTo(0, 0); } if (a === 'case') { v = { p: 'room', i: +x }; paint(); scrollTo(0, 0); } if (a === 'room') { v = { p: 'room', i: v.i }; paint(); scrollTo(0, 0); }
  if (a === 'chat') { v = { p: 'chat', i: v.i, w: x }; paint(1); }
  if (a === 'pin' && !s.end) { sel = sel.includes(x) ? sel.filter(k => k !== x) : [...sel.slice(-1), x]; const y = scrollY; paint(); scrollTo(0, y); }
  if (a === 'clr') { sel = []; const y = scrollY; paint(); scrollTo(0, y); }
  if (a === 'ask') { s.a[v.w + '.' + x] = now(); save(); paint(1); plan(1); }
  if (a === 'face') { const k = c.x.findIndex(z => sel.includes(z[0]) && sel.includes(z[1])); sel = []; if (k < 0) { s.miss++; save(); paint(); ban('Бу ерда зиддият йўқ', 'Иккала гап ҳам рост бўлиши мумкин.'); } else if (s.x[k]) { paint(); ban('Буни аввал топгансиз'); } else { s.x[k] = now(); save(); v = { p: 'chat', i: v.i, w: c.x[k][2] }; paint(1); ban(c.x[k][5] ? 'Асосий зиддият топилди' : 'Зиддият топилди', c.x[k][4]); setTimeout(() => paint(1), 4200); } }
  if (a === 'acc') { W = Y = null; accuse(c, W, Y); } if (a === 'aw') { W = x; accuse(c, W, Y); } if (a === 'ay') { Y = +x; accuse(c, W, Y); }
  if (a === 'fin') { s.acc++; if (W === c.w && Y === c.how[1]) { s.end = Math.max(1, 3 - (s.acc - 1) - (s.miss > 5 ? 1 : 0) - (got(c) < main(c).length ? 1 : 0)); save(); sheet(`<h2>Иш очилди</h2>${stars(s.end)}<p>${esc(c.end)}</p><button class="go" data-a="ok">Ишни ёпиш</button>`); paint(); plan(); buzz([40, 60, 120]); } else { save(); if (s.acc >= 3) { s.end = 1; save(); sheet(`<h2>Айбдор: ${esc(c.p[c.w][0])}</h2><p>${esc(c.end)}</p><button class="go" data-a="ok">Ёпиш</button>`); paint(); plan(); } else sheet(`<h2>${W === c.w ? 'Одам тўғри, усули бошқа' : 'Далиллар мос келмаяпти'}</h2><p>${W === c.w ? 'У буни қандай қилганини яна ўйланг.' : `${esc(c.p[W][0])}нинг гаплари текширувдан ўтди.`} Яна ${3 - s.acc} уриниш қолди.</p><button class="go" data-a="ok">Далилларга қайтиш</button>`); } }
  if (a === 'ok') { shut(); scrollTo(0, 0); }
  if (a === 'how') sheet('<h2>Қандай ўйналади</h2><p>Одамлар сизга ҳақиқий вақтда ёзади: бири ҳозир, бири эртага эрталаб. Савол берсангиз, жавоби ҳам дарров келмайди.</p><p>Кимдир ёлғон гапиряпти. Бир-бирига зид икки гапни босиб белгиланг ва «Зиддият бор» тугмасини босинг.</p><p>Асосий зиддиятлар топилгач, айбдорни айтасиз. Учта уриниш бор, бекорга айбласангиз юлдуз камаяди.</p><button class="go" data-a="ok">Тушунарли</button>');
});
function plan(ask) { const A = [], n = cur(), all = ALL(); [n].forEach(i => { const c = all[i], s = st(c); if (s.end) return; msgs(i).filter(m => m.t > now() && !m.me).forEach(m => A.push([m.t, c.p[m.w][0], m.x])); A.push([dl(i) - 5 * H, c.n, 'Муддат бугун 21:00 да тугайди. Айбдор ким?']); }); for (let i = n + 1; i < Math.min(all.length, n + 4); i++) A.push([opens(i), `Янги иш: ${all[i].n}`, all[i].in]); G.A = A; notify(A, ask, 'Хабарлар'); }
async function more() { try { const r = await fetch(SRC, { cache: 'no-store' }); if (!r.ok) return; const j = await r.json(); const L = (j.cases || []).filter(okCase); if (L.length > S.xt.length) { S.xt = L; save(); plan(); if (v.p === 'home') paint(); } } catch (e) { } }
back(() => { if (sel.length) { sel = []; paint(); return 1; } if (v.p === 'chat') { v = { p: 'room', i: v.i }; paint(); return 1; } if (v.p === 'room') { v = { p: 'home' }; paint(); return 1; } });
setInterval(() => { if (sig() !== sg && !open()) { const y = scrollY, nb = innerHeight + y > document.body.scrollHeight - 160; if (v.p !== 'home') { const m = vis(v.i).at(-1); if (m && !m.me && v.w !== m.w) ban(ALL()[v.i].p[m.w][0], esc(m.x)); } paint(nb); if (!nb) scrollTo(0, y); } }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { paint(); more(); plan(); } });
window.G = { S, BASE, add: ms => { addOff(ms); paint(); }, opens, tm, now }; save(); paint(); more(); setTimeout(() => plan(1), 2500);
