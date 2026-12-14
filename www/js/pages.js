/* Интизом — экранлар */
'use strict';
const PAGES = {};

/* ================= БУГУН ================= */
function greet() { const h = new Date().getHours(); return h < 5 ? L('Хайрли тун', 'Доброй ночи') : h < 11 ? L('Хайрли тонг', 'Доброе утро') : h < 17 ? L('Хайрли кун', 'Добрый день') : L('Хайрли кеч', 'Добрый вечер'); }
PAGES.today = () => {
  const td = todayStr(); dayLog(td);
  const sc = dayScore(td) || 0, lv = levelInfo(), st = goodStreak(), d = parseD(td);
  const hs = activeHabits(td);
  const locked = allHabits().filter(h => !h.optional && !h.custom && !S.settings.disabled.includes(h.id) && !habitActive(h, td));
  const ph = phaseOf(td), dn = dayNum(td);
  let html = topbar(`<span class="xs mut">${WD[lang()][d.getDay()]}, ${fmtDate(td)} · ${L('', '')}${dn}-${L('кун', 'й день')}</span><br>${greet()}, ${esc(S.settings.name)}!`,
    { right: `<button class="ib" onclick="go('today','stats')">📊</button><button class="ib" onclick="go('today','settings')">⚙️</button>` });
  html += `<div class="page">`;
  html += `<div class="hero"><div class="row">${ring(sc, 92, 10, '#04150e', sc + '%')}<div class="sp"><div class="lbl">${t('progress')}</div>
    <div class="big">🔥 ${st} <small>${t('days')}</small></div><div class="lbl">${t('streak')}</div></div></div>
    <div class="lvl" onclick="go('growth','badges')"><div class="row"><b>${t('level')} ${lv.l} · ${esc(lv.title)}</b><span class="sp"></span><span class="xs">${fmtNum(lv.xp)} XP</span></div>${pbar(lv.pct)}<div class="xs" style="opacity:.75;margin-top:4px">${L('Кейинги даражагача', 'До следующего уровня')}: ${fmtNum(lv.toNext)} XP</div></div></div>`;
  if (needComeback()) html += `<div class="card warnc"><h3>🤝 ${t('comeback')}</h3><div class="sm">${t('comeback2')}</div></div>`;
  if (!S.settings.unlockAll && (dn === 15 || dn === 29)) { const P = PHASES[ph - 1]; html += `<div class="card accc"><h3>🎉 ${tr(P.name)}</h3><div class="sm">${tr(P.desc)}</div></div>`; }
  html += `<div class="card quote"><div class="xs mut">💬 ${t('quote')}</div><div class="q">${esc(tr(quoteOfDay()))}</div></div>`;

  // тезкор ҳисоблагичлар
  const cnt = hs.filter(h => h.type === 'limit' || h.type === 'count');
  if (cnt.length) {
    html += `<div class="counters">` + cnt.map(h => {
      const v = hval(h.id, td) || 0, lim = h.type === 'limit' ? habitLimit(h, td) : h.target, ok = hdone(h, td);
      const pct = h.type === 'limit' ? (lim ? v / lim * 100 : (v ? 100 : 0)) : v / lim * 100;
      return `<div class="ctr ${h.type === 'limit' ? (ok ? '' : 'bad') : (ok ? 'good' : '')}"><div class="row"><span class="ci">${h.icon}</span><b class="sp sm">${esc(tr(h.name))}</b><button class="mini" onclick="openHabit('${h.id}')">i</button></div>
      <div class="cv"><b>${v}</b><span class="mut"> / ${lim}${h.type === 'limit' ? ' ' + L('лимит', 'лимит') : ''}</span></div>${pbar(pct, h.type === 'limit' ? (ok ? (pct > 70 ? 'y' : '') : 'r') : '')}
      <div class="row mt6"><button class="cb" onclick="incH('${h.id}',-1)">−</button><button class="cb plus" onclick="incH('${h.id}',1)">+</button></div></div>`;
    }).join('') + `</div>`;
  }
  // одатлар рўйхати
  for (const [cat, nm] of [['morning', t('morning')], ['day', t('dayPart')], ['evening', t('evening')]]) {
    const list = hs.filter(h => (h.cat || 'day') === cat && h.type !== 'count' && h.type !== 'limit');
    if (!list.length) continue;
    html += `<div class="card"><h3>${cat === 'morning' ? '🌅' : cat === 'day' ? '☀️' : '🌙'} ${nm}</h3><div class="list">${list.map(h => habitRow(h, td)).join('')}</div></div>`;
  }
  // режа блоки
  const cb = currentBlock(), sch = schedule();
  html += `<div class="card" onclick="go('day')"><h3>🕐 ${t('nowBlock')}<span class="more">${t('day')} →</span></h3><div class="nowb"><b>${sch[cb.cur][0]}</b> ${esc(sch[cb.cur][1])}</div>${cb.next != null ? `<div class="sm mut mt6">${L('Кейин', 'Далее')}: ${sch[cb.next][0]} — ${esc(sch[cb.next][1])}</div>` : ''}</div>`;
  // машғулот
  const wd = todayWorkoutDay(td), doneW = S.workouts.find(w => w.date === td);
  html += `<div class="card"><h3>💪 ${t('todayWorkout')}</h3>${doneW ? `<div class="pos b">✅ ${L('Бажарилди', 'Выполнено')} — ${tr(DAYS[doneW.day].name)}</div>` : wd ? `<div class="row"><div class="sp"><b>${tr(DAYS[wd].name)}</b><div class="sm mut">${progWeek()}-${t('week')} · ${tr(blockOf(progWeek()).name)}</div></div><button class="btn" onclick="startSession('${wd}')">▶ ${t('start')}</button></div>`
    : `<div class="sm">${t('restDay')}. ${t('restDay2')}</div><div class="row mt"><button class="btn ghost sp" onclick="toggleH('workout')">${hval('workout', td) ? '✅ ' : ''}${t('markRest')}</button><button class="btn ghost" onclick="go('sport')">${L('Барибир машқ', 'Всё равно тренировка')}</button></div>`}</div>`;
  if (locked.length) {
    const nextDay = ph === 1 ? 15 : 29;
    html += `<div class="card lockc"><h3>🔒 ${L('Кейинги босқичда очилади', 'Откроется на следующем этапе')}<span class="more">${nextDay - dn} ${t('days')}</span></h3><div class="sm mut">${locked.map(h => h.icon + ' ' + esc(tr(h.name))).join(' · ')}</div><div class="xs mut3 mt6">${L('Аввал пойдеворни мустаҳкамлаймиз — бу ишлайдиган ягона йўл. Созламаларда ҳаммасини ҳозир очиш мумкин.', 'Сначала укрепляем фундамент — это единственный рабочий путь. В настройках можно открыть всё сразу.')}</div></div>`;
  }
  html += `</div>`;
  setTimeout(() => { const g = checkBadges(); g.forEach((id, i) => setTimeout(() => showBadge(id), 400 + i * 2600)); }, 50);
  return html;
};
function habitRow(h, d) {
  const v = hval(h.id, d), ok = hdone(h, d), s = habitStreak(h);
  let ctl = '', sub = s > 1 ? `🔥 ${s} ${t('days')}` : '';
  if (h.type === 'check') ctl = `<button class="chk ${ok ? 'on' : ''}" onclick="event.stopPropagation();toggleH('${h.id}')">${ok ? '✓' : ''}</button>`;
  else if (h.type === 'auto') ctl = `<button class="chk ${ok ? 'on' : ''}" onclick="event.stopPropagation();autoGo('${h.auto}')">${ok ? '✓' : '›'}</button>`;
  else if (h.type === 'money') {
    sub = (v != null ? `${money(v)} / ${money(dailyLimit())}` : `${t('perDay')}: ${money(dailyLimit())}`) + (s > 1 ? ` · 🔥${s}` : '');
    ctl = `<button class="chk ${v != null ? (ok ? 'on' : 'bad') : ''}" onclick="event.stopPropagation();spendSheet()">${v != null ? (ok ? '✓' : '!') : '+'}</button>`;
  }
  return `<div class="it" onclick="openHabit('${h.id}')"><div class="ico">${h.icon}</div><div class="sp"><div class="t">${esc(tr(h.name))}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>${ctl}</div>`;
}
function autoGo(a) { if (a === 'workout') go('sport'); else if (a === 'morning') morningSheet(); else eveningSheet(); }
function toggleH(id) { const l = dayLog(); l.h[id] = !l.h[id]; haptic(); save(); if (l.h[id]) xpToast(habit(id)); render(); }
function xpToast(h) { if (h) toast(`+${h.xp || 10} XP · ${h.icon} ${esc(tr(h.name))}`); }
function incH(id, n) {
  const l = dayLog(), h = habit(id), v = l.h[id] || 0;
  if (n > 0 && h.type === 'limit' && h.quit === 'cig' && !window._skipSos) {
    window._sosFor = id;
    return sheet(`<h2 class="sh-t">🚬 ${L('Тўхтанг. 5 дақиқа кутиб кўрасизми?', 'Стоп. Подождёте 5 минут?')}</h2><div class="sm mut">${L('Истак одатда 3–5 дақиқада сусаяди. Белгилаш ҳам мумкин — сизни айбламаймиз, фақат ҳисоблаймиз.', 'Тяга обычно слабеет за 3–5 минут. Можно и отметить — никто не осуждает, мы просто считаем.')}</div>
      <div class="sm mt">${L('Бугун', 'Сегодня')}: <b>${v}</b> / ${habitLimit(h, todayStr())}</div>
      <div class="row mt"><button class="btn red sp" onclick="closeSheet();openSOS()">🛡 SOS</button><button class="btn ghost sp" onclick="closeSheet();window._skipSos=1;incH('${id}',1);window._skipSos=0">${L('Чекдим — белгилаш', 'Покурил — отметить')}</button></div>`);
  }
  l.h[id] = Math.max(0, v + n); haptic();
  if (n > 0 && h.quit === 'cig') { S.lastSmoke = Date.now(); (l.cigT = l.cigT || []).push(nowHM()); }
  save();
  if (h.type === 'limit' && n > 0 && l.h[id] > habitLimit(h, todayStr())) toast(L('⚠️ Лимитдан ошди. Эртага янги кун — таслим бўлманг.', '⚠️ Лимит превышен. Завтра новый день — не сдавайтесь.'));
  if (h.type === 'count' && n > 0 && l.h[id] === h.target) xpToast(h);
  render();
}
function spendSheet(d) {
  d = d || todayStr(); const v = (S.log[d] || {}).spent;
  sheet(`<h2 class="sh-t">💵 ${t('enterSpent')}</h2><div class="sm mut">${t('perDay')}: <b>${money(dailyLimit())}</b>. ${L('Ипотека/кредит каби доимий тўловлар бу ерга кирмайди.', 'Постоянные платежи (кредит, аренда) сюда не входят.')}</div>
  <input id="spv" inputmode="numeric" class="mt big-in" placeholder="0" value="${v != null ? fmtNum(v) : ''}" oninput="fmtInput(this)">
  <div class="row mt"><button class="btn ghost sp" onclick="openBarqaror()">📊 Barqaror</button><button class="btn sp" onclick="saveSpent('${d}')">${t('save')}</button></div>`);
  setTimeout(() => $('#spv') && $('#spv').focus(), 200);
}
function saveSpent(d) { const raw = $('#spv').value.trim(); const l = dayLog(d); l.spent = raw === '' ? null : num(raw); save(); closeSheet(); if (l.spent != null) toast(l.spent <= dailyLimit() ? L('✅ Лимитда қолдингиз! Зўр.', '✅ В рамках лимита! Отлично.') : L('⚠️ Лимитдан ошди. Эртага қаттиқроқ назорат.', '⚠️ Лимит превышен. Завтра контроль строже.')); render(); }

