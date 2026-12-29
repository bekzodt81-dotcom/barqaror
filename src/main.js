import { N } from './news.js';
import { LIVE } from './live.js';
import { Q, GU, MORE } from './guests.js';
import { year, onDay } from './wiki.js';
const H = 36e5, D = 864e5, KEY = 'tarix.v1', $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const qs = new URLSearchParams(location.search); let OFF = qs.get('t') ? +new Date(qs.get('t')) - Date.now() : 0; const now = () => Date.now() + OFF;
const Cap = window.Capacitor, native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform()), plug = n => native ? (Cap.Plugins[n] || (Cap.registerPlugin && Cap.registerPlugin(n))) : null;
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p || 12); } catch (e) { } };
const MN = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'], WD = ['якшанба', 'душанба', 'сешанба', 'чоршанба', 'пайшанба', 'жума', 'шанба'];
const p2 = n => String(n).padStart(2, '0'), hm = t => new Date(t).toTimeString().slice(0, 5), dm = t => `${new Date(t).getDate()} ${MN[new Date(t).getMonth()]}`, dk = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const mid = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d; }, at = (t, m) => { const d = new Date(t); d.setHours(0, m, 0, 0); return +d; }, addD = (t, n) => { const d = new Date(t); d.setDate(d.getDate() + n); return +d; };
const left = ms => { const s = Math.max(0, Math.ceil(ms / 1e3)), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60; return d ? `${d} кун ${h} соат` : h ? `${h} соат ${m} дақиқа` : m ? `${m} дақиқа ${s % 60} сония` : `${s} сония`; };
let S; try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
S = S || { t0: now(), seed: Math.floor(Math.random() * 1e9), nh: 8, gh: 21, quiet: 1, live: {}, v: {}, tab: 'n' };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }; save();
let W; try { W = JSON.parse(localStorage.getItem(KEY + 'w')); } catch (e) { } W = W || { y: {}, d: {} };
const saveW = () => { try { const k = Object.keys(W.d); while (k.length > 40) delete W.d[k.shift()]; localStorage.setItem(KEY + 'w', JSON.stringify(W)); } catch (e) { } };

