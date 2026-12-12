/* Asosiy interfeys: navigatsiya, bosh sahifa, tarix, hisobot, menyu */
'use strict';
let route = 'home', stack = [], view = { month: curMonth(), filter: 'all', q: '', rmonth: curMonth(), debtTab: 'took' };
const $ = s => document.querySelector(s);
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

const TITLES = { home: '', history: 'Tarix', reports: 'Hisobot', menu: 'Menyu', goals: 'Maqsadlar', budgets: 'Byudjet va limitlar', debts: 'Qarzlar', recurring: 'Doimiy to\'lovlar', wishes: 'Istaklar (impuls stop)', accounts: 'Hisoblar va hamyonlar', tools: 'Kalkulyatorlar', ach: 'Yutuqlar', settings: 'Sozlamalar', cats: 'Kategoriyalar', health: 'Moliyaviy salomatlik', tips: 'Maslahatlar' };
const MAIN = ['home', 'history', 'reports', 'menu'];
function go(r, push = true) { if (push && !MAIN.includes(r)) stack.push(route); if (MAIN.includes(r)) stack = []; route = r; render(); window.scrollTo(0, 0); }
function back() { route = stack.pop() || 'home'; render(); window.scrollTo(0, 0); }

function render() {
  document.body.classList.toggle('light', S.settings.theme === 'light');
  const main = MAIN.includes(route);
  const title = route === 'home' ? `<div><div class="xs mut">${WD[new Date().getDay()]}, ${new Date().getDate()} ${MONTHS[new Date().getMonth()].toLowerCase()}</div><h1>Salom${S.settings.name ? ', ' + esc(S.settings.name) : ''} 👋</h1></div>` : `<h1>${TITLES[route]}</h1>`;
  const left = main ? '' : `<button class="ib" onclick="back()">←</button>`;
  const right = route === 'home' ? `<button class="ib" onclick="toggleHide()">${S.settings.hideBal ? '🙈' : '👁'}</button><button class="ib" onclick="go('settings')">⚙️</button>` : '';
  const pages = { home: pHome, history: pHistory, reports: pReports, menu: pMenu, goals: pGoals, budgets: pBudgets, debts: pDebts, recurring: pRecurring, wishes: pWishes, accounts: pAccounts, tools: pTools, ach: pAch, settings: pSettings, cats: pCats, health: pHealth, tips: pTips };
  $('#app').innerHTML = `<div class="top">${left}${route === 'home' ? title + '<div class="sp"></div>' : title}${right}</div><div class="page">${pages[route]()}</div>`;
  $('#nav').innerHTML = [['home', '🏠', 'Asosiy'], ['history', '🧾', 'Tarix'], ['fab'], ['reports', '📊', 'Hisobot'], ['menu', '☰', 'Menyu']].map(n => n[0] === 'fab'
    ? `<button class="fab" onclick="openTx('exp')" aria-label="Qo'shish">+</button>`
    : `<button class="${route === n[0] || (n[0] === 'menu' && !MAIN.includes(route)) ? 'on' : ''}" onclick="go('${n[0]}')"><span class="ni">${n[1]}</span>${n[2]}</button>`).join('');
}
function toggleHide() { S.settings.hideBal = !S.settings.hideBal; save(); render(); }

