/* Pastdan chiquvchi oynalar (formalar) */
'use strict';
function sheet(html, onClose) {
  const ex = $('#ov');
  if (ex) { const sh = ex.querySelector('.sheet'); const st = sh.scrollTop; sh.style.animation = 'none'; sh.innerHTML = `<div class="grab"></div>${html}`; sh.scrollTop = st; window._sheetClose = onClose; return; }
  const o = document.createElement('div'); o.className = 'ov'; o.id = 'ov';
  o.innerHTML = `<div class="sheet"><div class="grab"></div>${html}</div>`;
  o.addEventListener('click', e => { if (e.target === o) closeSheet(); });
  document.body.appendChild(o); window._sheetClose = onClose;
}
function closeSheet() { const o = $('#ov'); if (o) { o.remove(); if (window._sheetClose) { const f = window._sheetClose; window._sheetClose = null; f(); } } }
function confirmSheet(text, okLabel, fn) {
  window._cf = fn;
  sheet(`<h2>Tasdiqlang</h2><div class="mut" style="margin:6px 0 4px">${text}</div><div class="btns"><button class="btn sec" onclick="closeSheet()">Bekor qilish</button><button class="btn" onclick="closeSheet();window._cf()">${okLabel}</button></div>`);
}
function fmtIn(el) {
  const pos = el.value.length - el.selectionStart;
  let v = el.value.replace(/[^\d.,]/g, '').replace(',', '.'); const parts = v.split('.');
  let i = parts[0].replace(/^0+(?=\d)/, ''); i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  el.value = parts.length > 1 ? i + ',' + parts[1].slice(0, 2) : i;
  const p = Math.max(0, el.value.length - pos); try { el.setSelectionRange(p, p); } catch (e) { }
}
const emojiPick = (list, cur, fn) => `<div class="emojis">${list.map(e => `<button type="button" class="${e === cur ? 'on' : ''}" onclick="${fn}('${e}',this)">${e}</button>`).join('')}</div>`;
function pickE(e, btn) { btn.parentNode.querySelectorAll('button').forEach(b => b.classList.remove('on')); btn.classList.add('on'); window._emoji = e; }
const accOpts = (sel, excl) => S.accounts.filter(a => !a.archived && a.id !== excl).map(a => `<option value="${a.id}" ${a.id === sel ? 'selected' : ''}>${a.icon} ${esc(a.name)} (${money(accBalance(a.id), a.currency)})</option>`).join('');

