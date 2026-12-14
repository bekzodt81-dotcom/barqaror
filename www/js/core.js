/* Интизом — ҳолат, саналар, ҳисоб-китоб */
'use strict';
const KEY = 'intizom_v1';
let S;

/* ---------- тил ---------- */
const T = {
  uz: {
    today: 'Бугун', day: 'Кун', sport: 'Спорт', money: 'Пул', growth: 'Ўсиш', stats: 'Статистика', settings: 'Созламалар',
    hello: 'Салом', progress: 'Бугунги натижа', streak: 'Яхши кунлар серияси', days: 'кун', level: 'Даража', xp: 'XP',
    morning: 'Эрталаб', dayPart: 'Кун давомида', evening: 'Кечқурун', save: 'Сақлаш', cancel: 'Бекор', del: 'Ўчириш', close: 'Ёпиш',
    add: 'Қўшиш', done: 'Бажарилди', why: 'Нега муҳим', how: 'Қандай қилиш', limit: 'Лимит', target: 'Мақсад',
    sos: 'SOS', quote: 'Кун ҳикмати', comeback: 'Кеча оғир кун бўлди — бу нормал ҳол.', comeback2: 'Асосий қоида: икки марта кетма-кет ўтказиб юборманг. Бугун фақат 3 та асосийсини қилинг — шунинг ўзи ғалаба.',
    nowBlock: 'Ҳозир режа бўйича', todayWorkout: 'Бугунги машғулот', restDay: 'Бугун дам олиш куни', restDay2: '20 дақ. сайр ёки чўзилиш — ҳам «Машғулот» ҳисобланади.', start: 'Бошлаш', markRest: 'Сайр/чўзилиш қилдим',
    spentToday: 'Бугун сарфланди', enterSpent: 'Бугун қанча сарфладингиз?', sum: 'сўм', perDay: 'кунлик лимит',
    phaseLocked: 'Кейинги босқичда очилади', unlockIn: 'гача', week: 'ҳафта',
  },
  ru: {
    today: 'Сегодня', day: 'День', sport: 'Спорт', money: 'Деньги', growth: 'Рост', stats: 'Статистика', settings: 'Настройки',
    hello: 'Привет', progress: 'Результат дня', streak: 'Серия хороших дней', days: 'дн.', level: 'Уровень', xp: 'XP',
    morning: 'Утро', dayPart: 'В течение дня', evening: 'Вечер', save: 'Сохранить', cancel: 'Отмена', del: 'Удалить', close: 'Закрыть',
    add: 'Добавить', done: 'Выполнено', why: 'Почему это важно', how: 'Как делать', limit: 'Лимит', target: 'Цель',
    sos: 'SOS', quote: 'Мысль дня', comeback: 'Вчера был тяжёлый день — это нормально.', comeback2: 'Главное правило: не пропускать дважды подряд. Сегодня сделайте только 3 основные привычки — это уже победа.',
    nowBlock: 'Сейчас по плану', todayWorkout: 'Тренировка сегодня', restDay: 'Сегодня день отдыха', restDay2: '20 минут прогулки или растяжки тоже засчитываются как «Тренировка».', start: 'Начать', markRest: 'Прогулка/растяжка — сделал',
    spentToday: 'Потрачено сегодня', enterSpent: 'Сколько потратили сегодня?', sum: 'сум', perDay: 'дневной лимит',
    phaseLocked: 'Откроется на следующем этапе', unlockIn: 'до', week: 'неделя',
  }
};
const lang = () => (S && S.settings.lang) || 'uz';
const t = k => (T[lang()] && T[lang()][k]) || T.uz[k] || k;
const tr = o => o == null ? '' : (typeof o === 'string' ? o : (o[lang()] || o.uz || ''));
const L = (uz, ru) => lang() === 'ru' ? ru : uz;

