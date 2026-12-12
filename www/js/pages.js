/* Qo'shimcha sahifalar */
'use strict';
function pTips() {
  const ins = insights();
  const base = [
    ['g', '💰', 'Maosh tushgan kuniyoq uning 10–20% ini maqsad yoki zaxiraga o\'tkazing ("avval o\'zingga to\'la").'],
    ['b', '🧊', 'Rejadan tashqari katta xaridni "Impuls stop"ga qo\'shing — 24 soatdan keyin ko\'pincha kerak bo\'lmay qoladi.'],
    ['b', '📝', 'Har kuni kechqurun xarajatlarni yozing. Yozilgan pul ko\'rinadi, ko\'ringan pul tejaladi.'],
    ['b', '🔁', 'Obunalar va doimiy to\'lovlarni har oy ko\'rib chiqing — ishlatilmayotganini bekor qiling.'],
    ['b', '🛟', 'Avval 1 oylik, keyin 3–6 oylik xarajat miqdorida xavfsizlik yostig\'i yig\'ing.'],
    ['b', '🤝', 'Qarzlarni eng kichigidan boshlab yoping ("qor to\'pi" usuli) — har yopilgan qarz motivatsiya beradi.'],
  ];
  return (ins.length ? `<h3 style="margin:4px 0 10px">Siz uchun hozir</h3>` + ins.map(i => `<div class="tip ${i[0]}"><span>${i[1]}</span><span>${esc(i[2])}</span></div>`).join('') : '') +
    `<h3 style="margin:16px 0 10px">Oltin qoidalar</h3>` + base.map(i => `<div class="tip ${i[0]}"><span>${i[1]}</span><span>${i[2]}</span></div>`).join('');
}

function pHealth() {
  const hs = healthScore();
  const col = hs.total >= 70 ? 'var(--acc)' : hs.total >= 40 ? 'var(--yel)' : 'var(--red)';
  const lvl = hs.total >= 85 ? 'Moliyaviy qal\'a 🏰' : hs.total >= 70 ? 'Barqaror 💪' : hs.total >= 40 ? 'Rivojlanmoqda 🌱' : 'Xavf zonasida ⚠️';
  return `<div class="card" style="text-align:center">${ringSVG(hs.total, col, 140, 12, hs.total)}<div class="b" style="margin-top:8px;font-size:17px">${lvl}</div><div class="sm mut">100 ballik shkala, 5 ta ko'rsatkich asosida</div></div>
  <div class="card">${hs.parts.map(p => { const pc = p[1] / p[2] * 100; return `<div style="margin:6px 0 14px"><div class="row"><b class="sp">${p[0]}</b><span>${Math.round(p[1])}/${p[2]}</span></div><div class="pbar ${pc < 40 ? 'r' : pc < 70 ? 'y' : ''}" style="margin:6px 0"><i style="width:${pc}%"></i></div><div class="xs mut">${p[3]}</div></div>`; }).join('')}</div>
  <div class="tip g"><span>💡</span><span>Ballni oshirish uchun: har kuni yozuv qiling, oylik byudjetni belgilang, daromadning 20% ini jamg'aring va xavfsizlik yostig'ini (jamg'arma hisobi yoki "favqulodda zaxira" maqsadi) to'ldiring.</span></div>`;
}

/* ---------- maqsadlar ---------- */
function pGoals() {
  const act = S.goals.filter(g => !goalInfo(g).done), done = S.goals.filter(g => goalInfo(g).done);
  const tot = goalsSavedUZS();
  let h = `<div class="card row"><div class="sp"><div class="sm mut">Maqsadlarda jami</div><div class="b" style="font-size:22px">${money(tot)}</div></div><button class="btn sm" onclick="openGoalEdit()">+ Maqsad</button></div>`;
  if (!S.goals.length) h += `<div class="empty"><div class="e">🎯</div>Maqsad qo'shing: uy, mashina, Umra/Haj, to'y, o'qish yoki xavfsizlik yostig'i.<br><br><button class="btn sm" onclick="openGoalEdit(null,true)">🛟 Xavfsizlik yostig'ini yaratish</button></div>`;
  const card = g => {
    const gi = goalInfo(g);
    return `<div class="card" onclick="openGoal('${g.id}')"><div class="row"><div class="ico" style="font-size:24px">${g.icon || '🎯'}</div><div class="sp"><div class="b">${esc(g.name)} ${g.emergency ? '<span class="badge b">zaxira</span>' : ''} ${g.pinned ? '📌' : ''}</div>
    <div class="xs mut">${money(g.saved, g.currency)} / ${money(g.target, g.currency)}</div></div><div class="b ${gi.done ? 'pos' : ''}">${gi.done ? '✅' : Math.round(gi.pct) + '%'}</div></div>
    <div class="pbar" style="margin-top:10px"><i style="width:${gi.pct}%"></i></div>
    ${!gi.done ? `<div class="xs mut" style="margin-top:8px">${gi.daysLeft != null ? (gi.daysLeft >= 0 ? `⏳ ${gi.daysLeft} kun · kuniga ${money(gi.perDay, g.currency)} yoki oyiga ${money(gi.perMonth, g.currency)}` : '⚠️ Muddat o\'tib ketdi') : gi.eta ? `📈 Shu sur'atda ~${gi.eta} kunda` : 'Muddat belgilanmagan'}</div>` : ''}</div>`;
  };
  h += act.map(card).join('');
  if (done.length) h += `<h3 style="margin:16px 0 10px">🏆 Erishilgan</h3>` + done.map(card).join('');
  return h;
}

