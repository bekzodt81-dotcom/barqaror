/* Barqaror — yadro: ma'lumotlar, saqlash, hisob-kitoblar */
'use strict';
const KEY = 'barqaror_v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad2 = n => String(n).padStart(2, '0');
const todayStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const monthKey = (s) => s.slice(0, 7);
const curMonth = () => todayStr().slice(0, 7);
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return todayStr(d); };
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 86400000);
const daysInMonth = (mk) => { const [y, m] = mk.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const MONTHS_S = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const WD = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const monthName = mk => { const [y, m] = mk.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
const prevMonth = (mk, n = 1) => { const [y, m] = mk.split('-').map(Number); const d = new Date(y, m - 1 - n, 1); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const DEFAULT_CATS = [
  // xarajat: group need=zarur, want=istak
  ['Oziq-ovqat', '🛒', 'exp', 'need', '#22c58b'], ['Kafe va restoran', '🍔', 'exp', 'want', '#ff8a4c'],
  ['Transport', '🚕', 'exp', 'need', '#4d9fff'], ['Yoqilg\'i', '⛽', 'exp', 'need', '#5b8cff'],
  ['Kommunal', '💡', 'exp', 'need', '#ffc145'], ['Uy-joy / ijara', '🏠', 'exp', 'need', '#c38b5f'],
  ['Aloqa va internet', '📱', 'exp', 'need', '#3ec5e0'], ['Sog\'liq', '💊', 'exp', 'need', '#ff5c6c'],
  ['Kiyim', '👕', 'exp', 'want', '#a57bff'], ['Bola uchun', '🍼', 'exp', 'need', '#ff9ec7'],
  ['Ta\'lim', '📚', 'exp', 'need', '#7bd389'], ['Ko\'ngilochar', '🎮', 'exp', 'want', '#e66bff'],
  ['Sovg\'alar', '🎁', 'exp', 'want', '#ff6b9a'], ['Xayriya / sadaqa', '🤲', 'exp', 'need', '#2fbf9b'],
  ['Obunalar', '🔁', 'exp', 'want', '#8f9bff'], ['Uy-ro\'zg\'or', '🧺', 'exp', 'need', '#b0a37b'],
  ['Go\'zallik', '💇', 'exp', 'want', '#ffa3d1'], ['Boshqa', '📦', 'exp', 'want', '#8a96a8'],
  ['Oylik maosh', '💼', 'inc', '', '#22c58b'], ['Qo\'shimcha daromad', '💸', 'inc', '', '#4d9fff'],
  ['Biznes', '🏪', 'inc', '', '#ffc145'], ['Sovg\'a / yordam', '🎉', 'inc', '', '#ff6b9a'],
  ['Bonus / mukofot', '🏆', 'inc', '', '#a57bff'], ['Boshqa kirim', '➕', 'inc', '', '#8a96a8'],
];

function freshState() {
  return {
    v: 1,
    settings: {
      name: '', rate: 12900, rateDate: '', hourlyWage: 0, monthlyBudget: 0, pin: '', theme: 'dark',
      reminderOn: true, reminderTime: '21:00', coolHours: 24, impulsePct: 5, hideBal: false, onboarded: false,
      lastBackup: '', quoteIdx: 0, createdAt: todayStr()
    },
    accounts: [
      { id: 'a_cash', name: 'Naqd pul', icon: '💵', currency: 'UZS', type: 'cash', initial: 0 },
      { id: 'a_card', name: 'Plastik karta', icon: '💳', currency: 'UZS', type: 'card', initial: 0 },
      { id: 'a_usd', name: 'Dollar', icon: '💲', currency: 'USD', type: 'cash', initial: 0 },
    ],
    categories: DEFAULT_CATS.map((c, i) => ({ id: 'c' + i, name: c[0], icon: c[1], type: c[2], group: c[3], color: c[4] })),
    tx: [], budgets: {}, goals: [], debts: [], recurring: [], wishes: [], notified: {}
  };
}

let S;
function load() {
  try { const raw = localStorage.getItem(KEY); S = raw ? JSON.parse(raw) : freshState(); }
  catch (e) { S = freshState(); }
  const f = freshState();
  for (const k in f) if (S[k] === undefined) S[k] = f[k];
  for (const k in f.settings) if (S.settings[k] === undefined) S.settings[k] = f.settings[k];
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.error(e); } }

/* ---------- pul formatlash ---------- */
function fmtNum(n, dec = 0) {
  const neg = n < 0; n = Math.abs(n);
  let [i, d] = n.toFixed(dec).split('.');
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '−' : '') + i + (d && +d ? ',' + d : '');
}
function money(n, cur = 'UZS', opts = {}) {
  if (S.settings.hideBal && opts.hideable) return '••••••';
  if (cur === 'USD') return '$' + fmtNum(n, 2);
  return fmtNum(Math.round(n)) + (opts.short ? '' : ' so\'m');
}
function shortMoney(n) {
  const a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e9) return s + (a / 1e9).toFixed(1).replace('.0', '') + ' mlrd';
  if (a >= 1e6) return s + (a / 1e6).toFixed(1).replace('.0', '') + ' mln';
  if (a >= 1e3) return s + Math.round(a / 1e3) + ' ming';
  return s + Math.round(a);
}
const toUZS = (amt, cur) => cur === 'USD' ? amt * (S.settings.rate || 0) : amt;
const parseAmt = s => { const v = parseFloat(String(s).replace(/\s/g, '').replace(',', '.')); return isNaN(v) ? 0 : v; };

