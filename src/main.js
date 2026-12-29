import { $, H, D, esc, now, addOff, buzz, load, store, sheet, shut, ban, notify, back, dm, hm, left, rnd } from './kit.js';
import { E } from './exp.js';
const KEY = 'lab.v1', S = load(KEY, { t0: now(), b: [null, null, null], j: [], law: {}, id: 1, ok: 0 }), save = () => store(KEY, S), X = id => E.find(e => e.id === id);
const laws = () => Object.keys(S.law).length, open_ = i => i < 3 || laws() >= (i - 2) * 2;
/* якуний қиймат: икки омил кўпайтмаси, озгина табиий тафовут билан */
export const val = (e, o, sd) => { const r = rnd(sd)(); return e.f[0][1][o[0]][1] * e.f[1][1][o[1]][1] * (1 + (r - .5) * .06); };
const curve = p => p <= 0 ? 0 : p >= 1 ? 1 : (1 / (1 + Math.exp(-9 * (p - .5))) - .011) / .978;
const num = (e, v) => { const x = v * e.max, s = e.dec ? x.toFixed(e.dec) : String(Math.round(x)); return `${e.sg && x > .5 ? '+' : ''}${s.replace(/^-0$/, '0').replace('-', '−')} ${e.u}`; };
const cmp = (e, a, b) => Math.abs(a - b) < .075 ? 2 : a > b ? 0 : 1;
const prog = r => (now() - r.t) / (X(r.e).h * H);
let v = null;
const pic = (e, o, x) => `<svg viewBox="0 0 150 160" aria-hidden="true">${e.d(x, o)}</svg>`;
const labs = (e, o) => o.map((k, i) => `<span>${e.f[i][1][k][0]}</span>`).join('');
function home() {
  const busy = S.b.filter(Boolean).length;
  return `<main><header><h1>Лаборатория</h1><p>${laws()} / ${E.length * 2} қонун топилди</p></header>
  ${S.b.map((r, i) => { if (!r) return `<button class="bn em" data-a="new" data-v="${i}"><b>${i + 1}-стол бўш</b><span>Тажриба бошлаш</span></button>`; const e = X(r.e), p = prog(r); return `<button class="bn ${p >= 1 ? 'rd' : ''}" data-a="see" data-v="${i}"><div class="pr">${pic(e, r.o[0], curve(p) * val(e, r.o[0], r.i * 2))}${pic(e, r.o[1], curve(p) * val(e, r.o[1], r.i * 2 + 1))}</div><b>${e.n}</b><span>${p >= 1 ? 'Натижа тайёр. Очинг' : `${left(r.t + e.h * H - now())} қолди, ${dm(r.t + e.h * H)} ${hm(r.t + e.h * H)}`}</span><i class="pb"><u style="width:${Math.min(100, p * 100)}%"></u></i></button>`; }).join('')}
  <h2>Топилган қонунлар</h2>${laws() ? E.flatMap(e => [0, 1].map(k => S.law[e.id + k] ? `<div class="lw"><b>${e.n}: ${e.f[k][0].toLowerCase()}</b><p>${e.law[k]}</p></div>` : '')).join('') : '<p class="mu">Қонун очиш учун икки намунада фақат битта нарсани фарқ қилдиринг.</p>'}
  <h2>Журнал</h2>${S.j.length ? `<p class="mu">Тахминингиз ${S.j.length} тадан ${S.ok} марта тўғри чиқди.</p>${S.j.slice(0, 30).map(r => { const e = X(r.e); return `<div class="jr"><small>${dm(r.t)}</small><b>${e.n}</b><p>А (${r.o[0].map((k, i) => e.f[i][1][k][0].toLowerCase()).join(', ')}): ${num(e, r.v[0])}<br>Б (${r.o[1].map((k, i) => e.f[i][1][k][0].toLowerCase()).join(', ')}): ${num(e, r.v[1])}</p></div>`; }).join('')}` : '<p class="mu">Биринчи натижадан кейин тўлади.</p>'}</main>`;
}
function view() {
  const bk = '<button class="bk" data-a="x">‹ Столлар</button>';
  if (v.m === 'pick') return `<main>${bk}<h1 class="s">Нимани текширамиз?</h1>${E.map((e, i) => open_(i) ? `<button class="ex" data-a="ex" data-v="${e.id}">${pic(e, [1, i === 5 ? 1 : 0], e.sg ? .2 : .55)}<div><b>${e.n}</b><span>${e.m}</span><small>${e.h < 24 ? e.h + ' соат' : e.h / 24 + ' кун'}, ${[0, 1].filter(k => S.law[e.id + k]).length}/2 қонун</small></div></button>` : `<div class="ex lk"><div><b>${e.n}</b><span>Яна ${(i - 2) * 2 - laws()} та қонун топсангиз очилади</span></div></div>`).join('')}</main>`;
  const e = X(v.e);
  if (v.m === 'set') { const df = [0, 1].filter(k => v.o[0][k] !== v.o[1][k]).length;
    return `<main>${bk}<h1 class="s">${e.n}</h1><p>${e.m}</p>${e.f.map((f, k) => `<h2>${f[0]}</h2>${[0, 1].map(s => `<div class="op"><i>${'АБ'[s]}</i><div>${f[1].map((q, j) => `<button data-a="o" data-v="${s},${k},${j}" class="${v.o[s][k] === j ? 'on' : ''}" aria-pressed="${v.o[s][k] === j}">${q[0]}</button>`).join('')}</div></div>`).join('')}`).join('')}
    <p class="chk ${df === 1 ? 'g' : ''}">${df === 0 ? 'Намуналар бир хил. Нимани солиштирасиз?' : df === 1 ? 'Тоза тажриба: фақат битта нарса фарқ қиляпти.' : 'Икки нарса фарқ қиляпти. Натижа чиқади, лекин сабабини билиб бўлмайди.'}</p>
    <h2>Тахминингиз</h2><div class="pd">${[`А ${e.more}`, `Б ${e.more}`, 'Фарқи бўлмайди'].map((t, i) => `<button data-a="pd" data-v="${i}" class="${v.p === i ? 'on' : ''}" aria-pressed="${v.p === i}">${t}</button>`).join('')}</div><button class="go" data-a="go" ${df && v.p != null ? '' : 'disabled'}>Бошлаш<small>Натижа ${dm(now() + e.h * H)}, ${hm(now() + e.h * H)} да</small></button><details><summary>Уйда ҳам қилиб кўриш</summary><p>${e.home}</p></details></main>`; }
  const r = S.b[v.i] || v.r, p = Math.min(1, prog(r)), c = curve(p), V = [0, 1].map(s => val(e, r.o[s], r.i * 2 + s)), w = cmp(e, ...V), df = [0, 1].filter(k => r.o[0][k] !== r.o[1][k]);
  return `<main>${bk}<h1 class="s">${e.n}</h1><div class="two">${[0, 1].map(s => `<div><i>${'АБ'[s]}</i>${pic(e, r.o[s], c * V[s])}<b>${num(e, c * V[s])}</b>${labs(e, r.o[s])}</div>`).join('')}</div>
  ${v.m === 'see' ? `<p class="ti"><b>${left(r.t + e.h * H - now())}</b> қолди. Ҳозирги ҳолат ҳам ҳақиқий: истаган пайтда келиб кузатинг.</p><p>Тахминингиз: ${[`А ${e.more}`, `Б ${e.more}`, 'фарқи бўлмайди'][r.p]}.</p><details><summary>Уйда ҳам қилиб кўриш</summary><p>${e.home}</p></details><button class="tx" data-a="kill">Тажрибани тўхтатиш</button>`
      : `<p class="ti"><b>${w === r.p ? 'Тахминингиз тўғри' : 'Тахмин бошқача эди'}</b> ${[`А ${e.more}`, `Б ${e.more}`, 'Фарқ сезилмади'][w]}.</p>${df.length === 1 ? `<div class="lw nw"><b>${v.nw ? 'Янги қонун' : 'Қонун тасдиқланди'}: ${e.f[df[0]][0].toLowerCase()}</b><p>${e.law[df[0]]}</p></div>` : `<div class="lw"><b>Сабаби номаълум</b><p>Намуналарда икки нарса фарқ қилган эди. Қайси бири таъсир қилганини билиш учун фақат биттасини ўзгартириб қайтаринг.</p></div>`}<button class="go" data-a="fin">Журналга ёзиш</button>`}</main>`;
}
function paint() { $('#app').innerHTML = v ? view() : home(); }
document.addEventListener('click', q => {
  if (q.target === $('#sh')) return shut(); const b = q.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, x = b.dataset.v; buzz();
  const top = () => { paint(); scrollTo(0, 0); };
  if (a === 'x') { if (v.m === 'res') return finish(); v = v.m === 'set' ? { m: 'pick', i: v.i } : null; top(); }
  if (a === 'new') { v = { m: 'pick', i: +x }; top(); }
  if (a === 'ex') { v = { m: 'set', i: v.i, e: x, o: [[0, 0], [0, 0]], p: null }; const best = f => f[1].reduce((m, q, j, A) => q[1] > A[m][1] ? j : m, 0), z = X(x).f.map(best); v.o = [[...z], [...z]]; top(); }
  if (a === 'o') { const [s, k, j] = x.split(',').map(Number); v.o[s][k] = j; const y = scrollY; paint(); scrollTo(0, y); }
  if (a === 'pd') { v.p = +x; const y = scrollY; paint(); scrollTo(0, y); }
  if (a === 'go') { S.b[v.i] = { e: v.e, o: v.o, p: v.p, t: now(), i: S.id++ }; save(); v = null; top(); ban('Тажриба бошланди', 'Натижа тайёр бўлганда хабар келади.'); plan(1); }
  if (a === 'see') { const r = S.b[x]; if (prog(r) >= 1) { const df = [0, 1].filter(k => r.o[0][k] !== r.o[1][k]), k = r.e + df[0]; v = { m: 'res', e: r.e, i: +x, nw: df.length === 1 && !S.law[k] }; if (df.length === 1) S.law[k] = 1; save(); buzz([30, 40, 80]); } else v = { m: 'see', e: r.e, i: +x }; top(); }
  if (a === 'fin') finish();
  if (a === 'kill') sheet(`<h2>Тўхтатайликми?</h2><p>Намуналар ташлаб юборилади, натижа бўлмайди.</p><button class="go" data-a="ky">Тўхтатиш</button><button class="tx" data-a="ok">Кутаман</button>`);
  if (a === 'ky') { S.b[v.i] = null; save(); shut(); v = null; top(); plan(); } if (a === 'ok') shut();
});
function finish() { const r = S.b[v.i], e = X(r.e), V = [0, 1].map(s => val(e, r.o[s], r.i * 2 + s)); if (cmp(e, ...V) === r.p) S.ok++; S.j.unshift({ e: r.e, o: r.o, v: V.map(z => +z.toFixed(3)), t: r.t }); S.b[v.i] = null; save(); v = null; paint(); scrollTo(0, 0); }
function plan(ask) { const A = []; S.b.forEach(r => { if (!r) return; const e = X(r.e), T = e.h * H; if (e.h >= 24) A.push([r.t + T * .5, e.n, 'Ярми ўтди. Намуналарда фарқ кўриняпти, бир қаранг.']); A.push([r.t + T, 'Натижа тайёр', `${e.n}: тахминингиз тўғри чиқдимикин?`]); }); notify(A.map(x => { const d = new Date(x[0]); if (d.getHours() < 7) d.setHours(7, 0, 0, 0); return [+d, x[1], x[2]]; }), ask, 'Тажрибалар'); }
back(() => { if (v) { v.m === 'res' ? finish() : (v = null, paint()); return 1; } });
setInterval(() => { if (!v || v.m === 'see') { if (v && prog(S.b[v.i]) >= 1) v = null; const y = scrollY; paint(); scrollTo(0, y); } }, 3e4); document.addEventListener('visibilitychange', () => { if (!document.hidden && !v) paint(); });
window.G = { S, E, val, cmp, add: ms => { addOff(ms); if (v && v.m === 'see') v = null; paint(); } }; save(); paint();