/* ---------- operatsiya qatori ---------- */
function txRow(t) {
  let icon, title, sub, cls, sign, color = 'var(--card2)';
  const a = acc(t.accountId) || { name: '?' }, cur = txCur(t);
  if (t.type === 'exp' || t.type === 'inc') { const c = cat(t.categoryId); icon = c.icon; title = c.name; color = c.color + '26'; sign = t.type === 'exp' ? '−' : '+'; cls = t.type === 'exp' ? '' : 'pos'; }
  else if (t.type === 'transfer') { icon = '🔄'; title = 'O\'tkazma'; sign = ''; cls = 'mut'; sub = `${a.name} → ${(acc(t.toAccountId) || {}).name || '?'}`; }
  else if (t.type === 'goal_in') { icon = '🎯'; title = 'Maqsadga: ' + (t.note || ''); sign = '−'; cls = 'mut'; }
  else if (t.type === 'goal_out') { icon = '🎯'; title = 'Maqsaddan: ' + (t.note || ''); sign = '+'; cls = 'mut'; }
  else if (t.type === 'debt_out') { icon = '🤝'; title = t.note || 'Qarz'; sign = '−'; cls = 'mut'; }
  else if (t.type === 'debt_in') { icon = '🤝'; title = t.note || 'Qarz'; sign = '+'; cls = 'mut'; }
  sub = sub || [a.name, (t.type === 'exp' || t.type === 'inc') && t.note ? esc(t.note) : ''].filter(Boolean).join(' · ');
  return `<div class="it" onclick="openTxEdit('${t.id}')"><div class="ico" style="background:${color}">${icon}</div>
   <div class="sp"><div class="t">${esc(title)}</div><div class="s">${sub}</div></div>
   <div class="amt ${cls}">${sign}${money(t.amount, cur)}</div></div>`;
}