/* ---------- byudjet ---------- */
function pBudgets() {
  const mk = curMonth(), b = S.settings.monthlyBudget, ms = monthStats(mk), ss = safeToSpend();
  const recM = S.recurring.filter(r => r.active !== false).reduce((s, r) => s + toUZS(recMonthly(r), r.currency), 0);
  let h = `<div class="card"><h3>🧭 Oylik umumiy byudjet</h3>
   <div class="sm mut">Bir oyda jami qancha sarflashni rejalashtirasiz? (jamg'armadan tashqari)</div>
   <div class="row" style="margin-top:10px"><input id="mb" inputmode="numeric" value="${b ? fmtNum(b) : ''}" placeholder="masalan 6 000 000" oninput="fmtIn(this)"><button class="btn sm" onclick="setMB()">Saqlash</button></div>
   ${avgMonthlyInc() ? `<div class="xs mut" style="margin-top:8px">O'rtacha oylik kirimingiz: ${shortMoney(avgMonthlyInc())} so'm. Tavsiya: byudjet ≤ ${shortMoney(avgMonthlyInc() * 0.8)} (80%)</div>` : ''}
   ${ss ? `<div class="grid2" style="margin-top:12px"><div class="tile stat"><div class="l">Kunlik limit (bugun)</div><div class="v">${shortMoney(ss.daily)}</div></div><div class="tile stat"><div class="l">Oy oxirigacha qoldi</div><div class="v ${ss.monthLeft < 0 ? 'neg' : 'pos'}">${shortMoney(ss.monthLeft)}</div></div></div>` : ''}
   ${recM ? `<div class="xs mut" style="margin-top:8px">🔁 Shundan doimiy to'lovlar: ~${shortMoney(recM)} so'm/oy</div>` : ''}</div>`;
  const exp = S.categories.filter(c => c.type === 'exp' && !c.hidden);
  h += `<div class="card"><h3>📏 Kategoriya limitlari<span class="more" onclick="suggestLimits()">✨ Avto-taklif</span></h3><div class="list">` + exp.map(c => {
    const lim = S.budgets[c.id] || 0, sp = catSpend(mk, c.id), p = lim ? sp / lim * 100 : 0;
    return `<div class="it" onclick="openLimit('${c.id}')" style="display:block"><div class="row"><div class="ico" style="background:${c.color}26">${c.icon}</div><div class="sp"><div class="t">${esc(c.name)}</div>
     <div class="s">${shortMoney(sp)}${lim ? ' / ' + shortMoney(lim) : ' · limit yo\'q'}</div></div>${lim ? `<span class="badge ${p > 100 ? 'r' : p > 80 ? 'y' : 'g'}">${Math.round(p)}%</span>` : '<span class="mut">＋</span>'}</div>
     ${lim ? `<div class="pbar ${p > 100 ? 'r' : p > 80 ? 'y' : ''}" style="margin-top:8px"><i style="width:${Math.min(p, 100)}%"></i></div>` : ''}</div>`;
  }).join('') + `</div></div>`;
  return h;
}
function setMB() { S.settings.monthlyBudget = parseAmt($('#mb').value); save(); toast('Oylik byudjet saqlandi ✅'); render(); scheduleNotifications(); }
function suggestLimits() {
  let n = 0; const cm = curMonth();
  for (const c of S.categories.filter(c => c.type === 'exp')) {
    let s = 0, k = 0; for (let i = 1; i <= 3; i++) { const v = catSpend(prevMonth(cm, i), c.id); if (v) { s += v; k++; } }
    if (k) { const avg = s / k; S.budgets[c.id] = Math.ceil(avg * (c.group === 'want' ? 0.85 : 0.95) / 10000) * 10000; n++; }
  }
  save(); render(); toast(n ? `${n} ta kategoriyaga o'tgan oylar asosida limit qo'yildi (istaklar −15%, zaruratlar −5%)` : 'Taklif uchun kamida 1 oylik ma\'lumot kerak');
}