function openHabit(id) {
  const h = habit(id), td = todayStr();
  let dots = ''; for (let i = 13; i >= 0; i--) { const d = addDays(td, -i); const on = S.log[d] && habitActive(h, d) ? hdone(h, d) : null; dots += `<i class="${on == null ? '' : on ? 'on' : 'off'}" title="${d}"></i>`; }
  const best = bestStreak(d => S.log[d] && habitActive(h, d) && hdone(h, d));
  let extra = '';
  if (h.quit === 'cig') {
    const ms = S.lastSmoke ? (Date.now() - S.lastSmoke) / 36e5 : null, sv = savedMoney();
    extra = `<div class="card2"><div class="row"><div class="sp"><div class="xs mut">${L('Ташлаш санаси', 'Дата отказа')}</div><b>${fmtDate(S.settings.cigQuitDate)}</b> <span class="xs mut">(${Math.max(0, diffDays(td, S.settings.cigQuitDate))} ${t('days')})</span></div><div class="sp"><div class="xs mut">${L('Тежалди', 'Сэкономлено')}</div><b class="pos">${money(sv.cig)}</b></div></div>
    <div class="xs mut mt6">${L('Бугунги лимит', 'Лимит сегодня')}: ${cigLimit(td)} → ${L('эртага', 'завтра')} ${cigLimit(addDays(td, 1))}. ${L('Чекилмаган', 'Не выкурено')}: ${fmtNum(sv.cigs)}</div>
    ${ms != null ? `<div class="xs mt6">⏱ ${L('Охирги сигаретдан бери', 'С последней сигареты')}: <b>${ms < 48 ? ms.toFixed(1) + ' ' + L('соат', 'ч') : Math.floor(ms / 24) + ' ' + t('days')}</b></div>` : ''}
    <div class="mile mt6">${SMOKE_MILESTONES.map(m => `<div class="${ms != null && ms >= m.h ? 'on' : ''}">${ms != null && ms >= m.h ? '✅' : '⬜'} <span>${m.h < 24 ? (m.h < 1 ? '20 ' + L('дақ.', 'мин.') : m.h + ' ' + L('соат', 'ч')) : m.h < 24 * 30 ? m.h / 24 + ' ' + t('days') : m.h < 24 * 365 ? L('1 ой', '1 мес.') : L('1 йил', '1 год')}</span> — ${tr(m)}</div>`).join('')}</div>
    <div class="xs mut3 mt6">${L('Манба: ЖССТ (WHO) умумий маълумотлари. Шифокор маслаҳати тавсия этилади.', 'Источник: общие данные ВОЗ. Рекомендуется консультация врача.')}</div></div>`;
  }
  sheet(`<div class="row"><div class="ico big">${h.icon}</div><div class="sp"><h2>${esc(tr(h.name))}</h2><div class="sm mut">🔥 ${habitStreak(h)} · ${L('рекорд', 'рекорд')} ${best} · +${h.xp || 10} XP</div></div></div>
   <div class="dots mt">${dots}</div>${extra}
   ${h.why ? `<h4>💡 ${t('why')}</h4><p class="sm">${esc(tr(h.why))}</p>` : ''}${h.how ? `<h4>🛠 ${t('how')}</h4><p class="sm pre">${esc(tr(h.how))}</p>` : ''}
   ${h.custom ? `<button class="btn red mt" onclick="delCustom('${h.id}')">${t('del')}</button>` : ''}<button class="btn ghost full mt" onclick="closeSheet()">${t('close')}</button>`);
}
function showBadge(id) { const b = BADGES.find(x => x.id === id); if (!b) return; haptic(); toast(`<div class="bdg-t"><span>${b.icon}</span><div><b>${L('Янги нишон!', 'Новый значок!')}</b><br>${tr(b)} — ${tr(b.d)}</div></div>`, 3500); }

/* ================= SOS ================= */
let sosTimer = null;
function openSOS() {
  const s = S.settings, end = Date.now() + 300000;
  sheet(`<div class="sos"><h2>🛡 ${L('Истак — бу тўлқин. У ўтиб кетади.', 'Тяга — это волна. Она пройдёт.')}</h2>
   <div class="sosring" id="sosring"></div>
   <div class="breath"><i></i><span id="brt">${L('Нафас олинг', 'Вдох')}</span></div>
   ${s.whyPhoto ? `<img class="whyimg" src="${s.whyPhoto}">` : ''}
   ${s.whyText ? `<div class="card2 why"><div class="xs mut">${L('Нега ташлаяпман', 'Зачем я бросаю')}</div>${esc(s.whyText)}</div>` : `<div class="xs mut">${L('«Ўсиш» бўлимида ўз сабабингизни ёзиб қўйинг — шу ерда кўринади.', 'Запишите свою причину в разделе «Рост» — она появится здесь.')}</div>`}
   <h4>${L('Ҳозир шулардан бирини қилинг', 'Сделайте сейчас одно из этого')}</h4><div class="alts">${ALTERNATIVES.map(a => `<div>${tr(a)}</div>`).join('')}</div>
   <h4>${L('Нима сабаб бўлди?', 'Что спровоцировало?')}</h4><div class="chips" id="trg">${TRIGGERS.map(x => `<button class="chip" data-id="${x.id}" onclick="this.parentNode.querySelectorAll('.chip').forEach(c=>c.classList.remove('on'));this.classList.add('on')">${tr(x)}</button>`).join('')}</div>
   <div class="row mt"><button class="btn sp" onclick="sosEnd(true)">💪 ${L('Енгдим!', 'Я победил!')}</button><button class="btn ghost sp" onclick="sosEnd(false)">${L('Чекдим', 'Покурил')}</button></div></div>`, 'full');
  const tick = () => {
    const el = $('#sosring'); if (!el) { clearInterval(sosTimer); return; }
    const left = Math.max(0, end - Date.now()), m = Math.floor(left / 60000), sc = Math.floor(left / 1000) % 60;
    el.innerHTML = ring((300000 - left) / 3000, 150, 12, 'var(--acc)', left ? `${m}:${pad(sc)}` : '✓');
    const ph = Math.floor(Date.now() / 4000) % 4, br = $('#brt'); if (br) br.textContent = [L('Нафас олинг', 'Вдох'), L('Ушланг', 'Задержка'), L('Чиқаринг', 'Выдох'), L('Ушланг', 'Задержка')][ph];
    if (!left) { clearInterval(sosTimer); haptic(); }
  };
  clearInterval(sosTimer); tick(); sosTimer = setInterval(tick, 500);
}
function sosEnd(won) {
  const tr0 = document.querySelector('#trg .chip.on'); const l = dayLog();
  (l.cravings = l.cravings || []).push({ t: nowHM(), won, trig: tr0 ? tr0.dataset.id : '' });
  clearInterval(sosTimer); closeSheet();
  if (won) { save(); toast(L('🏆 Ғалаба! +15 XP. Ҳар бир ғалаба кейингисини осонлаштиради.', '🏆 Победа! +15 XP. Каждая победа облегчает следующую.'), 3200); render(); }
  else { window._skipSos = 1; incH(window._sosFor || 'cig', 1); window._skipSos = 0; toast(L('Майли. Энг муҳими — санаш ва давом этиш.', 'Ничего. Главное — считать и продолжать.')); }
}