/* ---------- саналар ---------- */
const pad = n => String(n).padStart(2, '0');
const dstr = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => dstr(new Date());
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return dstr(d); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const MONTHS = { uz: ['январ', 'феврал', 'март', 'апрел', 'май', 'июн', 'июл', 'август', 'сентябр', 'октябр', 'ноябр', 'декабр'], ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'] };
const WD = { uz: ['Якшанба', 'Душанба', 'Сешанба', 'Чоршанба', 'Пайшанба', 'Жума', 'Шанба'], ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'] };
const WDS = { uz: ['Як', 'Ду', 'Се', 'Чо', 'Па', 'Жу', 'Ша'], ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] };
const fmtDate = s => { const d = parseD(s); return `${d.getDate()} ${MONTHS[lang()][d.getMonth()]}`; };
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const fmtNum = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const money = n => fmtNum(n) + ' ' + t('sum');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- ҳолат ---------- */
function freshState() {
  const td = todayStr();
  return {
    v: 1,
    settings: {
      lang: 'uz', name: 'Бекзод', theme: 'dark', onboarded: false, startDate: td, unlockAll: false, spiritOn: false,
      whyText: '', whyPhoto: '', disabled: [],
      cigBaseline: 15, cigPackPrice: 20000, cigQuitDate: addDays(td, 42), sodaPrice: 8000,
      salary: 9400000, fixedCosts: 3500000, debtPay: 2500000, saving: 500000, dailyLimitManual: 0, sendQuitMoneyToDebt: true,
      wake: '07:00', sleep: '00:00', workEnd: '20:30', workoutTime: '21:45', parentsTime: '13:00',
      notif: { on: true, morning: true, parents: true, water: true, danger: true, workout: true, read: true, evening: true, sleep: true, weekly: true },
      lastBackup: '', skillOffset: 0,
    },
    log: {}, workouts: [], books: [], journal: [],
    debts: [
      { id: 'd1', name: 'Қайнона', total: 20000000, payments: [], closed: false },
      { id: 'd2', name: 'Кредит (банк)', total: 10000000, payments: [], closed: false },
    ],
    schedule: null, badges: {}, lastSmoke: 0, custom: [],
  };
}
function load() {
  try { const raw = localStorage.getItem(KEY); S = raw ? JSON.parse(raw) : freshState(); } catch (e) { S = freshState(); }
  const f = freshState();
  for (const k in f) if (S[k] === undefined) S[k] = f[k];
  for (const k in f.settings) if (S.settings[k] === undefined) S.settings[k] = f.settings[k];
  for (const k in f.settings.notif) if (S.settings.notif[k] === undefined) S.settings.notif[k] = f.settings.notif[k];
}
let _saveHook = null;
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { console.error(e); } if (_saveHook) _saveHook(); }
function dayLog(d) { d = d || todayStr(); if (!S.log[d]) S.log[d] = { h: {} }; return S.log[d]; }

/* ---------- одатлар ---------- */
const allHabits = () => [...HABITS, ...S.custom];
const habit = id => allHabits().find(h => h.id === id);
const dayNum = d => diffDays(S.settings.startDate, d || todayStr()) + 1;
function phaseOf(d) { const n = dayNum(d); return n >= 29 ? 3 : n >= 15 ? 2 : 1; }
function habitActive(h, d) {
  if (S.settings.disabled.includes(h.id)) return false;
  if (h.optional && !S.settings.spiritOn) return false;
  if (h.custom) return true;
  return S.settings.unlockAll || (h.phase || 1) <= phaseOf(d);
}
const activeHabits = d => allHabits().filter(h => habitActive(h, d));