/* ---------- qarzlar ---------- */
function pDebts() {
  const took = S.debts.filter(d => d.dir === 'took' && !d.closed), gave = S.debts.filter(d => d.dir === 'gave' && !d.closed);
  const sum = l => l.reduce((s, d) => s + toUZS(debtLeft(d), d.currency), 0);
  let h = `<div class="grid2" style="margin-bottom:12px"><div class="tile stat"><div class="l">Men qarzdorman</div><div class="v neg">${shortMoney(sum(took))}</div></div><div class="tile stat"><div class="l">Menga qarzdor</div><div class="v pos">${shortMoney(sum(gave))}</div></div></div>
  <div class="seg" style="margin-bottom:12px"><button class="${view.debtTab === 'took' ? 'on exp' : ''}" onclick="view.debtTab='took';render()">Men olganlar</button><button class="${view.debtTab === 'gave' ? 'on inc' : ''}" onclick="view.debtTab='gave';render()">Men berganlar</button><button class="${view.debtTab === 'closed' ? 'on' : ''}" onclick="view.debtTab='closed';render()">Yopilgan</button></div>`;
  const l = view.debtTab === 'closed' ? S.debts.filter(d => d.closed) : view.debtTab === 'took' ? took : gave;
  if (view.debtTab === 'took' && took.length > 1) h += `<div class="tip"><span>❄️</span><span>"Qor to'pi" usuli: avval eng kichik qarzni yoping — <b>${esc([...took].sort((a, b) => toUZS(debtLeft(a), a.currency) - toUZS(debtLeft(b), b.currency))[0].person)}</b>. Har bir yopilgan qarz kuch beradi.</span></div>`;
  h += l.length ? l.sort((a, b) => (a.due || '9') > (b.due || '9') ? 1 : -1).map(d => {
    const p = debtPaid(d) / d.amount * 100, od = d.due && !d.closed && d.due < todayStr();
    return `<div class="card" onclick="openDebt('${d.id}')"><div class="row"><div class="ico">${d.dir === 'took' ? '📥' : '📤'}</div><div class="sp"><div class="b">${esc(d.person)}</div><div class="xs ${od ? 'neg' : 'mut'}">${d.due ? (od ? '⚠️ Muddati o\'tgan: ' : 'Muddat: ') + d.due : 'Muddatsiz'}${d.note ? ' · ' + esc(d.note) : ''}</div></div>
    <div class="amt ${d.dir === 'took' ? 'neg' : 'pos'}">${money(debtLeft(d), d.currency)}</div></div>${d.payments?.length ? `<div class="pbar" style="margin-top:10px"><i style="width:${p}%"></i></div><div class="xs mut" style="margin-top:4px">${Math.round(p)}% qaytarildi · jami ${money(d.amount, d.currency)}</div>` : ''}</div>`;
  }).join('') : `<div class="empty"><div class="e">🤝</div>Bu bo'limda qarz yo'q</div>`;
  h += `<div class="btns"><button class="btn" onclick="openDebtEdit()">+ Qarz qo'shish</button></div>`;
  return h;
}

