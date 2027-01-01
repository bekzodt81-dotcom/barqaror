/* Ҳисоб-китоб: экранга ва телефонга боғлиқ эмас, ci/core.test.mjs да текширилади. */
export const MN = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
export const MS = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const p2 = n => String(n).padStart(2, '0');
export const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => key(new Date());
export const add = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return key(d); };
/* 31 январь + 1 ой = 28 февраль: ой охиридан ошиб кетмайди */
export const addM = (s, n) => { const d = pd(s), day = d.getDate(), t = new Date(d.getFullYear(), d.getMonth() + n, 1); t.setDate(Math.min(day, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())); return key(t); };
export const diff = (a, b) => Math.round((Date.UTC(...ymd(b)) - Date.UTC(...ymd(a))) / 864e5);
const ymd = s => { const [y, m, d] = s.split('-').map(Number); return [y, m - 1, d]; };
export const fdate = s => { const d = pd(s); return `${d.getDate()} ${MN[d.getMonth()]}${d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear()}`; };
export const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
export const num = n => { const [a, b] = String(r2(n)).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (b ? ',' + b.padEnd(2, '0') : ''); };
export const money = (n, c) => c === 'USD' ? '$' + num(n) : num(n) + '\u00a0сўм';
export const parse = s => { const n = parseFloat(String(s).replace(/[^\d.,]/g, '').replace(',', '.')); return isFinite(n) ? r2(n) : 0; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const fresh = () => ({ v: 1, people: [], recs: [], set: { before: true, day: true, late: true, time: '09:00', pin: null, salt: null, bio: false }, backup: null });

export const item = r => r.what === 'item';
export const paid = r => r2(r.pays.reduce((a, p) => a + p.amount, 0));
export const left = r => item(r) ? (r.closed ? 0 : 1) : Math.max(0, r2(r.amount - paid(r)));
export const isOpen = r => left(r) > 0;
export const closedOn = r => item(r) ? r.closed : r.pays.reduce((a, p) => p.date > a ? p.date : a, '');
/* Тўловлар жадвалнинг энг эски қисмидан бошлаб ёпиб борилади */
export function parts(r) {
  if (!r.plan || !r.plan.length) return [{ due: r.due, amount: r.amount || 0, rest: left(r) }];
  let m = paid(r);
  return r.plan.map(p => { const c = Math.min(m, p.amount); m = r2(m - c); return { due: p.due, amount: p.amount, rest: r2(p.amount - c) }; });
}
export const nextPart = r => isOpen(r) ? parts(r).find(p => p.rest > 0) || null : null;
export const nextDue = r => { const p = nextPart(r); return p ? p.due : null; };
export const lateSum = (r, d) => r2(parts(r).filter(p => p.rest > 0 && p.due && p.due < d).reduce((a, p) => a + p.rest, 0));
export function makePlan(amount, n, first, step, cur) {
  const unit = cur === 'USD' ? (amount / n >= 10 ? 1 : .01) : (amount / n >= 10000 ? 1000 : 1), each = r2(Math.floor(r2(amount / n / unit)) * unit), out = [];
  for (let i = 0; i < n; i++) out.push({ due: step === 'week' ? add(first, 7 * i) : addM(first, i), amount: i === n - 1 ? r2(amount - each * (n - 1)) : each });
  return out;
}
export function group(r, d) { const u = nextDue(r); if (!u) return 'none'; const x = diff(d, u); return x < 0 ? 'late' : x === 0 ? 'today' : x <= 7 ? 'soon' : 'later'; }
export function when(u, d) { if (!u) return 'муддатсиз'; const x = diff(d, u); return x < -1 ? `${-x} кун кечикди` : x === -1 ? '1 кун кечикди' : x === 0 ? 'бугун' : x === 1 ? 'эртага' : x <= 30 ? `${x} кун қолди` : fdate(u); }
export function totals(recs) { const t = { out: { UZS: 0, USD: 0 }, in: { UZS: 0, USD: 0 } }; for (const r of recs) if (!item(r)) t[r.dir][r.cur] = r2(t[r.dir][r.cur] + left(r)); return t; }
export const sum2 = o => [o.UZS ? money(o.UZS, 'UZS') : '', o.USD ? money(o.USD, 'USD') : ''].filter(Boolean);
export const person = (S, id) => S.people.find(p => p.id === id) || { id, name: '?' };
export const same = s => s.trim().replace(/\s+/g, ' ').toLowerCase();
export function personByName(S, name, phone) { let p = S.people.find(x => same(x.name) === same(name)); if (!p) { p = { id: uid(), name: name.trim().replace(/\s+/g, ' '), phone: '' }; S.people.push(p); } if (phone) p.phone = phone; return p; }
export const label = r => item(r) ? r.title : money(left(r), r.cur);

/* Бир кун учун битта хабар: ўша кунги ҳамма эслатма шунда йиғилади */
export function digest(S, d) {
  const L = [];
  for (const r of S.recs) {
    if (r.mute || !isOpen(r)) continue;
    const n = person(S, r.pid).name, who = r.dir === 'out' ? 'сизга қайтаради' : 'сиз қайтарасиз';
    const push = (amt, t, o) => L.push({ o, n, w: item(r) ? r.title : money(amt, r.cur), who, t });
    let late = null;
    for (const p of parts(r)) {
      if (!p.due || p.rest <= 0) continue; const x = diff(d, p.due);
      if (x < 0) late = late || p.due;
      else if (x === 0 && S.set.day) push(p.rest, 'Муддати бугун', 1);
      else if ((x === 1 || x === 3) && S.set.before) push(p.rest, x === 1 ? 'Муддати эртага' : 'Муддатига 3 кун қолди', x + 1);
    }
    if (late && S.set.late) push(lateSum(r, d), `${diff(late, d)} кун кечикди`, 0);
  }
  if (!L.length) return null; L.sort((a, b) => a.o - b.o);
  const row = x => `${x.n}, ${x.w}: ${x.who}. ${x.t}.`;
  if (L.length === 1) return { title: `${L[0].n}: ${L[0].w}`, body: `${L[0].who[0].toUpperCase() + L[0].who.slice(1)}. ${L[0].t}.` };
  return { title: `Қарз дафтари: ${L.length} та эслатма`, body: L.slice(0, 7).map(row).join('\n') + (L.length > 7 ? `\nва яна ${L.length - 7} та` : '') };
}
export function agenda(S, from, max = 250, days = 730) { const out = []; for (let i = 0; i < days && out.length < max; i++) { const d = add(from, i), g = digest(S, d); if (g) out.push({ d, ...g }); } return out; }
export function valid(o) { return !!(o && o.v === 1 && Array.isArray(o.people) && Array.isArray(o.recs) && o.recs.every(r => r.id && r.pid && Array.isArray(r.pays) && ['in', 'out'].includes(r.dir) && (r.what === 'item' || typeof r.amount === 'number'))); }