/* ---------- Газета ---------- */
let ed = 0, busy = '', fail = '';
const past = t => { const d = new Date(t), y = d.getFullYear() - 100, m = d.getMonth(), g = d.getDate(); return { y, m, g, k: `${y}-${p2(m + 1)}-${p2(g)}`, md: `${p2(m + 1)}-${p2(g)}`, w: WD[new Date(y, m, g).getDay()], d: new Date(y, m, g, 12) }; };
const AL = [[1879, 3, 14, 'Альберт Эйнштейн', 'Берлинда яшайди, бутун дунёга машҳур.'], [1856, 7, 10, 'Никола Тесла', 'Нью-Йоркдаги меҳмонхонада яшайди.'], [1867, 11, 7, 'Мария Кюри', 'Парижда радий институтида ишлайди.'], [1894, 4, 10, 'Абдулла Қодирий', '«Ўткан кунлар» муаллифи.'], [1903, 5, 10, 'Ғафур Ғулом', 'Тошкентда яшайди, ёш қалам соҳиби.'], [1905, 1, 10, 'Ойбек', 'Биринчи шеърлари босилган ёш шоир.'], [1901, 12, 5, 'Уолт Дисней', 'Микки Маус ҳали ўйлаб топилмаган.'], [1889, 4, 16, 'Чарли Чаплин', 'Овозсиз кино юлдузи.'], [1869, 10, 2, 'Маҳатма Ганди', 'Ҳиндистонда халқ ўртасида.'], [1847, 2, 11, 'Томас Эдисон', 'Кекса ихтирочи ҳамон ишда.'], [1926, 4, 21, 'Елизавета II', 'Қиролича бўлишини ҳеч ким билмайди.'], [1881, 8, 6, 'Александр Флеминг', 'Пенициллинни ҳали топмаган.'], [1899, 7, 21, 'Эрнест Хемингуэй', 'Ёзувчи, Парижда яшайди.'], [1907, 1, 12, 'Сергей Королёв', 'Самолётга қизиққан талаба. Кейин Гагаринни учиради.']];
const age = (a, p) => p.y - a[0] - ((p.m + 1) * 100 + p.g < a[1] * 100 + a[2] ? 1 : 0);
const moon = d => { const a = ((d - Date.UTC(2000, 0, 6, 18, 14)) / D % 29.530588 + 29.530588) % 29.530588, i = Math.round(a / 29.530588 * 8) % 8; return [['янги ой', 'ўсувчи ҳилол', 'биринчи чорак', 'тўлиб бораётган ой', 'тўлин ой', 'кичрайиб бораётган ой', 'охирги чорак', 'сўнувчи ҳилол'][i], a / 29.530588]; };
const moonSvg = f => { const r = 17, c = Math.cos(f * 2 * Math.PI), x = Math.abs(c) * r, wax = f < .5; const lit = `M20 ${20 - r}A${r} ${r} 0 0 ${wax ? 1 : 0} 20 ${20 + r}A${x} ${r} 0 0 ${(c > 0) === wax ? 0 : 1} 20 ${20 - r}`; return `<svg viewBox="0 0 40 40" width="44" aria-hidden="true"><circle cx="20" cy="20" r="${r}" fill="#1b1a18"/><path d="${lit}" fill="#e9e8e2"/><circle cx="20" cy="20" r="${r}" fill="none" stroke="#1b1a18"/></svg>`; };
const items = p => ({ uz: N[p.k] || [], ru: (W.y[p.y] || {})[p.md] || [] });
async function pull(p) {
  const id = p.k; if (busy === id) return; const needY = !W.y[p.y], needD = !W.d[p.md]; if (!needY && !needD) return; busy = id; fail = '';
  const r = await Promise.allSettled([needY ? year(p.y).then(o => { W.y = { ...W.y, [p.y]: o }; for (const k in W.y) if (Math.abs(k - p.y) > 1) delete W.y[k]; }) : 0, needD ? onDay(p.m + 1, p.g).then(a => { const s = Math.max(1, Math.floor(a.length / 7)); W.d[p.md] = a.filter(e => e[0] !== p.y).filter((e, i) => i % s === 0).slice(0, 8); }) : 0]);
  saveW(); if (busy === id) busy = ''; if (r.some(x => x.status === 'rejected')) fail = id; if (S.tab === 'n') paint();
}
function pNews() {
  const t = addD(mid(now()), ed) + 12 * H, p = past(t), { uz, ru } = items(p), old = W.d[p.md] || [], [mn, mf] = moon(p.d), no = Math.floor((mid(t) - mid(S.t0)) / D) + 1;
  const [a, ...rest] = uz, doy = Math.floor(t / D), al = [0, 1, 2].map(i => AL[(doy * 3 + i) % AL.length]).filter(x => age(x, p) >= 0 && age(x, p) < 85);
  const first = S.tab === 'n' && !uz.length ? ru[0] : null, ruR = first ? ru.slice(1) : ru;
  return `<article class="np"><header class="mh"><div class="ear"><span>${no > 0 ? `${no}-сон` : 'архив'}</span><span>${p.y} йил</span></div><h1>Тарих</h1><div class="dl"><button data-a="ed" data-v="${ed - 1}" aria-label="Олдинги кун" ${ed <= -30 ? 'disabled' : ''}>‹</button><b>${p.w}, ${p.g} ${MN[p.m]} ${p.y}</b><button data-a="ed" data-v="${ed + 1}" aria-label="Кейинги кун" ${ed >= 0 ? 'disabled' : ''}>›</button></div></header>
  ${a ? `<section class="lead"><h2>${esc(a[0])}</h2><p>${esc(a[1])}</p></section>` : first ? `<section class="lead ru" lang="ru"><p>${esc(first)}</p></section>` : ''}
  ${rest.length ? `<div class="cols">${rest.map(x => `<section><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></section>`).join('')}</div>` : ''}
  ${ruR.length ? `<section class="wire"><h4>Телеграф лентаси <small>рус тилида</small></h4>${ruR.map(x => `<p lang="ru">${esc(x)}</p>`).join('')}</section>` : ''}
  ${!uz.length && !ru.length ? `<section class="lead"><h2>${W.y[p.y] ? 'Бу кун сокин ўтган' : busy === p.k ? 'Телеграф ишлаяпти…' : 'Телеграф жим'}</h2><p>${W.y[p.y] ? 'Йилноманинг шу санасида ёзув йўқ. Пастда шу куни бошқа йилларда нима бўлганини ўқинг.' : busy === p.k ? 'Юз йил олдинги хабарлар келяпти.' : 'Хабарларни олиш учун интернет керак. Бир марта уланса, бутун йил сақланиб қолади.'}</p></section>` : ''}
  ${fail === p.k ? `<button class="bt" data-a="pull">Хабарларни қайта сўраш</button>` : ''}
  <div class="cols two"><section><h4>Осмон</h4><div class="mo">${moonSvg(mf)}<p>Ўша кеча: ${mn}.</p></div></section><section><h4>Улар бугун</h4>${al.map(x => `<p><b>${x[3]}</b>, ${age(x, p) ? age(x, p) + ' ёш' : 'ҳали чақалоқ'}. ${x[4]}</p>`).join('')}</section></div>
  ${old.length ? `<section class="oth"><h4>${p.g} ${MN[p.m]}, бошқа йилларда <small>рус тилида</small></h4>${old.map(x => `<div><b>${x[0] < 0 ? 'м.а. ' + -x[0] : x[0]}</b><p lang="ru">${esc(x[1])}</p></div>`).join('')}</section>` : ''}
  <footer>Манба: Википедия, CC BY-SA 4.0. Ўзбекча хабарлар шу асосда қайта ёзилган.</footer></article>`;
}