/* ---------- doimiy to'lovlar ---------- */
function pRecurring() {
  const act = S.recurring.filter(r => r.active !== false).sort((a, b) => a.nextDate > b.nextDate ? 1 : -1);
  const tot = act.reduce((s, r) => s + toUZS(recMonthly(r), r.currency), 0); const t = todayStr();
  let h = `<div class="card row"><div class="sp"><div class="sm mut">Oyiga majburiy to'lovlar</div><div class="b" style="font-size:22px">${money(tot)}</div>${avgMonthlyInc() ? `<div class="xs mut">Daromadning ${Math.round(tot / avgMonthlyInc() * 100)}%</div>` : ''}</div><button class="btn sm" onclick="openRecEdit()">+ Qo'shish</button></div>`;
  if (!S.recurring.length) return h + `<div class="empty"><div class="e">🔁</div>Ijara, kredit, kommunal, internet, telefon, obunalar...<br>Qo'shing — ilova to'lov kunidan oldin eslatadi.</div>`;
  const per = { monthly: 'har oy', weekly: 'har hafta', yearly: 'har yil' };
  h += S.recurring.sort((a, b) => a.nextDate > b.nextDate ? 1 : -1).map(r => {
    const dd = daysBetween(t, r.nextDate), c = cat(r.categoryId), off = r.active === false;
    return `<div class="card" style="${off ? 'opacity:.5' : ''}"><div class="row" onclick="openRecEdit('${r.id}')"><div class="ico" style="background:${c.color}26">${c.icon}</div><div class="sp"><div class="b">${esc(r.name)}</div><div class="xs mut">${per[r.period]} · ${off ? 'to\'xtatilgan' : r.nextDate}</div></div>
     <div style="text-align:right"><div class="amt">${money(r.amount, r.currency)}</div>${off ? '' : `<span class="badge ${dd < 0 ? 'r' : dd <= 3 ? 'y' : 'g'}">${dd < 0 ? Math.abs(dd) + ' kun kechikdi' : dd === 0 ? 'bugun' : dd + ' kun'}</span>`}</div></div>
     ${!off && dd <= 5 ? `<div class="btns" style="margin-top:10px"><button class="btn sm" onclick="payRec('${r.id}')">✅ To'landi</button><button class="btn sec sm" onclick="skipRec('${r.id}')">O'tkazib yuborish</button></div>` : ''}</div>`;
  }).join('');
  return h;
}
function payRec(id) {
  const r = S.recurring.find(x => x.id === id);
  const a = r.accountId && acc(r.accountId) ? r.accountId : S.accounts[0].id;
  const amt = acc(a).currency === r.currency ? r.amount : (r.currency === 'USD' ? r.amount * S.settings.rate : r.amount / S.settings.rate);
  S.tx.push({ id: uid(), type: 'exp', amount: Math.round(amt * 100) / 100, accountId: a, categoryId: r.categoryId, note: r.name + ' (doimiy)', date: todayStr(), ts: Date.now() });
  r.nextDate = nextAfter(r.nextDate, r.period); save(); render(); scheduleNotifications(); toast('To\'lov yozildi, keyingi sana: ' + r.nextDate);
}
function skipRec(id) { const r = S.recurring.find(x => x.id === id); r.nextDate = nextAfter(r.nextDate, r.period); save(); render(); scheduleNotifications(); }

/* ---------- istaklar / impuls stop ---------- */
function coolLeft(w) { const ms = w.coolUntil - Date.now(); if (ms <= 0) return null; const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000); return h >= 24 ? `${Math.floor(h / 24)} kun ${h % 24} soat` : `${h} soat ${m} daqiqa`; }
function pWishes() {
  const wait = S.wishes.filter(w => w.status === 'waiting'), skipped = S.wishes.filter(w => w.status === 'skipped'), bought = S.wishes.filter(w => w.status === 'bought');
  const savedSum = skipped.reduce((s, w) => s + toUZS(w.price, w.currency), 0);
  let h = `<div class="card"><div class="row"><div class="ico">🧊</div><div class="sp"><div class="b">Sovush qoidasi</div><div class="sm mut">Rejadan tashqari xarid istagini shu yerga yozing. ${S.settings.coolHours} soat kuting. Vaqt o'tgach hali ham kerak bo'lsa — oling. Ko'pincha istak o'tib ketadi.</div></div></div>
  <div class="grid2" style="margin-top:12px"><div class="tile stat"><div class="l">Rad etib tejaldi</div><div class="v pos">${shortMoney(savedSum)}</div></div><div class="tile stat"><div class="l">Rad etilgan / olingan</div><div class="v">${skipped.length} / ${bought.length}</div></div></div>
  <div class="btns"><button class="btn" onclick="openWishEdit()">+ Istak qo'shish</button></div></div>`;
  if (savedSum && mainGoal()) h += `<div class="tip g"><span>💡</span><span>Rad etilgan xaridlar pulini "${esc(mainGoal().name)}" maqsadiga o'tkazsangiz, u tezroq amalga oshadi.</span></div>`;
  if (wait.length) h += `<h3 style="margin:14px 0 10px">⏳ Kutilmoqda</h3>` + wait.map(w => {
    const cl = coolLeft(w), u = toUZS(w.price, w.currency), wh = workHours(u), dl = delayDays(u);
    return `<div class="card"><div class="row"><div class="ico">🛍️</div><div class="sp"><div class="b">${esc(w.name)}</div><div class="xs mut">${w.reason ? esc(w.reason) : ''}</div></div><div class="amt">${money(w.price, w.currency)}</div></div>
    <div class="xs mut" style="margin-top:8px">${wh ? `⏱ Bu sizning <b>${wh.toFixed(1)} soatlik</b> mehnatingiz. ` : ''}${dl && dl.days ? `🎯 "${esc(dl.g.name)}" maqsadini <b>${dl.days} kunga</b> kechiktiradi.` : ''}</div>
    ${cl ? `<div class="tip y" style="margin:10px 0 0"><span>🧊</span><span class="cool">Sovush tugashiga: <b>${cl}</b></span></div><div class="btns"><button class="btn sec sm" onclick="decideWish('${w.id}','skipped')">Kerak emas, voz kechdim 💪</button></div>`
      : `<div class="tip g" style="margin:10px 0 0"><span>✅</span><span>Sovush vaqti tugadi. Hali ham kerakmi?</span></div><div class="btns"><button class="btn sm" onclick="decideWish('${w.id}','skipped')">Kerak emas 💪</button><button class="btn sec sm" onclick="decideWish('${w.id}','bought')">Sotib olaman</button></div>`}</div>`;
  }).join('');
  const hist = [...skipped, ...bought].sort((a, b) => b.decidedAt - a.decidedAt).slice(0, 20);
  if (hist.length) h += `<h3 style="margin:14px 0 10px">📜 Qarorlar tarixi</h3><div class="card" style="padding:4px 16px"><div class="list">${hist.map(w => `<div class="it"><div class="ico">${w.status === 'skipped' ? '💪' : '🛍️'}</div><div class="sp"><div class="t">${esc(w.name)}</div><div class="s">${w.status === 'skipped' ? 'Voz kechildi — tejaldi' : 'Sotib olindi'}</div></div><div class="amt ${w.status === 'skipped' ? 'pos' : ''}">${money(w.price, w.currency)}</div><button class="mut" onclick="delWish('${w.id}')">✕</button></div>`).join('')}</div></div>`;
  return h;
}
function decideWish(id, st) {
  const w = S.wishes.find(x => x.id === id); w.status = st; w.decidedAt = Date.now(); save();
  if (st === 'bought') { const c = S.categories.find(c => c.type === 'exp' && c.group === 'want'); openTx('exp', { amount: w.price, note: w.name, currency: w.currency, categoryId: w.categoryId || c?.id, skipImpulse: true }); }
  else { toast('Barakalla! 💪 ' + money(w.price, w.currency) + ' tejaldi'); const g = mainGoal(); if (g) setTimeout(() => confirmSheet(`Tejagan ${money(w.price, w.currency)} ni "${esc(g.name)}" maqsadiga o'tkazamizmi?`, 'Ha, o\'tkazish', () => openGoalMove(g.id, 'in', w.currency === (g.currency || 'UZS') ? w.price : toUZS(w.price, w.currency))), 400); }
  render();
}
function delWish(id) { S.wishes = S.wishes.filter(w => w.id !== id); save(); render(); }