/* ================= КУН ================= */
PAGES.day = () => {
  const td = todayStr(), l = dayLog(td), sch = schedule(), cb = currentBlock();
  let html = topbar(`🗓 ${L('Кун тартиби', 'Распорядок дня')}`, { right: `<button class="ib" onclick="editSchedule()">✏️</button>` }) + `<div class="page">`;
  html += `<div class="row gap mb"><button class="tile ${l.morning ? 'ok' : ''}" onclick="morningSheet()"><span>🌅</span><b>${t('morning')}</b><small>${l.morning ? '✅ ' + L('Режа тайёр', 'План готов') : L('3 дақиқа', '3 минуты')}</small></button>
   <button class="tile ${l.evening ? 'ok' : ''}" onclick="eveningSheet()"><span>🌙</span><b>${t('evening')}</b><small>${l.evening ? '✅ ' + L('Ҳисобот', 'Отчёт') : L('3 дақиқа', '3 минуты')}</small></button></div>`;
  if (l.morning) {
    html += `<div class="card"><h3>🎯 ${L('Бугунги 3 асосий иш', '3 главных дела дня')}</h3><div class="list">${l.morning.tasks.map((x, i) => x.t ? `<div class="it" onclick="toggleTask(${i})"><button class="chk ${x.done ? 'on' : ''}">${x.done ? '✓' : ''}</button><div class="sp t ${x.done ? 'strike' : ''}">${esc(x.t)}</div></div>` : '').join('')}</div>${l.morning.intent ? `<div class="sm mut mt6">💭 ${esc(l.morning.intent)}</div>` : ''}</div>`;
  }
  html += `<div class="card"><h3>🕐 ${L('Режа', 'План')}<span class="more" onclick="editSchedule()">${L('Таҳрирлаш', 'Изменить')}</span></h3><div class="tl">${sch.map((b, i) => `<div class="tb ${i === cb.cur ? 'cur' : ''} ${i < cb.cur ? 'past' : ''}"><b>${b[0]}</b><span>${esc(b[1])}</span></div>`).join('')}</div></div>`;
  html += `<div class="card"><h3>📓 ${L('Кундалик', 'Дневник')}<span class="more" onclick="go('day','journal')">${L('Ҳаммаси', 'Все')} →</span></h3>${journalList(3)}</div>`;
  html += `<div class="card tipc"><h3>🧭 ${L('Кун тартиби қоидалари', 'Правила распорядка')}</h3><div class="sm pre">${esc(L('• Энг муҳим ишни кун бошида қилинг — кечқурун ирода камаяди.\n• 20:30 — иш тугаган пайт: сигарет ва ортиқча харажат учун энг хавфли вақт. Олдиндан режа: уйга пиёда, сув, оилага қўнғироқ.\n• Ётишдан 30 дақиқа олдин экран йўқ — уйқу сифати ва эртанги ирода шунга боғлиқ.\n• Режа — қафас эмас, йўл харитаси. Бузилса — кейинги блокдан давом этинг.', '• Самое важное — в начале дня: к вечеру воля слабеет.\n• 20:30 — конец работы: самое опасное время для сигарет и лишних трат. Заранее: домой пешком, вода, звонок семье.\n• За 30 минут до сна — без экранов: от этого зависит сон и завтрашняя воля.\n• План — не клетка, а карта. Сбились — продолжайте со следующего блока.'))}</div></div>`;
  return html + `</div>`;
};
function toggleTask(i) { const l = dayLog(); l.morning.tasks[i].done = !l.morning.tasks[i].done; haptic(); save(); render(); }
const MOODS = ['😫', '😕', '😐', '🙂', '😄'];
function morningSheet() {
  const l = dayLog(), m = l.morning || { tasks: [{ t: '' }, { t: '' }, { t: '' }], mood: 3, intent: '' };
  window._mood = m.mood;
  sheet(`<h2 class="sh-t">🌅 ${L('Эрталабки режа', 'Утренний план')}</h2><div class="sm mut">${L('Бугун нима қилсам, кун муваффақиятли ўтган бўлади?', 'Что нужно сделать сегодня, чтобы день был успешным?')}</div>
   ${[0, 1, 2].map(i => `<input class="mt6" id="mt${i}" placeholder="${i + 1}. ${L('асосий иш', 'главное дело')}" value="${esc(m.tasks[i] ? m.tasks[i].t : '')}">`).join('')}
   <label class="f">${L('Кайфият', 'Настроение')}</label><div class="moods" id="moods">${MOODS.map((e, i) => `<button class="${m.mood === i + 1 ? 'on' : ''}" onclick="window._mood=${i + 1};this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${e}</button>`).join('')}</div>
   <label class="f">${L('Бугунги ният (бир жумла)', 'Намерение дня (одна фраза)')}</label><input id="mint" placeholder="${L('Масалан: бугун хотиржам ва сабрли бўламан', 'Например: сегодня я спокоен и терпелив')}" value="${esc(m.intent)}">
   <button class="btn full mt" onclick="saveMorning()">${t('save')}</button>`);
}
function saveMorning() {
  const l = dayLog(), old = l.morning; const tasks = [0, 1, 2].map(i => ({ t: $('#mt' + i).value.trim(), done: old && old.tasks[i] ? old.tasks[i].done : false }));
  if (!tasks.some(x => x.t)) return toast(L('Камида битта ишни ёзинг', 'Запишите хотя бы одно дело'));
  const first = !old; l.morning = { tasks, mood: window._mood || 3, intent: $('#mint').value.trim() }; save(); closeSheet(); if (first) xpToast(habit('plan')); render();
}
function eveningSheet() {
  const l = dayLog(), e = l.evening || { rate: 0, grat: ['', '', ''], lesson: '', fix: '' };
  window._rate = e.rate;
  sheet(`<h2 class="sh-t">🌙 ${L('Кечки ҳисобот', 'Вечерний отчёт')}</h2>
   <label class="f">${L('Кунга баҳо', 'Оценка дня')}</label><div class="moods stars">${[1, 2, 3, 4, 5].map(i => `<button class="${e.rate >= i ? 'on' : ''}" onclick="window._rate=${i};[...this.parentNode.children].forEach((b,j)=>b.classList.toggle('on',j<${i}))">⭐</button>`).join('')}</div>
   <label class="f">🙏 ${L('Бугун нималар учун миннатдорман (3 та)', 'За что я благодарен сегодня (3)')}</label>${[0, 1, 2].map(i => `<input class="mt6" id="eg${i}" value="${esc(e.grat[i] || '')}" placeholder="${i + 1}.">`).join('')}
   <label class="f">📚 ${L('Бугунги сабоқ', 'Урок дня')}</label><input id="el" value="${esc(e.lesson)}">
   <label class="f">🔧 ${L('Эртага нимани яхшилайман', 'Что улучшу завтра')}</label><input id="ef" value="${esc(e.fix)}">
   <label class="f">💵 ${t('enterSpent')}</label><input id="esp" inputmode="numeric" oninput="fmtInput(this)" value="${l.spent != null ? fmtNum(l.spent) : ''}" placeholder="${L('лимит', 'лимит')} ${fmtNum(dailyLimit())}">
   <button class="btn full mt" onclick="saveEvening()">${t('save')}</button>`);
}
function saveEvening() {
  const l = dayLog(), first = !l.evening;
  l.evening = { rate: window._rate || 0, grat: [0, 1, 2].map(i => $('#eg' + i).value.trim()), lesson: $('#el').value.trim(), fix: $('#ef').value.trim() };
  const sp = $('#esp').value.trim(); if (sp !== '') l.spent = num(sp);
  save(); closeSheet(); if (first) xpToast(habit('review'));
  const sc = dayScore(todayStr());
  toast(sc >= 70 ? L(`🌟 Бугун ${sc}% — ғалабали кун! Яхши дам олинг.`, `🌟 Сегодня ${sc}% — победный день! Хорошего отдыха.`) : L(`Бугун ${sc}%. Эртага янги имконият. Қайтиш режаси тайёр.`, `Сегодня ${sc}%. Завтра новый шанс.`), 3200);
  render();
}
function journalList(n) {
  const ds = Object.keys(S.log).filter(d => S.log[d].evening || S.log[d].morning).sort().reverse().slice(0, n || 999);
  if (!ds.length) return `<div class="sm mut">${L('Ҳали ёзувлар йўқ. Кечки ҳисоботни тўлдиринг.', 'Записей пока нет. Заполните вечерний отчёт.')}</div>`;
  return ds.map(d => { const l = S.log[d], e = l.evening, m = l.morning; return `<div class="jr"><div class="row"><b>${fmtDate(d)}</b><span class="sp"></span>${m ? MOODS[(m.mood || 3) - 1] : ''} ${e ? '⭐'.repeat(e.rate || 0) : ''} <span class="xs mut">${dayScore(d)}%</span></div>
    ${e && e.grat.some(x => x) ? `<div class="sm">🙏 ${e.grat.filter(x => x).map(esc).join(' · ')}</div>` : ''}${e && e.lesson ? `<div class="sm">📚 ${esc(e.lesson)}</div>` : ''}${e && e.fix ? `<div class="sm mut">🔧 ${esc(e.fix)}</div>` : ''}</div>`; }).join('');
}
PAGES.journal = () => topbar(`📓 ${L('Кундалик', 'Дневник')}`) + `<div class="page"><div class="card">${journalList()}</div></div>`;
function editSchedule() {
  sheet(`<h2 class="sh-t">✏️ ${L('Кун тартибини таҳрирлаш', 'Редактировать распорядок')}</h2><div class="xs mut">${L('Ҳар қатор: СС:ДД матн', 'Каждая строка: ЧЧ:ММ текст')}</div>
   <textarea id="sct" rows="14" class="mt mono">${esc(schedule().map(b => b[0] + ' ' + b[1]).join('\n'))}</textarea>
   <div class="row mt"><button class="btn ghost sp" onclick="S.schedule=null;save();closeSheet();render()">${L('Асл ҳолат', 'Сбросить')}</button><button class="btn sp" onclick="saveSchedule()">${t('save')}</button></div>`);
}
function saveSchedule() {
  const rows = $('#sct').value.split('\n').map(r => r.trim()).filter(Boolean).map(r => { const m = r.match(/^(\d{1,2})[:.](\d{2})\s+(.+)$/); return m ? [pad(+m[1]) + ':' + m[2], m[3]] : null; }).filter(Boolean).sort((a, b) => a[0] < b[0] ? -1 : 1);
  if (!rows.length) return toast(L('Формат нотўғри', 'Неверный формат'));
  S.schedule = rows; save(); closeSheet(); render();
}

/* ================= СПОРТ ================= */
PAGES.sport = () => {
  const w = progWeek(), b = blockOf(w), td = todayStr(), wd = todayWorkoutDay(td), doneW = S.workouts.find(x => x.date === td);
  let html = topbar(`💪 ${L('Спорт', 'Спорт')}`) + `<div class="page">`;
  html += `<div class="hero blue"><div class="lbl">${w}-${t('week')} / 12 · ${tr(b.name)}</div><div class="big">${b.sets}×${b.reps}</div><div class="lbl">${L('Дам олиш', 'Отдых')}: ${b.rest} ${L('сония', 'сек')} · ${L('Мақсад: супер атлет', 'Цель: супер-атлет')}</div>${pbar(w / 12 * 100)}</div>`;
  html += `<div class="card"><h3>📅 ${L('Ҳафталик режа', 'План на неделю')}</h3><div class="week">${[1, 2, 3, 4, 5, 6, 0].map(i => { const k = WEEK_PLAN[i], isT = parseD(td).getDay() === i; return `<div class="wdc ${isT ? 'cur' : ''} ${k ? '' : 'rest'}"><small>${WDS[lang()][i]}</small><b>${k ? { A: L('А', 'А'), B: L('Б', 'Б'), C: L('В', 'В'), D: L('Г', 'Г') }[k] : '—'}</b></div>`; }).join('')}</div>
   <div class="list mt6">${Object.entries(DAYS).map(([k, d]) => `<div class="it" onclick="startSession('${k}')"><div class="ico">${{ A: '🏋️', B: '🧗', C: '🦵', D: '⚡' }[k]}</div><div class="sp"><div class="t">${tr(d.name)}</div><div class="s">${d.ex.filter(e => e !== 'jacks').length} ${L('машқ', 'упр.')} · ~50 ${L('дақ.', 'мин.')}</div></div>${k === wd && !doneW ? `<span class="tag">${t('today')}</span>` : ''}<span class="mut">›</span></div>`).join('')}</div></div>`;
  if (S.session) html += `<div class="card accc" onclick="go('sport','session')"><h3>⏯ ${L('Тугалланмаган машғулот', 'Незавершённая тренировка')}<span class="more">${L('Давом этиш', 'Продолжить')} →</span></h3></div>`;
  html += `<div class="card"><h3>📖 ${L('Машқлар кутубхонаси', 'Библиотека упражнений')}</h3><div class="exgrid">${Object.keys(EX).map(id => `<button class="exc" onclick="go('sport','exercise','${id}')">${figureSVG(id)}<span>${esc(tr(EX[id].name))}</span></button>`).join('')}</div></div>`;
  const hist = S.workouts.slice(-8).reverse();
  html += `<div class="card"><h3>📈 ${L('Тарих', 'История')} · ${S.workouts.length} ${L('машғулот', 'тренировок')}</h3>${hist.length ? `<div class="list">${hist.map(x => `<div class="it"><div class="ico">✅</div><div class="sp"><div class="t">${tr(DAYS[x.day].name)}</div><div class="s">${fmtDate(x.date)} · ${x.dur || '?'} ${L('дақ.', 'мин.')} · ${Object.values(x.sets || {}).reduce((a, s) => a + s.length, 0)} ${L('сет', 'подх.')}</div></div></div>`).join('')}</div>` : `<div class="sm mut">${L('Биринчи машғулотни бошланг!', 'Начните первую тренировку!')}</div>`}</div>`;
  html += `<div class="card tipc"><h3>🧠 ${L('Атлет бўлиш қоидалари', 'Правила атлета')}</h3><div class="sm pre">${esc(L('• Прогрессия: ҳар ҳафта ё 1 такрор, ё озгина вазн қўшинг. Дастур ўтган сафарги натижани кўрсатади.\n• Оқсил: тана вазнининг ҳар кг га 1,6–2 г (гўшт, тухум, творог, дуккаклилар).\n• Уйқу 7–8 соат — мушак уйқуда ўсади.\n• Оғриқ (бўғимда ўткир оғриқ) — тўхтаб, вазнни камайтиринг.\n• Ҳар 4-ҳафта — енгилроқ ҳафта: битта сетни камайтиринг.\n• Сигарет чидамлиликни туширади — ташлаганингизда натижа тезлашади.', '• Прогрессия: каждую неделю +1 повтор или немного веса. Программа показывает прошлый результат.\n• Белок: 1,6–2 г на кг веса (мясо, яйца, творог, бобовые).\n• Сон 7–8 часов — мышцы растут во сне.\n• Острая боль в суставе — стоп, уменьшите вес.\n• Каждая 4-я неделя — облегчённая: минус один подход.\n• Курение снижает выносливость — после отказа прогресс ускорится.'))}</div></div>`;
  return html + `</div>`;
};
PAGES.exercise = id => {
  const ex = EX[id], bs = bestSet(id), ls = lastSets(id);
  return topbar(esc(tr(ex.name))) + `<div class="page"><div class="card figbig">${figureSVG(id)}</div>
   <div class="card"><h3>🛠 ${L('Техника', 'Техника')}</h3><div class="sm pre">${esc(tr(ex.tips))}</div>
   <button class="btn ghost full mt" onclick="openYT('${id}')">▶️ ${L('YouTube’да видео кўриш', 'Смотреть видео на YouTube')}</button></div>
   <div class="card"><h3>🏆 ${L('Натижалар', 'Результаты')}</h3><div class="sm">${L('Энг яхши сет', 'Лучший подход')}: <b>${bs ? (bs.w ? bs.w + ' кг × ' : '') + bs.r : '—'}</b></div><div class="sm">${L('Охирги марта', 'Последний раз')}: <b>${ls ? ls.map(s => (s.w ? s.w + '×' : '') + s.r).join(', ') : '—'}</b></div></div></div>`;
};
function openYT(id) { openUrl('https://www.youtube.com/results?search_query=' + encodeURIComponent(YT[id] || tr(EX[id].name))); }

function startSession(day) {
  if (S.session && S.session.day !== day) return confirmSheet(L('Тугалланмаган машғулот бор. Янгисини бошлайми?', 'Есть незавершённая тренировка. Начать новую?'), L('Янгисини', 'Новую'), () => { S.session = null; startSession(day); });
  if (!S.session) { const b = blockOf(progWeek()); S.session = { day, t0: Date.now(), sets: {} }; for (const e of DAYS[day].ex) if (e !== 'jacks') S.session.sets[e] = Array.from({ length: e === 'plank' ? 3 : b.sets }, () => ({ w: '', r: '', ok: false })); save(); }
  go('sport', 'session');
}
PAGES.session = () => {
  const ss = S.session; if (!ss) return PAGES.sport();
  const d = DAYS[ss.day], b = blockOf(progWeek()), mins = Math.round((Date.now() - ss.t0) / 60000);
  const tot = Object.values(ss.sets).reduce((a, s) => a + s.length, 0), dn = Object.values(ss.sets).reduce((a, s) => a + s.filter(x => x.ok).length, 0);
  let html = topbar(esc(tr(d.name)), { right: `<button class="ib" onclick="cancelSession()">✕</button>` }) + `<div class="page">`;
  html += `<div class="card"><div class="row"><b>⏱ ${mins} ${L('дақ.', 'мин.')}</b><span class="sp"></span><span class="sm">${dn}/${tot} ${L('сет', 'подх.')}</span></div>${pbar(dn / tot * 100)}</div>`;
  for (const e of d.ex) {
    const ex = EX[e], ls = lastSets(e), reps = SPECIAL_REPS[e] ? tr(SPECIAL_REPS[e]) : b.reps;
    html += `<div class="card exs"><div class="row"><div class="mfig" onclick="go('sport','exercise','${e}')">${figureSVG(e)}</div><div class="sp"><b>${esc(tr(ex.name))}</b><div class="sm mut">${e === 'jacks' ? reps : `${ss.sets[e].length} × ${reps}`}</div>${ls ? `<div class="xs pos">${L('Ўтган сафар', 'Прошлый раз')}: ${ls.map(s => (s.w ? s.w + '×' : '') + s.r).join(', ')}</div>` : ''}<button class="link xs" onclick="openYT('${e}')">▶️ ${L('видео', 'видео')}</button></div></div>`;
    if (e !== 'jacks') html += `<div class="sets">${ss.sets[e].map((s, i) => `<div class="set ${s.ok ? 'ok' : ''}"><span>${i + 1}</span><input inputmode="decimal" placeholder="${L('кг', 'кг')}" value="${s.w}" onchange="setVal('${e}',${i},'w',this.value)"><input inputmode="numeric" placeholder="${e === 'plank' ? L('сон.', 'сек') : L('такрор', 'повт.')}" value="${s.r}" onchange="setVal('${e}',${i},'r',this.value)"><button class="chk ${s.ok ? 'on' : ''}" onclick="setOk('${e}',${i})">${s.ok ? '✓' : ''}</button></div>`).join('')}</div>`;
    html += `</div>`;
  }
  html += `<button class="btn full big" onclick="finishSession()">🏁 ${L('Машғулотни якунлаш', 'Завершить тренировку')}</button><div class="xs mut center mt6">${L('Вазнсиз машқларда «кг» бўш қолади.', 'Для упражнений без веса «кг» оставьте пустым.')}</div></div><div id="rest" class="resttm hidden"></div>`;
  return html;
};
function setVal(e, i, k, v) { S.session.sets[e][i][k] = v.replace(',', '.'); save(); }
let restT = null;
function setOk(e, i) {
  const s = S.session.sets[e][i];
  if (!s.ok && !s.r) { const ls = lastSets(e); if (ls && ls[i]) { s.r = ls[i].r; if (!s.w) s.w = ls[i].w || ''; } }
  s.ok = !s.ok; haptic(); save(); render();
  if (s.ok) startRest(blockOf(progWeek()).rest);
}
function startRest(sec) {
  const end = Date.now() + sec * 1000; clearInterval(restT);
  const tick = () => { const el = $('#rest'); if (!el) return clearInterval(restT); const l = Math.max(0, Math.ceil((end - Date.now()) / 1000)); el.classList.remove('hidden'); el.innerHTML = `<span>⏳ ${L('Дам олиш', 'Отдых')}</span><b>${Math.floor(l / 60)}:${pad(l % 60)}</b><button onclick="clearInterval(restT);document.getElementById('rest').classList.add('hidden')">✕</button>`; if (!l) { clearInterval(restT); haptic(); el.innerHTML = `<b>💪 ${L('Кейинги сет!', 'Следующий подход!')}</b>`; setTimeout(() => el.classList.add('hidden'), 2500); } };
  tick(); restT = setInterval(tick, 500);
}
function finishSession() {
  const ss = S.session, sets = {}; let n = 0;
  for (const e in ss.sets) { const ok = ss.sets[e].filter(s => s.ok).map(s => ({ w: parseFloat(s.w) || 0, r: parseInt(s.r) || 0 })); if (ok.length) { sets[e] = ok; n += ok.length; } }
  if (!n) return toast(L('Камида битта сетни белгиланг ✓', 'Отметьте хотя бы один подход ✓'));
  S.workouts.push({ date: todayStr(), day: ss.day, week: progWeek(), sets, dur: Math.round((Date.now() - ss.t0) / 60000) });
  S.session = null; clearInterval(restT); save();
  toast(L(`🏆 Машғулот якунланди! ${n} сет · +50 XP`, `🏆 Тренировка завершена! ${n} подх. · +50 XP`), 3200); go('sport');
}
function cancelSession() { confirmSheet(L('Машғулотни бекор қиламизми?', 'Отменить тренировку?'), L('Бекор қилиш', 'Отменить'), () => { S.session = null; save(); clearInterval(restT); go('sport'); }); }

/* ================= ПУЛ ================= */
PAGES.money = () => {
  const s = S.settings, left = S.debts.reduce((a, d) => a + debtLeft(d), 0), total = S.debts.reduce((a, d) => a + d.total, 0);
  const sv = savedMoney(), quitMonthly = (s.cigBaseline * s.cigPackPrice / 20 + s.sodaPrice) * 30;
  const p1 = debtPlan(0), p2 = debtPlan(quitMonthly);
  let html = topbar(`💰 ${L('Пул ва қарз', 'Деньги и долги')}`, { right: `<button class="ib" onclick="openBarqaror()">📊</button>` }) + `<div class="page">`;
  html += `<div class="hero red"><div class="lbl">${L('Қолган қарз', 'Осталось долга')}</div><div class="big">${money(left)}</div>${pbar(total ? (1 - left / total) * 100 : 0)}
   <div class="split"><div><div class="lbl">${L('Тўланди', 'Выплачено')}</div><div class="v">${money(total - left)}</div></div><div><div class="lbl">🕊 ${L('Қарзсиз', 'Без долгов')}</div><div class="v">${left ? (p1.months === Infinity ? '—' : monthLabel(p1.months)) : '✅'}</div></div></div></div>`;
  if (left && p2.months < p1.months) html += `<div class="card accc"><h3>🚭🥤 ${L('Сигарет ва газли ичимлик пули қарзга', 'Деньги с сигарет и газировки — на долг')}</h3><div class="sm">${L(`Ташласангиз, ойига ~${money(quitMonthly)} бўшайди. Шу пул қарзга кетса, қарзсиз ҳаёт <b>${p1.months - p2.months} ой</b> олдинроқ — <b>${monthLabel(p2.months)}</b> да бошланади.`, `Бросив, вы освободите ~${money(quitMonthly)} в месяц. Направив их на долг, станете свободны на <b>${p1.months - p2.months} мес.</b> раньше — в <b>${monthLabel(p2.months)}</b>.`)}</div></div>`;
  html += `<div class="card"><h3>⛓ ${L('Қарзни ёпиш режаси («қор кўчкиси»)', 'План погашения («снежный ком»)')}<span class="more" onclick="debtSheet()">+ ${t('add')}</span></h3>
   <div class="xs mut mb">${L(`Ойлик тўлов: ${money(s.debtPay)}. Аввал энг кичик қарз ёпилади — тез ғалаба мотивация беради, кейин бўшаган пул навбатдагисига ўтади.`, `Ежемесячно: ${money(s.debtPay)}. Сначала закрывается самый маленький долг — быстрая победа мотивирует, затем деньги идут на следующий.`)}</div>
   <div class="list">${p1.order.concat(S.debts.filter(d => debtLeft(d) === 0).map(d => ({ id: d.id, name: d.name, month: 0 }))).map((o, i) => { const d = S.debts.find(x => x.id === o.id), lf = debtLeft(d); return `<div class="it" onclick="debtSheet('${d.id}')"><div class="ico">${lf ? (i + 1) : '✅'}</div><div class="sp"><div class="t">${esc(d.name)}</div>${pbar((1 - lf / d.total) * 100)}<div class="s">${money(lf)} ${L('қолди', 'осталось')} · ${lf ? (o.month === Infinity ? '—' : L('ёпилади', 'закроется') + ': ' + monthLabel(o.month)) : L('Ёпилди!', 'Закрыт!')}</div></div><button class="btn sm" onclick="event.stopPropagation();paySheet('${d.id}')">${L('Тўлов', 'Платёж')}</button></div>`; }).join('')}</div></div>`;
  html += `<div class="card"><h3>💵 ${L('Кунлик харажат', 'Ежедневные расходы')}<span class="more" onclick="spendSheet()">+ ${L('бугун', 'сегодня')}</span></h3>
   <div class="sm">${t('perDay')}: <b>${money(dailyLimit())}</b></div>
   <div class="xs mut">${s.dailyLimitManual ? L('Қўлда белгиланган', 'Задан вручную') : `(${fmtNum(s.salary)} − ${fmtNum(s.fixedCosts)} ${L('доимий', 'пост.')} − ${fmtNum(s.debtPay)} ${L('қарз', 'долг')} − ${fmtNum(s.saving)} ${L('жамғарма', 'накопл.')}) ÷ 30`}</div>
   ${(() => { const ds = [], vs = []; for (let i = 13; i >= 0; i--) { const d = addDays(todayStr(), -i); ds.push(parseD(d).getDate()); vs.push(S.log[d] && S.log[d].spent != null ? S.log[d].spent : null); } return bars(vs, ds, { line: dailyLimit(), max: Math.max(dailyLimit() * 1.5, ...vs.map(v => v || 0)), color: v => v > dailyLimit() ? 'var(--red)' : 'var(--acc)' }); })()}</div>`;
  html += `<div class="card"><h3>🐷 ${L('Ташлаш орқали тежалди', 'Сэкономлено на отказе')}</h3><div class="row"><div class="sp"><div class="xs mut">🚬 ${L('Сигарет', 'Сигареты')}</div><b class="pos">${money(sv.cig)}</b></div><div class="sp"><div class="xs mut">🥤 ${L('Газли ичимлик', 'Газировка')}</div><b class="pos">${money(sv.soda)}</b></div></div><div class="xs mut mt6">${L('Бу пулни ҳар ҳафта қарзга тўлов сифатида ўтказинг — шунда тежам кўзга кўринади.', 'Переводите эту сумму на долг каждую неделю — так экономия становится реальной.')}</div></div>`;
  html += `<div class="card"><h3>🔗 Barqaror</h3><div class="sm mut">${L('Батафсил кирим-чиқим, категориялар, ҳисоблар ва импульсив харидни тўхтатиш — «Barqaror» иловасида.', 'Подробный учёт, категории, счета и стоп-импульсивные покупки — в приложении «Barqaror».')}</div>
   <div class="row mt"><button class="btn sp" onclick="openBarqaror()">📊 ${L('Barqaror’ни очиш', 'Открыть Barqaror')}</button><button class="btn ghost sp" onclick="$('#bqf').click()">⬇️ ${L('Қарзларни олиш', 'Импорт долгов')}</button></div><input type="file" id="bqf" accept=".json,application/json" class="hidden" onchange="importBarqaror(this.files[0])">
   <div class="xs mut3 mt6">${L('«Импорт»: Barqaror → Созламалар → Захира нусха файлини танланг.', '«Импорт»: выберите файл резервной копии Barqaror.')}</div></div>`;
  html += `<div class="card tipc"><h3>🧭 ${L('Қарздан чиқиш қоидалари', 'Правила выхода из долгов')}</h3><div class="sm pre">${esc(L('• Маош келган куни аввал қарз тўлови ва жамғарма, кейин қолганини сарфланг.\n• Янги қарз олмаслик — асосий шарт.\n• 24 соат қоидаси: режадан ташқари харидни эртагача қолдиринг.\n• Нақд пул билан юриш карта билан юришдан кўра камроқ сарфлатади.\n• Қўшимча даромад (блоглар, SMM) — тўлиқ қарзга.', '• В день зарплаты сначала платёж по долгу и накопления, потом остальное.\n• Не брать новых долгов — главное условие.\n• Правило 24 часов для незапланированных покупок.\n• С наличными тратится меньше, чем с картой.\n• Дополнительный доход (блоги, SMM) — целиком на долг.'))}</div></div>`;
  return html + `</div>`;
};
function debtSheet(id) {
  const d = id ? S.debts.find(x => x.id === id) : { name: '', total: '' };
  sheet(`<h2 class="sh-t">${id ? '✏️' : '➕'} ${L('Қарз', 'Долг')}</h2><label class="f">${L('Кимга / номи', 'Кому / название')}</label><input id="dn" value="${esc(d.name)}"><label class="f">${L('Умумий сумма', 'Общая сумма')}</label><input id="dt" inputmode="numeric" oninput="fmtInput(this)" value="${d.total ? fmtNum(d.total) : ''}">
   ${id ? `<div class="xs mut mt6">${L('Тўловлар', 'Платежи')}: ${d.payments.map(p => fmtDate(p.date) + ' — ' + fmtNum(p.amount)).join('; ') || '—'}</div>` : ''}
   <div class="row mt">${id ? `<button class="btn red sp" onclick="confirmSheet('${L('Ўчирилсинми?', 'Удалить?')}','${t('del')}',()=>{S.debts=S.debts.filter(x=>x.id!=='${id}');save();render()})">${t('del')}</button>` : ''}<button class="btn sp" onclick="saveDebt('${id || ''}')">${t('save')}</button></div>`);
}
function saveDebt(id) { const name = $('#dn').value.trim(), total = num($('#dt').value); if (!name || !total) return toast(L('Ном ва суммани киритинг', 'Введите название и сумму')); if (id) Object.assign(S.debts.find(x => x.id === id), { name, total }); else S.debts.push({ id: uid(), name, total, payments: [], closed: false }); save(); closeSheet(); render(); }
function paySheet(id) { const d = S.debts.find(x => x.id === id); sheet(`<h2 class="sh-t">💸 ${esc(d.name)}</h2><div class="sm mut">${L('Қолди', 'Осталось')}: ${money(debtLeft(d))}</div><input id="pa" inputmode="numeric" class="mt big-in" oninput="fmtInput(this)" placeholder="0"><button class="btn full mt" onclick="savePay('${id}')">${t('save')}</button>`); }
function savePay(id) { const a = num($('#pa').value); if (!a) return; const d = S.debts.find(x => x.id === id); d.payments.push({ date: todayStr(), amount: a }); save(); closeSheet(); toast(debtLeft(d) === 0 ? L('🔓 Қарз тўлиқ ёпилди! Табриклайман!', '🔓 Долг полностью закрыт! Поздравляю!') : L(`✅ Тўлов ёзилди. Қолди: ${money(debtLeft(d))}`, `✅ Платёж записан. Осталось: ${money(debtLeft(d))}`), 3000); render(); }
function importBarqaror(file) {
  if (!file) return; const r = new FileReader();
  r.onload = () => { try { const B = JSON.parse(r.result), rate = (B.settings && B.settings.rate) || 12900; const list = (B.debts || []).filter(d => d.dir === 'took' && !d.closed);
    if (!list.length) return toast(L('Barqaror файлида олинган қарз топилмади', 'В файле Barqaror нет взятых долгов'));
    let n = 0; for (const d of list) { const tot = d.currency === 'USD' ? d.amount * rate : d.amount; const paid = (d.payments || []).reduce((a, p) => a + p.amount, 0) * (d.currency === 'USD' ? rate : 1); const ex = S.debts.find(x => x.bq === d.id || x.name === d.person); const o = { name: d.person, total: Math.round(tot), payments: paid ? [{ date: todayStr(), amount: Math.round(paid) }] : [], closed: false, bq: d.id }; if (ex) Object.assign(ex, o); else { S.debts.push({ id: uid(), ...o }); } n++; }
    save(); toast(L(`✅ ${n} та қарз Barqaror’дан олинди`, `✅ Импортировано долгов: ${n}`)); render(); } catch (e) { toast(L('Файл нотўғри', 'Неверный файл')); } };
  r.readAsText(file);
}

/* ================= ЎСИШ ================= */
PAGES.growth = () => {
  const s = S.settings, sk = skillOfWeek(), lv = levelInfo();
  let html = topbar(`🌱 ${L('Ўсиш', 'Рост')}`) + `<div class="page">`;
  html += `<div class="card whyc" onclick="whySheet()">${s.whyPhoto ? `<img src="${s.whyPhoto}">` : ''}<div><div class="xs mut">❤️ ${L('Менинг «Нега?»им', 'Моё «Зачем?»')}</div><div class="q">${s.whyText ? esc(s.whyText) : L('Нега ўзгармоқчисиз? Кимлар учун? Ёзинг ва оила расмини қўйинг — қийин пайтда шу экран ёрдам беради.', 'Зачем вы меняетесь? Ради кого? Напишите и добавьте фото семьи — в трудный момент этот экран поможет.')}</div></div></div>`;
  html += `<div class="card accc"><h3>${sk.icon} ${L('Ҳафта кўникмаси', 'Навык недели')}: ${tr(sk.name)}<span class="more" onclick="S.settings.skillOffset++;save();render()">↻</span></h3><div class="sm">${esc(tr(sk.task))}</div>${habitActive(habit('skill'), todayStr()) ? `<button class="btn ${hval('skill', todayStr()) ? 'ghost' : ''} full mt" onclick="toggleH('skill')">${hval('skill', todayStr()) ? '✅ ' + L('Бугун бажарилди', 'Сегодня выполнено') : L('Бажардим', 'Выполнил')}</button>` : `<div class="xs mut mt6">🔒 ${L('Белгилаш 3-босқичда очилади, лекин машқ қилишни ҳозироқ бошласангиз бўлади.', 'Отметка откроется на этапе 3, но тренировать навык можно уже сейчас.')}</div>`}</div>`;
  html += `<div class="card"><h3>📚 ${L('Китоблар', 'Книги')}<span class="more" onclick="bookSheet()">+ ${t('add')}</span></h3>${booksList()}</div>`;
  html += `<div class="card" onclick="go('growth','badges')"><h3>🏅 ${L('Нишонлар ва даража', 'Значки и уровень')}<span class="more">→</span></h3><div class="row"><b>${t('level')} ${lv.l} · ${esc(lv.title)}</b><span class="sp"></span><span class="sm">${Object.keys(S.badges).length}/${BADGES.length} 🏅</span></div>${pbar(lv.pct)}</div>`;
  html += `<div class="card" onclick="go('day','journal')"><h3>📓 ${L('Кундалик', 'Дневник')}<span class="more">→</span></h3><div class="sm mut">${Object.values(S.log).filter(l => l.evening).length} ${L('та ёзув', 'записей')}</div></div>`;
  html += `<div class="card"><h3>💬 ${L('Ҳикматлар', 'Мудрость')}<span class="more" onclick="window._qi=((window._qi||0)+1)%QUOTES.length;render()">↻</span></h3><div class="q">${esc(tr(QUOTES[(window._qi || 0) % QUOTES.length]))}</div></div>`;
  html += `<div class="card tipc"><h3>🧭 ${L('Одат шакллантириш илми', 'Наука привычек')}</h3><div class="sm pre">${esc(L('• Одат ўртача 2 ойда (66 кун атрофида) автоматга айланади — 21 кун фақат бошланиш.\n• Кичик бошланг: 1 бет, 1 отжимание — асосийси узмаслик.\n• Боғлаш: янги одатни эскисига уланг («Нонуштадан кейин — режа»).\n• Муҳит: ёмон одатни қийинлаштиринг (сигаретни уйда сақламанг), яхшисини осонлаштиринг (китоб ёстиқ ёнида).\n• Мукофот: ҳар ғалабадан кейин ўзингизни мақтанг — XP ва нишонлар шунинг учун.\n• Шахсият: «Мен чекишни ташлаяпман» эмас, «Мен чекмайдиган одамман» деб айтинг.', '• Привычка в среднем становится автоматической примерно за 2 месяца (около 66 дней) — 21 день это только начало.\n• Начинайте с малого: 1 страница, 1 отжимание — главное не прерывать.\n• Связка: новая привычка после старой («после завтрака — план»).\n• Среда: усложните плохое (не держите сигареты дома), упростите хорошее (книга у подушки).\n• Награда: хвалите себя после каждой победы — для этого XP и значки.\n• Идентичность: не «я бросаю курить», а «я не курю».'))}</div></div>`;
  return html + `</div>`;
};
function booksList() {
  if (!S.books.length) return `<div class="sm mut">${L('Ҳозир ўқиётган китобингизни қўшинг.', 'Добавьте книгу, которую читаете.')}</div>`;
  return `<div class="list">${S.books.slice().sort((a, b) => a.done - b.done).map(b => `<div class="it" onclick="bookSheet('${b.id}')"><div class="ico">${b.done ? '✅' : { paper: '📕', pdf: '📱', audio: '🎧' }[b.format] || '📕'}</div><div class="sp"><div class="t">${esc(b.title)}</div>${b.pages ? pbar(b.cur / b.pages * 100) : ''}<div class="s">${b.author ? esc(b.author) + ' · ' : ''}${b.cur || 0}/${b.pages || '?'} ${b.format === 'audio' ? L('дақ.', 'мин.') : L('бет', 'стр.')}${b.notes && b.notes.length ? ' · 💡' + b.notes.length : ''}</div></div>${!b.done ? `<button class="btn sm" onclick="event.stopPropagation();readSheet('${b.id}')">+</button>` : ''}</div>`).join('')}</div>`;
}
function bookSheet(id) {
  const b = id ? S.books.find(x => x.id === id) : { title: '', author: '', pages: '', cur: 0, format: 'paper', notes: [] };
  sheet(`<h2 class="sh-t">📚 ${L('Китоб', 'Книга')}</h2><label class="f">${L('Номи', 'Название')}</label><input id="bt" value="${esc(b.title)}"><label class="f">${L('Муаллиф', 'Автор')}</label><input id="ba" value="${esc(b.author)}">
   <div class="row"><div class="sp"><label class="f">${L('Бетлар (аудио: дақ.)', 'Страниц (аудио: мин.)')}</label><input id="bp" inputmode="numeric" value="${b.pages}"></div><div class="sp"><label class="f">${L('Шакли', 'Формат')}</label><select id="bf">${[['paper', L('Қоғоз', 'Бумажная')], ['pdf', 'PDF'], ['audio', L('Аудио', 'Аудио')]].map(([k, n]) => `<option value="${k}" ${b.format === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
   <label class="f">💡 ${L('3 та асосий фикр (ҳар қаторга биттадан)', '3 главные мысли (по одной на строку)')}</label><textarea id="bn" rows="4">${esc((b.notes || []).join('\n'))}</textarea>
   <div class="row mt">${id ? `<button class="btn red sp" onclick="S.books=S.books.filter(x=>x.id!=='${id}');save();closeSheet();render()">${t('del')}</button>` : ''}<button class="btn sp" onclick="saveBook('${id || ''}')">${t('save')}</button></div>`);
}
function saveBook(id) {
  const o = { title: $('#bt').value.trim(), author: $('#ba').value.trim(), pages: parseInt($('#bp').value) || 0, format: $('#bf').value, notes: $('#bn').value.split('\n').map(x => x.trim()).filter(Boolean) };
  if (!o.title) return toast(L('Номини ёзинг', 'Введите название'));
  if (id) Object.assign(S.books.find(x => x.id === id), o); else S.books.push({ id: uid(), cur: 0, done: false, ...o });
  save(); closeSheet(); render();
}
function readSheet(id) {
  const b = S.books.find(x => x.id === id);
  sheet(`<h2 class="sh-t">📖 ${esc(b.title)}</h2><div class="sm mut">${L('Ҳозир қайси бетдасиз?', 'На какой вы странице?')} (${b.cur}/${b.pages || '?'})</div><input id="rc" inputmode="numeric" class="mt big-in" value="${b.cur || ''}"><button class="btn full mt" onclick="saveRead('${id}')">${t('save')}</button>`);
}
function saveRead(id) {
  const b = S.books.find(x => x.id === id), nv = parseInt($('#rc').value) || 0, delta = Math.max(0, nv - (b.cur || 0));
  b.cur = nv; const l = dayLog(); l.h.read = (l.h.read || 0) + delta;
  let msg = L(`+${delta} бет бугун`, `+${delta} стр. сегодня`);
  if (b.pages && nv >= b.pages) { b.done = true; b.doneDate = todayStr(); msg = L('🎓 Китоб тугади! +100 XP. Энди 3 та асосий фикрни ёзинг.', '🎓 Книга прочитана! +100 XP. Запишите 3 главные мысли.'); }
  save(); closeSheet(); toast(msg, 3000); render();
}
function whySheet() {
  const s = S.settings;
  sheet(`<h2 class="sh-t">❤️ ${L('Нега ўзгармоқчиман?', 'Зачем я меняюсь?')}</h2><div class="sm mut">${L('Ўзингиз учун ёзинг: ким учун, нима учун, 1 йилдан кейин қандай одам бўлмоқчисиз.', 'Напишите для себя: ради кого, зачем, каким человеком хотите стать через год.')}</div>
   <textarea id="wt" rows="6" class="mt" placeholder="${L('Масалан: Ўғлим мени соғлом, кучли ва қарзсиз ота сифатида кўрсин. Ота-онам мендан фахрлансин...', 'Например: Чтобы сын видел меня здоровым, сильным и без долгов. Чтобы родители мной гордились...')}">${esc(s.whyText)}</textarea>
   <label class="f">📷 ${L('Оила расми', 'Фото семьи')}</label>${s.whyPhoto ? `<img src="${s.whyPhoto}" class="whyimg">` : ''}<input type="file" accept="image/*" id="wp">
   <button class="btn full mt" onclick="saveWhy()">${t('save')}</button>`);
}
function saveWhy() {
  S.settings.whyText = $('#wt').value.trim(); const f = $('#wp').files[0];
  const done = () => { save(); closeSheet(); render(); };
  if (!f) return done();
  const img = new Image(), r = new FileReader();
  r.onload = () => { img.onload = () => { const c = document.createElement('canvas'), k = Math.min(1, 900 / Math.max(img.width, img.height)); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); S.settings.whyPhoto = c.toDataURL('image/jpeg', .82); done(); }; img.src = r.result; };
  r.readAsDataURL(f);
}
PAGES.badges = () => {
  const lv = levelInfo();
  return topbar(`🏅 ${L('Нишонлар', 'Значки')}`) + `<div class="page"><div class="card"><div class="row">${ring(lv.pct, 80, 9, 'var(--acc)', lv.l)}<div class="sp"><b>${esc(lv.title)}</b><div class="sm mut">${fmtNum(lv.xp)} XP · ${L('кейингисигача', 'до следующего')} ${fmtNum(lv.toNext)}</div></div></div>
   <div class="xs mut mt6">${LEVEL_TITLES.map(x => `${x.l}: ${tr(x)}`).join(' → ')}</div></div>
   <div class="bgrid">${BADGES.map(b => `<div class="bdg ${S.badges[b.id] ? 'on' : ''}"><span>${b.icon}</span><b>${tr(b)}</b><small>${tr(b.d)}</small>${S.badges[b.id] ? `<small class="pos">${fmtDate(S.badges[b.id])}</small>` : ''}</div>`).join('')}</div>
   <div class="card mt"><h3>XP</h3><div class="sm pre">${esc(L('• Ҳар бажарилган одат: 10–30 XP\n• Машғулот: +20 XP қўшимча\n• SOS’да истакни енгиш: +15 XP\n• Китоб тугатиш: +100 XP\n• Ҳар нишон: +50 XP', '• Каждая выполненная привычка: 10–30 XP\n• Тренировка: +20 XP дополнительно\n• Победа над тягой в SOS: +15 XP\n• Прочитанная книга: +100 XP\n• Каждый значок: +50 XP'))}</div></div></div>`;
};

/* ================= СТАТИСТИКА ================= */
PAGES.stats = () => {
  const td = todayStr(); const ds = []; for (let i = 29; i >= 0; i--) ds.push(addDays(td, -i));
  const sc = ds.map(d => d < S.settings.startDate ? null : dayScore(d));
  const valid = sc.filter(v => v != null), avg = valid.length ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length) : 0;
  const wdAvg = [1, 2, 3, 4, 5, 6, 0].map(w => { const v = Object.keys(S.log).filter(d => d >= S.settings.startDate && parseD(d).getDay() === w).map(dayScore).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; });
  const wv = wdAvg.filter(v => v != null); const worst = wv.length > 2 ? [1, 2, 3, 4, 5, 6, 0][wdAvg.indexOf(Math.min(...wv))] : null;
  const cig = ds.map(d => S.log[d] && d >= S.settings.startDate ? (S.log[d].h.cig || 0) : null);
  const crav = Object.values(S.log).flatMap(l => l.cravings || []); const trg = {}; crav.forEach(c => { if (c.trig) trg[c.trig] = (trg[c.trig] || 0) + 1; });
  const topT = Object.entries(trg).sort((a, b) => b[1] - a[1])[0];
  let html = topbar(`📊 ${t('stats')}`) + `<div class="page">`;
  html += `<div class="row gap mb"><div class="stat"><b>${avg}%</b><small>${L('30 кун ўртача', 'Среднее за 30 дн.')}</small></div><div class="stat"><b>🔥${goodStreak()}</b><small>${L('серия', 'серия')}</small></div><div class="stat"><b>${bestStreak(d => (dayScore(d) || 0) >= 70)}</b><small>${L('рекорд', 'рекорд')}</small></div></div>`;
  html += `<div class="card"><h3>📈 ${L('Кунлик натижа (30 кун)', 'Результат по дням (30 дн.)')}</h3>${bars(sc, ds.map(d => parseD(d).getDate()), { max: 100, line: 70, color: v => v >= 70 ? 'var(--acc)' : v >= 40 ? 'var(--yel)' : 'var(--red)' })}</div>`;
  html += `<div class="card"><h3>🗓 ${L('Ҳафта кунлари', 'Дни недели')}</h3>${bars(wdAvg, [1, 2, 3, 4, 5, 6, 0].map(i => WDS[lang()][i]), { max: 100, color: v => v >= 70 ? 'var(--acc)' : 'var(--yel)' })}${worst != null ? `<div class="sm warn mt6">⚠️ ${L(`Энг қийин кун — ${WD.uz[worst]}. Шу кунга олдиндан енгил режа тузинг.`, `Самый трудный день — ${WD.ru[worst].toLowerCase()}. Заранее спланируйте его попроще.`)}</div>` : ''}</div>`;
  html += `<div class="card"><h3>🟩 ${L('16 ҳафталик харита', 'Карта за 16 недель')}</h3>${heatmap(16)}</div>`;
  html += `<div class="card"><h3>🚬 ${L('Сигарет (30 кун)', 'Сигареты (30 дн.)')}</h3>${bars(cig, ds.map(d => parseD(d).getDate()), { color: (v, i) => v <= cigLimit(ds[i]) ? 'var(--acc)' : 'var(--red)' })}${topT ? `<div class="sm mt6">🎯 ${L('Энг кўп сабаб', 'Частый триггер')}: <b>${tr(TRIGGERS.find(x => x.id === topT[0]))}</b> (${topT[1]}) · 🛡 ${crav.filter(c => c.won).length}/${crav.length} ${L('ғалаба', 'побед')}</div>` : ''}</div>`;
  html += `<div class="card"><h3>📋 ${L('Одатлар бўйича', 'По привычкам')}</h3><div class="list">${allHabits().filter(h => habitActive(h, td)).map(h => { const dd = ds.filter(d => S.log[d] && habitActive(h, d)); const p = dd.length ? Math.round(dd.filter(d => hdone(h, d)).length / dd.length * 100) : 0; return `<div class="it"><div class="ico">${h.icon}</div><div class="sp"><div class="t sm">${esc(tr(h.name))}</div>${pbar(p, p < 50 ? 'r' : p < 70 ? 'y' : '')}</div><div class="xs right">${p}%<br>🔥${habitStreak(h)}</div></div>`; }).join('')}</div></div>`;
  return html + `</div>`;
};

