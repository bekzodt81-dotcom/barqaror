/* Telefon imkoniyatlari: eslatmalar, zaxira fayl, valyuta kursi */
'use strict';
const Cap = window.Capacitor;
const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const plug = n => isNative ? (Cap.Plugins[n] || (Cap.registerPlugin && Cap.registerPlugin(n))) : null;

/* ---------- eslatmalar ---------- */
async function scheduleNotifications() {
  const LN = plug('LocalNotifications'); if (!LN) return;
  try {
    const p = await LN.checkPermissions();
    if (p.display !== 'granted') { const r = await LN.requestPermissions(); if (r.display !== 'granted') return; }
    try { await LN.createChannel({ id: 'barqaror', name: 'Barqaror eslatmalari', importance: 4 }); } catch (e) { }
    const pend = await LN.getPending();
    if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
    const list = [];
    if (S.settings.reminderOn) {
      const [h, m] = (S.settings.reminderTime || '21:00').split(':').map(Number);
      list.push({ id: 1, title: '📝 Bugungi xarajatlar', body: 'Bugun nimaga pul sarfladingiz? 30 soniyada yozib qo\'ying — odatingizni uzmang 🔥', channelId: 'barqaror', schedule: { on: { hour: h, minute: m }, repeats: true, allowWhileIdle: true } });
    }
    let id = 100;
    for (const r of S.recurring.filter(r => r.active !== false)) {
      const d = parseD(addDays(r.nextDate, -(r.remindBefore ?? 1))); d.setHours(10, 0, 0, 0);
      if (d > new Date()) list.push({ id: id++, title: '🔔 To\'lov eslatmasi', body: `${r.name}: ${money(r.amount, r.currency)} — ${r.nextDate}`, channelId: 'barqaror', schedule: { at: d, allowWhileIdle: true } });
      const d2 = parseD(r.nextDate); d2.setHours(9, 0, 0, 0);
      if (d2 > new Date()) list.push({ id: id++, title: '💳 Bugun to\'lov kuni', body: `${r.name}: ${money(r.amount, r.currency)}`, channelId: 'barqaror', schedule: { at: d2, allowWhileIdle: true } });
    }
    for (const d of S.debts.filter(d => !d.closed && d.due)) {
      const dt = parseD(d.due); dt.setHours(10, 0, 0, 0);
      if (dt > new Date()) list.push({ id: id++, title: '🤝 Qarz muddati', body: `${d.person}: ${money(debtLeft(d), d.currency)} — bugun ${d.dir === 'took' ? 'qaytarishingiz' : 'qaytarilishi'} kerak`, channelId: 'barqaror', schedule: { at: dt, allowWhileIdle: true } });
    }
    for (const w of S.wishes.filter(w => w.status === 'waiting' && w.coolUntil > Date.now())) {
      list.push({ id: id++, title: '🧊 Sovush vaqti tugadi', body: `"${w.name}" hali ham kerakmi? Qaror qiling.`, channelId: 'barqaror', schedule: { at: new Date(w.coolUntil), allowWhileIdle: true } });
    }
    for (const g of S.goals.filter(g => g.deadline && !goalInfo(g).done)) {
      const dt = parseD(addDays(g.deadline, -7)); dt.setHours(11, 0, 0, 0);
      if (dt > new Date()) list.push({ id: id++, title: '🎯 Maqsad muddatiga 1 hafta', body: `${g.name}: ${Math.round(goalInfo(g).pct)}% yig'ildi`, channelId: 'barqaror', schedule: { at: dt, allowWhileIdle: true } });
    }
    if (list.length) await LN.schedule({ notifications: list.slice(0, 60) });
  } catch (e) { console.warn('notif', e); }
}

/* ---------- zaxira nusxa ---------- */
async function exportBackup() {
  const data = JSON.stringify(S, null, 1);
  const name = `barqaror-zaxira-${todayStr()}.json`;
  S.settings.lastBackup = todayStr(); save();
  if (isNative) {
    try {
      const FS = plug('Filesystem'), SH = plug('Share');
      const r = await FS.writeFile({ path: name, data, directory: 'CACHE', encoding: 'utf8' });
      await SH.share({ title: 'Barqaror zaxira nusxasi', text: 'Barqaror ilovasi zaxira nusxasi', files: [r.uri], dialogTitle: 'Qayerga saqlaymiz? (Telegram, Drive...)' });
      return true;
    } catch (e) { if (!String(e).includes('cancel')) toast('Xatolik: ' + (e.message || e)); return false; }
  }
  download(name, data, 'application/json'); return true;
}
async function exportCSV() {
  const rows = [['Sana', 'Turi', 'Summa', 'Valyuta', 'Hisob', 'Kategoriya', 'Izoh']];
  const tn = { inc: 'Kirim', exp: 'Chiqim', transfer: 'O\'tkazma', debt_in: 'Qarz (kirim)', debt_out: 'Qarz (chiqim)', goal_in: 'Maqsadga', goal_out: 'Maqsaddan' };
  for (const t of [...S.tx].sort((a, b) => a.date < b.date ? 1 : -1))
    rows.push([t.date, tn[t.type] || t.type, t.amount, txCur(t), (acc(t.accountId) || {}).name || '', t.categoryId ? cat(t.categoryId).name : '', (t.note || '').replace(/[\n;]/g, ' ')]);
  const csv = '﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  const name = `barqaror-operatsiyalar-${todayStr()}.csv`;
  if (isNative) {
    try { const FS = plug('Filesystem'), SH = plug('Share'); const r = await FS.writeFile({ path: name, data: csv, directory: 'CACHE', encoding: 'utf8' }); await SH.share({ title: name, files: [r.uri] }); } catch (e) { }
    return;
  }
  download(name, csv, 'text/csv');
}
function download(name, data, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function importBackup(file, done) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d || !d.settings || !Array.isArray(d.tx) || !Array.isArray(d.accounts)) throw new Error('format');
      localStorage.setItem(KEY, JSON.stringify(d)); load(); done(true);
    } catch (e) { done(false); }
  };
  r.readAsText(file);
}

/* ---------- Markaziy bank kursi ---------- */
async function fetchRate(silent) {
  try {
    const res = await fetch('https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/', { cache: 'no-store' });
    const j = await res.json(); const v = parseFloat(j[0].Rate);
    if (v > 1000) { S.settings.rate = v; S.settings.rateDate = j[0].Date || todayStr(); save(); if (!silent) toast(`Kurs yangilandi: 1$ = ${fmtNum(v, 2)} so'm`); return v; }
  } catch (e) { if (!silent) toast('Kursni yuklab bo\'lmadi. Internetni tekshiring yoki qo\'lda kiriting.'); }
  return null;
}