/* ---------- hisoblar ---------- */
function pAccounts() {
  const t = totalUZS();
  let h = `<div class="card row"><div class="sp"><div class="sm mut">Jami (so'mda)</div><div class="b" style="font-size:22px">${money(t)}</div><div class="xs mut">1$ = ${fmtNum(S.settings.rate, 2)} so'm ${S.settings.rateDate ? '(' + esc(S.settings.rateDate) + ')' : ''}</div></div><button class="btn sec sm" onclick="fetchRate().then(render)">🔄 Kurs</button></div>`;
  h += `<div class="card" style="padding:4px 16px"><div class="list">${S.accounts.filter(a => !a.archived).map(a => `<div class="it" onclick="openAccEdit('${a.id}')"><div class="ico">${a.icon}</div><div class="sp"><div class="t">${esc(a.name)}</div><div class="s">${{ cash: 'Naqd', card: 'Karta', savings: 'Jamg\'arma (zaxira)', other: 'Boshqa' }[a.type] || ''} · ${a.currency === 'USD' ? 'Dollar' : 'So\'m'}</div></div><div class="amt">${money(accBalance(a.id), a.currency)}${a.currency === 'USD' ? `<div class="xs mut">≈ ${shortMoney(toUZS(accBalance(a.id), 'USD'))}</div>` : ''}</div></div>`).join('')}</div></div>
  <div class="btns"><button class="btn" onclick="openAccEdit()">+ Hisob qo'shish</button><button class="btn sec" onclick="openTx('transfer')">🔄 O'tkazma</button></div>
  <div class="tip" style="margin-top:12px"><span>🛟</span><span>"Jamg'arma (zaxira)" turidagi hisoblar xavfsizlik yostig'i sifatida hisoblanadi va moliyaviy salomatlik balingizni oshiradi.</span></div>`;
  const arch = S.accounts.filter(a => a.archived);
  if (arch.length) h += `<h3 style="margin:14px 0 8px">Arxiv</h3>` + arch.map(a => `<div class="card row" onclick="openAccEdit('${a.id}')"><span>${a.icon} ${esc(a.name)}</span><span class="sp"></span><span class="mut">${money(accBalance(a.id), a.currency)}</span></div>`).join('');
  return h;
}