/* ---------- topish ---------- */
const acc = id => S.accounts.find(a => a.id === id);
const cat = id => S.categories.find(c => c.id === id) || { name: 'Nomaʼlum', icon: '❔', color: '#888', group: 'want' };
const txCur = t => (acc(t.accountId) || {}).currency || 'UZS';
const txUZS = t => toUZS(t.amount, txCur(t));

/* ---------- balanslar ---------- */
function accBalance(id) {
  const a = acc(id); if (!a) return 0;
  let b = +a.initial || 0;
  for (const t of S.tx) {
    if (t.accountId === id) {
      if (t.type === 'inc' || t.type === 'debt_in' || t.type === 'goal_out') b += t.amount;
      else b -= t.amount; // exp, transfer, debt_out, goal_in
    }
    if (t.type === 'transfer' && t.toAccountId === id) b += (t.toAmount ?? t.amount);
  }
  return b;
}
const totalUZS = () => S.accounts.filter(a => !a.archived).reduce((s, a) => s + toUZS(accBalance(a.id), a.currency), 0);
const goalsSavedUZS = () => S.goals.reduce((s, g) => s + toUZS(g.saved, g.currency || 'UZS'), 0);

/* ---------- davr statistikasi ---------- */
const txIn = (from, to) => S.tx.filter(t => t.date >= from && t.date <= to);
const monthTx = mk => S.tx.filter(t => monthKey(t.date) === mk);
function sumType(list, type) { return list.filter(t => t.type === type).reduce((s, t) => s + txUZS(t), 0); }
function monthStats(mk) {
  const l = monthTx(mk);
  const inc = sumType(l, 'inc'), exp = sumType(l, 'exp');
  const saved = l.filter(t => t.type === 'goal_in').reduce((s, t) => s + txUZS(t), 0) - l.filter(t => t.type === 'goal_out').reduce((s, t) => s + txUZS(t), 0);
  return { inc, exp, net: inc - exp, saved };
}
function catSpend(mk, catId) { return monthTx(mk).filter(t => t.type === 'exp' && t.categoryId === catId).reduce((s, t) => s + txUZS(t), 0); }
function byCat(list) {
  const m = {}; for (const t of list) if (t.type === 'exp') m[t.categoryId] = (m[t.categoryId] || 0) + txUZS(t);
  return Object.entries(m).map(([id, v]) => ({ id, v })).sort((a, b) => b.v - a.v);
}
function avgMonthlyExp(n = 3) {
  const cm = curMonth(); let s = 0, c = 0;
  for (let i = 1; i <= n; i++) { const mk = prevMonth(cm, i); const e = monthStats(mk).exp; if (e > 0) { s += e; c++; } }
  if (!c) { // tarix yo'q — joriy oy bo'yicha prognoz
    const e = monthStats(cm).exp, d = new Date().getDate();
    return e ? e / d * daysInMonth(cm) : (S.settings.monthlyBudget || 0);
  }
  return s / c;
}
function avgMonthlyInc(n = 3) {
  const cm = curMonth(); let s = 0, c = 0;
  for (let i = 0; i <= n; i++) { const e = monthStats(prevMonth(cm, i)).inc; if (e > 0) { s += e; c++; } }
  return c ? s / c : 0;
}