/* ---------- Жонли эфир ---------- */
const AT = { ist: 8 * 60, tit: 9 * 60 + 12, apo: 17 * 60 + 32 }; let lv = null;
const nextAt = (t, m) => { const x = at(t, m); return x > t ? x : at(addD(t, 1), m); };
const st = k => { const L = LIVE[k], t = S.live[k]; if (!t) return null; const m = (now() - t) / 6e4, dn = L.e.filter(e => e[0] <= m).length; return { m, dn, t, nx: L.e[dn], end: dn === L.e.length }; };
const art = { // f: 0..1 ёки дақиқа
  apo(m) { const g = m / 60 - 1, onM = g >= 102.76 && g < 124.37, f = g < 2.8 ? 0 : g < 75.8 ? Math.pow((g - 2.8) / 73, .62) : g < 135.4 ? 1 : g < 195.3 ? 1 - Math.pow((g - 135.4) / 59.9, 1.5) : 0, back = g > 135.4, bx = u => 62 + 226 * u, by = u => 80 + (back ? 1 : -1) * 34 * Math.sin(Math.PI * u) , x = bx(f), y = by(f); const pa = s => 'M' + Array.from({ length: 31 }, (_, i) => `${(62 + 226 * i / 30).toFixed(1)} ${(80 + s * 34 * Math.sin(Math.PI * i / 30)).toFixed(1)}`).join('L'); return `<svg viewBox="0 0 340 160" role="img" aria-label="Кеманинг Ер ва Ой орасидаги ўрни"><rect width="340" height="160" fill="#15181d"/>${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * i * 37 + i * 91) % 340}" cy="${(i * i * 13 + i * 47) % 160}" r="${i % 4 ? .6 : 1.1}" fill="#cfd3d8"/>`).join('')}<path d="${pa(-1)}${pa(1)}" fill="none" stroke="#77808c" stroke-dasharray="2 4"/><circle cx="36" cy="80" r="26" fill="#3f6f9e"/><path d="M22 66q10-8 18 0t-4 14-14 4zM40 88q10-3 12 4t-9 8z" fill="#7f9a64"/><circle cx="304" cy="80" r="15" fill="#c9c7c0"/><circle cx="299" cy="76" r="3" fill="#aaa79f"/><circle cx="308" cy="86" r="2.200" fill="#aaa79f"/>${onM ? '<path d="M304 65v-9h7" stroke="#e9493c" stroke-width="2" fill="none"/>' : ''}<circle cx="${x}" cy="${y}" r="9" fill="#e9493c55"/><circle cx="${x}" cy="${y}" r="3.500" fill="#fff"/></svg>`; },
  tit(m) { const h = m + 552, hit = 1420, a = h < hit ? 0 : Math.min(1, (h - hit) / 160), sunk = h >= hit + 160, ang = a < .9 ? a * 11 : 10 + (a - .9) * 260, dy = a * 26; const w = Array.from({ length: 22 }, (_, i) => `<rect x="${72 + i * 8}" y="82" width="3.500" height="3" fill="${a > .97 ? '#333b44' : '#f0c768'}"/>`).join(''); const bg = h >= 1140 && h < 1740; return `<svg viewBox="0 0 340 160" role="img" aria-label="«Титаник»нинг ҳозирги ҳолати"><rect width="340" height="160" fill="${bg ? '#101a26' : '#8fa9b5'}"/>${bg ? Array.from({ length: 34 }, (_, i) => `<circle cx="${i * 83 % 340}" cy="${i * 37 % 92}" r=".9" fill="#dfe6ea"/>`).join('') : ''}${h > 1405 ? '<path d="M8 104l12-34 9 10 8-22 14 26 10 20z" fill="#cfdde2"/>' : ''}${sunk ? (h > 1660 ? '<g fill="#c9543f"><path d="M230 98h70l-8 9h-54z"/><path d="M256 84h9v14h-9z"/></g>' : '<g fill="#d9c9a8"><path d="M120 101h16l-3 5h-10zM170 100h16l-3 5h-10zM214 102h16l-3 5h-10z"/></g>') : `<g transform="translate(0 ${dy}) rotate(${-ang} 100 98)"><path d="M58 88h214l-10 22H72z" fill="${bg ? '#4a4f59' : '#1c1d20'}"/><path d="M76 78h170v11H70z" fill="#ece6d6"/>${w}<g fill="#c98a3c"><path d="M100 54h12l2 24h-14zM134 54h12l2 24h-14zM168 54h12l2 24h-14zM202 54h12l2 24h-14z"/></g><path d="M100 54h12v6h-12zM134 54h12v6h-12zM168 54h12v6h-12zM202 54h12v6h-12z" fill="#1c1d20"/></g>`}<path d="M0 104q17-5 34 0t34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0 34 0v56H0z" fill="${bg ? '#0a2233' : '#4c7285'}"/></svg>`; },
  ist(m) { const day = m / 1440 + 5.33, dmg = Math.min(1, Math.max(0, (day - 12) / 46)), fell = day > 59.2, ch = day >= 22.2; return `<svg viewBox="0 0 340 190" role="img" aria-label="Қамал харитаси"><rect width="340" height="190" fill="#7f9ea6"/><path d="M0 0h146q-4 34-20 60L97 156 92 190H0z" fill="#cbbd94"/><path d="M150 0h190v40q-50 6-84 34l-34 4q-30-34-84-24z" fill="#cbbd94"/><path d="M128 62q50-10 88 24 26 24 18 48-60 26-136 20z" fill="${fell ? '#b5604f' : '#efe6c9'}" stroke="#4b4231" stroke-width="2"/>${Array.from({ length: 11 }, (_, i) => { const u = i / 10, x = 128 - 30 * u, y = 62 + 92 * u, w = 1 - Math.max(0, 1 - Math.abs(u - .55) * 3) * dmg; return `<rect x="${x - 6}" y="${y - 5 * w}" width="${11 * w}" height="${10 * w}" fill="#4b4231"/>`; }).join('')}<path d="M222 82q14-6 24-8" stroke="#2c2a26" stroke-width="2.500" stroke-dasharray="3 2" fill="none"/>${[[60, 60], [44, 84], [66, 100], [36, 116], [58, 134], [72, 80]].map(([x, y]) => `<path d="M${x - 8} ${y + 6}l8-13 8 13z" fill="#a3231c"/>`).join('')}${[[268, 116], [286, 98], [296, 128]].concat(ch ? [[176, 60], [196, 66], [160, 57]] : []).map(([x, y]) => `<path d="M${x - 9} ${y}h18l-4 5h-10zM${x} ${y - 10}v9h6z" fill="#a3231c"/>`).join('')}${day >= 22 && day < 24 ? '<path d="M262 70q-40-46-84-16" stroke="#a3231c" stroke-width="2" stroke-dasharray="4 3" fill="none"/>' : ''}<g font-family="Lit" font-size="11" fill="#2c2a26"><text x="132" y="112" font-weight="700">${fell ? 'Фатҳ этилди' : 'Қустантиния'}</text><text x="240" y="24">Галата</text><text x="10" y="180">Султон лагери</text><text x="222" y="180">Мармара денгизи</text></g><circle cx="227" cy="122" r="3.500" fill="#4b4231"/></svg>`; }
};
function pLive() {
  if (!lv) return `<div class="pg"><h1>Жонли тарих</h1><p class="in">Воқеани бошланг. У ўзининг ҳақиқий тезлигида ўтади, муҳим лаҳзада хабар келади.</p>${Object.keys(LIVE).map(k => { const L = LIVE[k], s = st(k); return `<button class="tk" data-a="lv" data-v="${k}">${art[k](s && s.m > 0 ? s.m : k === 'apo' ? 1500 : k === 'tit' ? 700 : 9000)}<span><b>${L.n}</b><small>${L.y}. Давомийлиги ${L.w}.</small><em class="${s && !s.end && s.m >= 0 ? 'on' : ''}">${!s ? 'Бошлаш мумкин' : s.m < 0 ? `${left(-s.m * 6e4)}дан кейин бошланади` : s.end ? 'Тугади, ўқиш мумкин' : `Ҳозир кетяпти: ${s.dn} хабар`}</em></span></button>`; }).join('')}</div>`;
  const L = LIVE[lv], s = st(lv), m = s ? s.m : -1;
  return `<div class="pg"><button class="bk" data-a="lv" data-v="">‹ Барча воқеалар</button><h1>${L.n}</h1><p class="in">${L.d}</p>${s && m >= 0 ? `<div class="ar">${art[lv](m)}</div>` : ''}
  ${!s ? `<button class="bt pr" data-a="go" data-v="1">Аниқ соатида бошлаш<small>${dm(nextAt(now(), AT[lv]))}, ${hm(nextAt(now(), AT[lv]))}. Кундузги воқеа кундуз, тунгиси тунда ўтади.</small></button><button class="bt" data-a="go" data-v="0">Ҳозироқ бошлаш</button>` : m < 0 ? `<div class="cd"><small>Бошланишигача</small><b data-c="${s.t}">${left(s.t - now())}</b></div>` : s.end ? `<div class="cd"><b>Якунланди</b><small>${L.src}</small></div>` : `<div class="cd"><small>Кейинги телеграммагача</small><b data-c="${s.t + s.nx[0] * 6e4}">${left(s.t + s.nx[0] * 6e4 - now())}</b></div>`}
  ${s && m >= 0 ? `<ol class="tp">${L.e.slice(0, s.dn).reverse().map((e, i) => `<li class="${e[3] ? 'k' : ''}${!i && !s.end ? ' nw' : ''}"><time>${e[1]}</time><p>${e[2]}</p></li>`).join('')}</ol>` : ''}
  ${s ? `<button class="bt" data-a="stop">${s.end ? 'Бошидан кўриш' : 'Тўхтатиш'}</button>` : ''}<p class="src">Манба: ${L.src}</p></div>`;
}

/* ---------- Сирли меҳмон ---------- */
const ORD = (() => { let r = S.seed; const o = GU.map((_, i) => i), rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1));[o[i], o[j]] = [o[j], o[i]]; } return o; })();
let qf = '', typ = 0;
/* 0-ташриф ўрнатилган заҳоти, n-ташриф n-1-куннинг оқшомида */
const slot = n => { if (!n) return S.t0; const b = at(addD(mid(S.t0), n - 1), S.gh * 60); return b; };
const firstEv = () => slot(1) >= S.t0 + 2 * H ? 0 : 1; // биринчи оқшом жуда яқин бўлса, эртага
const visAt = n => n ? slot(n + firstEv()) : S.t0;
function vis() { const t = now(); let n = 0; const days = Math.floor((mid(t) - mid(S.t0)) / D) + 2; for (let i = 0; i <= days; i++) if (visAt(i) <= t) n = i; const a = visAt(n); return { n, a, on: t >= a && t < a + H, end: a + H, nx: visAt(n + 1) }; }
const gst = n => GU[ORD[n % ORD.length]], V = n => S.v[n] = S.v[n] || { q: [], g: [], r: 0 };
const score = v => Math.max(1, 10 - v.q.length - 2 * v.g.length);
const fig = (o, w) => `<svg class="fig" viewBox="0 0 340 250" role="img" aria-label="${o ? 'Стулда ўтирган меҳмон сояси' : 'Бўш стул'}"><defs><radialGradient id="lg" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#d59a4a"/><stop offset=".4" stop-color="#7c4a2a"/><stop offset="1" stop-color="#211a1d"/></radialGradient></defs><rect width="340" height="250" fill="url(#lg)"/><path d="M0 206h340v44H0z" fill="#171215"/><path d="M118 96q0-12 12-12h80q12 0 12 12v76h-104z" fill="#120d10"/><path d="M106 168h128v14H106zM112 182h9v44h-9zM219 182h9v44h-9z" fill="#120d10"/>${o ? `<g fill="#070507"><circle cx="170" cy="${w ? 70 : 72}" r="25"/><path d="M118 176q0-70 52-74 52 4 52 74l12 34h-128z"/></g>` : ''}<path d="M268 206h34v-4h-14v-36h-6v36h-14z" fill="#8f7040"/><path d="M285 166q-9-9 0-24 9 15 0 24z" fill="#ffe0a0" class="fl"/></svg>`;
function pGuest() {
  const t = vis(), v = V(t.n), g = gst(t.n), done = v.w || v.g.length >= 3, met = Object.keys(S.v).filter(n => S.v[n].w || S.v[n].g.length >= 3 || +n < t.n || !t.on);
  const all = [...GU.map(x => x.n), ...MORE].sort((a, b) => a.localeCompare(b, 'uz')), f = qf.trim().toLowerCase(), hit = f.length ? all.filter(x => x.toLowerCase().includes(f) && !v.g.includes(x)).slice(0, 6) : [];
  const pts = Object.values(S.v).reduce((a, x) => a + (x.p || 0), 0), won = Object.values(S.v).filter(x => x.w).length;
  const reveal = (ok, x) => `<div class="rv"><small>${ok ? 'Топдингиз!' : 'Бу меҳмон'}</small><h2>${x.n}</h2><p>${x.b}</p>${ok ? `<p>${v.p} балл, ${v.q.length} савол билан.</p>` : ''}</div>`;
  let b;
  if (t.on && !done) b = `<div class="cd"><small>Меҳмон кетишига</small><b data-c="${t.end}">${left(t.end - now())}</b></div>
    <div class="dg">${v.q.length ? v.q.map((i, j) => `<p class="q">${Q[i]}</p>${typ && j === v.q.length - 1 ? '<p class="an ty">Ўйлаяпти…</p>' : `<p class="an">${esc(g.a[i])}</p>`}`).join('') : '<p class="an">Хайрли оқшом. Исмимни айтмайман. Сўранг, жавоб бераман.</p>'}</div>
    <h3>${v.q.length < 6 ? `Савол беринг, яна ${6 - v.q.length} та қолди` : 'Саволлар тугади'}</h3>${v.q.length < 6 ? `<div class="qs">${Q.map((q, i) => v.q.includes(i) ? '' : `<button data-a="ask" data-v="${i}" ${typ ? 'disabled' : ''}>${q}</button>`).join('')}</div>` : ''}
    <h3>Ким бу? <small>${3 - v.g.length} уриниш, ҳозир ${score(v)} балл</small></h3>${v.g.length ? `<p class="no">Эмас: ${v.g.join(', ')}</p>` : ''}<input id="gi" value="${esc(qf)}" placeholder="Исмини ёзинг" autocomplete="off" aria-label="Меҳмоннинг исми"><div class="hs" id="hs">${hit.map(x => `<button data-a="gs" data-v="${esc(x)}">${x}</button>`).join('')}</div>`;
  else b = `${done ? reveal(v.w, g) : reveal(0, g) + '<p class="in">У бир соат кутди ва кетди.</p>'}<div class="cd"><small>Кейинги меҳмон</small><b data-c="${t.nx}">${left(t.nx - now())}</b><small>${dm(t.nx)}, соат ${hm(t.nx)}</small></div>`;
  return `<div class="pg gs">${fig(t.on, v.q.length % 2)}<h1>${t.on ? 'Меҳмон шу ерда' : 'Стул бўш'}</h1>${b}
  <h3>Меҳмонлар дафтари <small>${won} та топилди, ${pts} балл</small></h3>${met.length ? `<ul class="al">${met.reverse().map(n => { const x = gst(+n), y = S.v[n]; return `<li><b>${x.n}</b><span>${y.w ? y.p + ' балл' : 'топилмади'}</span></li>`; }).join('')}</ul>` : '<p class="in">Ҳозирча бўш. Биринчи исмни сиз ёзасиз.</p>'}
  <button class="bt" data-a="set">Соатларни созлаш</button></div>`;
}