/* ---------- kategoriyalar ---------- */
function pCats() {
  const sec = (type, title) => `<h3 style="margin:8px 0 10px">${title}</h3><div class="card" style="padding:4px 16px"><div class="list">${S.categories.filter(c => c.type === type).map(c => `<div class="it" onclick="openCatEdit('${c.id}')" style="${c.hidden ? 'opacity:.45' : ''}"><div class="ico" style="background:${c.color}26">${c.icon}</div><div class="sp"><div class="t">${esc(c.name)}</div>${type === 'exp' ? `<div class="s">${c.group === 'need' ? '🏠 Zaruriyat' : '🎈 Istak'}${c.hidden ? ' · yashirilgan' : ''}</div>` : ''}</div><span class="mut">›</span></div>`).join('')}</div></div>`;
  return sec('exp', 'Chiqim') + sec('inc', 'Kirim') + `<div class="btns"><button class="btn" onclick="openCatEdit()">+ Kategoriya</button></div>`;
}

/* ---------- yutuqlar ---------- */
function pAch() {
  const a = achievements(), n = a.filter(x => x[3]).length;
  return `<div class="card row"><div class="sp"><div class="b" style="font-size:20px">${n} / ${a.length}</div><div class="sm mut">yutuq ochildi</div></div><div style="font-size:36px">🏅</div></div>
  <div class="pbar" style="margin-bottom:14px"><i style="width:${n / a.length * 100}%"></i></div>
  <div class="ach">${a.map(x => `<div class="a ${x[3] ? '' : 'lock'}"><div class="ai">${x[0]}</div><div class="b">${x[1]}</div><div class="xs mut">${x[2]}</div></div>`).join('')}</div>`;
}