function cigLimit(d) {
  const s = S.settings, start = s.startDate, q = s.cigQuitDate;
  if (!q || d >= q) return 0;
  const total = Math.max(1, diffDays(start, q)), passed = Math.max(0, diffDays(start, d));
  return Math.max(0, Math.round(s.cigBaseline * (1 - passed / total)));
}
function habitLimit(h, d) {
  if (h.quit === 'cig') return cigLimit(d);
  if (h.quit === 'soda') return dayNum(d) <= 28 ? 1 : 0;
  return h.limit || 0;
}
function dailyLimit() {
  const s = S.settings;
  if (s.dailyLimitManual > 0) return s.dailyLimitManual;
  return Math.max(0, Math.round((s.salary - s.fixedCosts - s.debtPay - s.saving) / 30 / 1000) * 1000);
}
function hval(id, d) {
  const L0 = S.log[d]; if (!L0) return undefined;
  const h = habit(id);
  if (h && h.auto === 'workout') return S.workouts.some(w => w.date === d) || !!L0.h.workout;
  if (h && h.auto === 'morning') return !!L0.morning;
  if (h && h.auto === 'evening') return !!L0.evening;
  if (h && h.type === 'money') return L0.spent;
  return L0.h[id];
}
function hdone(h, d) {
  const v = hval(h.id, d);
  switch (h.type) {
    case 'check': case 'auto': return !!v;
    case 'count': return (v || 0) >= (h.target || 1);
    case 'limit': return (v || 0) <= habitLimit(h, d);
    case 'money': return v != null && v !== '' && v <= dailyLimit();
  }
  return false;
}
function dayScore(d) {
  if (!S.log[d]) return null;
  const hs = activeHabits(d); if (!hs.length) return 0;
  return Math.round(hs.filter(h => hdone(h, d)).length / hs.length * 100);
}
function goodStreak() {
  const td = todayStr(); let n = 0;
  if ((dayScore(td) || 0) >= 70) n++;
  let d = addDays(td, -1);
  while (d >= S.settings.startDate) { const sc = dayScore(d); if (sc == null || sc < 70) break; n++; d = addDays(d, -1); }
  return n;
}
function habitStreak(h) {
  const td = todayStr(); let n = 0;
  if (S.log[td] && hdone(h, td)) n++;
  let d = addDays(td, -1);
  while (d >= S.settings.startDate && S.log[d] && habitActive(h, d) && hdone(h, d)) { n++; d = addDays(d, -1); }
  return n;
}
function bestStreak(fn) {
  let best = 0, cur = 0;
  for (let d = S.settings.startDate; d <= todayStr(); d = addDays(d, 1)) { if (fn(d)) { cur++; best = Math.max(best, cur); } else cur = 0; }
  return best;
}
function needComeback() {
  const y = addDays(todayStr(), -1);
  if (y < S.settings.startDate) return false;
  const sc = dayScore(y); return sc == null || sc < 50;
}

/* ---------- сигарет, пул ---------- */
function smokeFreeDays() {
  let n = 0, d = addDays(todayStr(), -1);
  while (d >= S.settings.startDate && S.log[d] && (S.log[d].h.cig || 0) === 0) { n++; d = addDays(d, -1); }
  return n;
}
function streakZero(id) {
  let n = 0, d = addDays(todayStr(), -1);
  while (d >= S.settings.startDate && S.log[d] && (S.log[d].h[id] || 0) === 0) { n++; d = addDays(d, -1); }
  return n;
}
function savedMoney() {
  const s = S.settings, per = s.cigPackPrice / 20; let cig = 0, soda = 0, cigs = 0;
  for (const d in S.log) {
    if (d < s.startDate || d > todayStr()) continue;
    const c = S.log[d].h.cig || 0; cig += Math.max(0, s.cigBaseline - c) * per; cigs += Math.max(0, s.cigBaseline - c);
    const so = S.log[d].h.soda || 0; soda += Math.max(0, 1 - so) * s.sodaPrice;
  }
  return { cig, soda, total: cig + soda, cigs };
}
const debtPaid = d => d.payments.reduce((a, p) => a + p.amount, 0);
const debtLeft = d => Math.max(0, d.total - debtPaid(d));
function debtPlan(extraMonthly) {
  const s = S.settings; let M = s.debtPay + (extraMonthly || 0);
  const list = S.debts.filter(d => !d.closed && debtLeft(d) > 0).map(d => ({ id: d.id, name: d.name, left: debtLeft(d) })).sort((a, b) => a.left - b.left);
  if (!list.length || M <= 0) return { months: list.length ? Infinity : 0, order: list.map(x => ({ ...x, month: Infinity })) };
  let m = 0; const out = [];
  while (list.some(x => x.left > 0) && m < 600) {
    m++; let pay = M;
    for (const x of list) { if (x.left <= 0) continue; const p = Math.min(pay, x.left); x.left -= p; pay -= p; if (x.left <= 0 && !x.month) x.month = m; if (pay <= 0) break; }
  }
  for (const x of list) out.push({ id: x.id, name: x.name, month: x.month || Infinity });
  return { months: m, order: out };
}
function monthLabel(n) { const d = new Date(); d.setMonth(d.getMonth() + n); return `${MONTHS[lang()][d.getMonth()]} ${d.getFullYear()}`; }