/* ---------- bugun qancha sarflash mumkin ---------- */
function safeToSpend() {
  const mk = curMonth(), b = S.settings.monthlyBudget;
  if (!b) return null;
  const spentMonth = monthStats(mk).exp;
  const t = todayStr();
  const spentToday = S.tx.filter(x => x.type === 'exp' && x.date === t).reduce((s, x) => s + txUZS(x), 0);
  const dLeft = daysInMonth(mk) - new Date().getDate() + 1;
  const pool = b - (spentMonth - spentToday);
  const daily = Math.max(0, pool / dLeft);
  return { daily, spentToday, left: daily - spentToday, monthLeft: b - spentMonth, budget: b, spentMonth, dLeft };
}

/* ---------- streak ---------- */
function loggedDays() { const s = new Set(S.tx.map(t => t.ts ? todayStr(new Date(t.ts)) : t.date)); S.tx.forEach(t => s.add(t.date)); return s; }
function streak() {
  const s = loggedDays(); let d = todayStr(), n = 0;
  if (!s.has(d)) d = addDays(d, -1);
  while (s.has(d)) { n++; d = addDays(d, -1); }
  return n;
}
function noSpendDays(mk) {
  const cm = curMonth(); const last = mk === cm ? new Date().getDate() - 1 : daysInMonth(mk);
  const spent = new Set(monthTx(mk).filter(t => t.type === 'exp').map(t => t.date)); let n = 0;
  const start = S.settings.createdAt || '2000-01-01';
  for (let d = 1; d <= last; d++) { const ds = `${mk}-${pad2(d)}`; if (ds >= start && !spent.has(ds)) n++; }
  return n;
}

/* ---------- favqulodda zaxira ---------- */
function cushion() {
  const savingsAcc = S.accounts.filter(a => a.type === 'savings').reduce((s, a) => s + toUZS(accBalance(a.id), a.currency), 0);
  const em = S.goals.filter(g => g.emergency).reduce((s, g) => s + toUZS(g.saved, g.currency || 'UZS'), 0);
  const total = savingsAcc + em; const avg = avgMonthlyExp();
  return { total, avg, months: avg ? total / avg : 0 };
}

/* ---------- qarzlar ---------- */
const debtPaid = d => (d.payments || []).reduce((s, p) => s + p.amount, 0);
const debtLeft = d => Math.max(0, d.amount - debtPaid(d));