/* ================= СОЗЛАМАЛАР ================= */
PAGES.settings = () => {
  const s = S.settings, n = s.notif;
  const tg = (k, on, lbl) => `<div class="it"><div class="sp t sm">${lbl}</div><button class="tgl ${on ? 'on' : ''}" onclick="${k};save();render();rescheduleSoon()"><i></i></button></div>`;
  const inp = (k, lbl, type) => `<label class="f">${lbl}</label><input ${type === 'n' ? 'inputmode="numeric" oninput="fmtInput(this)"' : type === 'd' ? 'type="date"' : type === 't' ? 'type="time"' : ''} value="${type === 'n' ? fmtNum(s[k]) : esc(s[k])}" onchange="setS('${k}',this.value,'${type || ''}')">`;
  let html = topbar(`⚙️ ${t('settings')}`) + `<div class="page">`;
  html += `<div class="card"><h3>🌐 ${L('Тил', 'Язык')}</h3><div class="seg"><button class="${s.lang === 'uz' ? 'on' : ''}" onclick="setLang('uz')">Ўзбекча</button><button class="${s.lang === 'ru' ? 'on' : ''}" onclick="setLang('ru')">Русский</button></div>${inp('name', L('Исмингиз', 'Ваше имя'))}
   <div class="list mt">${tg("S.settings.theme=S.settings.theme==='dark'?'light':'dark';applyTheme()", s.theme === 'light', L('☀️ Ёруғ мавзу', '☀️ Светлая тема'))}</div></div>`;
  html += `<div class="card"><h3>🧩 ${L('Одатлар', 'Привычки')}</h3><div class="list">${tg('S.settings.unlockAll=!S.settings.unlockAll', s.unlockAll, L('🔓 Барча босқичларни ҳозир очиш', '🔓 Открыть все этапы сейчас'))}${tg('S.settings.spiritOn=!S.settings.spiritOn', s.spiritOn, L('🕌 Намоз трекери (ихтиёрий)', '🕌 Трекер намаза (необязательно)'))}
   ${HABITS.filter(h => !h.optional).map(h => tg(`toggleDisabled('${h.id}')`, !s.disabled.includes(h.id), h.icon + ' ' + esc(tr(h.name)))).join('')}${S.custom.map(h => tg(`toggleDisabled('${h.id}')`, !s.disabled.includes(h.id), h.icon + ' ' + esc(tr(h.name)))).join('')}</div>
   <button class="btn ghost full mt" onclick="customSheet()">+ ${L('Ўз одатимни қўшиш', 'Добавить свою привычку')}</button></div>`;
  html += `<div class="card"><h3>🚭 ${L('Сигарет ва газли ичимлик', 'Сигареты и газировка')}</h3>${inp('cigBaseline', L('Ҳозир кунига неча дона чекаман', 'Сколько сигарет в день сейчас'), 'n')}${inp('cigPackPrice', L('1 пачка нархи (сўм)', 'Цена пачки (сум)'), 'n')}${inp('cigQuitDate', L('Тўлиқ ташлаш санаси', 'Дата полного отказа'), 'd')}${inp('sodaPrice', L('1 газли ичимлик нархи', 'Цена газировки'), 'n')}</div>`;
  html += `<div class="card"><h3>💰 ${L('Молия', 'Финансы')}</h3>${inp('salary', L('Ойлик маош', 'Зарплата'), 'n')}${inp('fixedCosts', L('Доимий харажатлар (уй, коммунал, озиқ-овқат базаси)', 'Постоянные расходы (жильё, коммуналка, базовые продукты)'), 'n')}${inp('debtPay', L('Ойига қарзга тўлов', 'Платёж по долгам в месяц'), 'n')}${inp('saving', L('Ойига жамғарма', 'Накопления в месяц'), 'n')}${inp('dailyLimitManual', L('Кунлик лимит қўлда (0 = автомат)', 'Дневной лимит вручную (0 = авто)'), 'n')}<div class="sm mt6">${t('perDay')}: <b>${money(dailyLimit())}</b></div></div>`;
  html += `<div class="card"><h3>🔔 ${L('Эслатмалар', 'Напоминания')}</h3>${inp('workoutTime', L('Машғулот вақти', 'Время тренировки'), 't')}${inp('parentsTime', L('Ота-онага қўнғироқ вақти', 'Время звонка родителям'), 't')}
   <div class="list mt">${tg('S.settings.notif.on=!S.settings.notif.on', n.on, L('Барча эслатмалар', 'Все напоминания'))}${[['morning', L('🌅 07:00 эрталабки режа', '🌅 07:00 утренний план')], ['parents', L('📞 Ота-она', '📞 Родители')], ['water', L('💧 Сув (3 марта)', '💧 Вода (3 раза)')], ['danger', L('⚠️ Хавфли пайтлар (тушлик, ишдан кейин)', '⚠️ Опасные моменты (обед, после работы)')], ['workout', L('💪 Машғулот', '💪 Тренировка')], ['read', L('📖 Китоб 22:45', '📖 Чтение 22:45')], ['evening', L('🌙 Кечки ҳисобот 23:15', '🌙 Вечерний отчёт 23:15')], ['sleep', L('😴 Уйқу 23:40', '😴 Сон 23:40')], ['weekly', L('📊 Якшанба — ҳафталик таҳлил', '📊 Воскресенье — итоги недели')]].map(([k, l]) => tg(`S.settings.notif.${k}=!S.settings.notif.${k}`, n[k], l)).join('')}</div>
   <button class="btn ghost full mt" onclick="testNotif()">🔔 ${L('Синов эслатмаси', 'Тестовое уведомление')}</button></div>`;
  html += `<div class="card"><h3>💾 ${L('Захира нусха', 'Резервная копия')}</h3><div class="sm mut">${L('Маълумотлар фақат телефонда. Ҳафтада бир марта файлни Telegram ёки Drive’га сақланг.', 'Данные только на телефоне. Раз в неделю сохраняйте файл в Telegram или Drive.')} ${s.lastBackup ? L('Охирги', 'Последняя') + ': ' + fmtDate(s.lastBackup) : ''}</div>
   <div class="row mt"><button class="btn sp" onclick="exportBackup()">⬆️ ${L('Нусха олиш', 'Сохранить')}</button><button class="btn ghost sp" onclick="$('#imf').click()">⬇️ ${L('Тиклаш', 'Восстановить')}</button></div><input type="file" id="imf" accept=".json,application/json" class="hidden" onchange="importBackup(this.files[0])"></div>`;
  html += `<div class="card"><h3>🧹 ${L('Бошқа', 'Прочее')}</h3>${inp('startDate', L('Дастур бошланган сана', 'Дата начала программы'), 'd')}<button class="btn red full mt" onclick="confirmSheet('${L('Барча маълумотлар ўчирилсинми? Аввал захира олинг!', 'Удалить все данные? Сначала сделайте копию!')}','${t('del')}',()=>{localStorage.removeItem(KEY);location.reload()})">${L('Ҳаммасини ўчириш', 'Удалить всё')}</button>
   <div class="xs mut3 center mt">Интизом v1.0 · ${L('Сизнинг интизом ҳамроҳингиз', 'Ваш помощник дисциплины')}</div></div>`;
  return html + `</div>`;
};
function setS(k, v, type) { S.settings[k] = type === 'n' ? num(v) : v; save(); rescheduleSoon(); if (k === 'startDate' || k === 'cigQuitDate') render(); }
function setLang(l) { S.settings.lang = l; save(); render(); rescheduleSoon(); }
function toggleDisabled(id) { const d = S.settings.disabled; const i = d.indexOf(id); if (i >= 0) d.splice(i, 1); else d.push(id); }
function customSheet() {
  sheet(`<h2 class="sh-t">➕ ${L('Ўз одатим', 'Своя привычка')}</h2><div class="row"><div style="width:80px"><label class="f">${L('Белги', 'Иконка')}</label><input id="ci" value="⭐" maxlength="4"></div><div class="sp"><label class="f">${L('Номи', 'Название')}</label><input id="cn"></div></div>
   <div class="row"><div class="sp"><label class="f">${L('Тури', 'Тип')}</label><select id="ct"><option value="check">✓ ${L('Бажардим/йўқ', 'Да/нет')}</option><option value="count">+ ${L('Санаш (мақсад)', 'Счётчик (цель)')}</option></select></div><div class="sp"><label class="f">${t('target')}</label><input id="cg" inputmode="numeric" value="1"></div></div>
   <div class="row"><div class="sp"><label class="f">${L('Кун қисми', 'Время дня')}</label><select id="cc"><option value="morning">${t('morning')}</option><option value="day" selected>${t('dayPart')}</option><option value="evening">${t('evening')}</option></select></div></div>
   <button class="btn full mt" onclick="saveCustom()">${t('save')}</button>`);
}
function saveCustom() { const name = $('#cn').value.trim(); if (!name) return; S.custom.push({ id: 'c' + uid(), custom: true, icon: $('#ci').value || '⭐', name, type: $('#ct').value, target: parseInt($('#cg').value) || 1, cat: $('#cc').value, xp: 15 }); save(); closeSheet(); render(); }
function delCustom(id) { S.custom = S.custom.filter(h => h.id !== id); save(); closeSheet(); render(); }