/* ================= BOSH SAHIFA ================= */
function pHome() {
  const tot = totalUZS(), mk = curMonth(), ms = monthStats(mk), ss = safeToSpend(), r = S.settings.rate;
  let h = `<div class="hero"><button class="eye" onclick="go('accounts')">💼</button>
   <div class="lbl">Umumiy balans</div><div class="big">${money(tot, 'UZS', { hideable: 1 })}</div>
   <div class="usd">${S.settings.hideBal ? '' : '≈ $' + fmtNum(r ? tot / r : 0, 0) + ` · kurs ${fmtNum(r)}`}</div>
   <div class="split"><div><div class="xs">⬇ Kirim</div><div class="v">${S.settings.hideBal ? '•••' : shortMoney(ms.inc)}</div></div>
   <div><div class="xs">⬆ Chiqim</div><div class="v">${S.settings.hideBal ? '•••' : shortMoney(ms.exp)}</div></div>
   <div><div class="xs">🎯 Jamg'arildi</div><div class="v">${S.settings.hideBal ? '•••' : shortMoney(ms.saved)}</div></div></div></div>`;

  // bugun qancha sarflash mumkin
  if (ss) {
    const pct = ss.daily ? ss.spentToday / ss.daily * 100 : 100; const col = pct > 100 ? 'var(--red)' : pct > 75 ? 'var(--yel)' : 'var(--acc)';
    const mp = ss.spentMonth / ss.budget * 100;
    h += `<div class="card"><div class="safe">${ringSVG(Math.min(pct, 100), col, 78, 8, Math.round(pct) + '%')}
     <div class="sp"><div class="sm mut">Bugun sarflash mumkin</div>
     <div style="font-size:22px;font-weight:800" class="${ss.left < 0 ? 'neg' : ''}">${ss.left < 0 ? '−' + money(-ss.left) : money(ss.left)}</div>
     <div class="xs mut">Kunlik limit ${shortMoney(ss.daily)} · sarflandi ${shortMoney(ss.spentToday)}</div></div></div>
     <div class="row sm" style="margin-top:12px"><span class="mut">Oylik byudjet</span><span class="sp"></span><b>${shortMoney(ss.spentMonth)}</b><span class="mut">/ ${shortMoney(ss.budget)}</span></div>
     <div class="pbar ${mp > 100 ? 'r' : mp > 85 ? 'y' : ''}" style="margin-top:6px"><i style="width:${Math.min(mp, 100)}%"></i></div>
     <div class="xs mut" style="margin-top:6px">${ss.monthLeft >= 0 ? `Oy oxirigacha ${ss.dLeft} kun, ${shortMoney(ss.monthLeft)} so'm qoldi` : `Byudjetdan ${shortMoney(-ss.monthLeft)} so'm oshdingiz`}</div></div>`;
  } else h += `<div class="card"><div class="row"><div class="ico">🧭</div><div class="sp"><div class="b">Kunlik limitni yoqing</div><div class="sm mut">Oylik byudjet kiriting — ilova har kuni "bugun qancha sarflash mumkin"ligini hisoblaydi.</div></div></div><div class="btns"><button class="btn" onclick="go('budgets')">Byudjet belgilash</button></div></div>`;

  // maslahatlar
  const ins = insights();
  if (ins.length) h += ins.slice(0, 3).map(i => `<div class="tip ${i[0]}"><span>${i[1]}</span><span>${esc(i[2])}</span></div>`).join('') + (ins.length > 3 ? `<div style="text-align:right;margin:-4px 0 10px"><button class="sm pos" onclick="go('tips')">Yana ${ins.length - 3} ta maslahat →</button></div>` : '');

  // asosiy maqsad
  const g = mainGoal();
  if (g) {
    const gi = goalInfo(g);
    h += `<div class="card" onclick="openGoal('${g.id}')"><h3>🎯 Asosiy maqsad<span class="more">Barchasi</span></h3>
     <div class="row"><div class="ico" style="font-size:24px">${g.icon || '🎯'}</div><div class="sp"><div class="b">${esc(g.name)}</div>
     <div class="xs mut">${money(g.saved, g.currency)} / ${money(g.target, g.currency)}</div></div><div class="b pos">${Math.round(gi.pct)}%</div></div>
     <div class="pbar" style="margin-top:10px"><i style="width:${gi.pct}%"></i></div>
     <div class="xs mut" style="margin-top:8px">${gi.daysLeft != null ? (gi.daysLeft >= 0 ? `${gi.daysLeft} kun qoldi · oyiga ${money(gi.perMonth, g.currency)} yig'ish kerak` : 'Muddat o\'tdi') : gi.eta ? `Shu tezlikda ~${gi.eta} kunda erishasiz` : 'Har kuni ozgina qo\'shing — natija ko\'rinadi'}</div></div>`;
  } else h += `<div class="card"><div class="row"><div class="ico">🎯</div><div class="sp"><div class="b">Maqsad qo'ying</div><div class="sm mut">Uy, mashina, Umra, xavfsizlik yostig'i... Maqsadli pul tejaladi.</div></div><button class="btn sm" onclick="openGoalEdit()">Qo'shish</button></div></div>`;

  // tez kirish
  const owe = S.debts.filter(d => !d.closed && d.dir === 'took').reduce((s, d) => s + toUZS(debtLeft(d), d.currency), 0);
  const recM = S.recurring.filter(r => r.active !== false).reduce((s, r) => s + toUZS(recMonthly(r), r.currency), 0);
  const waiting = S.wishes.filter(w => w.status === 'waiting').length;
  h += `<div class="grid2" style="margin-bottom:12px">
   <button class="tile" onclick="go('budgets')"><div class="ti">📏</div><div class="tt">Limitlar</div><div class="ts">${Object.values(S.budgets).filter(v => v > 0).length} ta kategoriya</div></button>
   <button class="tile" onclick="go('wishes')"><div class="ti">🧊</div><div class="tt">Impuls stop</div><div class="ts">${waiting ? waiting + ' ta kutilmoqda' : 'Xaridni sovutish'}</div></button>
   <button class="tile" onclick="go('debts')"><div class="ti">🤝</div><div class="tt">Qarzlar</div><div class="ts">${owe ? 'Qarzim: ' + shortMoney(owe) : 'Qarz yo\'q'}</div></button>
   <button class="tile" onclick="go('recurring')"><div class="ti">🔁</div><div class="tt">Doimiy to'lovlar</div><div class="ts">${recM ? 'Oyiga ~' + shortMoney(recM) : 'Qo\'shilmagan'}</div></button></div>`;

  // odat va salomatlik
  const st = streak(), hs = healthScore(), nsd = noSpendDays(mk);
  h += `<div class="grid3" style="margin-bottom:12px">
   <div class="tile stat"><div class="v">🔥 ${st}</div><div class="l">kun ketma-ket</div></div>
   <div class="tile stat"><div class="v">🚫 ${nsd}</div><div class="l">xarajatsiz kun</div></div>
   <button class="tile stat" onclick="go('health')"><div class="v" style="color:${hs.total >= 70 ? 'var(--acc)' : hs.total >= 40 ? 'var(--yel)' : 'var(--red)'}">❤️ ${hs.total}</div><div class="l">salomatlik ball</div></button></div>`;

  // hisoblar
  h += `<div class="card"><h3>💼 Hisoblar<span class="more" onclick="go('accounts')">Boshqarish</span></h3><div class="chips">${S.accounts.filter(a => !a.archived).map(a => `<div class="chip" onclick="go('accounts')">${a.icon} ${esc(a.name)}: <b>${money(accBalance(a.id), a.currency, { hideable: 1 })}</b></div>`).join('')}</div></div>`;

  // oxirgi operatsiyalar
  const rec = [...S.tx].sort((a, b) => (b.date + b.ts) > (a.date + a.ts) ? 1 : -1).slice(0, 6);
  h += `<div class="card"><h3>🧾 Oxirgi operatsiyalar<span class="more" onclick="go('history')">Barchasi</span></h3>
   ${rec.length ? `<div class="list">${rec.map(txRow).join('')}</div>` : `<div class="empty"><div class="e">✍️</div>Hali yozuv yo'q. Pastdagi <b>+</b> tugmasini bosib birinchi xarajatni kiriting.</div>`}</div>`;

  // kunlik hikmat
  const qi = (new Date().getDate() + new Date().getMonth() * 31) % QUOTES.length;
  h += `<div class="card"><h3>💡 Kun hikmati</h3><div class="quote">${QUOTES[qi]}</div></div>`;
  return h;
}

