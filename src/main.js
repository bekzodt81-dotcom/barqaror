import { $, H, esc, now, addOff, buzz, load, store, sheet, shut, ban, notify, back, hm, left, dm } from './kit.js';
import { DOCS, QU, FIN } from './case.js';
const KEY = 'arx.v1', S = load(KEY, { t0: now(), req: {}, f: [], a: {}, miss: 0, seen: {}, fin: 0, end: 0, tr: 0 }), save = () => store(KEY, S);
const X = id => DOCS.find(d => d.id === id), here = d => !d.h || (S.req[d.id] && now() >= S.req[d.id] + d.h * H), solved = () => Object.keys(S.a).length, pend = () => DOCS.find(d => S.req[d.id] && !here(d));
const FACT = {}; DOCS.forEach(d => d.x.replace(/\[\[(\w+)\|([^\]]+)\]\]/g, (_, k, t) => { FACT[k] = { t, d }; }));
let v = { p: 'home' }, sel = [];
const paper = d => `<article class="pp ${d.ty ? 'ty' : ''}" style="--p:${d.c}"><div class="ph"><span>${d.k}</span><time>${d.dt}</time></div><h2>${d.t}</h2>${d.pic ? pic : ''}${d.x.split('\n').map(l => `<p>${esc(l).replace(/\[\[(\w+)\|([^\]]+)\]\]/g, (_, k, t) => `<span role="button" tabindex="0" class="fk ${S.f.includes(k) ? 'on' : ''}" data-a="fact" data-v="${k}">${t}</span>`)}</p>`).join('')}</article>`;
const pic = `<svg class="pc" viewBox="0 0 320 190" role="img" aria-label="Станция олдида тўрт киши"><rect width="320" height="190" fill="#8f8b80"/><path d="M0 120h320v70H0z" fill="#6d6a61"/><path d="M40 40h240v84H40z" fill="#b4afa1"/><path d="M28 42l132-30 132 30z" fill="#55524b"/><rect x="126" y="50" width="68" height="16" fill="#e6e2d5"/><text x="160" y="62" text-anchor="middle" font-size="11" font-family="Mo" font-weight="700" fill="#33312c">ҚУМТЕПА</text>${[[78, 1, '#3a3833'], [136, .9, '#4a5a66'], [196, 1.02, '#4d463b'], [250, .92, '#5e4a4a']].map(([x, k, c], i) => `<g transform="translate(${x} 178) scale(${k})"><path d="M-17 0v-54q0-20 17-20t17 20V0z" fill="${c}"/><circle cy="-86" r="12" fill="#cfc8b7"/><path d="M-12-88q0-14 12-14t12 14${i % 2 ? 'l3 16h-5v-14h-20v14h-5z' : 'q-12-6-24 0z'}" fill="#2b2925"/>${i === 1 ? '<rect x="-4" y="-46" width="15" height="19" fill="#efeadb" stroke="#33312c"/>' : ''}</g>`).join('')}<rect x="6" y="6" width="308" height="178" fill="none" stroke="#efece2" stroke-width="7"/></svg>`;
function home() {
  const L = DOCS.filter(here), R = DOCS.filter(d => !here(d)), p = pend(), n = solved();
  return `<main><header><small>Иш № 87/114</small><h1>Қумтепа, 1987</h1><p>${S.end ? 'Иш ёпилди.' : 'Бир кечада пул ва телеграфчи қиз йўқолган. Ҳамма қизни айблаган. Ҳужжатларни қайта ўқинг.'}</p></header>
  ${S.end && now() > S.end ? `<button class="tb let" data-a="let"><b>Сизга хат келди</b><span>Оқсойдан</span></button>` : S.end ? `<p class="nt">Қарор юборилди. Жавоб хати ${left(S.end - now())}дан кейин келади.</p>` : ''}
  <h2>Папкада</h2><div class="fl">${L.map(d => `<button data-a="doc" data-v="${d.id}" style="--p:${d.c}"><small>${d.k}</small><b>${d.t}</b>${S.seen[d.id] ? '' : '<i>янги</i>'}</button>`).join('')}</div>
  ${R.length ? `<h2>Архивдан сўраш</h2>${p ? `<p class="nt">«${p.t}» қидириляпти. ${left(S.req[p.id] + p.h * H - now())}дан кейин келади.</p>` : '<p class="nt">Архивчи бир вақтда битта ҳужжат қидиради.</p>'}${R.filter(d => (d.n || 0) <= n && !S.req[d.id]).map(d => `<button class="rq" data-a="req" data-v="${d.id}" ${p ? 'disabled' : ''}><b>${d.k}: ${d.t}</b><span>${d.h} соат</span></button>`).join('')}${R.some(d => (d.n || 0) > n) ? '<p class="nt">Саволларга жавоб топсангиз, яна ҳужжат очилади.</p>' : ''}` : ''}
  <h2>Саволлар <small>${n}/${QU.length}</small></h2>${QU.map((q, i) => S.a[i] ? `<div class="qa"><b>${q.q}</b><p>${q.a}</p></div>` : (q.n || 0) <= n ? `<button class="qq" data-a="q" data-v="${i}">${q.q}</button>` : '').join('')}
  ${n === QU.length && !S.end ? '<button class="go" data-a="fin">Қарор ёзиш</button>' : ''}</main>`;
}
const factRow = (k, s) => `<button class="fr ${s ? 'on' : ''}" data-a="sel" data-v="${k}"><small>${FACT[k].d.k}, ${FACT[k].d.t}</small>${esc(FACT[k].t)}</button>`;
function paint() {
  $('#app').innerHTML = v.p === 'home' ? home() : v.p === 'doc' ? `<main><button class="bk" data-a="home">‹ Папка</button>${paper(X(v.d))}<p class="nt">Шубҳали гапни босинг, дафтарингизга тушади. Дафтарда ${S.f.length} та факт.</p></main>`
    : v.p === 'q' ? `<main><button class="bk" data-a="home">‹ Папка</button><h1 class="s">${QU[v.i].q}</h1><p class="nt">Жавобни исботлайдиган иккита фактни танланг.</p>${S.f.length ? S.f.map(k => factRow(k, sel.includes(k))).join('') : '<p class="nt">Дафтар бўш. Аввал ҳужжатлардан факт белгиланг.</p>'}<button class="go" data-a="try" ${sel.length === 2 ? '' : 'disabled'}>Исботлаш</button><button class="tx" data-a="hint">Маслаҳат</button></main>`
      : v.p === 'fin' ? `<main><button class="bk" data-a="home">‹ Папка</button><h1 class="s">Қарор</h1>${FIN.q.map((q, i) => `<h2>${q[0]}</h2>${q[1].map((o, j) => `<button class="fr ${v.o[i] === j ? 'on' : ''}" data-a="fo" data-v="${i},${j}">${o}</button>`).join('')}`).join('')}<button class="go" data-a="fd" ${v.o.every(x => x != null) ? '' : 'disabled'}>Имзолаш</button></main>`
        : `<main><button class="bk" data-a="home">‹ Папка</button><article class="pp lt" style="--p:#f4f0e4">${FIN.let.split('\n').map(l => `<p>${l}</p>`).join('')}</article></main>`;
}
document.addEventListener('click', e => {
  if (e.target === $('#sh')) return shut(); const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, x = b.dataset.v, y = scrollY; buzz(); const top = () => { paint(); scrollTo(0, 0); };
  if (a === 'home') { v = { p: 'home' }; sel = []; top(); } if (a === 'doc') { v = { p: 'doc', d: x }; S.seen[x] = 1; save(); top(); } if (a === 'let') { v = { p: 'let' }; top(); }
  if (a === 'fact') { S.f = S.f.includes(x) ? S.f.filter(k => k !== x) : [...S.f, x]; save(); paint(); scrollTo(0, y); }
  if (a === 'req') { S.req[x] = now(); save(); paint(); scrollTo(0, y); plan(1); ban('Сўров юборилди', `${X(x).h} соатда келади.`); }
  if (a === 'q') { v = { p: 'q', i: +x }; sel = []; top(); } if (a === 'sel') { sel = sel.includes(x) ? sel.filter(k => k !== x) : [...sel.slice(-1), x]; paint(); scrollTo(0, y); }
  if (a === 'hint') ban('Маслаҳат', QU[v.i].hint);
  if (a === 'try') { const q = QU[v.i]; if (q.f.every(k => sel.includes(k))) { S.a[v.i] = 1; save(); sheet(`<h2>Исботланди</h2><p>${q.a}</p><button class="go" data-a="ok">Папкага қайтиш</button>`); v = { p: 'home' }; sel = []; top(); buzz([30, 40, 80]); } else { S.miss++; save(); ban('Бу икки факт саволга жавоб бермайди', 'Бошқасини синаб кўринг.'); } }
  if (a === 'ok') shut(); if (a === 'fin') { v = { p: 'fin', o: [null, null] }; top(); } if (a === 'fo') { const [i, j] = x.split(',').map(Number); v.o[i] = j; paint(); scrollTo(0, y); }
  if (a === 'fd') { if (FIN.q.every((q, i) => q[2] === v.o[i])) { S.end = now() + 10 * H; save(); v = { p: 'home' }; top(); sheet(`<h2>Иш ёпилди</h2><p>${FIN.end}</p><button class="go" data-a="ok">Имзолаш</button>`); plan(1); } else { S.tr++; save(); ban('Прокурор қарорни қайтарди', 'Далиллар бошқа нарсани айтяпти.'); } }
});
function plan(ask) { const A = [], p = pend(); if (p) A.push([S.req[p.id] + p.h * H, 'Архивдан ҳужжат келди', `${p.k}: ${p.t}`]); if (S.end) A.push([S.end, 'Сизга хат келди', 'Оқсойдан, 39 йил кейин.']); notify(A, ask, 'Архив'); }
back(() => { if (v.p !== 'home') { v = { p: 'home' }; sel = []; paint(); return 1; } });
let sg = ''; setInterval(() => { const s = DOCS.filter(here).length + ':' + (S.end && now() > S.end ? 1 : 0) + ':' + Math.floor(now() / 6e4); if (s !== sg && v.p === 'home') { const y = scrollY; paint(); scrollTo(0, y); } sg = s; }, 1000);
window.G = { S, QU, DOCS, add: ms => { addOff(ms); paint(); } }; save(); paint();

document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('fk')) e.target.click(); });