/* ---------- moliyaviy salomatlik (0–100) ---------- */
function healthScore() {
  const parts = []; const mk = curMonth();
  // 1. jamg'arma ulushi (oxirgi 2 oy)
  let inc = 0, exp = 0; for (let i = 0; i < 2; i++) { const s = monthStats(prevMonth(mk, i)); inc += s.inc; exp += s.exp; }
  const rate = inc ? (inc - exp) / inc : 0;
  const p1 = Math.max(0, Math.min(25, rate / 0.2 * 25)); parts.push(['Jamg\'arma ulushi', p1, 25, inc ? `${Math.round(rate * 100)}% (maqsad ≥20%)` : 'Kirim kiritilmagan']);
  // 2. byudjet intizomi
  const ss = safeToSpend(); let p2 = 12;
  if (ss) { const dom = new Date().getDate(), exp2 = ss.budget * dom / daysInMonth(mk); p2 = ss.spentMonth <= exp2 ? 25 : Math.max(0, 25 - (ss.spentMonth - exp2) / exp2 * 50); }
  const lim = Object.entries(S.budgets).filter(([, v]) => v > 0); const over = lim.filter(([id, v]) => catSpend(mk, id) > v).length;
  if (lim.length) p2 = Math.max(0, p2 - over * 4);
  parts.push(['Byudjet intizomi', p2, 25, ss ? (over ? `${over} ta limitdan oshgan` : 'Reja doirasida') : 'Oylik byudjet belgilanmagan']);
  // 3. zaxira yostig'i
  const c = cushion(); const p3 = Math.min(25, c.months / 6 * 25);
  parts.push(['Xavfsizlik yostig\'i', p3, 25, `${c.months.toFixed(1)} oylik xarajat (maqsad 6 oy)`]);
  // 4. qarz yuki
  const owe = S.debts.filter(d => d.dir === 'took' && !d.closed).reduce((s, d) => s + toUZS(debtLeft(d), d.currency), 0);
  const mi = avgMonthlyInc() || S.settings.monthlyBudget || 1; const dr = owe / mi;
  const p4 = owe === 0 ? 15 : Math.max(0, 15 - dr * 7.5); parts.push(['Qarz yuki', p4, 15, owe ? `${shortMoney(owe)} so'm qarz` : 'Qarzingiz yo\'q 👏']);
  // 5. odat
  const st = streak(); const p5 = Math.min(10, st / 14 * 10); parts.push(['Hisob yuritish odati', p5, 10, `${st} kun ketma-ket`]);
  const total = Math.round(parts.reduce((s, p) => s + p[1], 0));
  return { total, parts };
}

/* ---------- maqsad tahlili ---------- */
function goalInfo(g) {
  const left = Math.max(0, g.target - g.saved), pct = g.target ? Math.min(100, g.saved / g.target * 100) : 0;
  let perMonth = 0, perDay = 0, daysLeft = null;
  if (g.deadline) { daysLeft = daysBetween(todayStr(), g.deadline); const m = Math.max(daysLeft / 30.4, 0.03); perMonth = left / m; perDay = left / Math.max(daysLeft, 1); }
  // so'nggi 60 kun tezligi bo'yicha prognoz
  const from = addDays(todayStr(), -60);
  const ins = (g.history || []).filter(h => h.date >= from).reduce((s, h) => s + h.amount, 0);
  const speed = ins / 60; const eta = speed > 0 ? Math.ceil(left / speed) : null;
  return { left, pct, perMonth, perDay, daysLeft, eta, done: g.saved >= g.target };
}
function mainGoal() { return S.goals.filter(g => !goalInfo(g).done).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))[0]; }
/* xarid maqsadni necha kunga kechiktiradi */
function delayDays(amountUZS) {
  const g = mainGoal(); if (!g) return null;
  const gi = goalInfo(g); const gUZSperDay = toUZS(gi.perDay || 0, g.currency || 'UZS');
  let perDay = gUZSperDay;
  if (!perDay) { const from = addDays(todayStr(), -60); const ins = (g.history || []).filter(h => h.date >= from).reduce((s, h) => s + h.amount, 0); perDay = toUZS(ins / 60, g.currency || 'UZS'); }
  if (!perDay) return { g, days: null };
  return { g, days: Math.ceil(amountUZS / perDay) };
}
const workHours = uzs => S.settings.hourlyWage ? uzs / S.settings.hourlyWage : null;

/* ---------- doimiy to'lovlar ---------- */
function nextAfter(dateS, period) {
  const d = parseD(dateS);
  if (period === 'weekly') d.setDate(d.getDate() + 7);
  else if (period === 'yearly') d.setFullYear(d.getFullYear() + 1);
  else { const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + 1); d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); }
  return todayStr(d);
}
const recMonthly = r => r.period === 'weekly' ? r.amount * 4.33 : r.period === 'yearly' ? r.amount / 12 : r.amount;