/* ================= TARIX ================= */
function monthSwitch(key, fn) {
  return `<div class="row" style="margin-bottom:12px"><button class="ib btn sec sm" onclick="${fn}(-1)">‹</button><div class="sp" style="text-align:center;font-weight:700">${monthName(view[key])}</div><button class="btn sec sm" onclick="${fn}(1)" ${view[key] >= curMonth() ? 'disabled style="opacity:.3"' : ''}>›</button></div>`;
}
function shiftHM(n) { view.month = prevMonth(view.month, -n); render(); }
function pHistory() {
  let list = monthTx(view.month);
  if (view.filter !== 'all') list = list.filter(t => view.filter === 'other' ? !['exp', 'inc'].includes(t.type) : t.type === view.filter);
  if (view.q) { const q = view.q.toLowerCase(); list = list.filter(t => (t.note || '').toLowerCase().includes(q) || (t.categoryId && cat(t.categoryId).name.toLowerCase().includes(q)) || String(t.amount).includes(q)); }
  list.sort((a, b) => (b.date + b.ts) > (a.date + a.ts) ? 1 : -1);
  const ms = monthStats(view.month);
  let h = monthSwitch('month', 'shiftHM');
  h += `<div class="grid3" style="margin-bottom:12px"><div class="tile stat"><div class="l">Kirim</div><div class="v pos" style="font-size:16px">${shortMoney(ms.inc)}</div></div>
   <div class="tile stat"><div class="l">Chiqim</div><div class="v neg" style="font-size:16px">${shortMoney(ms.exp)}</div></div>
   <div class="tile stat"><div class="l">Farq</div><div class="v ${ms.net >= 0 ? 'pos' : 'neg'}" style="font-size:16px">${shortMoney(ms.net)}</div></div></div>`;
  h += `<input placeholder="🔎 Qidirish: izoh, kategoriya, summa" value="${esc(view.q)}" oninput="view.q=this.value;clearTimeout(window._qt);window._qt=setTimeout(()=>{render();const i=document.querySelector('.page input');i.focus();i.setSelectionRange(99,99)},350)" style="margin-bottom:10px">`;
  h += `<div class="chips" style="margin-bottom:6px">${[['all', 'Hammasi'], ['exp', 'Chiqim'], ['inc', 'Kirim'], ['transfer', 'O\'tkazma'], ['other', 'Qarz/maqsad']].map(f => `<button class="chip ${view.filter === f[0] ? 'on' : ''}" onclick="view.filter='${f[0]}';render()">${f[1]}</button>`).join('')}</div>`;
  if (!list.length) return h + `<div class="empty"><div class="e">🗂️</div>Bu davrda yozuv topilmadi</div>`;
  const days = {}; list.forEach(t => (days[t.date] = days[t.date] || []).push(t));
  for (const d of Object.keys(days).sort().reverse()) {
    const de = days[d].filter(t => t.type === 'exp').reduce((s, t) => s + txUZS(t), 0); const dt = parseD(d);
    h += `<div class="dayhd"><span>${d === todayStr() ? 'Bugun' : d === addDays(todayStr(), -1) ? 'Kecha' : `${dt.getDate()} ${MONTHS[dt.getMonth()].toLowerCase()}, ${WD[dt.getDay()].toLowerCase()}`}</span><span class="sp"></span>${de ? '<span class="neg">−' + shortMoney(de) + '</span>' : ''}</div>
    <div class="card" style="padding:4px 16px"><div class="list">${days[d].map(txRow).join('')}</div></div>`;
  }
  return h;
}