/* ================= OPERATSIYA ================= */
let T = {};
function openTx(type = 'exp', pre = {}) {
  const lastAcc = localStorage.getItem('b_lastacc');
  T = { type, amount: pre.amount ? fmtNum(pre.amount, 2) : '', accountId: pre.accountId || (acc(lastAcc) && !acc(lastAcc).archived ? lastAcc : S.accounts.find(a => !a.archived)?.id), toAccountId: '', categoryId: pre.categoryId || '', date: pre.date || todayStr(), note: pre.note || '', editId: pre.editId || null, skipImpulse: pre.skipImpulse, toAmount: pre.toAmount || '' };
  if (pre.currency) { const a = S.accounts.find(a => a.currency === pre.currency && !a.archived); if (a) T.accountId = a.id; }
  if (!T.categoryId) T.categoryId = S.categories.find(c => c.type === (type === 'inc' ? 'inc' : 'exp') && !c.hidden)?.id;
  drawTx();
}
function openTxEdit(id) {
  const t = S.tx.find(x => x.id === id); if (!t) return;
  if (!['exp', 'inc', 'transfer'].includes(t.type)) {
    return confirmSheet(`Bu yozuv ${t.type.startsWith('goal') ? 'maqsad' : 'qarz'} bo'limi orqali yaratilgan: <b>${money(t.amount, txCur(t))}</b>, ${t.date}. O'chirasizmi?`, 'O\'chirish', () => delTx(id));
  }
  T = { ...t, editId: id, amount: fmtNum(t.amount, 2), toAmount: t.toAmount ? fmtNum(t.toAmount, 2) : '', skipImpulse: true }; drawTx();
}
function drawTx() {
  const tp = T.type, cats = S.categories.filter(c => c.type === (tp === 'inc' ? 'inc' : 'exp') && !c.hidden);
  const a = acc(T.accountId) || S.accounts[0], cur = a.currency === 'USD' ? '$' : 'so\'m';
  const ta = acc(T.toAccountId); const cross = tp === 'transfer' && ta && ta.currency !== a.currency;
  sheet(`<div class="seg" style="margin-bottom:8px">
    <button class="${tp === 'exp' ? 'on exp' : ''}" onclick="T.type='exp';T.categoryId='';syncT();T.categoryId=S.categories.find(c=>c.type==='exp'&&!c.hidden).id;drawTx()">Chiqim</button>
    <button class="${tp === 'inc' ? 'on inc' : ''}" onclick="T.type='inc';syncT();T.categoryId=S.categories.find(c=>c.type==='inc'&&!c.hidden).id;drawTx()">Kirim</button>
    <button class="${tp === 'transfer' ? 'on tr' : ''}" onclick="T.type='transfer';syncT();drawTx()">O'tkazma</button></div>
   <div class="row"><input id="tamt" class="amtin" inputmode="decimal" placeholder="0" value="${T.amount}" oninput="fmtIn(this)" style="color:${tp === 'exp' ? 'var(--red)' : tp === 'inc' ? 'var(--acc)' : 'var(--blue)'}"><span class="b mut" style="font-size:20px">${cur}</span></div>
   <div id="tconv" class="xs mut" style="text-align:center;margin-top:-6px"></div>
   ${tp === 'transfer' ? `<label class="f">Qaysi hisobdan</label><select id="tacc" onchange="syncT();T.accountId=this.value;drawTx()">${accOpts(T.accountId)}</select>
     <label class="f">Qaysi hisobga</label><select id="tto" onchange="syncT();T.toAccountId=this.value;drawTx()"><option value="">— tanlang —</option>${accOpts(T.toAccountId, T.accountId)}</select>
     ${cross ? `<label class="f">Tushadigan summa (${ta.currency === 'USD' ? '$' : 'so\'m'}) — kurs bo'yicha avto</label><input id="ttoamt" inputmode="decimal" value="${T.toAmount}" oninput="fmtIn(this)" placeholder="avtomatik">` : ''}`
      : `<label class="f">Kategoriya</label><div class="catg">${cats.map(c => `<button class="${c.id === T.categoryId ? 'on' : ''}" onclick="syncT();T.categoryId='${c.id}';drawTx()"><span class="ico" style="background:${c.color}26">${c.icon}</span>${esc(c.name)}</button>`).join('')}</div>
     <label class="f">Hisob</label><select id="tacc" onchange="syncT();T.accountId=this.value;drawTx()">${accOpts(T.accountId)}</select>`}
   <div class="grid2"><div><label class="f">Sana</label><input id="tdate" type="date" value="${T.date}" max="${addDays(todayStr(), 366)}"></div>
   <div><label class="f">Tezkor sana</label><div class="row" style="gap:6px"><button class="btn sec sm" onclick="syncT();T.date=todayStr();drawTx()">Bugun</button><button class="btn sec sm" onclick="syncT();T.date=addDays(todayStr(),-1);drawTx()">Kecha</button></div></div></div>
   <label class="f">Izoh</label><input id="tnote" value="${esc(T.note)}" placeholder="masalan: Korzinka, non, Ali bilan tushlik">
   ${tp === 'exp' && !T.editId ? (() => { const lim = S.budgets[T.categoryId]; if (!lim) return ''; const sp = catSpend(curMonth(), T.categoryId); return `<div class="tip ${sp > lim ? 'r' : sp > lim * .8 ? 'y' : 'g'}" style="margin-top:12px"><span>📏</span><span>${esc(cat(T.categoryId).name)} limiti: ${shortMoney(sp)} / ${shortMoney(lim)} — ${sp >= lim ? 'limit tugagan!' : shortMoney(lim - sp) + ' so\'m qoldi'}</span></div>`; })() : ''}
   <div class="btns">${T.editId ? `<button class="btn red" onclick="confirmSheet('Bu yozuvni o\\'chirasizmi?','O\\'chirish',()=>delTx('${T.editId}'))">🗑</button>` : ''}<button class="btn" onclick="saveTx()">${T.editId ? 'Saqlash' : 'Qo\'shish'}</button></div>`);
  const inp = $('#tamt'); if (!T.editId) setTimeout(() => inp.focus(), 250);
  const conv = () => { const v = parseAmt(inp.value); $('#tconv').textContent = v && a.currency === 'USD' ? '≈ ' + money(v * S.settings.rate) : ''; };
  inp.addEventListener('input', conv); conv();
}
function syncT() { const g = id => document.getElementById(id); if (g('tamt')) T.amount = g('tamt').value; if (g('tdate')) T.date = g('tdate').value; if (g('tnote')) T.note = g('tnote').value; if (g('ttoamt')) T.toAmount = g('ttoamt').value; }
function saveTx(force) {
  syncT(); const amount = parseAmt(T.amount);
  if (!amount || amount <= 0) return toast('Summani kiriting');
  if (!T.date) return toast('Sanani tanlang');
  const t = { id: T.editId || uid(), type: T.type, amount, accountId: T.accountId, date: T.date, note: T.note.trim(), ts: T.ts || Date.now() };
  if (T.type === 'transfer') {
    if (!T.toAccountId || T.toAccountId === T.accountId) return toast('Qabul qiluvchi hisobni tanlang');
    t.toAccountId = T.toAccountId; const fa = acc(T.accountId), ta = acc(T.toAccountId);
    if (fa.currency !== ta.currency) { const r = S.settings.rate; t.toAmount = parseAmt(T.toAmount) || Math.round((fa.currency === 'USD' ? amount * r : amount / r) * 100) / 100; }
  } else t.categoryId = T.categoryId;
  // ===== IMPULS STOP =====
  if (!force && !T.skipImpulse && !T.editId && t.type === 'exp' && t.date === todayStr()) {
    const c = cat(t.categoryId), u = toUZS(amount, acc(t.accountId).currency), b = S.settings.monthlyBudget, pct = S.settings.impulsePct;
    const ss = safeToSpend();
    const bigWant = c.group === 'want' && pct && b && u >= b * pct / 100;
    const overDay = ss && ss.left - u < 0 && u > ss.daily * 0.5;
    const lim = S.budgets[t.categoryId]; const overLim = lim && catSpend(curMonth(), t.categoryId) + u > lim;
    if (bigWant || (c.group === 'want' && (overDay || overLim))) return impulseCheck(t, u, { overDay, overLim, lim });
  }
  if (T.editId) S.tx = S.tx.map(x => x.id === T.editId ? t : x); else S.tx.push(t);
  localStorage.setItem('b_lastacc', T.accountId);
  save(); closeSheet(); render(); afterTx(t);
}
function afterTx(t) {
  if (T.editId) return toast('Saqlandi ✅');
  if (t.type === 'exp') {
    const lim = S.budgets[t.categoryId], sp = catSpend(curMonth(), t.categoryId);
    if (lim && sp > lim) return toast(`⚠️ ${cat(t.categoryId).name} limiti ${shortMoney(sp - lim)} ga oshdi`);
    const ss = safeToSpend(); if (ss && ss.left < 0) return toast(`⚠️ Bugungi limitdan ${shortMoney(-ss.left)} oshdingiz`);
    const st = streak(); toast(st > 1 ? `Yozildi ✅ 🔥 ${st} kun ketma-ket!` : 'Yozildi ✅');
  } else if (t.type === 'inc') {
    const g = mainGoal(); toast('Kirim yozildi 💰');
    if (g && t.amount >= 100000) setTimeout(() => confirmSheet(`💡 "Avval o'zingga to'la": ${money(t.amount * 0.1, txCur(t))} (10%) ni "${esc(g.name)}" maqsadiga hozir o'tkazamizmi?`, 'Ha, o\'tkazish', () => openGoalMove(g.id, 'in', Math.round(t.amount * 0.1), t.accountId)), 500);
  } else toast('O\'tkazma bajarildi ✅');
}
function delTx(id) { S.tx = S.tx.filter(x => x.id !== id); // maqsad/qarz bog'lanishini ham tozalash
  S.goals.forEach(g => { const h = (g.history || []).find(h => h.txId === id); if (h) { g.saved -= h.amount; g.history = g.history.filter(x => x !== h); } });
  S.debts.forEach(d => { if (d.openTxId === id) d.openTxId = null; d.payments = (d.payments || []).filter(p => p.txId !== id); });
  save(); closeSheet(); render(); toast('O\'chirildi'); }