/* ---------- avtomatik maslahatlar ---------- */
function insights() {
  const out = []; const mk = curMonth(), pm = prevMonth(mk); const dom = new Date().getDate(), dim = daysInMonth(mk);
  const cur = byCat(monthTx(mk)), prev = Object.fromEntries(byCat(monthTx(pm)).map(x => [x.id, x.v]));
  for (const c of cur.slice(0, 6)) {
    const p = prev[c.id]; if (!p || dom < 7) continue;
    const proj = c.v / dom * dim; const diff = (proj - p) / p;
    if (diff > 0.25 && proj - p > 50000) out.push(['y', '📈', `${cat(c.id).name} xarajati shu sur'atda o'tgan oydan ${Math.round(diff * 100)}% ko'p bo'ladi (~${shortMoney(proj - p)} so'm ortiq).`]);
  }
  for (const [id, lim] of Object.entries(S.budgets)) {
    if (!lim) continue; const s = catSpend(mk, id), c = cat(id);
    if (s > lim) out.push(['r', '🚨', `${c.icon} ${c.name}: limit ${shortMoney(s - lim)} so'mga oshib ketdi.`]);
    else if (s > lim * 0.8) out.push(['y', '⚠️', `${c.icon} ${c.name}: limitning ${Math.round(s / lim * 100)}% ishlatildi, ${shortMoney(lim - s)} so'm qoldi.`]);
  }
  const wantSum = monthTx(mk).filter(t => t.type === 'exp' && cat(t.categoryId).group === 'want').reduce((s, t) => s + txUZS(t), 0);
  const ms = monthStats(mk);
  if (ms.inc && wantSum / ms.inc > 0.3) out.push(['y', '🎯', `Istaklarga daromadning ${Math.round(wantSum / ms.inc * 100)}% ketdi. 50/30/20 qoidasi bo'yicha 30% dan oshmasligi tavsiya etiladi.`]);
  const c = cushion(); if (c.avg && S.tx.length >= 20 && c.months < 3) out.push(['b', '🛟', `Xavfsizlik yostig'ingiz ${c.months.toFixed(1)} oyga yetadi. Kamida 3–6 oylik xarajat (${shortMoney(c.avg * 3)}–${shortMoney(c.avg * 6)} so'm) yig'ish tavsiya qilinadi.`]);
  const t = todayStr(); const dueSoon = S.recurring.filter(r => r.active !== false && daysBetween(t, r.nextDate) <= 3);
  for (const r of dueSoon) { const dd = daysBetween(t, r.nextDate); out.push([dd < 0 ? 'r' : 'b', '🔔', `${r.name}: ${dd < 0 ? Math.abs(dd) + ' kun kechikdi' : dd === 0 ? 'bugun to\'lanadi' : dd + ' kundan keyin'} — ${money(r.amount, r.currency)}`]); }
  const overdue = S.debts.filter(d => !d.closed && d.due && d.due < t);
  for (const d of overdue) out.push(['r', '⏰', `${d.person} bilan qarz muddati o'tgan (${d.dir === 'took' ? 'siz qaytarishingiz' : 'sizga qaytarilishi'} kerak): ${money(debtLeft(d), d.currency)}`]);
  const ready = S.wishes.filter(w => w.status === 'waiting' && Date.now() >= w.coolUntil);
  if (ready.length) out.push(['g', '🧊', `${ready.length} ta istak "sovush" vaqtini o'tadi. Hali ham kerakmi — qaror qiling.`]);
  return out;
}

