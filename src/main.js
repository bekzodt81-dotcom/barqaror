import { $, H, D, esc, now, addOff, buzz, load, store, sheet, shut, ban, notify, back, p2, dk, dm, hm, mid, addD, dayN, rnd } from './kit.js';
import { T, TIP } from './topics.js';
const KEY = 'nutq.v1', S = load(KEY, { t0: now(), seed: Math.floor(Math.random() * 1e6), a: 10, b: 20, r: {} }), save = () => store(KEY, S);
const DUR = +(new URLSearchParams(location.search).get('dur') || 60);
/* овоз файллари IndexedDB да */
const db = () => new Promise((ok, no) => { const q = indexedDB.open('nutq', 1); q.onupgradeneeded = () => q.result.createObjectStore('a'); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const put = async (k, b) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('a', 'readwrite'); t.objectStore('a').put(b, k); t.oncomplete = ok; t.onerror = () => no(t.error); t.onabort = () => no(t.error); }); }, get = async k => { const d = await db(); return new Promise(ok => { const q = d.transaction('a').objectStore('a').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); }, del = async k => { const d = await db(); d.transaction('a', 'readwrite').objectStore('a').delete(k); };
/* мавзу: навбати N-кун бўйича, келиш вақти тасодифий */
const N = t => dayN(S.t0, t), topicOf = n => T[(n * 7 + S.seed) % 59 + (n === 29 ? 0 : 0)] && (n === 29 ? T[59] : T[(n * 7 + S.seed) % 59]);
const comes = t => { const n = N(t); if (n <= 0) return S.t0; const r = rnd(S.seed + n * 101)(); return mid(t) + S.a * H + Math.floor(r * (S.b - S.a) * 60) * 6e4; };
const recs = () => Object.keys(S.r).sort(), streak = () => { let c = 0, t = now(); if (!S.r[dk(t)]) t = addD(t, -1); while (S.r[dk(t)]) { c++; t = addD(t, -1); } return c; };
let v = null, au = null;
const stop = () => { if (au) { au.pause(); URL.revokeObjectURL(au.src); au = null; } };
/* таҳлил: 50 мс ли баландликлардан тиним ва гапириш улуши */
export function analyse(L) { const s = [...L].sort((a, b) => a - b), n = s[Math.floor(s.length * .1)] || 0, pk = s[Math.floor(s.length * .95)] || 0, th = Math.max(.008, n + (pk - n) * .16); let run = 0, ps = 0, mx = 0, sp = 0, began = 0; for (const x of L) { if (x > th) { if (began && run * .05 >= .8) ps++; if (began) mx = Math.max(mx, run * .05); run = 0; began = 1; sp++; } else run++; } return { ps, mx: +mx.toFixed(1), sp: Math.round(sp / Math.max(1, L.length) * 100), w: wave(L), quiet: pk < .01 ? 1 : 0 }; }
const wave = L => { const n = 60, o = []; const m = Math.max(.001, ...L); for (let i = 0; i < n; i++) { const a = L.slice(Math.floor(i * L.length / n), Math.floor((i + 1) * L.length / n)); o.push(Math.round((a.length ? Math.max(...a) : 0) / m * 100)); } return o; };
const bars = (w, id) => `<div class="wv" ${id ? `id="${id}"` : ''}>${w.map(x => `<i style="height:${Math.max(5, x)}%"></i>`).join('')}</div>`;
async function rec(practice) {
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); } catch (e) { v = null; paint(); return sheet(`<h2>Микрофон ёпиқ</h2><p>Телефон созламаларида «Нутқ устаси» дастурига микрофон рухсатини беринг, кейин қайтадан бошланг.</p><button class="go" data-a="ok">Тушунарли</button>`); }
  const ac = new (window.AudioContext || window.webkitAudioContext)(), an = ac.createAnalyser(); an.fftSize = 2048; ac.createMediaStreamSource(st).connect(an); await ac.resume().catch(() => { });
  const mt = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(x => MediaRecorder.isTypeSupported(x)), R = new MediaRecorder(st, { ...(mt ? { mimeType: mt } : {}), audioBitsPerSecond: 64000 }), C = [], L = [], bf = new Float32Array(2048), t0 = performance.now();
  R.ondataavailable = e => e.data.size && C.push(e.data); v = { ...v, m: 'rec', R, L, t0, practice }; paint(); R.start(1000); buzz([60]);
  let cue = 0; const tm = setInterval(() => { an.getFloatTimeDomainData(bf); let q = 0; for (const x of bf) q += x * x; L.push(Math.sqrt(q / bf.length)); const el = (performance.now() - t0) / 1e3, lf = Math.max(0, Math.ceil(DUR - el)); const c = $('#cn'); if (c) { c.textContent = lf; $('#rg').style.strokeDashoffset = 616 * el / DUR; $('#lv').style.transform = `scale(${1 + Math.min(.5, L.at(-1) * 4)})`; } const k = el > DUR * .83 ? 3 : el > DUR * .42 ? 2 : el > 2 ? 1 : 0; if (k !== cue) { cue = k; $('#cue').textContent = ['', 'Фикрингизни айтинг', 'Мисол келтиринг', 'Якунланг']['0123'.indexOf(k)]; if (k > 1) buzz(30); } if (el >= DUR) R.state !== 'inactive' && R.stop(); }, 50);
  R.onstop = async () => { clearInterval(tm); st.getTracks().forEach(t => t.stop()); ac.close(); buzz([60, 60, 60]); if (v && v.kill) { v = null; return paint(); } const el = Math.min(DUR, (performance.now() - t0) / 1e3), blob = new Blob(C, { type: R.mimeType }), r = { ...analyse(L), t: v.topic, s: Math.round(el), n: N(now()) + 1, f: 0, q: [0, 0, 0] }; if (el < DUR * .25) { v = { m: 'topic', topic: v.topic, practice }; paint(); return ban('Жуда қисқа', 'Бу ёзув сақланмади, қайтадан бошланг.'); }
    v = { m: 'back', r, blob, k: practice ? null : dk(now()), f: 0 }; if (!practice) { try { await put(v.k, blob); S.r[v.k] = r; save(); plan(); } catch (e) { ban('Овоз сақланмади', 'Телефонда бўш жой борлигини текширинг.'); } } paint(); };
}
async function play(k, blob, el) { if (au && au.k === k && !au.paused) { au.pause(); return mark(); } stop(); const b = blob || await get(k); if (!b) return ban('Овоз топилмади', 'Бу ёзув телефондан ўчирилган.'); au = new Audio(URL.createObjectURL(b)); au.k = k; au.w = el; const r = blob ? v.r : S.r[k]; const A0 = au; au.ontimeupdate = () => { const w = document.querySelector(`[data-w="${k}"]`); if (w) [...w.querySelectorAll('i')].forEach((x, i, A) => x.classList.toggle('p', i / A.length < A0.currentTime / r.s)); }; au.onended = au.onpause = mark; await au.play().catch(() => ban('Эшиттириб бўлмади', '')); mark(); }
const mark = () => document.querySelectorAll('[data-a=play]').forEach(b => { b.querySelector('span').textContent = au && !au.paused && au.k === b.dataset.v ? 'Тўхтатиш' : 'Эшитиш'; });
const card = (k, r, lab) => `<div class="cr"><small>${lab || `${r.n}-кун, ${dm(new Date(k + 'T12:00'))}`}</small><b>${esc(r.t)}</b><div data-w="${k}">${bars(r.w)}</div><button class="pl" data-a="play" data-v="${k}"><span>Эшитиш</span></button></div>`;
const CR = ['Фикрим тушунарли эди', 'Мисол келтирдим', 'Яхши якунладим'];
function home() {
  const t = now(), k = dk(t), r = S.r[k], c = comes(t), n = N(t), K = recs(), on = !r && t >= c;
  return `<main><header><h1>Нутқ<br>устаси</h1><p>${streak() ? `${streak()} кун кетма-кет` : `${n + 1}-кун`}</p></header>
  ${on ? `<button class="big" data-a="open"><small>Бугунги мавзу келди</small><b>Очиш</b><span>Очганингиздан кейин 30 сония ўйлайсиз ва 60 сония гапирасиз.</span></button>` : r ? `<div class="big dn"><small>Бугун гапирдингиз</small><b>${esc(r.t)}</b><span>${r.ps} марта тўхтадингиз, энг узуни ${r.mx} сония.</span></div>` : `<div class="big wt"><small>Бугунги мавзу</small><b>Ҳали келмади</b><span>${S.a}:00 билан ${S.b}:00 орасида кутилмаганда келади.</span></div>`}
  <h2>30 кун</h2><div class="gr">${Array.from({ length: 30 }, (_, i) => { const d = dk(addD(S.t0, i)), x = S.r[d]; return `<button data-a="day" data-v="${d}" class="${x ? 'on' : i === n ? 'td' : i < n ? 'ms' : ''}" ${x ? '' : 'disabled'} aria-label="${i + 1}-кун">${i + 1}</button>`; }).join('')}</div>
  ${K.length > 1 ? `<h2>Солиштиринг</h2>${card(K[0], S.r[K[0]])}${card(K.at(-1), S.r[K.at(-1)])}${cmp(S.r[K[0]], S.r[K.at(-1)])}` : `<p class="ht">Иккинчи ёзувдан кейин бу ерда биринчи ва охирги нутқингиз ёнма-ён туради.</p>`}
  <button class="ln" data-a="prac">Машқ қилиш<small>Тасодифий мавзу, ёзув сақланмайди</small></button><button class="ln" data-a="set">Мавзу келадиган вақт<small>${S.a}:00–${S.b}:00</small></button></main>`;
}
const cmp = (a, b) => `<table><tr><th></th><th>${a.n}-кун</th><th>${b.n}-кун</th></tr>${[['Тўхташлар', a.ps, b.ps], ['Энг узун жимлик', a.mx + ' с', b.mx + ' с'], ['Гапирган вақт', a.sp + '%', b.sp + '%'], ['Ортиқча сўз', a.fd ? a.f : '–', b.fd ? b.f : '–']].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td><td><b>${x[2]}</b></td></tr>`).join('')}</table>`;
function view() {
  if (v.m === 'topic') return `<main class="st"><small>${v.practice ? 'Машқ' : `${N(now()) + 1}-кун`}</small><h1 class="tp">${esc(v.topic)}</h1><p class="tip">${TIP[(N(now()) + (v.practice || 0)) % TIP.length]}</p>${v.th ? `<div class="th"><b id="tt">${v.left}</b><span>ўйланг</span></div>` : ''}<button class="go" data-a="rec">${v.th ? 'Тайёрман, бошлаш' : 'Гапиришни бошлаш'}</button><button class="tx" data-a="x">Кейинроқ</button></main>`;
  if (v.m === 'rec') return `<main class="st rc"><p class="tpc">${esc(v.topic)}</p><div class="ring"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="98"/><circle cx="110" cy="110" r="98" id="rg"/></svg><i id="lv"></i><b id="cn">${DUR}</b></div><p id="cue" aria-live="polite">Бошланг</p><button class="go w" data-a="stop">Тугатдим</button><button class="tx" data-a="kill">Бекор қилиш</button></main>`;
  const r = v.r, id = v.k || 'p';
  return `<main class="st"><small>Энди тингловчи бўлинг</small><h1 class="tp s">${esc(r.t)}</h1>${r.quiet ? '<p class="tip">Овоз жуда паст ёзилди. Телефонни яқинроқ тутинг.</p>' : ''}<div data-w="${id}">${bars(r.w)}</div><button class="pl" data-a="play" data-v="${id}"><span>Эшитиш</span></button>
  <div class="nums"><div><b>${r.ps}</b>марта тўхтадингиз</div><div><b>${r.mx} с</b>энг узун жимлик</div><div><b>${r.sp}%</b>вақт гапирдингиз</div></div>
  <button class="cnt" data-a="fil"><b>${v.f}</b><span>«Ҳалиги», «эээ», «анақа» эшитсангиз босинг</span></button>
  <h2>Ўзингизга баҳо</h2>${CR.map((c, i) => `<button class="ck ${r.q[i] ? 'on' : ''}" data-a="q" data-v="${i}" aria-pressed="${!!r.q[i]}">${c}</button>`).join('')}<button class="go" data-a="fin">${v.k ? 'Сақлаш' : 'Тугатиш'}</button></main>`;
}
let th; function paint() { document.body.className = v ? 'dk' : ''; $('#app').innerHTML = v ? view() : home(); }
function start(topic, practice) { v = { m: 'topic', topic, practice, th: 1, left: 30 }; paint(); scrollTo(0, 0); clearInterval(th); th = setInterval(() => { if (!v || v.m !== 'topic') return clearInterval(th); v.left--; const e = $('#tt'); if (e) e.textContent = v.left; if (v.left <= 0) { clearInterval(th); v.th = 0; buzz([80]); paint(); } }, 1000); }
document.addEventListener('click', e => {
  if (e.target === $('#sh')) return shut(); const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, x = b.dataset.v; buzz();
  if (a === 'open') start(topicOf(N(now())), 0); if (a === 'prac') { const i = Math.floor(Math.random() * 59); start(T[i], i + 1); }
  if (a === 'x') { v = null; paint(); } if (a === 'rec' && !v.w8) { v.w8 = 1; clearInterval(th); rec(v.practice); }
  if (a === 'stop') v.R.state !== 'inactive' && v.R.stop(); if (a === 'kill') { v.kill = 1; v.R.state !== 'inactive' && v.R.stop(); }
  if (a === 'play') play(x, v && v.blob); if (a === 'fil') { v.f++; v.r.fd = 1; b.querySelector('b').textContent = v.f; }
  if (a === 'q') { v.r.q[x] ^= 1; b.classList.toggle('on'); b.setAttribute('aria-pressed', !!v.r.q[x]); }
  if (a === 'fin') { stop(); v.r.f = v.f; if (au === null && v.k) { S.r[v.k] = v.r; save(); } v = null; paint(); scrollTo(0, 0); }
  if (a === 'day') { const r = S.r[x]; if (r) sheet(`${card(x, r)}${r.fd ? `<p>Ортиқча сўз: ${r.f}</p>` : ''}<p>${r.ps} марта тўхташ, ${r.sp}% гапириш. ${CR.filter((_, i) => r.q[i]).join(', ')}</p><button class="tx" data-a="rm" data-v="${x}">Ёзувни ўчириш</button><button class="go" data-a="ok">Ёпиш</button>`); }
  if (a === 'rm') { if (b.dataset.y) { del(x); delete S.r[x]; save(); shut(); stop(); paint(); } else { b.dataset.y = 1; b.textContent = 'Ростдан ўчирайми? Қайтариб бўлмайди'; } }
  if (a === 'ok') { shut(); stop(); }
  if (a === 'set') sets(); if (a === 'st') { const [k, d] = x.split(','); S[k] += +d; S.a = Math.max(6, Math.min(S.a, S.b - 1)); S.b = Math.min(23, Math.max(S.b, S.a + 1)); save(); sets(); paint(); plan(1); }
});
const sets = () => sheet(`<h2>Мавзу қачон келсин?</h2>${[['a', 'Энг эрта'], ['b', 'Энг кеч']].map(([k, n]) => `<div class="sr"><span>${n}</span><button data-a="st" data-v="${k},-1" aria-label="Олдинроқ">−</button><b>${p2(S[k])}:00</b><button data-a="st" data-v="${k},1" aria-label="Кечроқ">+</button></div>`).join('')}<button class="go" data-a="ok">Тайёр</button>`);
function plan(ask) { const A = []; for (let i = 0; i < 14; i++) { const t = addD(now(), i), c = comes(t), k = dk(t); if (S.r[k]) continue; A.push([c, 'Мавзу келди', 'Очинг. 30 сония ўйлаш, 60 сония гапириш.']); if (c < mid(t) + 21 * H) A.push([mid(t) + 21.5 * H, 'Бугунги нутқ кутяпти', 'Бир дақиқа кифоя.']); } G.A = A; notify(A, ask, 'Мавзулар'); }
back(() => { if (v) { if (v.m === 'rec') { v.kill = 1; v.R.stop(); } else { stop(); v = null; paint(); } return 1; } });
setInterval(() => { if (!v && !au) { const y = scrollY; paint(); scrollTo(0, y); } }, 3e4); document.addEventListener('visibilitychange', () => { if (document.hidden && v && v.m === 'rec') { v.R.state !== 'inactive' && v.R.stop(); } else if (!document.hidden && !v) paint(); });
window.G = { S, add: ms => { addOff(ms); if (!v) paint(); }, comes, now, analyse, topicOf }; save(); paint(); setTimeout(() => plan(1), 2500);
