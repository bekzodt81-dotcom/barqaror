/* Телефон имкониятлари: эслатмалар, захира, бошқа иловаларни очиш, виджет */
'use strict';
const Cap = window.Capacitor;
const isNative = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const plug = n => isNative ? (Cap.Plugins[n] || (Cap.registerPlugin && Cap.registerPlugin(n))) : null;

/* ---------- эслатмалар ---------- */
let _rs = null;
function rescheduleSoon() { clearTimeout(_rs); _rs = setTimeout(scheduleNotifications, 800); }
async function ensurePerm(LN) {
  const p = await LN.checkPermissions();
  if (p.display !== 'granted') { const r = await LN.requestPermissions(); if (r.display !== 'granted') return false; }
  try { await LN.createChannel({ id: 'intizom', name: 'Интизом', importance: 4, vibration: true }); } catch (e) { }
  return true;
}
async function scheduleNotifications() {
  const LN = plug('LocalNotifications'); if (!LN) return;
  try {
    if (!(await ensurePerm(LN))) return;
    const pend = await LN.getPending();
    if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map(n => ({ id: n.id })) });
    const s = S.settings, n = s.notif; if (!n.on) return;
    const list = []; let id = 1;
    const at = (tm, title, body) => { const [h, m] = tm.split(':').map(Number); list.push({ id: id++, title, body, channelId: 'intizom', schedule: { on: { hour: h, minute: m }, repeats: true, allowWhileIdle: true } }); };
    if (n.morning) at(s.wake || '07:00', L('🌅 Хайрли тонг, ', '🌅 Доброе утро, ') + s.name + '!', L('1 стакан сув ичинг ва 3 асосий ишни ёзинг. Эрталабни ютган — кунни ютади.', 'Выпейте стакан воды и запишите 3 главных дела. Кто победил утро — побеждает день.'));
    if (n.parents) at(s.parentsTime || '13:00', L('📞 Ота-онангиздан хабар олдингизми?', '📞 Вы звонили родителям?'), L('3 дақиқалик қўнғироқ — улар учун бутун кунлик қувонч.', 'Три минуты звонка — радость для них на весь день.'));
    if (n.water) { at('10:00', '💧 ' + L('Сув вақти', 'Время воды'), L('Бир стакан сув ичинг ва «+» босинг.', 'Выпейте стакан воды и нажмите «+».')); at('15:00', '💧 ' + L('Сув вақти', 'Время воды'), L('Чарчоқ кўпинча сувсизликдан.', 'Усталость часто от обезвоживания.')); at('18:00', '💧 ' + L('Сув', 'Вода'), L('Яна бир стакан — мақсадга яқинлашинг.', 'Ещё стакан — ближе к цели.')); }
    if (n.danger) {
      at('13:40', L('⚠️ Тушликдан кейин', '⚠️ После обеда'), L('Сигарет ёки газли ичимлик истаги келса — SOS тугмаси. 5 дақиқа кутинг.', 'Если тянет к сигарете или газировке — кнопка SOS. Подождите 5 минут.'));
      const [wh, wm] = (s.workEnd || '20:30').split(':').map(Number); const t2 = `${pad(wh)}:${pad(Math.min(59, wm + 5))}`;
      at(t2, L('⚠️ Иш тугади — хавфли пайт', '⚠️ Работа закончилась — опасный момент'), L('Сигарет ўрнига: уйгача пиёда, сув, оилага қўнғироқ. Бугунги лимитингизни эсланг.', 'Вместо сигареты: пешком домой, вода, звонок семье. Помните о дневном лимите.'));
    }
    if (n.workout) at(s.workoutTime || '21:45', '💪 ' + L('Машғулот вақти', 'Время тренировки'), L('Атлет бўлиш — бугунги 45 дақиқадан бошланади. Кийиминг тайёрми?', 'Атлет начинается с сегодняшних 45 минут. Форма готова?'));
    if (n.read) at('22:45', '📖 ' + L('Китоб вақти', 'Время чтения'), L('Телефонни қўйиб, 10 бет ўқинг.', 'Отложите телефон и прочитайте 10 страниц.'));
    if (n.evening) at('23:15', '🌙 ' + L('Кечки ҳисобот', 'Вечерний отчёт'), L('3 дақиқа: кунга баҳо, 3 миннатдорлик, бугунги харажат.', '3 минуты: оценка дня, 3 благодарности, расходы.'));
    if (n.sleep) at('23:40', '😴 ' + L('Уйқуга тайёрланиш', 'Готовимся ко сну'), L('Экранни ўчиринг. Эртанги иродангиз бугунги уйқудан бошланади.', 'Выключите экран. Завтрашняя воля начинается с сегодняшнего сна.'));
    if (n.weekly) list.push({ id: id++, title: '📊 ' + L('Ҳафта якуни', 'Итоги недели'), body: L('Статистикани кўриб чиқинг: қайси кун қийин бўлди? Келгуси ҳафтага битта яхшилаш.', 'Посмотрите статистику: какой день был трудным? Одно улучшение на следующую неделю.'), channelId: 'intizom', schedule: { on: { weekday: 1, hour: 20, minute: 0 }, repeats: true, allowWhileIdle: true } });
    liveNotifs((at, title, body) => { if (at > Date.now() + 5000) list.push({ id: id++, title, body, channelId: 'intizom', schedule: { at: new Date(at), allowWhileIdle: true } }); });
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) { console.warn('notif', e); }
}
async function testNotif() {
  const LN = plug('LocalNotifications'); if (!LN) return toast(L('Эслатмалар фақат телефонда ишлайди', 'Уведомления работают только на телефоне'));
  if (!(await ensurePerm(LN))) return toast(L('Эслатмаларга рухсат берилмади', 'Нет разрешения на уведомления'));
  await LN.schedule({ notifications: [{ id: 999, title: '🦁 Интизом', body: L('Эслатмалар ишлаяпти! 💪', 'Уведомления работают! 💪'), channelId: 'intizom', schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true } }] });
  toast(L('3 сониядан кейин келади', 'Придёт через 3 секунды'));
}

