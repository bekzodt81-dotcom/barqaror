import { $, H, D, esc, now, addOff, plug, native, buzz, load, store, mix, sheet, shut, ban, notify, back, p2, left, hm, dayN } from './kit.js';
import { DAYS, WHO } from './story.js';
const KEY = 'london.v1', S = load(KEY, { t0: now(), day: 0, sc: 0, last: '', cash: 80, p: {}, name: '', sp: 0 }), save = () => store(KEY, S);
const OPEN = [7, 11, 15], PART = ['Эрталаб', 'Кундуз', 'Кечқурун'], IV = [1, 3, 7, 16, 35];
/* Лондон вақти: ёзги/қишки вақтни ҳам ҳисобга олади */
const F = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
const lon = t => { const o = {}; F.formatToParts(new Date(t)).forEach(p => o[p.type] = p.value); return { k: `${o.year}-${o.month}-${o.day}`, h: +o.hour % 24, m: +o.minute }; };
const nextOpen = i => { const L = lon(now()); const d = S.last === L.k && i === 0 ? 1 : 0; let m = (OPEN[i] - L.h) * 60 - L.m + d * 1440; if (i === 0 && !d && m < 0) m = 0; return now() - now() % 6e4 + m * 6e4; };
const ready = () => { if (S.day >= DAYS.length) return false; if (S.day === 0 && S.sc === 0) return true; const L = lon(now()); if (S.sc === 0 && S.last === L.k) return false; return L.h >= OPEN[S.sc]; };
const fix = s => S.name ? s.replace(/Bekhzod/g, S.name).replace(/Бекзод/g, S.uz || S.name) : s;
const due = () => Object.keys(S.p).filter(k => S.p[k].d <= now()).sort((a, b) => S.p[a].d - S.p[b].d).slice(0, 10);
const line = k => { const [d, s, l] = k.split('.').map(Number); return DAYS[d][1][s].x[l]; };

/* овоз */
let wx = null, hideTr = () => S.day >= 3;
async function say(t, slow) { t = fix(t); const T = plug('TextToSpeech'); try { if (T) { await T.stop().catch(() => { }); await T.speak({ text: t, lang: 'en-GB', rate: slow ? .55 : .85, category: 'playback' }); } else if (window.speechSynthesis) { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'en-GB'; u.rate = slow ? .55 : .85; speechSynthesis.speak(u); } } catch (e) { if (T) ban('Овоз чиқмади', 'Телефон созламаларидан инглизча «Text-to-speech» овозини юклаб олинг.'); } }
const words = s => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
export const match = (a, b) => { const w = words(a), h = words(b); let j = 0; return w.map(x => { const i = h.indexOf(x, j); if (i >= 0 && i - j < 4) { j = i + 1; return 1; } return 0; }); };
async function listen(t) { const R = plug('SpeechRecognition'); if (!R) return null; const a = await R.available(); if (!a.available) return null; const p = await R.requestPermissions(); if (p.speechRecognition !== 'granted') return null; const r = await R.start({ language: 'en-GB', maxResults: 5, prompt: t, partialResults: false, popup: true }); return (r && r.matches) || []; }