/* ================= HISOBOT ================= */
function shiftRM(n) { view.rmonth = prevMonth(view.rmonth, -n); render(); }
function pReports() {
  const mk = view.rmonth, ms = monthStats(mk), pm = monthStats(prevMonth(mk)), list = monthTx(mk);
  let h = monthSwitch('rmonth', 'shiftRM');
  const rate = ms.inc ? Math.round((ms.inc - ms.exp) / ms.inc * 100) : null;
  const dPassed = mk === curMonth() ? new Date().getDate() : daysInMonth(mk);
  const projE = mk === curMonth() ? ms.exp / dPassed * daysInMonth(mk) : ms.exp; const diff = pm.exp ? Math.round((projE - pm.exp) / pm.exp * 100) : null;
  h += `<div class="grid2" style="margin-bottom:12px">
   <div class="tile stat"><div class="l">Kirim</div><div class="v pos">${shortMoney(ms.inc)}</div></div>
   <div class="tile stat"><div class="l">Chiqim</div><div class="v neg">${shortMoney(ms.exp)}</div><div class="xs ${diff > 0 ? 'neg' : 'pos'}">${diff == null ? '' : (diff > 0 ? '▲ ' : '▼ ') + Math.abs(diff) + (mk === curMonth() ? '% (prognoz) o\'tgan oyga nisbatan' : '% o\'tgan oyga nisbatan')}</div></div>
   <div class="tile stat"><div class="l">Jamg'arish ulushi</div><div class="v ${rate >= 20 ? 'pos' : rate >= 0 ? 'warn' : 'neg'}">${rate == null ? '—' : rate + '%'}</div><div class="xs mut">tavsiya ≥ 20%</div></div>
   <div class="tile stat"><div class="l">O'rtacha kunlik xarajat</div><div class="v">${shortMoney(ms.exp / dPassed)}</div></div></div>`;
  // kategoriya donut
  const bc = byCat(list);
  if (bc.length) {
    const top = bc.slice(0, 7), rest = bc.slice(7).reduce((s, x) => s + x.v, 0);
    const items = top.map(x => ({ v: x.v, color: cat(x.id).color, name: cat(x.id).icon + ' ' + cat(x.id).name, id: x.id })); if (rest) items.push({ v: rest, color: '#5c6878', name: '📦 Qolganlari' });
    h += `<div class="card"><h3>🍩 Xarajatlar tarkibi</h3><div style="display:flex;justify-content:center">${donutSVG(items, 180, shortMoney(ms.exp))}</div>
     <div class="legend">${items.map(i => { const lim = i.id && S.budgets[i.id]; return `<div class="lg"><span class="dot" style="background:${i.color}"></span><span class="sp">${esc(i.name)}</span><span class="mut xs">${Math.round(i.v / ms.exp * 100)}%</span><b>${shortMoney(i.v)}</b>${lim ? `<span class="badge ${i.v > lim ? 'r' : 'g'}">${Math.round(i.v / lim * 100)}%</span>` : ''}</div>`; }).join('')}</div></div>`;
  } else h += `<div class="card"><div class="empty"><div class="e">📭</div>Bu oyda xarajat kiritilmagan</div></div>`;
  // 50/30/20
  if (ms.inc || ms.exp) {
    const need = list.filter(t => t.type === 'exp' && cat(t.categoryId).group === 'need').reduce((s, t) => s + txUZS(t), 0);
    const want = ms.exp - need; const base = ms.inc || ms.exp; const sav = Math.max(0, base - ms.exp);
    const row = (n, v, tgt, col) => { const p = Math.round(v / base * 100); return `<div style="margin:10px 0"><div class="row sm"><span>${n}</span><span class="sp"></span><b>${p}%</b><span class="mut xs">/ ${tgt}%</span></div><div class="pbar"><i style="width:${Math.min(p, 100)}%;background:${col}"></i></div></div>`; };
    h += `<div class="card"><h3>⚖️ 50/30/20 qoidasi</h3><div class="xs mut">Daromadning 50% zaruratlarga, 30% istaklarga, 20% jamg'armaga</div>
     ${row('🏠 Zaruriyat', need, 50, 'var(--blue)')}${row('🎈 Istaklar', want, 30, 'var(--pur)')}${row('💰 Jamg\'arma (qoldiq)', sav, 20, 'var(--acc)')}
     ${!ms.inc ? '<div class="xs warn">Bu oy kirim kiritilmagan — foizlar xarajatga nisbatan.</div>' : ''}</div>`;
  }
  // 6 oy
  const data = []; for (let i = 5; i >= 0; i--) { const m = prevMonth(mk, i), s = monthStats(m); data.push({ label: MONTHS_S[+m.slice(5) - 1], a: s.inc, b: s.exp }); }
  h += `<div class="card"><h3>📊 6 oylik dinamika</h3>${barsSVG(data)}<div class="row xs mut" style="justify-content:center;gap:16px"><span><span class="dot" style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--acc)"></span> Kirim</span><span><span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:var(--red)"></span> Chiqim</span></div></div>`;
  // kunlik kalendar
  const dim = daysInMonth(mk), first = (new Date(+mk.slice(0, 4), +mk.slice(5) - 1, 1).getDay() + 6) % 7;
  const daily = {}; list.filter(t => t.type === 'exp').forEach(t => daily[t.date] = (daily[t.date] || 0) + txUZS(t));
  const ref = S.settings.monthlyBudget ? S.settings.monthlyBudget / dim : (ms.exp / dPassed || 1);
  let cal = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map(d => `<div class="h">${d}</div>`).join('') + '<div></div>'.repeat(first);
  for (let d = 1; d <= dim; d++) { const ds = `${mk}-${pad2(d)}`, v = daily[ds] || 0; const fut = ds > todayStr(); const l = fut ? '' : !v ? 'l0' : v <= ref * .6 ? 'l1' : v <= ref * 1.1 ? 'l2' : 'l3'; cal += `<div class="d ${l} ${ds === todayStr() ? 'today' : ''}" title="${shortMoney(v)}">${d}</div>`; }
  h += `<div class="card"><h3>🗓️ Kunlar xaritasi</h3><div class="cal">${cal}</div><div class="row xs mut" style="margin-top:10px;gap:10px;flex-wrap:wrap"><span class="badge g">Xarajatsiz</span><span class="badge" style="background:rgba(34,197,139,.35)">Tejamkor</span><span class="badge y">Me'yorda</span><span class="badge r">Limitdan ko'p</span></div></div>`;
  // eng katta xarajatlar
  const big = list.filter(t => t.type === 'exp').sort((a, b) => txUZS(b) - txUZS(a)).slice(0, 5);
  if (big.length) h += `<div class="card"><h3>💸 Eng katta 5 xarajat</h3><div class="list">${big.map(txRow).join('')}</div></div>`;
  // jamg'arma trendi
  const nets = [], lbl = []; let cum = 0; for (let i = 11; i >= 0; i--) { const m = prevMonth(mk, i); cum += monthStats(m).net; nets.push(cum); lbl.push(MONTHS_S[+m.slice(5) - 1]); }
  if (nets.some(v => v)) h += `<div class="card"><h3>📈 12 oy: to'plangan sof natija</h3>${lineSVG(nets, lbl)}<div class="xs mut">Kirim minus chiqimning yig'indisi — chiziq ko'tarilsa, boyligingiz o'smoqda.</div></div>`;
  h += `<div class="btns"><button class="btn sec" onclick="exportCSV()">📤 Excel (CSV) ga eksport</button></div>`;
  return h;
}