/* ---------- спорт ---------- */
const progWeek = () => Math.min(12, Math.floor((dayNum() - 1) / 7) + 1);
const blockOf = w => BLOCKS.find(b => w >= b.w[0] && w <= b.w[1]) || BLOCKS[2];
function todayWorkoutDay(d) { const wd = parseD(d || todayStr()).getDay(); return WEEK_PLAN[wd] || null; }
function lastSets(ex) { for (let i = S.workouts.length - 1; i >= 0; i--) { const w = S.workouts[i]; if (w.sets && w.sets[ex] && w.sets[ex].length) return w.sets[ex]; } return null; }
function bestSet(ex) { let b = null; for (const w of S.workouts) for (const s of (w.sets && w.sets[ex]) || []) { const v = (s.w || 1) * (s.r || 0); if (!b || v > (b.w || 1) * b.r) b = s; } return b; }

/* ---------- XP ва даража ---------- */
function totalXP() {
  let xp = 0;
  for (const d in S.log) { if (d < S.settings.startDate) continue; for (const h of activeHabits(d)) if (hdone(h, d)) xp += h.xp || 10; const c = S.log[d].cravings || []; xp += c.filter(x => x.won).length * 15; }
  xp += S.workouts.length * 20 + S.books.filter(b => b.done).length * 100 + Object.keys(S.badges).length * 50;
  return xp;
}
function levelInfo() {
  const xp = totalXP(); let l = 1; while (100 * l * (l + 1) / 2 <= xp) l++;
  const prev = 100 * (l - 1) * l / 2, next = 100 * l * (l + 1) / 2;
  const title = [...LEVEL_TITLES].reverse().find(x => l >= x.l);
  return { xp, l, pct: (xp - prev) / (next - prev) * 100, toNext: next - xp, title: tr(title) };
}

/* ---------- нишонлар ---------- */
function checkBadges() {
  const got = []; const give = id => { if (!S.badges[id]) { S.badges[id] = todayStr(); got.push(id); } };
  const td = todayStr(), y = addDays(td, -1);
  if (Object.keys(S.log).some(d => d < td && d >= S.settings.startDate)) give('first');
  const best = bestStreak(d => (dayScore(d) || 0) >= 70);
  if (best >= 3) give('good3'); if (best >= 7) give('good7'); if (best >= 21) give('good21'); if (best >= 66) give('good66');
  if (S.workouts.length >= 10) give('wo10'); if (S.workouts.length >= 50) give('wo50');
  const sf = smokeFreeDays(); if (sf >= 1) give('nosmoke1'); if (sf >= 7) give('nosmoke7'); if (sf >= 30) give('nosmoke30');
  if (streakZero('soda') >= 14 && dayNum() > 14) give('nosoda14');
  if (bestStreak(d => S.log[d] && S.log[d].h.parents) >= 30) give('parents30');
  const bd = S.books.filter(b => b.done).length; if (bd >= 1) give('book1'); if (bd >= 5) give('book5');
  const won = Object.values(S.log).reduce((a, l) => a + (l.cravings || []).filter(c => c.won).length, 0); if (won >= 10) give('sos10');
  if (S.debts.some(d => d.total > 0 && debtLeft(d) === 0)) give('debt1');
  if (S.debts.length && S.debts.every(d => debtLeft(d) === 0)) give('debtfree');
  if (Object.values(S.log).filter(l => l.evening).length >= 30) give('journal30');
  if (levelInfo().l >= 10) give('lvl10');
  if (got.length) save();
  return got;
}

function quoteOfDay() { const n = Math.floor(parseD(todayStr()) / 864e5); return QUOTES[n % QUOTES.length]; }
function skillOfWeek() { const w = Math.floor((dayNum() - 1) / 7) + (S.settings.skillOffset || 0); return SKILLS[((w % SKILLS.length) + SKILLS.length) % SKILLS.length]; }
function schedule() { return S.schedule || DEFAULT_SCHEDULE.map(([tm, o]) => [tm, tr(o)]); }
function currentBlock() {
  const sc = schedule(), now = nowHM(); let cur = null, next = null;
  for (let i = 0; i < sc.length; i++) { const tm = sc[i][0] === '00:00' ? '24:00' : sc[i][0]; if (tm <= now) cur = i; else if (next == null) next = i; }
  return { cur: cur == null ? sc.length - 1 : cur, next };
}