/* ---------- kalkulyatorlar ---------- */
function pTools() {
  return `<div class="card"><h3>💱 Valyuta konvertori</h3><div class="row"><input id="cv1" inputmode="decimal" placeholder="So'm" oninput="fmtIn(this);document.getElementById('cv2').value=fmtNum(parseAmt(this.value)/S.settings.rate,2)"><span>⇄</span><input id="cv2" inputmode="decimal" placeholder="$" oninput="document.getElementById('cv1').value=fmtNum(parseAmt(this.value)*S.settings.rate)"></div><div class="xs mut" style="margin-top:6px">1$ = ${fmtNum(S.settings.rate, 2)} so'm</div></div>

  <div class="card"><h3>🏦 Kredit kalkulyatori</h3>
   <div class="grid3"><div><label class="f">Summa</label><input id="lk1" inputmode="numeric" oninput="fmtIn(this);calcLoan()" placeholder="50 000 000"></div><div><label class="f">Yillik %</label><input id="lk2" inputmode="decimal" oninput="calcLoan()" placeholder="24"></div><div><label class="f">Oy</label><input id="lk3" inputmode="numeric" oninput="calcLoan()" placeholder="36"></div></div>
   <div id="lkr" class="sm" style="margin-top:10px"></div></div>

  <div class="card"><h3>🐷 Jamg'arma rejasi</h3>
   <div class="grid3"><div><label class="f">Oyiga</label><input id="sv1" inputmode="numeric" oninput="fmtIn(this);calcSave()" placeholder="1 000 000"></div><div><label class="f">Yillik %</label><input id="sv2" inputmode="decimal" oninput="calcSave()" placeholder="20"></div><div><label class="f">Yil</label><input id="sv3" inputmode="numeric" oninput="calcSave()" placeholder="5"></div></div>
   <div id="svr" class="sm" style="margin-top:10px"></div><div class="xs mut">Bank omonati foizi bilan murakkab foiz hisobi.</div></div>

  <div class="card"><h3>☕ "Kichik xarajat" effekti</h3><div class="sm mut">Har kungi mayda xarajat (choy-kofe, sigaret, taksi) yillar davomida qanchaga yetadi?</div>
   <div class="row" style="margin-top:10px"><input id="lt1" inputmode="numeric" placeholder="Kuniga, masalan 25 000" oninput="fmtIn(this);calcLatte()"></div><div id="ltr" class="sm" style="margin-top:10px"></div></div>

  <div class="card"><h3>🤲 Zakot kalkulyatori</h3><div class="sm mut">Nisob — 85 g oltin qiymati. Oltinning bugungi 1 gramm narxini kiriting.</div>
   <div class="grid2"><div><label class="f">Oltin 1 g narxi (so'm)</label><input id="zk1" inputmode="numeric" oninput="fmtIn(this);calcZakat()"></div><div><label class="f">Qo'shimcha mablag' (oltin, tovar...)</label><input id="zk2" inputmode="numeric" oninput="fmtIn(this);calcZakat()" placeholder="0"></div></div>
   <div id="zkr" class="sm" style="margin-top:10px"></div><div class="xs mut">Hisob: barcha hisoblar + maqsadlardagi pul − olingan qarzlar + qo'shimcha. Mablag' bir hijriy yil davomida nisobdan kam bo'lmagan bo'lishi sharti bor. Aniq hukm uchun ulamoga murojaat qiling.</div></div>`;
}
function calcLoan() {
  const P = parseAmt($('#lk1').value), r = parseAmt($('#lk2').value) / 1200, n = parseAmt($('#lk3').value); if (!P || !n) return $('#lkr').innerHTML = '';
  const m = r ? P * r / (1 - Math.pow(1 + r, -n)) : P / n; const inc = avgMonthlyInc();
  $('#lkr').innerHTML = `Oylik to'lov (annuitet): <b>${money(m)}</b><br>Jami to'lanadi: <b>${money(m * n)}</b><br>Ortiqcha (foiz): <b class="neg">${money(m * n - P)}</b>${inc ? `<br>${m / inc > 0.3 ? '⚠️' : '✅'} Bu o'rtacha daromadingizning ${Math.round(m / inc * 100)}% i (xavfsiz chegara — 30%)` : ''}`;
}
function calcSave() {
  const p = parseAmt($('#sv1').value), r = parseAmt($('#sv2').value) / 1200, y = parseAmt($('#sv3').value); if (!p || !y) return $('#svr').innerHTML = '';
  const n = y * 12, fv = r ? p * (Math.pow(1 + r, n) - 1) / r : p * n;
  $('#svr').innerHTML = `${y} yildan keyin: <b class="pos">${money(fv)}</b><br>O'zingiz qo'ygan: ${money(p * n)} · foiz daromadi: <b>${money(fv - p * n)}</b>`;
}
function calcLatte() {
  const d = parseAmt($('#lt1').value); if (!d) return $('#ltr').innerHTML = '';
  const fv = (y, r) => { const n = y * 12, pm = d * 30.4, i = r / 12; return pm * (Math.pow(1 + i, n) - 1) / i; };
  $('#ltr').innerHTML = `Oyiga: <b>${money(d * 30.4)}</b> · yiliga: <b>${money(d * 365)}</b><br>5 yilda (20% omonatda): <b class="pos">${money(fv(5, .2))}</b><br>10 yilda: <b class="pos">${money(fv(10, .2))}</b>${S.settings.hourlyWage ? `<br>⏱ Yiliga ${Math.round(d * 365 / S.settings.hourlyWage)} soatlik mehnatingiz` : ''}`;
}
function calcZakat() {
  const g = parseAmt($('#zk1').value), extra = parseAmt($('#zk2').value); if (!g) return $('#zkr').innerHTML = '';
  const owe = S.debts.filter(d => d.dir === 'took' && !d.closed).reduce((s, d) => s + toUZS(debtLeft(d), d.currency), 0);
  const wealth = totalUZS() + goalsSavedUZS() - owe + extra, nisab = g * 85;
  $('#zkr').innerHTML = `Zakotga tortiladigan mablag': <b>${money(wealth)}</b><br>Nisob (85 g): ${money(nisab)}<br>${wealth >= nisab ? `Zakot (2.5%): <b class="pos">${money(wealth * 0.025)}</b>` : 'Mablag\' nisobga yetmagan — zakot farz emas.'}`;
}