/* ---------- бошқа иловалар ---------- */
async function openUrl(url) {
  const AL = plug('AppLauncher');
  if (AL) { try { const r = await AL.openUrl({ url }); if (r && r.completed === false) throw 0; return true; } catch (e) { } }
  window.open(url, '_blank'); return true;
}
async function openBarqaror() {
  const AL = plug('AppLauncher');
  if (AL) { try { const r = await AL.openUrl({ url: 'uz.barqaror.app' }); if (r && r.completed) return; } catch (e) { } toast(L('Barqaror иловаси топилмади. Аввал уни ўрнатинг.', 'Приложение Barqaror не найдено. Сначала установите его.')); return; }
  toast(L('Barqaror телефонда очилади', 'Barqaror открывается на телефоне'));
}

/* ---------- захира ---------- */
async function exportBackup() {
  const data = JSON.stringify(S), name = `intizom-zaxira-${todayStr()}.json`;
  S.settings.lastBackup = todayStr(); save();
  if (isNative) {
    try { const FS = plug('Filesystem'), SH = plug('Share'); const r = await FS.writeFile({ path: name, data, directory: 'CACHE', encoding: 'utf8' }); await SH.share({ title: 'Интизом', files: [r.uri], dialogTitle: L('Қаерга сақлаймиз? (Telegram, Drive)', 'Куда сохранить? (Telegram, Drive)') }); } catch (e) { if (!String(e).includes('cancel')) toast('Error: ' + (e.message || e)); }
  } else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  render();
}
function importBackup(file) {
  if (!file) return; const r = new FileReader();
  r.onload = () => { try { const d = JSON.parse(r.result); if (!d || !d.settings || !d.log) throw 0; localStorage.setItem(KEY, JSON.stringify(d)); load(); toast(L('✅ Тикланди', '✅ Восстановлено')); rescheduleSoon(); go('today'); } catch (e) { toast(L('Файл нотўғри', 'Неверный файл')); } };
  r.readAsText(file);
}

/* ---------- виджет учун маълумот ---------- */
let _wt = null;
function updateWidget() {
  clearTimeout(_wt); _wt = setTimeout(async () => {
    const P = plug('Preferences'); if (!P || !S.settings.onboarded) return;
    try {
      const td = todayStr(), hs = activeHabits(td), done = hs.filter(h => hdone(h, td)).length, cig = habit('cig');
      const l1 = `🔥 ${goodStreak()} · ${dayScore(td) || 0}% · ${done}/${hs.length}`;
      const nxt = hs.find(h => !hdone(h, td) && h.type !== 'limit');
      const l2 = nxt ? `${L('Кейинги', 'Далее')}: ${nxt.icon} ${tr(nxt.name)}` : L('✅ Бугун ҳаммаси бажарилди!', '✅ Сегодня всё выполнено!');
      const l3 = habitActive(cig, td) ? `🚬 ${hval('cig', td) || 0}/${cigLimit(td)}  💵 ${S.log[td] && S.log[td].spent != null ? fmtNum(S.log[td].spent) : '—'}/${fmtNum(dailyLimit())}` : tr(quoteOfDay());
      await P.set({ key: 'widget', value: JSON.stringify({ l1, l2, l3, d: td }) });
    } catch (e) { }
  }, 600);
}