/* манзара */
const sky = h => h < 5 || h >= 21 ? ['#0e1a2b', '#1f3247'] : h < 8 ? ['#54708f', '#e2a883'] : h < 16 ? ['#8fb3c9', '#d5e0e2'] : h < 18 ? ['#5d6f8d', '#e09a72'] : ['#1c2c45', '#4c5574'];
function scene() {
  const L = lon(now()), [a, b] = sky(L.h), n = L.h >= 17 || L.h < 7, ha = (L.h % 12 + L.m / 60) * 30, ma = L.m * 6, rain = wx && wx.r;
  const house = (x, w, h, c) => `<path d="M${x} ${190 - h}h${w}v${h}h-${w}z" fill="${c}"/><path d="M${x - 2} ${190 - h}l${w / 2 + 2}-16 ${w / 2 + 2} 16z" fill="#2c3442"/>${[0, 1, 2].map(r => [0, 1].map(q => { const y = 190 - h + 12 + r * 26; return y < 168 ? `<rect x="${x + 8 + q * (w / 2 - 2)}" y="${y}" width="${w / 2 - 14}" height="15" fill="${n && (x + r * 3 + q) % 4 ? '#f5cf7c' : n ? '#2a3444' : '#e4edee'}"/>` : ''; }).join('')).join('')}`;
  return `<svg class="scn" viewBox="0 0 390 230" role="img" aria-label="Лондон, соат ${p2(L.h)}:${p2(L.m)}"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="390" height="230" fill="url(#sk)"/><g fill="#ffffff22"><path d="M20 60q14-16 34-6 16-14 30 6z"/><path d="M280 46q12-12 28-4 14-10 26 4z"/></g><path d="M0 150h30v-14h22v10h40v-20h10v24h170v-16h26v10h40v-22h12v22h40v80H0z" fill="${n ? '#17243a' : '#7f96a6'}"/>
  <path d="M176 190V78h46v112z" fill="#c9a86a"/><path d="M172 78h54v-6h-54zM172 34h54v-5h-54z" fill="#8d7140"/><path d="M174 34h50v40h-50z" fill="#b8955a"/><path d="M176 29l23-29 23 29z" fill="#3b4b55"/><circle cx="199" cy="54" r="17.500" fill="${n ? '#fff0c2' : '#f6f3e8'}" stroke="#3b4b55" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => `<path d="M199 38.500v3" stroke="#3b4b55" transform="rotate(${i * 30} 199 54)"/>`).join('')}<path d="M199 55v-10" stroke="#1d2b3a" stroke-width="2.600" stroke-linecap="round" transform="rotate(${ha} 199 54)"/><path d="M199 55V40.500" stroke="#1d2b3a" stroke-width="1.600" stroke-linecap="round" transform="rotate(${ma} 199 54)"/>${[0, 1, 2].map(i => `<path d="M${184 + i * 12} 88v88" stroke="#8d7140" stroke-width="3"/>`).join('')}
  ${house(-6, 58, 92, '#9b5a48')}${house(52, 56, 104, '#b97a5f')}${house(108, 58, 88, '#8a5145')}${house(232, 56, 98, '#a9644f')}${house(288, 58, 84, '#c08a6c')}${house(346, 56, 102, '#94533f')}<rect y="190" width="390" height="40" fill="#363d47"/><path d="M0 211h390" stroke="#c9c6b8" stroke-width="2" stroke-dasharray="18 14"/><g class="bus"><rect x="0" y="158" width="86" height="50" rx="6" fill="#c4121a"/><path d="M6 164h74v13H6zM6 183h54v13H6zM66 183h14v20H66z" fill="${n ? '#ffe2a0' : '#cfe0e6'}"/><circle cx="18" cy="209" r="7" fill="#15181d"/><circle cx="66" cy="209" r="7" fill="#15181d"/></g>${rain ? `<g class="rain" stroke="#dbe7ee99" stroke-width="1.500">${Array.from({ length: 46 }, (_, i) => `<path d="M${i * 61 % 390} ${i * 37 % 230}l-4 13"/>`).join('')}</g>` : ''}</svg>`;
}
/* суҳбат */
let v = null; // {m:'talk'|'rev', ...}
const stars = p => Object.values(S.p).filter(x => x.s >= p).length;
function home() {
  const L = lon(now()), d = DAYS[S.day], r = ready(), q = due(), end = !d;
  const sc = d && d[1][S.sc], w = sc && WHO[sc.who];
  return `<div class="top">${scene()}<div class="clk"><b>${p2(L.h)}:${p2(L.m)}</b><span>Лондонда${wx ? `, ${wx.t}°${wx.r ? ', ёмғир' : ''}` : ''}</span><em>£${S.cash}</em></div></div><main>
  ${end ? `<h1>Ўн кун ўтди</h1><p class="lead">Лондондаги биринчи ўн кунингиз тугади. Энди ибораларни такрорлаб, хотирага маҳкамланг.</p>` : `<h1>${S.day + 1}-кун. ${d[0]}</h1>
  <ol class="day">${d[1].map((s, i) => `<li class="${i < S.sc ? 'dn' : i === S.sc ? 'cu' : ''}"><span>${PART[i]}</span><b>${s.pl}</b><i>${i < S.sc ? 'бўлди' : i === S.sc && r ? 'ҳозир' : p2(OPEN[i]) + ':00'}</i></li>`).join('')}</ol>
  ${r ? `<button class="go" data-a="talk"><b>${sc.pl}га кириш</b><small>${sc.uz}</small></button>` : `<div class="wait"><b>${sc.pl}: ${left(nextOpen(S.sc) - now())}дан кейин</b><p>${L.h < 7 ? 'Лондон ухлаяпти.' : S.sc === 0 ? 'Бугунги кун тугади. Эртага тонгда учрашамиз.' : `${WHO[sc.who][0]} Лондон вақти билан ${OPEN[S.sc]}:00 да кутади.`} Сизда соат ${hm(nextOpen(S.sc))} бўлади.</p></div>`}`}
  <button class="rev" data-a="rev" ${q.length ? '' : 'disabled'}><b>Дафтар: ${q.length ? `${q.length} ибора такрор кутяпти` : 'ҳозирча такрор йўқ'}</b><small>${Object.keys(S.p).length} ибора ўрганилди, ${stars(3)} таси мустаҳкам, ${S.sp} марта овоз чиқариб айтилди</small></button>
  <button class="lk" data-a="book">Ҳамма ибораларим</button><button class="lk" data-a="name">Исмим: ${esc(fix('Бекзод'))}</button></main>`;
}
const face = who => { const c = WHO[who][1]; return `<svg class="fc" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="30" fill="${c}"/><text x="30" y="40" text-anchor="middle" font-size="28" font-weight="650" fill="#fff" font-family="Lit">${who[0]}</text></svg>`; };
const tr = (t, id) => !hideTr() || v.tr === id ? `<p class="uz">${fix(t)}</p>` : `<button class="trb" data-a="tr" data-v="${id}">Таржимаси</button>`;
const aud = t => `<div class="au"><button data-a="say" data-v="${esc(t)}">Эшитиш</button><button data-a="slow" data-v="${esc(t)}">Секин</button></div>`;
const mic = t => `<div class="mic"><p>Энди овоз чиқариб айтинг:</p><h2>${v.hit ? words(fix(t)).map((x, i) => `<span class="${v.hit[i] ? 'ok' : 'no'}">${x}</span>`).join(' ') : fix(t)}</h2>${aud(t)}${v.hit ? `<p class="sc">${v.hit.every(Boolean) ? 'Аъло, ҳар бир сўз тушунарли!' : v.hit.filter(Boolean).length / v.hit.length > .6 ? 'Яхши. Қизил сўзларни яна бир уриниб кўринг.' : 'Секин режимда эшитиб, қайтадан айтинг.'}</p>` : ''}${v.nomic ? '<p class="sc">Бу телефонда нутқни таниш ишламади. Овоз чиқариб айтинг ва давом этинг.</p>' : ''}<button class="go" data-a="mic"><b>${v.hit ? 'Яна айтиш' : 'Гапираман'}</b></button><button class="lk c" data-a="nx">${v.hit || v.nomic ? 'Давом этиш' : 'Ҳозир гапира олмайман'}</button></div>`;
function talk() {
  const sc = DAYS[S.day][1][S.sc], l = sc.x[v.i], w = WHO[sc.who];
  const past = sc.x.slice(Math.max(0, v.i - 1), v.i).map(x => `<div class="ln"><p>${fix(x[0])}</p></div><div class="ln me"><p>${fix(x[2])}</p></div>`).join('');
  return `<header class="hd"><button data-a="home" aria-label="Чиқиш">‹</button>${face(sc.who)}<div><b>${sc.who}</b><small>${w[0]}, ${sc.pl.toLowerCase()}</small></div><i>${v.i + 1}/${sc.x.length}</i></header><main class="tk">${v.i ? past : `<p class="nar">${sc.uz}</p>`}
  <div class="now"><p class="en">${fix(l[0])}</p>${tr(l[1], 'n')}${aud(l[0])}</div>
  ${v.ok ? mic(l[2]) : `${S.day < 5 ? `<h3>Инглизча қандай айтасиз?</h3><p class="mean">«${fix(l[3])}»</p>` : '<h3>Нима деб жавоб берасиз?</h3>'}${v.bad ? `<p class="bad"><b>${sc.who}:</b> «Sorry?» Сизни тушунмади.${S.day < 5 ? '' : ` Керакли маъно: «${fix(l[3])}»`}</p>` : ''}<div class="op">${v.o.map(k => `<button data-a="pick" data-v="${k}" ${v.x.includes(k) ? 'disabled' : ''}><b>${fix(l[k])}</b></button>`).join('')}</div>`}</main>`;
}
function rev() {
  const k = v.q[v.i], l = line(k), W = fix(l[2]).replace(/[.?!]$/, '').split(' ');
  return `<header class="hd"><button data-a="home" aria-label="Чиқиш">‹</button><div><b>Дафтар</b><small>Эсга олинг ва йиғинг</small></div><i>${v.i + 1}/${v.q.length}</i></header><main class="tk"><div class="now"><p class="uz big">${fix(l[3])}</p></div>
  ${v.ok ? (v.bad ? `<p class="bad">Тўғриси қуйида. Эртага яна сўрайман.</p>` : '') + mic(l[2]) : `<div class="slot">${v.a.map((i, j) => `<button data-a="un" data-v="${j}">${v.w[i]}</button>`).join('') || '<span>Сўзларни тартиб билан босинг</span>'}</div><div class="til">${v.w.map((x, i) => `<button data-a="ad" data-v="${i}" ${v.a.includes(i) ? 'disabled' : ''}>${x}</button>`).join('')}</div><button class="lk c" data-a="gu">Билмадим, кўрсат</button>`}</main>`;
}
const setRev = () => { const l = line(v.q[v.i]); v.w = mix(fix(l[2]).replace(/[.?!]$/, '').split(' ')); v.a = []; v.ok = v.bad = 0; v.hit = null; };
const ask = () => { v.o = mix([2, 4, 5]); v.x = []; v.ok = v.bad = 0; v.hit = null; v.tr = null; };
function paint() { $('#app').innerHTML = !v ? home() : v.m === 'talk' ? talk() : rev(); }
function done() {
  const sc = DAYS[S.day][1][S.sc]; S.cash += sc.m; sc.x.forEach((_, l) => { const k = `${S.day}.${S.sc}.${l}`; S.p[k] = S.p[k] || { s: 0, d: now() + 20 * H }; }); const n = sc.x.length, dn = S.day;
  S.sc++; if (S.sc > 2) { S.sc = 0; S.day++; S.last = lon(now()).k; } save(); v = null; paint(); scrollTo(0, 0); plan(1);
  sheet(`<h2>${dn !== S.day ? `${dn + 1}-кун тугади` : 'Уддаладингиз'}</h2><p>${n} янги ибора дафтарга тушди. Эртага улар таржимасидан сўралади.</p>${sc.m ? `<p>${sc.m > 0 ? `Иш ҳақи: +£${sc.m}` : `Харажат: £${-sc.m}`}. Ҳамёнда £${S.cash}.</p>` : ''}<button class="go" data-a="ok"><b>${dn !== S.day ? 'Уйга қайтиш' : 'Давом этиш'}</b></button>`);
}
document.addEventListener('click', async e => {
  if (e.target === $('#sh')) return shut(); const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, x = b.dataset.v; buzz();
  if (a === 'say') return say(x); if (a === 'slow') return say(x, 1);
  if (a === 'home') { v = null; paint(); scrollTo(0, 0); }
  if (a === 'ok') shut();
  if (a === 'talk' && ready()) { v = { m: 'talk', i: 0 }; ask(); paint(); scrollTo(0, 0); say(DAYS[S.day][1][S.sc].x[0][0]); }
  if (a === 'tr') { v.tr = x; paint(); }
  if (a === 'pick') { const l = DAYS[S.day][1][S.sc].x[v.i]; if (+x === 2) { v.ok = 1; v.bad = 0; say(l[2]); } else { v.x.push(+x); v.bad = 1; buzz([30, 40, 30]); } paint(); if (v.ok) $('.mic').scrollIntoView({ block: 'end' }); }
  if (a === 'mic') { const t = fix(v.m === 'talk' ? DAYS[S.day][1][S.sc].x[v.i][2] : line(v.q[v.i])[2]); const V = v; let r = null; try { r = await listen(t); } catch (er) { r = /permission|not available|unavailable/i.test(String(er && er.message)) ? null : []; } if (v !== V) return; if (r === null) v.nomic = 1; else { const c = (r.length ? r : ['']).map(q => match(t, q)); v.hit = c.sort((p, q) => q.filter(Boolean).length - p.filter(Boolean).length)[0]; if (v.hit.some(Boolean)) S.sp++; save(); } paint(); }
  if (a === 'nx') { v.i++; if (v.m === 'talk') { const X = DAYS[S.day][1][S.sc].x; if (v.i >= X.length) return done(); ask(); paint(); scrollTo(0, 0); say(X[v.i][0]); } else if (v.i >= v.q.length) { v = null; paint(); scrollTo(0, 0); ban('Такрор тугади', 'Эртага дафтар яна тўлади.'); plan(); } else { setRev(); paint(); scrollTo(0, 0); } }
  if (a === 'rev') { v = { m: 'rev', q: due(), i: 0 }; setRev(); paint(); scrollTo(0, 0); }
  if (a === 'ad') { v.a.push(+x); if (v.a.length === v.w.length) { const t = fix(line(v.q[v.i])[2]).replace(/[.?!]$/, ''); if (v.a.map(i => v.w[i]).join(' ') === t) grade(1); else { buzz([30, 40, 30]); v.a = []; ban('Тартиби бошқача', 'Яна бир уриниб кўринг.'); v.er = 1; } } paint(); }
  if (a === 'un') { v.a.splice(+x, 1); paint(); }
  if (a === 'gu') { v.bad = 1; grade(0); paint(); }
  if (a === 'book') { const K = Object.keys(S.p); sheet(`<h2>Ибораларим</h2>${K.length ? K.map(k => `<div class="bk"><div><b>${fix(line(k)[2])}</b><small>${fix(line(k)[3])}</small></div><button data-a="say" data-v="${esc(line(k)[2])}">Эшитиш</button></div>`).join('') : '<p>Биринчи суҳбатдан кейин иборалар шу ерга тушади.</p>'}<button class="lk c" data-a="ok">Ёпиш</button>`); }
  if (a === 'name') sheet(`<h2>Лондонда сизни қандай чақиришсин?</h2><label>Инглизча ёзилиши<input id="n1" maxlength="16" value="${esc(S.name || 'Bekhzod')}"></label><label>Ўзбекча ёзилиши<input id="n2" maxlength="16" value="${esc(S.uz || 'Бекзод')}"></label><button class="go" data-a="ns"><b>Сақлаш</b></button>`);
  if (a === 'ns') { const n = $('#n1').value.replace(/[^A-Za-z' -]/g, '').trim(), u = $('#n2').value.replace(/[<>&"]/g, '').trim(); if (n) { S.name = n; S.uz = u || n; save(); } shut(); paint(); }
});
function grade(ok) { const p = S.p[v.q[v.i]]; if (ok && !v.er) p.s = Math.min(5, p.s + 1); else if (!ok) p.s = 0; v.er = 0; p.d = now() + (ok ? IV[Math.min(4, Math.max(0, p.s - 1))] : 1) * D - 4 * H; save(); v.ok = 1; say(line(v.q[v.i])[2]); }
function plan(ask) {
  const A = [], M = [['Good morning! Your table is ready.', 'Хайрли тонг! Стол тайёр.'], ['We are open. See you soon!', 'Очилдик. Кутамиз!'], ['Good evening! Are you free?', 'Хайрли кеч! Бўшмисиз?']];
  if (S.day < DAYS.length) { const t = nextOpen(S.sc), s = DAYS[S.day][1][S.sc]; for (let i = 0; i < 4; i++) A.push([t + i * D, `${s.who}, London`, M[S.sc].join(' ')]); }
  const nx = Object.values(S.p).map(p => p.d).sort()[0]; if (nx) { const d = new Date(Math.max(nx, now())); if (d.getHours() < 9) d.setHours(9, 0, 0, 0); if (d.getHours() > 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } for (let i = 0; i < 5; i++) A.push([+d + i * D, 'Дафтар', 'Иборалар такрор кутяпти. Уч дақиқа кетади.']); }
  G.A = A; notify(A, ask, 'Лондондан хабарлар');
}
async function weather() { try { const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=51.51&longitude=-0.13&current=temperature_2m,precipitation'); const j = await r.json(); wx = { t: Math.round(j.current.temperature_2m), r: j.current.precipitation > 0 }; if (!v) paint(); } catch (e) { } }
back(() => { if (v) { v = null; paint(); return 1; } });
setInterval(() => { if (!v && !document.hidden) { const y = scrollY; paint(); scrollTo(0, y); } }, 2e4); document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (!v) paint(); weather(); } });
window.G = { S, add: ms => { addOff(ms); if (!v) paint(); }, match, lon: () => lon(now()), due }; save(); paint(); weather(); setTimeout(() => plan(1), 2500);