/* ================= ТАНИШУВ ================= */
PAGES.onboard = () => {
  const s = S.settings;
  return `<div class="page onb"><div class="logo">🦁</div><h1>Интизом</h1><p class="mut">${L('Одатлар, спорт, пул ва характер — битта дастурда. Кичик қадамлар, лекин ҳар куни.', 'Привычки, спорт, деньги и характер — в одном приложении. Маленькие шаги, но каждый день.')}</p>
  <div class="seg mt"><button class="${s.lang === 'uz' ? 'on' : ''}" onclick="S.settings.lang='uz';render()">Ўзбекча</button><button class="${s.lang === 'ru' ? 'on' : ''}" onclick="S.settings.lang='ru';render()">Русский</button></div>
  <label class="f">${L('Исмингиз', 'Ваше имя')}</label><input id="on" value="${esc(s.name)}">
  <label class="f">🚬 ${L('Кунига тахминан неча дона сигарет?', 'Сколько сигарет в день примерно?')}</label><input id="oc" inputmode="numeric" value="${s.cigBaseline}">
  <label class="f">📅 ${L('Неча ҳафтада тўлиқ ташлаймиз?', 'За сколько недель бросаем полностью?')}</label><div class="seg" id="ow">${[3, 4, 6, 8].map(w => `<button class="${w === 6 ? 'on' : ''}" data-w="${w}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${w} ${L('ҳафта', 'нед.')}</button>`).join('')}</div>
  <div class="xs mut mt6">${L('Ҳар куни лимит озгина камаяди. Тавсия: 6 ҳафта. Шифокор билан маслаҳатлашсангиз, яна яхши.', 'Лимит снижается понемногу каждый день. Рекомендуем 6 недель, хорошо бы также посоветоваться с врачом.')}</div>
  <label class="f">❤️ ${L('Нега ўзгармоқчисиз? (кейин ҳам ёзса бўлади)', 'Зачем вы меняетесь? (можно потом)')}</label><textarea id="oy" rows="3">${esc(s.whyText)}</textarea>
  <div class="card mt"><div class="sm">${L('📌 Сизнинг маълумотларингиз киритилди: туриш 07:00, уйқу 00:00, иш 20:30 гача, маош 9 400 000, қарзлар: Қайнона 20 млн, Кредит 10 млн. Ҳаммасини кейин созламаларда ўзгартириш мумкин.', '📌 Ваши данные уже внесены: подъём 07:00, сон 00:00, работа до 20:30, зарплата 9 400 000, долги: тёща 20 млн, кредит 10 млн. Всё можно изменить в настройках.')}</div></div>
  <button class="btn full big mt" onclick="finishOnboard()">🚀 ${L('Бошладик!', 'Начинаем!')}</button></div>`;
};
function finishOnboard() {
  const s = S.settings; s.name = $('#on').value.trim() || s.name; s.cigBaseline = parseInt($('#oc').value) || 15;
  const w = +(document.querySelector('#ow .on') || { dataset: { w: 6 } }).dataset.w; s.cigQuitDate = addDays(s.startDate, w * 7);
  s.whyText = $('#oy').value.trim(); s.onboarded = true; save(); rescheduleSoon(); go('today');
  setTimeout(() => toast(L('🌱 1-кун. Бугун фақат 1-босқич одатлари — пойдевор.', '🌱 День 1. Сегодня только привычки этапа 1 — фундамент.'), 3500), 400);
}