function impulseCheck(t, u, why) {
  window._pendTx = t; const wh = workHours(u), dl = delayDays(u);
  sheet(`<div style="text-align:center;font-size:46px">🧊</div><h2 style="text-align:center">Bir daqiqa to'xtang!</h2>
   <div class="mut" style="text-align:center;margin-bottom:12px">"${esc(cat(t.categoryId).name)}" — bu istak, zarurat emas. Qaror qabul qilishdan oldin:</div>
   ${wh ? `<div class="tip"><span>⏱</span><span>${money(u)} — bu sizning <b>${wh.toFixed(1)} soatlik</b> mehnatingiz.</span></div>` : ''}
   ${dl && dl.days ? `<div class="tip y"><span>🎯</span><span>"${esc(dl.g.name)}" maqsadingiz <b>${dl.days} kunga</b> kechikadi.</span></div>` : ''}
   ${why.overDay ? `<div class="tip r"><span>📉</span><span>Bugungi sarflash limitidan oshib ketasiz.</span></div>` : ''}
   ${why.overLim ? `<div class="tip r"><span>📏</span><span>Kategoriya oylik limiti (${shortMoney(why.lim)}) buziladi.</span></div>` : ''}
   <div class="tip g"><span>💭</span><span>Bu narsa 1 oydan keyin ham sizni xursand qiladimi? Uyda shunga o'xshash narsa yo'qmi?</span></div>
   <button class="btn" style="margin-top:8px" onclick="toWish()">🧊 ${S.settings.coolHours} soat kutaman (istaklarga qo'shish)</button>
   <div class="btns"><button class="btn sec" onclick="closeSheet();toast('Barakalla! 💪 Pul tejaldi');S.wishes.push({id:uid(),name:_pendTx.note||cat(_pendTx.categoryId).name,price:_pendTx.amount,currency:acc(_pendTx.accountId).currency,status:'skipped',createdAt:Date.now(),coolUntil:Date.now(),decidedAt:Date.now(),categoryId:_pendTx.categoryId});save();render()">Voz kechaman</button>
   <button class="btn sec" onclick="T.skipImpulse=true;saveTx(true)">Baribir olaman</button></div>`);
}
function toWish() {
  const t = window._pendTx;
  S.wishes.push({ id: uid(), name: t.note || cat(t.categoryId).name, price: t.amount, currency: acc(t.accountId).currency, categoryId: t.categoryId, status: 'waiting', createdAt: Date.now(), coolUntil: Date.now() + S.settings.coolHours * 3600000 });
  save(); closeSheet(); render(); scheduleNotifications(); toast(`Istaklarga qo'shildi. ${S.settings.coolHours} soatdan keyin eslataman 🧊`);
}