/* ---------- yutuqlar ---------- */
function achievements() {
  const st = streak(), cm = curMonth(); const skipped = S.wishes.filter(w => w.status === 'skipped');
  const reached = S.goals.filter(g => goalInfo(g).done).length;
  const prevOk = (() => { const pm = prevMonth(cm); const b = S.settings.monthlyBudget; const e = monthStats(pm).exp; return b && e > 0 && e <= b; })();
  return [
    ['🌱', 'Ilk qadam', 'Birinchi yozuv', S.tx.length >= 1],
    ['🔥', '7 kunlik olov', '7 kun ketma-ket yozuv', st >= 7],
    ['⚡', '30 kun intizom', '30 kun ketma-ket', st >= 30],
    ['🎯', 'Maqsad qo\'ydi', 'Birinchi maqsad', S.goals.length >= 1],
    ['🏆', 'Maqsadga erishdi', 'Maqsad 100%', reached >= 1],
    ['🧊', 'Sovuqqon', '3 ta impuls xaridni rad etdi', skipped.length >= 3],
    ['🛡️', 'Temir iroda', '10 ta impuls xaridni rad etdi', skipped.length >= 10],
    ['🚫', 'Xarajatsiz kunlar', 'Bir oyda 5 ta xarajatsiz kun', noSpendDays(cm) >= 5 || noSpendDays(prevMonth(cm)) >= 5],
    ['📊', 'Rejali', 'Oylik byudjet belgiladi', S.settings.monthlyBudget > 0],
    ['✅', 'Byudjet ustasi', 'Oyni byudjet ichida yakunladi', prevOk],
    ['🛟', 'Yostiq 1 oy', 'Zaxira ≥ 1 oylik xarajat', cushion().months >= 1],
    ['🏰', 'Qal\'a', 'Zaxira ≥ 6 oylik xarajat', cushion().months >= 6],
    ['🤝', 'Qarzsiz', 'Barcha olingan qarzlar yopildi', S.debts.some(d => d.dir === 'took') && !S.debts.some(d => d.dir === 'took' && !d.closed)],
    ['💾', 'Ehtiyotkor', 'Zaxira nusxa oldi', !!S.settings.lastBackup],
    ['💯', '100 yozuv', '100 ta operatsiya', S.tx.length >= 100],
  ];
}

const QUOTES = [
  'Tomchi-tomchi ko\'l bo\'lur. Har kungi kichik tejash — katta maqsad poydevori.',
  'Avval o\'zingga to\'la: maosh tushishi bilan bir qismini jamg\'armaga o\'tkaz.',
  'Kerak emas narsani sotib olsang, tez orada kerakli narsangni sotasan.',
  'Pulni nazorat qilmasang, pul seni nazorat qiladi.',
  'Boylik — qancha topganing emas, qancha saqlab qolganing.',
  'Bugungi "kichik" xarajat — ertangi orzuyingning bir bo\'lagi.',
  'Ko\'rpangga qarab oyoq uzat.',
  'Har bir so\'m — vaqtingdan bir bo\'lak. Uni nimaga almashtirayotganingni bil.',
  'Xavfsizlik yostig\'i — tinch uyquning garovi.',
  'Byudjet — o\'zingni cheklash emas, pulingga yo\'l ko\'rsatish.',
  'Sabr qilgan — murodiga yetar. Istakni 24 soat kutib ko\'r.',
  'Qarz — bugun olgan quvonching uchun ertaga to\'laydigan narx.',
  'Daromad oshishi emas, odatlar o\'zgarishi boy qiladi.',
  'Yozib borilgan xarajat 20–30% ga kamayadi — chunki sen uni ko\'rasan.',
  'Kam-kam o\'rgan, dono bo\'lursan; tejab-tejab yig\', boy bo\'lursan.',
  'Maqsadsiz pul tez tugaydi. Har bir so\'mga vazifa ber.',
  'Moliyaviy erkinlik — "xohlamayman" deyish imkoniyati.',
  'Chegirma — tejash emas, agar u narsa umuman kerak bo\'lmasa.',
  'Bir kun xarajatsiz yashab ko\'r — o\'zingni kuchli his qilasan.',
  'Oilang uchun eng yaxshi sovg\'a — moliyaviy xotirjamlik.',
  'Halol mehnat bilan topilgan pulning barakasi — uni isrof qilmaslikda.',
  'Isrofgarchilik — barakaning dushmani.',
  'Bugun ekkan urug\'ingni ertaga o\'rasan. Jamg\'arma ham shunday.',
  'Kattalarni ko\'rib o\'rganma, hisobni yozib o\'rgan.',
  'Har oy kichik bo\'lsa ham jamg\'ar — muntazamlik summadan muhimroq.',
  'Avval zarurat, keyin qulaylik, eng oxirida hashamat.',
  'Kutilmagan xarajat kutilmagan emas — u faqat rejalashtirilmagan.',
  'Pul — yaxshi xizmatkor, ammo yomon xo\'jayin.',
  'Taqqoslama: boshqalarning hashamati sening qarzing bo\'lmasin.',
  'Kichik g\'alabalarni nishonla — har bir to\'liq oy — yutuq.',
];