/* ---------- sozlamalar ---------- */
function pSettings() {
  const s = S.settings;
  const sw = (id, on, fn) => `<label class="sw"><input type="checkbox" ${on ? 'checked' : ''} onchange="${fn}"><span></span></label>`;
  return `<div class="card"><h3>👤 Shaxsiy</h3>
   <label class="f">Ismingiz</label><input value="${esc(s.name)}" onchange="S.settings.name=this.value.trim();save()">
   <label class="f">1 soatlik mehnatingiz qiymati (so'm)</label><input inputmode="numeric" value="${s.hourlyWage ? fmtNum(s.hourlyWage) : ''}" oninput="fmtIn(this)" onchange="S.settings.hourlyWage=parseAmt(this.value);save()" placeholder="oylik ÷ 176">
   <div class="xs mut" style="margin-top:4px">Xaridlar "necha soatlik mehnat" ekanini ko'rsatish uchun.</div></div>
  <div class="card"><h3>💱 Valyuta kursi</h3><div class="row"><input inputmode="decimal" value="${fmtNum(s.rate, 2)}" onchange="S.settings.rate=parseAmt(this.value);S.settings.rateDate=todayStr();save();render()"><button class="btn sm" onclick="fetchRate().then(render)">MB kursi</button></div><div class="xs mut" style="margin-top:6px">${s.rateDate ? 'Yangilangan: ' + esc(s.rateDate) : ''}</div></div>
  <div class="card"><h3>🧊 Impuls stop</h3>
   <label class="f">Sovush vaqti (soat)</label><select onchange="S.settings.coolHours=+this.value;save()">${[12, 24, 48, 72, 168].map(v => `<option value="${v}" ${s.coolHours == v ? 'selected' : ''}>${v === 168 ? '7 kun' : v + ' soat'}</option>`).join('')}</select>
   <label class="f">"Istak" xarajati oylik byudjetning necha % idan oshsa ogohlantirilsin</label><select onchange="S.settings.impulsePct=+this.value;save()">${[0, 2, 3, 5, 10, 20].map(v => `<option value="${v}" ${s.impulsePct == v ? 'selected' : ''}>${v ? v + '%' : 'O\'chirilgan'}</option>`).join('')}</select></div>
  <div class="card"><h3>🔔 Eslatmalar</h3><div class="row"><span class="sp">Kunlik "xarajatlarni yozing" eslatmasi</span>${sw('r', s.reminderOn, 'S.settings.reminderOn=this.checked;save();scheduleNotifications()')}</div>
   <label class="f">Vaqti</label><input type="time" value="${s.reminderTime}" onchange="S.settings.reminderTime=this.value;save();scheduleNotifications()">
   <div class="xs mut" style="margin-top:6px">Doimiy to'lovlar, qarz muddatlari, istaklar va maqsad muddatlari haqida ham avtomatik eslatiladi.</div></div>
  <div class="card"><h3>🔒 Xavfsizlik va ko'rinish</h3>
   <div class="row" style="margin-bottom:12px"><span class="sp">PIN-kod bilan himoya</span><button class="btn sm ${s.pin ? 'red' : ''}" onclick="togglePin()">${s.pin ? 'O\'chirish' : 'O\'rnatish'}</button></div>
   <div class="row" style="margin-bottom:12px"><span class="sp">Balansni yashirish</span>${sw('h', s.hideBal, 'S.settings.hideBal=this.checked;save()')}</div>
   <div class="row"><span class="sp">Yorug' mavzu</span>${sw('t', s.theme === 'light', 'S.settings.theme=this.checked?\'light\':\'dark\';save();render()')}</div></div>
  <div class="card"><h3>💾 Zaxira nusxa</h3><div class="sm mut">Ma'lumotlar faqat telefoningizda saqlanadi. Telefon almashsa yoki ilova o'chsa yo'qolmasligi uchun haftada bir nusxa olib Telegram "Saved Messages" yoki Google Drive'ga saqlang.</div>
   <div class="xs ${s.lastBackup && daysBetween(s.lastBackup, todayStr()) < 8 ? 'pos' : 'warn'}" style="margin-top:6px">${s.lastBackup ? 'Oxirgi nusxa: ' + s.lastBackup : 'Hali nusxa olinmagan'}</div>
   <div class="btns"><button class="btn" onclick="exportBackup().then(render)">📤 Nusxa olish</button><button class="btn sec" onclick="document.getElementById('imp').click()">📥 Tiklash</button></div>
   <input type="file" id="imp" accept=".json,application/json" class="hidden" onchange="doImport(this)">
   <div class="btns"><button class="btn sec" onclick="exportCSV()">📊 Excel (CSV) eksport</button></div></div>
  <div class="card"><h3>⚠️ Xavfli hudud</h3><button class="btn red" onclick="askReset()">Barcha ma'lumotlarni o'chirish</button></div>
  <div class="empty xs">Barqaror v1.0 · moliyaviy barqarorlik sari 🌿</div>`;
}
function doImport(inp) {
  const f = inp.files[0]; if (!f) return;
  confirmSheet('Joriy ma\'lumotlar zaxira nusxadagi ma\'lumotlar bilan almashtiriladi. Davom etamizmi?', 'Tiklash', () => importBackup(f, ok => { toast(ok ? 'Ma\'lumotlar tiklandi ✅' : 'Fayl noto\'g\'ri formatda'); render(); scheduleNotifications(); }));
  inp.value = '';
}
function resetAll() { localStorage.removeItem(KEY); load(); render(); openOnboarding(); }
function togglePin() { if (S.settings.pin) { S.settings.pin = ''; save(); render(); toast("PIN o'chirildi"); } else setPin(); }
function askReset() { confirmSheet("Barcha ma'lumotlar butunlay o'chiriladi. Avval zaxira nusxa olganingizga ishonch hosil qiling.", "Ha, hammasini o'chirish", resetAll); }