/* ================= MAQSADLAR ================= */
const GOAL_EMO = ['🎯', '🏠', '🚗', '🕋', '💍', '🎓', '✈️', '📱', '💻', '🛟', '👶', '🏥', '💼', '🛋️', '🐑', '🏗️'];
function openGoalEdit(id, emergency) {
  const g = id ? S.goals.find(x => x.id === id) : { name: emergency ? 'Xavfsizlik yostig\'i' : '', icon: emergency ? '🛟' : '🎯', target: emergency ? Math.round(avgMonthlyExp() * 6 / 100000) * 100000 : '', currency: 'UZS', deadline: '', emergency: !!emergency };
  window._emoji = g.icon;
  sheet(`<h2>${id ? 'Maqsadni tahrirlash' : 'Yangi maqsad'}</h2>
   <label class="f">Nomi</label><input id="gn" value="${esc(g.name)}" placeholder="masalan: Uy uchun boshlang'ich to'lov">
   <label class="f">Belgi</label>${emojiPick(GOAL_EMO, g.icon, 'pickE')}
   <div class="grid2"><div><label class="f">Kerakli summa</label><input id="gt" inputmode="decimal" value="${g.target ? fmtNum(g.target, 2) : ''}" oninput="fmtIn(this)"></div>
   <div><label class="f">Valyuta</label><select id="gc"><option value="UZS" ${g.currency !== 'USD' ? 'selected' : ''}>So'm</option><option value="USD" ${g.currency === 'USD' ? 'selected' : ''}>Dollar</option></select></div></div>
   ${!id ? `<label class="f">Hozirda yig'ilgan (ixtiyoriy)</label><input id="gs" inputmode="decimal" oninput="fmtIn(this)" placeholder="0">` : ''}
   <label class="f">Muddat (ixtiyoriy)</label><input id="gd" type="date" value="${g.deadline || ''}" min="${todayStr()}">
   <div class="row" style="margin-top:14px"><span class="sp">🛟 Bu xavfsizlik yostig'i (favqulodda zaxira)</span><label class="sw"><input id="ge" type="checkbox" ${g.emergency ? 'checked' : ''}><span></span></label></div>
   <div class="row" style="margin-top:10px"><span class="sp">📌 Asosiy maqsad (bosh sahifada)</span><label class="sw"><input id="gp" type="checkbox" ${g.pinned ? 'checked' : ''}><span></span></label></div>
   ${g.emergency && !id ? `<div class="tip" style="margin-top:12px"><span>💡</span><span>Tavsiya: 6 oylik o'rtacha xarajat. Avval 1 oylikni yig'ing, keyin 3, keyin 6.</span></div>` : ''}
   <div class="btns">${id ? `<button class="btn red" onclick="confirmSheet('Maqsad o\\'chiriladi (yig\\'ilgan pul hisob-kitobdan chiqadi). Davom etamizmi?','O\\'chirish',()=>delGoal('${id}'))">🗑</button>` : ''}<button class="btn" onclick="saveGoal('${id || ''}')">Saqlash</button></div>`);
}
function saveGoal(id) {
  const name = $('#gn').value.trim(), target = parseAmt($('#gt').value); if (!name || !target) return toast('Nomi va summani kiriting');
  const pinned = $('#gp').checked; if (pinned) S.goals.forEach(x => x.pinned = false);
  if (id) { const g = S.goals.find(x => x.id === id); Object.assign(g, { name, target, icon: window._emoji, currency: $('#gc').value, deadline: $('#gd').value, emergency: $('#ge').checked, pinned }); }
  else { const s0 = parseAmt($('#gs').value); S.goals.push({ id: uid(), name, target, icon: window._emoji, currency: $('#gc').value, deadline: $('#gd').value, emergency: $('#ge').checked, pinned, saved: s0, history: s0 ? [{ date: todayStr(), amount: s0, note: 'Boshlang\'ich' }] : [], createdAt: todayStr() }); }
  save(); closeSheet(); render(); scheduleNotifications(); toast('Maqsad saqlandi 🎯');
}
function delGoal(id) { const txIds = new Set((S.goals.find(g => g.id === id).history || []).map(h => h.txId)); S.tx = S.tx.filter(t => !txIds.has(t.id)); S.goals = S.goals.filter(g => g.id !== id); save(); render(); }
function openGoal(id) {
  const g = S.goals.find(x => x.id === id), gi = goalInfo(g);
  const hist = [...(g.history || [])].reverse().slice(0, 15);
  sheet(`<div class="row"><div class="ico" style="font-size:26px">${g.icon}</div><div class="sp"><h2>${esc(g.name)}</h2><div class="sm mut">${money(g.saved, g.currency)} / ${money(g.target, g.currency)}</div></div><button class="btn sec sm" onclick="openGoalEdit('${id}')">✏️</button></div>
   <div style="display:flex;justify-content:center;margin:14px 0">${ringSVG(gi.pct, 'var(--acc)', 130, 12, Math.round(gi.pct) + '%')}</div>
   ${gi.done ? `<div class="tip g"><span>🏆</span><span>Tabriklaymiz! Maqsadga erishdingiz! Endi yangi, kattaroq maqsad qo'ying.</span></div>` : `
   <div class="grid2"><div class="tile stat"><div class="l">Qoldi</div><div class="v">${money(gi.left, g.currency)}</div></div>
   <div class="tile stat"><div class="l">${gi.daysLeft != null ? 'Oyiga kerak' : 'Prognoz'}</div><div class="v">${gi.daysLeft != null ? money(gi.perMonth, g.currency) : gi.eta ? '~' + gi.eta + ' kun' : '—'}</div></div></div>
   ${gi.daysLeft != null && gi.daysLeft >= 0 ? `<div class="xs mut" style="margin-top:8px;text-align:center">Muddatgacha ${gi.daysLeft} kun · kuniga ${money(gi.perDay, g.currency)} · haftasiga ${money(gi.perDay * 7, g.currency)}</div>` : ''}`}
   <div class="btns"><button class="btn" onclick="openGoalMove('${id}','in')">＋ Qo'shish</button><button class="btn sec" onclick="openGoalMove('${id}','out')">− Olish</button></div>
   ${hist.length ? `<h3 style="margin:16px 0 6px">Tarix</h3><div class="list">${hist.map(h => `<div class="it"><div class="sp"><div class="t ${h.amount >= 0 ? 'pos' : 'neg'}">${h.amount >= 0 ? '+' : ''}${money(h.amount, g.currency)}</div><div class="s">${h.date}${h.note ? ' · ' + esc(h.note) : ''}</div></div></div>`).join('')}</div>` : ''}`);
}
function openGoalMove(id, dir, preAmt, preAcc) {
  const g = S.goals.find(x => x.id === id), gc = g.currency || 'UZS';
  const def = preAcc || S.accounts.find(a => !a.archived && a.currency === gc)?.id || S.accounts[0].id;
  sheet(`<h2>${dir === 'in' ? '🎯 Maqsadga qo\'shish' : '↩️ Maqsaddan olish'}</h2><div class="sm mut">${esc(g.name)} · ${money(g.saved, gc)} yig'ilgan</div>
   <label class="f">Summa (${gc === 'USD' ? '$' : 'so\'m'})</label><input id="gma" class="amtin" inputmode="decimal" oninput="fmtIn(this)" value="${preAmt ? fmtNum(preAmt, 2) : ''}" placeholder="0">
   <label class="f">${dir === 'in' ? 'Qaysi hisobdan olinsin' : 'Qaysi hisobga qaytsin'}</label><select id="gmacc"><option value="">— hisobga ta'sir qilmasin —</option>${accOpts(def)}</select>
   <div class="xs mut" style="margin-top:6px">Agar pul alohida joyda (seyf, omonat) saqlansa — "ta'sir qilmasin"ni tanlang.</div>
   ${dir === 'in' ? `<div class="chips" style="margin-top:10px">${[50000, 100000, 200000, 500000, 1000000].map(v => `<button class="chip" onclick="const i=document.getElementById('gma');i.value='${fmtNum(gc === 'USD' ? Math.round(v / S.settings.rate) : v)}'">${gc === 'USD' ? '$' + Math.round(v / S.settings.rate) : shortMoney(v)}</button>`).join('')}</div>` : ''}
   <div class="btns"><button class="btn" onclick="doGoalMove('${id}','${dir}')">Tasdiqlash</button></div>`);
}
function doGoalMove(id, dir) {
  const g = S.goals.find(x => x.id === id), gc = g.currency || 'UZS'; let a = parseAmt($('#gma').value); if (!a) return toast('Summani kiriting');
  if (dir === 'out' && a > g.saved) return toast('Maqsadda buncha pul yo\'q');
  const accId = $('#gmacc').value; const wasDone = goalInfo(g).done; let txId = null;
  if (accId) {
    const ac = acc(accId); const amtAcc = ac.currency === gc ? a : (gc === 'USD' ? a * S.settings.rate : a / S.settings.rate);
    txId = uid(); S.tx.push({ id: txId, type: dir === 'in' ? 'goal_in' : 'goal_out', amount: Math.round(amtAcc * 100) / 100, accountId: accId, note: g.name, date: todayStr(), ts: Date.now() });
  }
  const sgn = dir === 'in' ? 1 : -1; g.saved += sgn * a; g.history = g.history || []; g.history.push({ date: todayStr(), amount: sgn * a, txId });
  save(); closeSheet(); render();
  if (!wasDone && goalInfo(g).done) celebrate(`🏆 "${g.name}" maqsadiga erishdingiz!`);
  else toast(dir === 'in' ? `+${money(a, gc)} → ${Math.round(goalInfo(g).pct)}% 🎯` : 'Maqsaddan olindi');
}
function celebrate(msg) {
  sheet(`<div style="text-align:center;padding:10px"><div style="font-size:70px">🎉</div><h2>${esc(msg)}</h2><div class="mut" style="margin:10px 0">Intizom va sabr natijasi! O'zingizni maqtang va yangi maqsad qo'ying.</div><button class="btn" onclick="closeSheet()">Alhamdulillah! 🙌</button></div>`);
}

/* ================= QARZLAR ================= */
function openDebtEdit(id) {
  const d = id ? S.debts.find(x => x.id === id) : { dir: view.debtTab === 'gave' ? 'gave' : 'took', person: '', amount: '', currency: 'UZS', due: '', note: '' };
  window._dd = d.dir;
  sheet(`<h2>${id ? 'Qarzni tahrirlash' : 'Yangi qarz'}</h2>
   <div class="seg" style="margin:10px 0"><button id="dd1" class="${d.dir === 'took' ? 'on exp' : ''}" onclick="window._dd='took';this.className='on exp';document.getElementById('dd2').className=''">Men oldim</button><button id="dd2" class="${d.dir === 'gave' ? 'on inc' : ''}" onclick="window._dd='gave';this.className='on inc';document.getElementById('dd1').className=''">Men berdim</button></div>
   <label class="f">Kim</label><input id="dp" value="${esc(d.person)}" placeholder="Ism yoki bank nomi">
   <div class="grid2"><div><label class="f">Summa</label><input id="da" inputmode="decimal" value="${d.amount ? fmtNum(d.amount, 2) : ''}" oninput="fmtIn(this)"></div><div><label class="f">Valyuta</label><select id="dc"><option value="UZS">So'm</option><option value="USD" ${d.currency === 'USD' ? 'selected' : ''}>Dollar</option></select></div></div>
   <label class="f">Qaytarish muddati</label><input id="ddue" type="date" value="${d.due || ''}">
   <label class="f">Izoh</label><input id="dn" value="${esc(d.note || '')}">
   ${!id ? `<label class="f">Pul qaysi hisobdan ketdi / hisobga tushdi</label><select id="dacc"><option value="">— hisobga ta'sir qilmasin —</option>${accOpts('')}</select>` : ''}
   <div class="btns">${id ? `<button class="btn red" onclick="confirmSheet('Qarz yozuvi o\\'chirilsinmi?','O\\'chirish',()=>{S.debts=S.debts.filter(x=>x.id!=='${id}');save();render()})">🗑</button>` : ''}<button class="btn" onclick="saveDebt('${id || ''}')">Saqlash</button></div>`);
}
function saveDebt(id) {
  const person = $('#dp').value.trim(), amount = parseAmt($('#da').value); if (!person || !amount) return toast('Ism va summani kiriting');
  const o = { dir: window._dd, person, amount, currency: $('#dc').value, due: $('#ddue').value, note: $('#dn').value.trim() };
  if (id) Object.assign(S.debts.find(x => x.id === id), o);
  else {
    const d = { id: uid(), ...o, payments: [], closed: false, created: todayStr() }; const accId = $('#dacc').value;
    if (accId) { const ac = acc(accId); const amt = ac.currency === o.currency ? amount : (o.currency === 'USD' ? amount * S.settings.rate : amount / S.settings.rate); d.openTxId = uid(); S.tx.push({ id: d.openTxId, type: o.dir === 'took' ? 'debt_in' : 'debt_out', amount: Math.round(amt * 100) / 100, accountId: accId, note: (o.dir === 'took' ? 'Qarz olindi: ' : 'Qarz berildi: ') + person, date: todayStr(), ts: Date.now() }); }
    S.debts.push(d); view.debtTab = o.dir;
  }
  save(); closeSheet(); render(); scheduleNotifications(); toast('Saqlandi');
}
function openDebt(id) {
  const d = S.debts.find(x => x.id === id), left = debtLeft(d);
  sheet(`<div class="row"><div class="sp"><h2>${esc(d.person)}</h2><div class="sm mut">${d.dir === 'took' ? 'Siz qarzdorsiz' : 'Sizga qarzdor'} · jami ${money(d.amount, d.currency)}</div></div><button class="btn sec sm" onclick="openDebtEdit('${id}')">✏️</button></div>
   <div class="tile stat" style="margin:12px 0"><div class="l">Qoldiq</div><div class="v ${d.dir === 'took' ? 'neg' : 'pos'}">${money(left, d.currency)}</div></div>
   ${d.closed ? `<div class="tip g"><span>✅</span><span>Qarz yopilgan</span></div><button class="btn sec" onclick="S.debts.find(x=>x.id==='${id}').closed=false;save();closeSheet();render()">Qayta ochish</button>` : `
   <label class="f">${d.dir === 'took' ? 'Qaytardim' : 'Qaytarib berdi'} (summa)</label><input id="dpa" inputmode="decimal" oninput="fmtIn(this)" value="${fmtNum(left, 2)}">
   <label class="f">Hisob</label><select id="dpacc"><option value="">— hisobga ta'sir qilmasin —</option>${accOpts(S.accounts.find(a => !a.archived && a.currency === d.currency)?.id)}</select>
   <div class="btns"><button class="btn" onclick="payDebt('${id}')">✅ To'lovni yozish</button></div>`}
   ${d.payments?.length ? `<h3 style="margin:16px 0 6px">To'lovlar</h3><div class="list">${d.payments.map(p => `<div class="it"><div class="sp">${p.date}</div><b>${money(p.amount, d.currency)}</b></div>`).join('')}</div>` : ''}`);
}
function payDebt(id) {
  const d = S.debts.find(x => x.id === id); let a = parseAmt($('#dpa').value); if (!a) return toast('Summani kiriting'); a = Math.min(a, debtLeft(d));
  const accId = $('#dpacc').value; let txId = null;
  if (accId) { const ac = acc(accId); const amt = ac.currency === d.currency ? a : (d.currency === 'USD' ? a * S.settings.rate : a / S.settings.rate); txId = uid(); S.tx.push({ id: txId, type: d.dir === 'took' ? 'debt_out' : 'debt_in', amount: Math.round(amt * 100) / 100, accountId: accId, note: (d.dir === 'took' ? 'Qarz qaytarildi: ' : 'Qarz qaytdi: ') + d.person, date: todayStr(), ts: Date.now() }); }
  d.payments = d.payments || []; d.payments.push({ date: todayStr(), amount: a, txId });
  if (debtLeft(d) <= 0.001) { d.closed = true; d.closedAt = todayStr(); }
  save(); closeSheet(); render(); scheduleNotifications();
  if (d.closed) celebrate(d.dir === 'took' ? `${d.person} bilan qarz to'liq yopildi!` : `${d.person} qarzni to'liq qaytardi!`); else toast('To\'lov yozildi');
}

/* ================= DOIMIY TO'LOVLAR ================= */
function openRecEdit(id) {
  const r = id ? S.recurring.find(x => x.id === id) : { name: '', amount: '', currency: 'UZS', period: 'monthly', nextDate: todayStr(), categoryId: S.categories.find(c => c.name.startsWith('Kommunal'))?.id, accountId: '', remindBefore: 1, active: true };
  sheet(`<h2>${id ? 'To\'lovni tahrirlash' : 'Doimiy to\'lov'}</h2>
   <label class="f">Nomi</label><input id="rn" value="${esc(r.name)}" placeholder="masalan: Ijara, Kredit, Internet, Telefon">
   <div class="grid2"><div><label class="f">Summa</label><input id="ra" inputmode="decimal" value="${r.amount ? fmtNum(r.amount, 2) : ''}" oninput="fmtIn(this)"></div><div><label class="f">Valyuta</label><select id="rc"><option value="UZS">So'm</option><option value="USD" ${r.currency === 'USD' ? 'selected' : ''}>Dollar</option></select></div></div>
   <div class="grid2"><div><label class="f">Davriylik</label><select id="rp">${[['monthly', 'Har oy'], ['weekly', 'Har hafta'], ['yearly', 'Har yil']].map(p => `<option value="${p[0]}" ${r.period === p[0] ? 'selected' : ''}>${p[1]}</option>`).join('')}</select></div>
   <div><label class="f">Keyingi to'lov sanasi</label><input id="rd" type="date" value="${r.nextDate}"></div></div>
   <label class="f">Kategoriya</label><select id="rcat">${S.categories.filter(c => c.type === 'exp').map(c => `<option value="${c.id}" ${c.id === r.categoryId ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}</select>
   <label class="f">Hisob</label><select id="racc">${accOpts(r.accountId)}</select>
   <label class="f">Necha kun oldin eslatilsin</label><select id="rrb">${[0, 1, 2, 3, 5, 7].map(v => `<option value="${v}" ${(r.remindBefore ?? 1) == v ? 'selected' : ''}>${v ? v + ' kun oldin' : 'Faqat o\'sha kuni'}</option>`).join('')}</select>
   ${id ? `<div class="row" style="margin-top:14px"><span class="sp">Faol</span><label class="sw"><input id="ract" type="checkbox" ${r.active !== false ? 'checked' : ''}><span></span></label></div>` : ''}
   <div class="btns">${id ? `<button class="btn red" onclick="S.recurring=S.recurring.filter(x=>x.id!=='${id}');save();closeSheet();render();scheduleNotifications()">🗑</button>` : ''}<button class="btn" onclick="saveRec('${id || ''}')">Saqlash</button></div>`);
}
function saveRec(id) {
  const name = $('#rn').value.trim(), amount = parseAmt($('#ra').value); if (!name || !amount) return toast('Nomi va summani kiriting');
  const o = { name, amount, currency: $('#rc').value, period: $('#rp').value, nextDate: $('#rd').value || todayStr(), categoryId: $('#rcat').value, accountId: $('#racc').value, remindBefore: +$('#rrb').value };
  if (id) Object.assign(S.recurring.find(x => x.id === id), o, { active: $('#ract').checked }); else S.recurring.push({ id: uid(), ...o, active: true });
  save(); closeSheet(); render(); scheduleNotifications(); toast('Saqlandi. To\'lovdan oldin eslataman 🔔');
}

/* ================= ISTAK ================= */
function openWishEdit() {
  sheet(`<h2>🧊 Yangi istak</h2><div class="sm mut">Nima sotib olmoqchisiz? ${S.settings.coolHours} soat kutamiz — keyin qaror qilasiz.</div>
   <label class="f">Nima</label><input id="wn" placeholder="masalan: yangi telefon, krossovka">
   <div class="grid2"><div><label class="f">Narxi</label><input id="wp" inputmode="decimal" oninput="fmtIn(this);wishCalc()"></div><div><label class="f">Valyuta</label><select id="wc" onchange="wishCalc()"><option value="UZS">So'm</option><option value="USD">Dollar</option></select></div></div>
   <label class="f">Nega kerak? (o'zingizga halol javob)</label><input id="wr" placeholder="masalan: eskisi ishlayapti, lekin yangisi chiroyli">
   <div id="wcalc" style="margin-top:12px"></div>
   <div class="btns"><button class="btn" onclick="saveWish()">Sovutishga qo'yish</button></div>`);
}
function wishCalc() {
  const u = toUZS(parseAmt($('#wp').value), $('#wc').value); if (!u) return $('#wcalc').innerHTML = '';
  const wh = workHours(u), dl = delayDays(u);
  $('#wcalc').innerHTML = (wh ? `<div class="tip"><span>⏱</span><span>${wh.toFixed(1)} soatlik mehnatingiz (${(wh / 8).toFixed(1)} ish kuni)</span></div>` : '<div class="tip"><span>⏱</span><span>Sozlamalarda soatlik mehnat qiymatini kiriting — xarid necha soatlik ish ekanini ko\'rasiz.</span></div>') + (dl && dl.days ? `<div class="tip y"><span>🎯</span><span>"${esc(dl.g.name)}" ${dl.days} kunga kechikadi</span></div>` : '');
}
function saveWish() {
  const name = $('#wn').value.trim(), price = parseAmt($('#wp').value); if (!name || !price) return toast('Nomi va narxini kiriting');
  S.wishes.push({ id: uid(), name, price, currency: $('#wc').value, reason: $('#wr').value.trim(), status: 'waiting', createdAt: Date.now(), coolUntil: Date.now() + S.settings.coolHours * 3600000 });
  save(); closeSheet(); render(); scheduleNotifications(); toast('Sovutishga qo\'yildi 🧊');
}

/* ================= HISOB ================= */
const ACC_EMO = ['💵', '💳', '💲', '🏦', '👛', '🐷', '🛟', '📱', '💰', '🪙', '🏧', '💼'];
function openAccEdit(id) {
  const a = id ? acc(id) : { name: '', icon: '💳', currency: 'UZS', type: 'card', initial: 0 }; window._emoji = a.icon;
  const used = id && S.tx.some(t => t.accountId === id || t.toAccountId === id);
  sheet(`<h2>${id ? 'Hisobni tahrirlash' : 'Yangi hisob'}</h2>
   <label class="f">Nomi</label><input id="an" value="${esc(a.name)}" placeholder="masalan: Humo karta, Uzcard, Seyf">
   <label class="f">Belgi</label>${emojiPick(ACC_EMO, a.icon, 'pickE')}
   <div class="grid2"><div><label class="f">Turi</label><select id="at">${[['cash', 'Naqd'], ['card', 'Karta'], ['savings', 'Jamg\'arma (zaxira)'], ['other', 'Boshqa']].map(t => `<option value="${t[0]}" ${a.type === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select></div>
   <div><label class="f">Valyuta</label><select id="ac" ${used ? 'disabled' : ''}><option value="UZS">So'm</option><option value="USD" ${a.currency === 'USD' ? 'selected' : ''}>Dollar</option></select></div></div>
   <label class="f">${id ? 'Boshlang\'ich qoldiq' : 'Hozirgi qoldiq'}</label><input id="ai" inputmode="decimal" value="${a.initial ? fmtNum(a.initial, 2) : ''}" oninput="fmtIn(this)" placeholder="0">
   ${id ? `<label class="f">Yoki haqiqiy balansni kiriting (farq avtomatik tuzatiladi)</label><input id="areal" inputmode="decimal" oninput="fmtIn(this)" placeholder="hozir: ${fmtNum(accBalance(id), 2)}">` : ''}
   <div class="btns">${id ? `<button class="btn sec" onclick="archAcc('${id}')">${a.archived ? 'Arxivdan chiqarish' : '📦 Arxivlash'}</button>` : ''}<button class="btn" onclick="saveAcc('${id || ''}')">Saqlash</button></div>
   ${id && !used ? `<button class="btn red" style="margin-top:10px" onclick="S.accounts=S.accounts.filter(x=>x.id!=='${id}');save();closeSheet();render()">O'chirish</button>` : ''}`);
}
function saveAcc(id) {
  const name = $('#an').value.trim(); if (!name) return toast('Nomini kiriting');
  const o = { name, icon: window._emoji, type: $('#at').value, initial: parseAmt($('#ai').value) };
  if (id) { const a = acc(id); Object.assign(a, o); if (!$('#ac').disabled) a.currency = $('#ac').value; const real = $('#areal').value; if (real !== '') a.initial += parseAmt(real) - accBalance(id); }
  else S.accounts.push({ id: uid(), ...o, currency: $('#ac').value });
  save(); closeSheet(); render(); toast('Saqlandi');
}
function archAcc(id) { const a = acc(id); a.archived = !a.archived; save(); closeSheet(); render(); }

/* ================= KATEGORIYA / LIMIT ================= */
const CAT_EMO = ['🛒', '🍔', '🚕', '⛽', '💡', '🏠', '📱', '💊', '👕', '🍼', '📚', '🎮', '🎁', '🤲', '🔁', '🧺', '💇', '📦', '💼', '💸', '🏪', '🎉', '🏆', '➕', '🚬', '☕', '🐄', '🌾', '🔧', '🏋️', '✂️', '🕌', '🚌', '🍞', '🥩', '🧒'];
const COLORS = ['#22c58b', '#ff8a4c', '#4d9fff', '#ffc145', '#ff5c6c', '#a57bff', '#3ec5e0', '#ff6b9a', '#7bd389', '#c38b5f', '#8a96a8', '#e66bff'];
function openCatEdit(id) {
  const c = id ? cat(id) : { name: '', icon: '📦', type: 'exp', group: 'want', color: COLORS[S.categories.length % COLORS.length] }; window._emoji = c.icon;
  sheet(`<h2>${id ? 'Kategoriya' : 'Yangi kategoriya'}</h2>
   <label class="f">Nomi</label><input id="cn" value="${esc(c.name)}">
   <label class="f">Belgi</label>${emojiPick(CAT_EMO, c.icon, 'pickE')}
   <div class="grid2"><div><label class="f">Turi</label><select id="ct" ${id ? 'disabled' : ''}><option value="exp">Chiqim</option><option value="inc" ${c.type === 'inc' ? 'selected' : ''}>Kirim</option></select></div>
   <div><label class="f">Guruh (chiqim uchun)</label><select id="cg"><option value="need">🏠 Zaruriyat</option><option value="want" ${c.group === 'want' ? 'selected' : ''}>🎈 Istak</option></select></div></div>
   <div class="xs mut" style="margin-top:6px">"Istak" guruhidagi katta xarajatlarda Impuls stop ishga tushadi.</div>
   <div class="btns">${id ? `<button class="btn sec" onclick="const c=cat('${id}');c.hidden=!c.hidden;save();closeSheet();render()">${c.hidden ? 'Ko\'rsatish' : 'Yashirish'}</button>` : ''}<button class="btn" onclick="saveCat('${id || ''}')">Saqlash</button></div>`);
}
function saveCat(id) {
  const name = $('#cn').value.trim(); if (!name) return toast('Nomini kiriting');
  if (id) Object.assign(cat(id), { name, icon: window._emoji, group: $('#cg').value });
  else S.categories.push({ id: uid(), name, icon: window._emoji, type: $('#ct').value, group: $('#ct').value === 'exp' ? $('#cg').value : '', color: COLORS[S.categories.length % COLORS.length] });
  save(); closeSheet(); render();
}
function openLimit(id) {
  const c = cat(id), cur = S.budgets[id] || 0, cm = curMonth();
  let s = 0, k = 0; for (let i = 1; i <= 3; i++) { const v = catSpend(prevMonth(cm, i), id); if (v) { s += v; k++; } }
  sheet(`<h2>${c.icon} ${esc(c.name)}</h2><div class="sm mut">Bu oy: ${money(catSpend(cm, id))}${k ? ` · o'rtacha: ${money(s / k)}` : ''}</div>
   <label class="f">Oylik limit (so'm)</label><input id="lv" inputmode="numeric" value="${cur ? fmtNum(cur) : ''}" oninput="fmtIn(this)" placeholder="0 — limitsiz">
   <div class="btns"><button class="btn sec" onclick="delete S.budgets['${id}'];save();closeSheet();render()">Limitni olib tashlash</button><button class="btn" onclick="S.budgets['${id}']=parseAmt(document.getElementById('lv').value);save();closeSheet();render()">Saqlash</button></div>`);
}

/* ================= PIN ================= */
let pinBuf = '', pinMode = null, pinFirst = '';
function lockScreen(mode) {
  pinMode = mode; pinBuf = ''; const d = document.createElement('div'); d.className = 'lock-scr'; d.id = 'lock';
  document.body.appendChild(d); drawPin();
}
function drawPin(msg) {
  const t = pinMode === 'unlock' ? 'PIN-kodni kiriting' : pinMode === 'set2' ? 'PIN-kodni takrorlang' : 'Yangi 4 xonali PIN';
  $('#lock').innerHTML = `<div style="font-size:42px">🔒</div><div class="b" style="font-size:18px">${t}</div><div class="neg sm" style="min-height:18px">${msg || ''}</div>
   <div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i < pinBuf.length ? 'f' : ''}"></i>`).join('')}</div>
   <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map(k => k === '' ? (pinMode === 'unlock' ? '<span></span>' : '<button onclick="document.getElementById(\'lock\').remove()" style="font-size:14px">Bekor</button>') : `<button onclick="pinKey('${k}')">${k}</button>`).join('')}</div>`;
}
function pinKey(k) {
  if (k === '⌫') pinBuf = pinBuf.slice(0, -1); else if (pinBuf.length < 4) pinBuf += k;
  drawPin();
  if (pinBuf.length < 4) return;
  setTimeout(() => {
    if (pinMode === 'unlock') { if (pinBuf === S.settings.pin) $('#lock').remove(); else { pinBuf = ''; drawPin('Noto\'g\'ri PIN'); } }
    else if (pinMode === 'set1') { pinFirst = pinBuf; pinBuf = ''; pinMode = 'set2'; drawPin(); }
    else { if (pinBuf === pinFirst) { S.settings.pin = pinBuf; save(); $('#lock').remove(); render(); toast('PIN o\'rnatildi 🔒'); } else { pinMode = 'set1'; pinBuf = ''; drawPin('Mos kelmadi, qaytadan'); } }
  }, 120);
}
function setPin() { lockScreen('set1'); }

/* ================= BOSHLANG'ICH SOZLASH ================= */
function openOnboarding() {
  sheet(`<div style="text-align:center;font-size:52px">🌿</div><h2 style="text-align:center">Barqaror'ga xush kelibsiz!</h2>
   <div class="mut sm" style="text-align:center;margin-bottom:6px">1 daqiqada sozlaymiz — keyin ilova sizni moliyaviy barqarorlik sari yetaklaydi.</div>
   <label class="f">Ismingiz</label><input id="on" placeholder="Ismingiz">
   <label class="f">Oylik daromadingiz taxminan (so'm)</label><input id="oi" inputmode="numeric" oninput="fmtIn(this);obCalc()" placeholder="masalan 8 000 000">
   <label class="f">Oyiga sarflash rejasi (byudjet)</label><input id="ob" inputmode="numeric" oninput="fmtIn(this)" placeholder="avtomatik: daromadning 80%">
   <div class="xs mut" id="obh" style="margin-top:4px">Qolgan 20% — jamg'arma va maqsadlar uchun.</div>
   <label class="f">Hozir qo'lingizdagi naqd pul (so'm)</label><input id="oc" inputmode="numeric" oninput="fmtIn(this)" placeholder="0">
   <label class="f">Kartadagi pul (so'm)</label><input id="ok" inputmode="numeric" oninput="fmtIn(this)" placeholder="0">
   <label class="f">Dollar ($)</label><input id="ou" inputmode="decimal" oninput="fmtIn(this)" placeholder="0">
   <label class="f">Dollar kursi (1$ = ? so'm)</label><input id="or" inputmode="decimal" value="${fmtNum(S.settings.rate, 2)}">
   <div class="btns"><button class="btn" onclick="finishOnb()">Boshlash 🚀</button></div>`, () => { if (!S.settings.onboarded) { S.settings.onboarded = true; save(); } });
}
function obCalc() { const i = parseAmt($('#oi').value); if (i) { $('#ob').placeholder = fmtNum(Math.round(i * 0.8 / 10000) * 10000) + ' (80%)'; } }
function finishOnb() {
  const s = S.settings; s.name = $('#on').value.trim(); const inc = parseAmt($('#oi').value);
  s.monthlyBudget = parseAmt($('#ob').value) || Math.round(inc * 0.8 / 10000) * 10000;
  if (inc) s.hourlyWage = Math.round(inc / 176);
  s.rate = parseAmt($('#or').value) || s.rate;
  acc('a_cash').initial = parseAmt($('#oc').value); acc('a_card').initial = parseAmt($('#ok').value); acc('a_usd').initial = parseAmt($('#ou').value);
  s.onboarded = true; s.createdAt = todayStr(); save(); closeSheet(); render(); scheduleNotifications();
  if (!S.goals.length) setTimeout(() => confirmSheet('Birinchi qadam: favqulodda holatlar uchun "Xavfsizlik yostig\'i" maqsadini yaratamizmi? (tavsiya etiladi)', 'Ha, yaratish', () => openGoalEdit(null, true)), 400);
}