/* ================= MENYU ================= */
function pMenu() {
  const hs = healthScore();
  const t = (r, i, n, s) => `<button class="tile" onclick="go('${r}')"><div class="ti">${i}</div><div class="tt">${n}</div><div class="ts">${s}</div></button>`;
  return `<button class="card" style="width:100%;text-align:left" onclick="go('health')"><div class="row">${ringSVG(hs.total, hs.total >= 70 ? 'var(--acc)' : hs.total >= 40 ? 'var(--yel)' : 'var(--red)', 64, 7, hs.total)}<div class="sp"><div class="b">Moliyaviy salomatlik</div><div class="sm mut">${hs.total >= 70 ? 'Ajoyib holat! Davom eting 💪' : hs.total >= 40 ? 'Yaxshi, lekin o\'sish imkoni bor' : 'E\'tibor talab qiladi — maslahatlarni ko\'ring'}</div></div><span class="mut">›</span></div></button>
  <div class="grid2">
   ${t('goals', '🎯', 'Maqsadlar', S.goals.length + ' ta maqsad')}
   ${t('budgets', '📏', 'Byudjet va limitlar', 'Kunlik va oylik')}
   ${t('wishes', '🧊', 'Impuls stop', 'Keraksiz xariddan saqlanish')}
   ${t('debts', '🤝', 'Qarzlar', 'Berganlar va olganlar')}
   ${t('recurring', '🔁', 'Doimiy to\'lovlar', 'Ijara, kredit, internet')}
   ${t('accounts', '💼', 'Hisoblar', 'Naqd, karta, dollar')}
   ${t('reports', '📊', 'Hisobotlar', 'Grafik va tahlil')}
   ${t('tools', '🧮', 'Kalkulyatorlar', 'Kredit, zakot, jamg\'arma')}
   ${t('ach', '🏅', 'Yutuqlar', achievements().filter(a => a[3]).length + ' / ' + achievements().length)}
   ${t('cats', '🗂️', 'Kategoriyalar', 'Qo\'shish va tahrirlash')}
   ${t('tips', '💡', 'Maslahatlar', insights().length + ' ta tavsiya')}
   ${t('settings', '⚙️', 'Sozlamalar', 'PIN, zaxira, eslatma')}
  </div>`;
}
