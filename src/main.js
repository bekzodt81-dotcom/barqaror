import * as X from './sim.js';
import { World } from './world.js';
import { PL, where } from './places.js';
import { Sound } from './sound.js';
const { PEOPLE, IDS, CASES, PROJ, RANKS, H, DAY } = X;
const $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const Cap = window.Capacitor, native = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform()), plug = n => native ? (Cap.Plugins[n] || (Cap.registerPlugin && Cap.registerPlugin(n))) : null;
const buzz = () => { try { const h = plug('Haptics'); h ? h.impact({ style: 'LIGHT' }) : navigator.vibrate && navigator.vibrate(8); } catch (e) { } };
const qs = new URLSearchParams(location.search); if (qs.get('t')) X.setOff(+new Date(qs.get('t')) - Date.now()); if (qs.get('shot')) window.__shot = 1;
const money = v => v >= 1000 ? (v / 1000).toFixed(1).replace('.0', '').replace('.', ',') + ' млн' : v + ' минг';
const rank = () => { let r = RANKS[0], n = null; for (const x of RANKS) { if (X.S.pts >= x[0]) r = x; else { n = x; break; } } return { r, n }; };
const col = id => PEOPLE[id].look.w || PEOPLE[id].kid ? PEOPLE[id].look.b : PEOPLE[id].look.b;
/* юз: оддий портрет, 3D кўринишига мос */
function face(id, s = 46) {
  const p = PEOPLE[id], l = p.look, h = p.age > 65 ? '#dcdad4' : l.hc && l.hat === 'hair' ? l.hc : '#241a15', sk = '#dfad84'; let o = `<rect width="60" height="60" fill="${mixc(l.b)}"/>`;
  if (l.hat === 'hair' && l.w) o += `<path d="M14 30Q12 8 30 8T46 30L48 48H12z" fill="${h}"/>`; if (l.hat === 'scarf') o += `<path d="M12 32Q12 7 30 7T48 32L52 58H8z" fill="${l.sc}"/>`; if (l.hat === 'nurse') o += `<path d="M14 32Q12 10 30 10T46 32L46 42H14z" fill="#3a2318"/>`;
  o += `<path d="M10 62Q12 46 30 46T50 62z" fill="${l.b}"/><rect x="25" y="38" width="10" height="11" fill="#cf9a70"/><ellipse cx="30" cy="29" rx="${l.fat ? 14.5 : 12.5}" ry="14.5" fill="${sk}"/>`;
  if (l.hat === 'hair' && !l.w) o += `<path d="M17 26Q16 11 30 11T43 26Q38 18 30 18T17 26z" fill="${h}"/>`; if (l.hat === 'hair' && l.w) o += `<path d="M17 27Q18 13 30 13T43 27Q38 17 27 17Q22 19 17 27z" fill="${h}"/>`;
  if (l.hat === 'doppi') o += `<path d="M17 21L19 9H41L43 21Q30 16 17 21z" fill="#17212b"/><path d="M17 21Q30 16 43 21L43 18Q30 13 17 18z" fill="#f1efe6"/><path d="M24 14q3-4 5 0M32 14q3-4 5 0" stroke="#f1efe6" fill="none" stroke-width="1.6"/>`; if (l.hat === 'cap') o += `<path d="M17 21Q17 8 30 8T43 21z" fill="${l.hc}"/><rect x="15" y="19" width="32" height="4" rx="2" fill="${l.hc}"/>`; if (l.hat === 'scarf') o += `<path d="M16 28Q16 12 30 12T44 28Q38 17 30 17T16 28z" fill="${l.sc}"/><path d="M15 33Q13 10 30 10T45 33" fill="none" stroke="#a83232" stroke-width="2.2" stroke-dasharray="2 3"/><path d="M22 45L30 50L38 45L34 58H26z" fill="${l.sc}" stroke="#0002"/>`; if (l.hat === 'nurse') o += `<path d="M18 20L20 8H40L42 20Q30 15 18 20z" fill="#fff"/><path d="M29 10h2v6h-2zM27 12h6v2h-6z" fill="#d8483a"/>`; if (l.hat === 'turban') o += `<path d="M14 22Q12 6 30 6T46 22Q30 13 14 22z" fill="#fbfaf4"/><path d="M16 19Q30 8 44 17" stroke="#d6d2c4" fill="none" stroke-width="1.6"/>`;
  o += `<circle cx="25" cy="30" r="1.7" fill="#221813"/><circle cx="35" cy="30" r="1.7" fill="#221813"/>`; if (l.beard) o += `<path d="M18 33Q19 ${l.beard > 1 ? 54 : 46} 30 ${l.beard > 1 ? 55 : 46}T42 33Q38 38 30 37T18 33z" fill="${l.beard > 1 ? '#f0efea' : '#3a2a20'}"/>`; else if (!l.w && !p.kid && p.age > 28) o += `<path d="M24 36Q30 33 36 36" stroke="#2a1d16" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; o += `<path d="M26 39.5Q30 42.5 34 39.5" stroke="${l.beard ? '#a55' : '#9c5a44'}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
  return `<svg class="face" width="${s}" height="${s}" viewBox="0 0 60 60">${o}</svg>`;
}
const mixc = c => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v * .35 + 236 * .65); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f((n & 255))})`; };

let W3, snd, card = null, sheetOn = null;
/* ---------- пастдан чиқадиган варақ ---------- */
function sheet(html, name) { $('#toast').classList.remove('on'); sheetOn = name || 'x'; const s = $('#sheet'); s.innerHTML = `<div class="paper"><button class="x" data-a="close" aria-label="Ёпиш">✕</button>${html}</div>`; s.classList.add('on'); s.querySelector('.paper').scrollTop = 0; closeCard(); }
function closeSheet() { sheetOn = null; $('#sheet').classList.remove('on'); }
const TAGS = [['🤝', 'Тотувлик'], ['⭐', 'Ишонч'], ['🏡', 'Ободлик']];
const eff = f => TAGS.map((t, i) => f[i] ? `<span class="${f[i] > 0 ? 'up' : 'dn'}">${t[0]} ${f[i] > 0 ? '+' : '−'}${Math.abs(f[i])}</span>` : '').join('') + (f[3] ? `<span class="up">💰 +${f[3]} минг</span>` : '');
const A = {
  close: closeSheet,
  cases() {
    const o = X.S.open, p = X.S.pend; const nx = X.S.queue.slice().sort((a, b) => a.at - b.at)[0];
    sheet(`<h2>Мурожаатлар</h2>${o.length ? o.map(q => { const c = CASES[q.c]; return `<button class="row" data-a="open" data-v="${q.c}">${face(c.w)}<span><b>${esc(c.t)}</b><small>${PEOPLE[c.w].n} · ${X.left(X.now() - q.at)} кутяпти</small></span><i class="go">Эшитиш</i></button>`; }).join('') : `<p class="mut">Ҳозир навбатда ҳеч ким йўқ. ${nx ? `Кейинги мурожаат тахминан соат ${X.fmtT(nx.at)} да.` : ''} Маҳаллани айланиб, одамлар билан гаплашинг.</p>`}
      ${p.length ? `<h3>Натижаси кутилаётган ишлар</h3>${p.slice().sort((a, b) => a.at - b.at).map(q => `<div class="row st">${face(CASES[q.c].w, 38)}<span><b>${esc(CASES[q.c].t)}</b><small>${esc(CASES[q.c].c[q.i].l)}</small></span><i>~${X.left(q.at - X.now())}</i></div>`).join('')}` : ''}`, 'cases');
  },
  open(id) {
    const c = CASES[id], P = PEOPLE[c.w]; if (!X.S.open.some(o => o.c === id)) return A.cases();
    sheet(`<div class="who">${face(c.w, 64)}<div><small>${P.job}, ${P.age} ёш</small><b>${P.n}</b></div></div><h2>${esc(c.t)}</h2><p class="say">${esc(c.x)}</p><h3>Қарорингиз</h3>${c.c.map((o, i) => { const no = o.$ && X.S.fund < o.$; return `<button class="opt" data-a="pick" data-v="${id}|${i}" ${no ? 'disabled' : ''}><b>${esc(o.l)}</b><small>${o.$ ? `Хазинадан ${o.$} минг сўм${no ? ', ҳозирча етмайди' : ''} · ` : ''}натижаси ${o.h < 24 ? `~${o.h} соатда` : `~${Math.round(o.h / 24)} кунда`}</small></button>`; }).join('')}`, 'open');
  },
  pick(v) { const [c, i] = v.split('|'), p = X.decide(c, +i); if (!p) return; buzz(); snd.ping(1); refresh(); notif(); sheet(`<div class="center"><div class="seal">Қарор<br>қабул қилинди</div><p>${esc(CASES[c].c[+i].l)}</p><p class="mut">Натижаси тахминан ${X.fmtD(p.at).split(',')[0]}, соат ${X.fmtT(p.at)} да маълум бўлади.</p><button class="btn" data-a="${X.S.open.length ? 'cases' : 'close'}">${X.S.open.length ? 'Кейинги мурожаат' : 'Маҳаллага қайтиш'}</button></div>`); },
  people() { const t = X.now(); sheet(`<h2>Маҳалла аҳли</h2><p class="mut">Ҳар ким билан кунига бир марта гаплашсангиз, ишонч ортади ва ўз ҳикоясини айтади.</p>${IDS.map(id => { const w = where(id, t), n = X.stories(id); return `<button class="row" data-a="find" data-v="${id}">${face(id)}<span><b>${PEOPLE[id].n}</b><small>${w.go ? PL[w.b.pl].n.toLowerCase() + ' томон кетяпти' : w.b.a}</small></span><i class="hs">${'●'.repeat(n)}${'○'.repeat(3 - n)}</i></button>`; }).join('')}`, 'people'); },
  find(id) { closeSheet(); const w = where(id, X.now()); if (w.show) { W3.follow = id; W3.focus(w.x, w.z, 24); } else { const p = PL[w.b.pl]; W3.follow = null; W3.focus(Math.min(38, p.at[0]), p.at[1], 34); } openCard(id); },
  build() {
    const t = X.now(), busy = Object.values(X.S.proj).some(p => p.e > t);
    sheet(`<h2>Қурилиш</h2><p class="mut">Хазинада <b>${money(X.S.fund)} сўм</b>. Ҳар куни аҳоли улуши тушади, ободлик ошса, улуш ҳам ошади. Бир вақтда битта қурилиш бўлади.</p>${Object.entries(PROJ).map(([k, p]) => { const q = X.S.proj[k], dn = q && q.e <= t, go = q && !dn; return `<div class="pj ${dn ? 'ok' : ''}"><b>${p.n}</b><p>${p.d}</p>${go ? `<div class="bar"><i style="width:${((t - q.s) / (q.e - q.s) * 100).toFixed(0)}%"></i></div><small>Қурилмоқда, ${X.left(q.e - t)} қолди</small>` : dn ? '<small>Битган</small>' : `<button class="btn sm" data-a="start" data-v="${k}" ${busy || X.S.fund < p.$ ? 'disabled' : ''}>${money(p.$)} сўм · ${p.h} соат</button>`}</div>`; }).join('')}`, 'build');
  },
  start(k) { if (X.build(k)) { buzz(); snd.ping(1); closeSheet(); const p = { lamps: [-8, 3], benches: [-4, -4], park: [7, 15], pitch: [-7, 15], trees: [-16, 3], green: [-40, 5], library: [-28, 11], river: [30, -28] }[k]; W3.follow = null; W3.focus(p[0], p[1], 34); toast('🧱 Қурилиш бошланди'); refresh(); notif(); } },
  diary() {
    const g = {}; X.S.log.slice().sort((a, b) => b.t - a.t).forEach(l => (g[X.fmtD(l.t)] ||= []).push(l)); const { r, n } = rank(), h = X.S.hist.slice(-14);
    const ln = (i, c) => h.length > 1 ? `<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${h.map((x, k) => `${(k / (h.length - 1) * 300).toFixed(1)},${(84 - x[i] * .8).toFixed(1)}`).join(' ')}"/>` : '';
    sheet(`<h2>Кундалик</h2><div class="rk"><b>${r[1]}</b><small>${n ? `Кейинги даража: ${n[1]}, яна ${Math.ceil(n[0] - X.S.pts)} ҳурмат` : 'Энг юқори даража'}</small><div class="bar"><i style="width:${n ? (X.S.pts - r[0]) / (n[0] - r[0]) * 100 : 100}%"></i></div></div>
     ${h.length > 1 ? `<svg class="ch" viewBox="0 0 300 88" preserveAspectRatio="none">${ln(1, '#b23a3a')}${ln(2, '#c98a1b')}${ln(3, '#1f7f93')}</svg><p class="lg"><span style="color:#b23a3a">Тотувлик</span><span style="color:#a06a08">Ишонч</span><span style="color:#1f7f93">Ободлик</span></p>` : ''}
     ${Object.entries(g).map(([d, L]) => `<h3>${d}</h3>${L.map(l => `<div class="lgx ${l.imp ? 'imp' : ''}"><time>${X.fmtT(l.t)}</time><span>${l.ic} ${esc(l.tx)}</span></div>`).join('')}`).join('') || '<p class="mut">Ҳали ёзув йўқ. Биринчи қарорингиз шу ерда қолади.</p>'}
     <h3>Созламалар</h3><button class="opt" data-a="snd"><b>Товуш: ${X.S.snd ? 'ёқилган' : 'ўчирилган'}</b></button><button class="opt" data-a="reset"><b>Бошидан бошлаш</b><small>Ҳамма ютуқлар ўчади</small></button>`, 'diary');
  },
  snd() { X.S.snd = X.S.snd ? 0 : 1; X.save(); snd.on(X.S.snd); A.diary(); },
  reset() { sheet(`<h2>Бошидан бошлайсизми?</h2><p>Қарорлар, қурилишлар ва дўстликлар ўчади. Буни қайтариб бўлмайди.</p><button class="btn red" data-a="reset2">Ҳа, ўчирилсин</button><button class="btn gh" data-a="close">Йўқ</button>`); },
  reset2() { localStorage.removeItem(X.KEY); location.reload(); },
  talk(id) { const r = X.talk(id); buzz(); snd.ping(0); openCard(id, r); refresh(); },
  story(id) { const n = X.stories(id), P = PEOPLE[id]; sheet(`<div class="who">${face(id, 64)}<div><small>${P.job}, ${P.age} ёш</small><b>${P.n}</b></div></div><p class="mut">${P.bio}</p>${P.st.map((s, i) => i < n ? `<p class="say">${esc(s)}</p>` : `<p class="lock">${i + 1}-ҳикоя: яна ${[2, 5, 9][i] - (X.S.bond[id] || 0)} марта гаплашинг ёки ёрдам беринг</p>`).join('')}`); },
  uncard() { closeCard(); },
  away() { closeSheet(); if (X.S.open.length) A.cases(); },
};
/* ---------- одам карточкаси ---------- */
function openCard(id, r) {
  card = id; const t = X.now(), P = PEOPLE[id], w = where(id, t), c = X.current(id, t), hid = !w.show, op = X.S.open.find(o => CASES[o.c].w === id), done = X.S.talk[id] === X.dkey(t), sl = /ухла|мизғ/.test(w.b.a), far = w.b.pl === 'away';
  $('#card').innerHTML = `<button class="x" data-a="uncard" aria-label="Ёпиш">✕</button><div class="who">${face(id, 54)}<div><small>${P.job}</small><b>${P.n}</b><em>${w.go ? PL[w.b.pl].n + ' томон кетяпти' : w.b.a}${c.next ? `, ${X.fmtT(X.midnight(t) + c.next.m * 6e4)} гача` : ''}</em></div></div>
    ${r ? `<p class="say">${esc(r.tx)}</p>${r.story !== null ? `<p class="new">Сизга ишониб, бир ҳикоя айтди.</p>` : ''}` : ''}
    <div class="acts">${op ? `<button class="btn" data-a="open" data-v="${op.c}">Гапи бор экан</button>` : ''}${sl || far ? `<span class="mut">${sl ? 'Уйғотмайлик.' : 'Кейинроқ гаплашарсиз.'}</span>` : `<button class="btn ${op ? 'gh' : ''}" data-a="talk" data-v="${id}">${hid ? 'Эшигини тақиллатиш' : 'Гаплашиш'}${done ? '' : ' +'}</button>`}<button class="btn gh" data-a="story" data-v="${id}">Ҳикояси ${X.stories(id)}/3</button></div>`;
  $('#card').classList.add('on'); $('#nav').classList.add('off');
}
function closeCard() { card = null; if (W3) W3.follow = null; $('#card').classList.remove('on'); $('#nav').classList.remove('off'); }
let tq = null; function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tq); tq = setTimeout(() => e.classList.remove('on'), 4200); }
/* ---------- юқори қатор ---------- */
function refresh() {
  const t = X.now(), d = X.dayInfo(t), s = X.S; $('#clk').textContent = X.fmtT(t); $('#dt').textContent = X.fmtD(t); $('#wx').textContent = `${X.W.t > 0 ? '+' : ''}${X.W.t}°, ${X.wText()}`;
  const st = X.sunTimes(t), f = d.fest || (X.isWedding(t) ? 'Сардор ва Нилуфарнинг тўйи' : d.ramazon ? (t < st.set ? `Рамазон. Ифтор ${X.fmtT(st.set)} да` : 'Рамазон') : s.wed && t < s.wed ? `Тўйгача ${X.left(s.wed - t)}` : ''); $('#fest').textContent = f; $('#fest').hidden = !f;
  $('#st').innerHTML = s.st.map((v, i) => `<span title="${TAGS[i][1]}"><small>${TAGS[i][1]}</small><b>${Math.round(v)}</b><i style="--v:${v}%"></i></span>`).join('') + `<span><small>Хазина</small><b>${money(s.fund)}</b><i style="--v:0%"></i></span>`;
  const b = $('#bdg'); b.textContent = s.open.length; b.hidden = !s.open.length;
}
/* ---------- одам устидаги белгилар ---------- */
const pins = {};
function pinFrame() {
  const seen = new Set(), t = X.now(); X.S.open.forEach(o => { const id = CASES[o.c].w; seen.add(id); let e = pins[id]; if (!e) { e = pins[id] = document.createElement('button'); e.className = 'pin'; e.innerHTML = face(id, 40); e.dataset.a = 'open'; $('#pins').append(e); } e.dataset.v = o.c; const w = W3.ps && W3.ps[id], f = W3.ppl[id]; if (!w) return; const p = w.show && f.visible ? f.position : { x: PL[w.b.pl].door ? PL[w.b.pl].door[0] : w.x, y: 1, z: PL[w.b.pl].door ? PL[w.b.pl].door[1] : w.z }; const q = W3.scr(p.x, p.y + (w.show ? 2.3 : 3), p.z), iw = innerWidth, ih = innerHeight; e.style.transform = `translate(${Math.max(28, Math.min(iw - 28, q.x))}px,${Math.max(200, Math.min(ih - 130, q.y))}px)`; });
  for (const id in pins) if (!seen.has(id)) { pins[id].remove(); delete pins[id]; }
  const nm = $('#nm'); if (card && W3.ppl[card].visible) { const f = W3.ppl[card].position, q = W3.scr(f.x, f.y + 2.25, f.z); nm.hidden = false; nm.textContent = PEOPLE[card].n; nm.style.transform = `translate(${q.x}px,${q.y}px)`; } else nm.hidden = true;
}
/* ---------- бошқарув ---------- */
function input(cv) {
  const P = new Map(); let mv = 0, pd = 0, pa = 0, dn = 0; const two = () => { const [a, b] = [...P.values()]; return [Math.hypot(a.x - b.x, a.y - b.y), Math.atan2(b.y - a.y, b.x - a.x)]; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) { mv = 0; dn = Date.now(); } if (P.size === 2) [pd, pa] = two(); snd.wake(); });
  cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; mv += Math.abs(dx) + Math.abs(dy); if (P.size === 1) { if (mv > 8) W3.pan(dx, dy); } else if (P.size === 2) { const [d, a] = two(); if (pd) W3.zoom(pd / d); let q = a - pa; q = Math.atan2(Math.sin(q), Math.cos(q)); W3.turn(q); pd = d; pa = a; } });
  const up = e => { if (P.size === 1 && mv < 9 && Date.now() - dn < 500 && e.type === 'pointerup') tap(e.clientX, e.clientY); P.delete(e.pointerId); pd = 0; if (P.size) mv = 99; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('wheel', e => { e.preventDefault(); W3.zoom(Math.exp(e.deltaY * .001)); }, { passive: false });
}
function tap(x, y) {
  let b = null, bd = 44; for (const id of IDS) { const f = W3.ppl[id]; if (!f.visible) continue; const q = W3.scr(f.position.x, f.position.y + .9, f.position.z), d = Math.hypot(q.x - x, q.y - y); if (d < bd) { bd = d; b = id; } }
  if (b) { buzz(); W3.follow = b; return openCard(b); }
  const [gx, gz] = W3.ground0(x, y); let p = null, pd = 5.5; for (const k in PL) { if (k === 'away' || k === 'square') continue; const d = Math.hypot(PL[k].at[0] - gx, PL[k].at[1] - 1 - gz); if (d < pd) { pd = d; p = k; } }
  if (card) return closeCard(); if (!p) return; const t = X.now(), in_ = IDS.filter(id => { const w = where(id, t); return w.b.pl === p && !w.go; }); const h = p.startsWith('home') ? IDS.filter(i => PEOPLE[i].home === +p.slice(4) && !(i === 'nilufar' && X.S.set.married)).concat(p === 'home4' && X.S.set.married ? ['nilufar'] : []) : null;
  buzz(); W3.focus(PL[p].at[0], PL[p].at[1], Math.min(W3.dist, 36)); sheet(`<h2>${h ? PEOPLE[h[0]].n.split(' ')[0] + (h.length > 1 ? ' хонадони' : 'нинг уйи') : PL[p].n}</h2>${in_.length ? in_.map(id => `<button class="row" data-a="find" data-v="${id}">${face(id)}<span><b>${PEOPLE[id].n}</b><small>${where(id, t).b.a}</small></span></button>`).join('') : `<p class="mut">Ҳозир ҳеч ким йўқ.${h ? ' Ҳамма ўз иши билан кетган.' : ''}</p>`}`, 'place');
}
/* ---------- эслатмалар ---------- */
async function notif() {
  const L = plug('LocalNotifications'); if (!L) return; try {
    let p = await L.checkPermissions(); if (p.display !== 'granted') { p = await L.requestPermissions(); if (p.display !== 'granted') return; } await L.createChannel({ id: 'mahalla', name: 'Маҳалла', importance: 4, vibration: true }).catch(() => { });
    const q = await L.getPending(); if (q.notifications.length) await L.cancel({ notifications: q.notifications.map(n => ({ id: n.id })) }); const N = [], ad = (at, title, body) => { const h = new Date(at).getHours(); if (h < 8 && h >= 0) at = X.midnight(at) + 8.1 * H; if (at > Date.now() + 5e3) N.push({ id: N.length + 1, title, body, channelId: 'mahalla', schedule: { at: new Date(at), allowWhileIdle: true } }); }; const s = X.S;
    s.queue.forEach(x => { const c = CASES[x.c]; ad(x.at, `${PEOPLE[c.w].n} сизни қидиряпти`, c.t); }); s.pend.forEach(x => ad(x.at, 'Қарорингиз натижаси', CASES[x.c].t)); Object.entries(s.proj).forEach(([k, x]) => { if (!x.d) ad(x.e, 'Қурилиш битди', PROJ[k].n); }); if (s.wed && !s.set.married) ad(s.wed, 'Тўй бошланди!', 'Сардор ва Нилуфар сизни кутяпти. Майдонга келинг.');
    if (N.length) await L.schedule({ notifications: N.slice(0, 40) });
  } catch (e) { console.warn(e); }
}
/* ---------- воқеалар ---------- */
function events(ev, away) {
  if (!ev.length) return; refresh(); notif(); if (away) return report(ev, away);
  for (const e of ev) { if (e.k === 'q') { snd.ping(2); buzz(); toast(`${PEOPLE[CASES[e.c].w].n} сизни қидиряпти`); } if (e.k === 'p') { snd.ping(1); if (!sheetOn) result(e); else toast('Қарорингиз натижаси келди: кундаликда'); } if (e.k === 'b') { snd.ping(1); toast(`Қурилиш битди: ${PROJ[e.id].n}`); } if (e.k === 'w') toast('🎉 Тўй бошланди!'); }
}
function result(e) { const c = CASES[e.c]; sheet(`<div class="who">${face(c.w, 64)}<div><small>Қарорингиз натижаси</small><b>${esc(c.t)}</b></div></div><p class="say">${esc(e.r)}</p><p class="eff">${eff(e.f)}</p><button class="btn" data-a="close">Яхши</button>`); }
function report(ev, ms) {
  const R = ev.filter(e => e.k === 'p'), n = X.S.open.length, inc = ev.filter(e => e.k === 'd').reduce((a, e) => a + e.inc, 0), x = ev.filter(e => e.k === 'x'); if (!R.length && !n && !inc && !ev.some(e => e.k === 'b')) return;
  sheet(`<h2>Сиз йўғингизда</h2><p class="mut">${X.left(ms)} ўтди. Маҳалла яшашда давом этди.</p>${R.map(e => `<div class="rs">${face(CASES[e.c].w, 40)}<div><b>${esc(CASES[e.c].t)}</b><p>${esc(e.r)}</p><p class="eff">${eff(e.f)}</p></div></div>`).join('')}${ev.filter(e => e.k === 'b').map(e => `<div class="lgx imp"><span>🏗️ Қурилиш битди: ${PROJ[e.id].n}</span></div>`).join('')}${ev.some(e => e.k === 'w') ? '<div class="lgx imp"><span>🎉 Сардор ва Нилуфарнинг тўйи бўлди</span></div>' : ''}${x.map(e => `<div class="lgx"><span>⌛ ${PEOPLE[CASES[e.c].w].n} сизни кутиб кетди: ${esc(X.qt(CASES[e.c].t))}</span></div>`).join('')}${inc ? `<div class="lgx"><span>💰 Аҳоли улуши: +${inc} минг сўм</span></div>` : ''}<button class="btn" data-a="away">${n ? `Мурожаатларни кўриш (${n})` : 'Маҳаллага чиқиш'}</button>`, 'away');
}
/* ---------- ишга тушириш ---------- */
function intro() { return new Promise(ok => { $('#intro').hidden = false; $('#intro').innerHTML = `<div><h1>Маҳалла</h1><p>Бу ерда вақт сиз билан бирга юради. Сизда тонг отса, новвой тандир ёқади. Сиз ухласангиз, чироқлар ўчади.</p><p>Одамлар сизни оқсоқол қилиб сайлади. Улар маслаҳатга келади, қарорингиз натижаси эса ҳақиқий соатлардан кейин чиқади.</p><label for="nmi">Исмингиз</label><input id="nmi" value="Бекзод" maxlength="20" autocomplete="off"><button class="btn" id="go">Маҳаллага кириш</button></div>`; $('#go').onclick = () => { const n = $('#nmi').value.trim() || 'Бекзод'; $('#intro').classList.add('bye'); setTimeout(() => { $('#intro').hidden = true; }, 900); snd.wake(); ok(n); }; }); }
async function boot() {
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) { snd.wake(); A[b.dataset.a](b.dataset.v); } else if (e.target.id === 'sheet') closeSheet(); });
  X.load(); snd = new Sound(); if (qs.get('w')) { const [c, t] = qs.get('w').split(','); X.setW({ code: +c, t: +t, wind: 5 }); } else await Promise.race([X.weather(), new Promise(r => setTimeout(r, 1200))]);
  try { W3 = new World($('#cv')); } catch (e) { $('#intro').hidden = false; $('#intro').innerHTML = '<div><h1>Маҳалла</h1><p>Бу телефонда 3D (WebGL) ишламаяпти. «Android System WebView»ни Play Market’дан янгилаб, қайта очинг.</p></div>'; console.error(e); return; }
  window.G = { X, W3, A, where, S: () => X.S }; const start = X.S; if (!X.S) { X.load(); const tmp = X.fresh('x'); localStorage.setItem(X.KEY, JSON.stringify(tmp)); X.load(); }
  input($('#cv')); addEventListener('resize', () => W3.resize()); loop(); W3.dist = 90; W3.focus(0, 1, innerWidth < innerHeight ? 70 : 56);
  if (!start) { localStorage.removeItem(X.KEY); const n = await intro(); X.init(n); } snd.on(X.S.snd); const ms = X.now() - X.S.last, ev = X.advance(); refresh(); events(ev, start && ms > 20 * 6e4 ? ms : 0); if (start) notif(); started = 1;
  setInterval(tick, 4000); const Ap = plug('App'); if (Ap) { Ap.addListener('backButton', () => sheetOn ? closeSheet() : card ? closeCard() : Ap.minimizeApp()); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { X.save(); snd.mute(1); } else { snd.mute(0); const m = X.now() - X.S.last; if (!qs.get('w')) X.weather(); const e = X.advance(); refresh(); events(e, m > 20 * 6e4 ? m : 0); lt = 0; W3.dirty = 1; } });
}
let started = 0, wx = 0; function tick() { if (document.hidden) return; events(X.advance(), 0); refresh(); if (!qs.get('w') && ++wx % 200 === 0) X.weather(); snd.env({ day: X.sun(X.now()).alt > 0, rain: X.isRain(), h: new Date(X.now()).getHours(), cold: X.W.t < 8, wind: X.W.wind }); if (card && !W3.ps[card].show && W3.follow === card) W3.follow = null; }
let lt = 0, slow = 0, fc = 0; function loop(ts) { requestAnimationFrame(loop); if (document.hidden) return; if (!ts) return; const dt = (ts - lt) / 1000; if (dt < .021) return; lt = ts; W3.frame(X.now(), Math.min(.1, dt)); if (started) pinFrame(); if (++fc > 60 && !W3.lod) { slow = dt > .055 ? slow + 1 : Math.max(0, slow - 1); if (slow > 50) { W3.lod = 1; W3.sunL.shadow.mapSize.set(1024, 1024); if (W3.sunL.shadow.map) { W3.sunL.shadow.map.dispose(); W3.sunL.shadow.map = null; } W3.resize(); } } }
boot();