/* ---------- Умумий ---------- */
let sig = '';
function paint() { const y = scrollY; document.body.className = S.tab === 'g' ? 'dk' : ''; $('#app').innerHTML = { n: pNews, l: pLive, g: pGuest }[S.tab](); const t = vis(), lo = Object.keys(LIVE).some(k => { const s = st(k); return s && s.m >= 0 && !s.end; });
  $('#nav').innerHTML = [['n', 'Газета'], ['l', 'Жонли', lo], ['g', 'Меҳмон', t.on && !V(t.n).w && V(t.n).g.length < 3]].map(([k, n, d]) => `<button data-a="tab" data-v="${k}" class="${S.tab === k ? 'on' : ''}" ${S.tab === k ? 'aria-current="page"' : ''}>${n}${d ? '<i></i>' : ''}</button>`).join(''); scrollTo(0, y); sig = mark(); }
const mark = () => [dk(now()), ...Object.keys(LIVE).map(k => { const s = st(k); return s ? s.dn + (s.m >= 0 ? 'a' : 'b') : ''; }), vis().n, vis().on].join();
function ban(a, b) { $('#ban').innerHTML = `<b>${a}</b>${b}`; $('#ban').classList.add('on'); clearTimeout(ban.t); ban.t = setTimeout(() => $('#ban').classList.remove('on'), 5200); buzz([20, 60, 20]); }
function sheet(h) { $('#sh').innerHTML = `<div role="dialog" aria-modal="true">${h}</div>`; $('#sh').classList.add('on'); } const shut = () => $('#sh').classList.remove('on');
const step = (k, n, v) => `<div class="sr"><span>${n}</span><button data-a="st" data-v="${k},-1" aria-label="Олдинроқ">−</button><b>${p2(v)}:00</b><button data-a="st" data-v="${k},1" aria-label="Кечроқ">+</button></div>`;
const settings = () => sheet(`<h2>Соатлар</h2>${step('nh', 'Газета келади', S.nh)}${step('gh', 'Меҳмон келади', S.gh)}<button class="sr" data-a="qt" aria-pressed="${!!S.quiet}"><span>Тунда безовта қилмаслик<small>23:00–07:00. «Титаник» бундан мустасно.</small></span><b>${S.quiet ? 'Ҳа' : 'Йўқ'}</b></button><button class="bt pr" data-a="ok">Тайёр</button>`);
document.addEventListener('click', e => {
  if (e.target === $('#sh')) return shut(); const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v; buzz();
  if (a === 'tab') { S.tab = v; lv = null; ed = 0; qf = ''; save(); paint(); scrollTo(0, 0); if (v === 'n') pull(past(now())); }
  if (a === 'ed') { ed = Math.max(-30, Math.min(0, +v)); paint(); scrollTo(0, 0); pull(past(addD(mid(now()), ed) + 12 * H)); }
  if (a === 'pull') { fail = ''; pull(past(addD(mid(now()), ed) + 12 * H)); paint(); }
  if (a === 'lv') { lv = v || null; paint(); scrollTo(0, 0); }
  if (a === 'go') { S.live[lv] = +v ? nextAt(now(), AT[lv]) : now(); save(); paint(); scrollTo(0, 0); notify(1); }
  if (a === 'stop') { const s = st(lv); if (s.end) { delete S.live[lv]; save(); paint(); scrollTo(0, 0); notify(); } else sheet(`<h2>Тўхтатайликми?</h2><p>Воқеа бошидан бошланади, ўтган вақт сақланмайди.</p><button class="bt pr" data-a="sy">Тўхтатиш</button><button class="bt" data-a="ok">Давом этсин</button>`); }
  if (a === 'sy') { delete S.live[lv]; save(); shut(); paint(); scrollTo(0, 0); notify(); }
  if (a === 'set') settings();
  if (a === 'st') { const [k, d] = v.split(','); const lim = k === 'nh' ? [5, 12] : [17, 22]; S[k] = Math.max(lim[0], Math.min(lim[1], S[k] + +d)); save(); settings(); }
  if (a === 'qt') { S.quiet = S.quiet ? 0 : 1; save(); settings(); }
  if (a === 'ok') { shut(); paint(); notify(); }
  if (a === 'ask') { const t = vis(), x = V(t.n); if (!t.on || typ || x.q.length >= 6 || x.q.includes(+v)) return; x.q.push(+v); save(); typ = 1; paint(); setTimeout(() => { typ = 0; if (S.tab === 'g') paint(); }, 1500); }
  if (a === 'gs') { const t = vis(), x = V(t.n), g = gst(t.n); if (!t.on || x.w || x.g.length >= 3) return; qf = ''; if (v === g.n) { x.p = score(x); x.w = 1; buzz([40, 50, 90]); } else { x.g.push(v); } save(); paint(); if (x.w || x.g.length >= 3) { scrollTo(0, 0); notify(1); } }
});
document.addEventListener('input', e => { if (e.target.id !== 'gi') return; qf = e.target.value; const d = document.createElement('div'); d.innerHTML = pGuest(); $('#hs').innerHTML = d.querySelector('#hs').innerHTML; });
let bz = 0; async function notify(ask) {
  const L = plug('LocalNotifications'); if (!L || bz) return; bz = 1; try {
    let p = await L.checkPermissions(); if (p.display !== 'granted') { if (!ask) return; p = await L.requestPermissions(); if (p.display !== 'granted') return; }
    await L.createChannel({ id: 'tarix', name: 'Тарих', importance: 4, vibration: true }).catch(() => { }); const q = await L.getPending(); if (q.notifications.length) await L.cancel({ notifications: q.notifications.map(n => ({ id: n.id })) });
    const A = []; for (const x of plan()) A.push({ id: A.length + 1, title: x[1], body: x[2], channelId: 'tarix', schedule: { at: new Date(x[0]), allowWhileIdle: true } }); if (A.length) await L.schedule({ notifications: A });
  } catch (e) { console.warn(e); } finally { bz = 0; }
}
function plan() { const A = [], t = now(), night = x => { const h = new Date(x).getHours(); return S.quiet && (h >= 23 || h < 7); };
  for (const k in LIVE) { const s = S.live[k]; if (s) LIVE[k].e.forEach(e => { const x = s + e[0] * 6e4; if (e[3] && x > t + 3e4 && (k === 'tit' || !night(x))) A.push([x, LIVE[k].n + ', ' + e[1], e[2]]); }); }
  for (let i = 0; i < 14; i++) { const x = at(addD(mid(t), i), S.nh * 60); if (x > t) { const n = N[past(x).k]; A.push([x, 'Юз йил олдинги газета', n ? n[0][0] : `${past(x).g} ${MN[past(x).m]} ${past(x).y} сони келди`]); } }
  const v = vis(); for (let i = 1; i < 14; i++) { const x = visAt(v.n + i); if (x > t) A.push([x, 'Меҳмон келди', 'Бир соат ўтиради. Ким эканини топинг.']); }
  return A.sort((a, b) => a[0] - b[0]).slice(0, 60); }
function tick() { document.querySelectorAll('[data-c]').forEach(x => { x.textContent = left(+x.dataset.c - now()); }); if (mark() !== sig) { const o = sig.split(','), n = mark().split(','), ks = Object.keys(LIVE); ks.forEach((k, i) => { if (o[i + 1] !== n[i + 1]) { const s = st(k); if (s && s.m >= 0 && s.dn) { const e = LIVE[k].e[s.dn - 1]; ban(`${LIVE[k].n}, ${e[1]}`, e[2]); } } }); if (!(document.activeElement && document.activeElement.id === 'gi') || o.at(-1) !== n.at(-1)) paint(); else sig = mark(); } }
setInterval(tick, 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { tick(); if (S.tab === 'n') pull(past(now())); notify(); } });
const ap = plug('App'); if (ap) ap.addListener('backButton', () => { if ($('#sh').classList.contains('on')) shut(); else if (lv) { lv = null; paint(); } else if (S.tab !== 'n') { S.tab = 'n'; paint(); } else ap.minimizeApp(); });
paint(); pull(past(now())); setTimeout(() => notify(1), 2500);
window.G = { S, W, plan, vis, gst, add: ms => { OFF += ms; tick(); }, paint };
