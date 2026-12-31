import { Capacitor } from '@capacitor/core';
import { LocalNotifications as LN } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Haptics } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { KeepAwake } from '@capacitor-community/keep-awake';
import * as C from './core.js';
import * as H from './chair.js';
import { VARS, LINES } from './data.js';
export const native = Capacitor.isNativePlatform();
const KEY = 'otj2027';
export async function loadState() {
  let raw = null; try { raw = localStorage.getItem(KEY); } catch (e) { }
  if (!raw && native) try { raw = (await Preferences.get({ key: KEY })).value; } catch (e) { }
  try { const o = JSON.parse(raw), f = C.fresh(); return o && o.log ? { ...f, ...o, set: { ...f.set, ...o.set } } : f; } catch (e) { return C.fresh(); }
}
let wt;
export function saveState(S) {
  const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); } catch (e) { }
  if (!native) return; clearTimeout(wt);
  wt = setTimeout(async () => { try { await Preferences.set({ key: KEY, value: j }); await Preferences.set({ key: 'widget', value: JSON.stringify(widget(S)) }); } catch (e) { } }, 250);
}
function widget(S) {
  const n = C.today(), days = {};
  for (let i = 0; i < 45; i++) { const d = C.add(n, i); if (d < S.start || d > C.END) continue; const p = C.plan(S, d); days[d] = [C.TYPES[p.type].n, p.total, C.dayNo(S, d)]; }
  const e = S.log[n]; return { date: n, start: S.start, total: C.totalDays(S), streak: C.streak(S), sum: C.sum(e), done: ['done', 'min', 'rest'].includes(C.status(S, n)), year: C.totalReps(S), goal: S.yearGoal, days };
}
let rt;
export function reschedule(S, delay = 900) { if (!native) return; clearTimeout(rt); rt = setTimeout(() => doSched(S), delay); }
async function perm(ask) { let p = await LN.checkPermissions(); if (p.display !== 'granted' && ask) p = await LN.requestPermissions(); return p.display === 'granted'; }
export async function askPerm() { if (!native) return false; try { return await perm(true); } catch (e) { return false; } }
async function doSched(S) {
  try {
    if (!(await perm(false))) return;
    await LN.createChannel({ id: 'kun', name: 'Кунлик эслатма', importance: 4, vibration: true }); await LN.createChannel({ id: 'dam', name: 'Дам таймери', importance: 4, vibration: true });
    const pend = (await LN.getPending()).notifications.filter(n => n.id < 9000); if (pend.length) await LN.cancel({ notifications: pend.map(n => ({ id: n.id })) });
    if (!S.set.remind || !S.onboarded) return;
    const list = [], now = Date.now(), n = C.today(), at = (d, t) => { const x = C.pd(d), [h, m] = t.split(':').map(Number); x.setHours(h, m, 0, 0); return x; };
    const put = (id, when, title, body) => { if (when.getTime() > now + 5000) list.push({ id, title, body, channelId: 'kun', schedule: { at: when, allowWhileIdle: true } }); };
    for (let i = 0; i < 60; i++) {
      const d = C.add(n, i); if (d < S.start || d > C.END || (d === n && ['done', 'min', 'rest'].includes(C.status(S, d)))) continue;
      const p = C.plan(S, d), k = C.dayNo(S, d);
      put(1000 + i, at(d, S.set.morning), `${k}-кун. ${C.TYPES[p.type].n}`, p.type === 'test' ? 'Бугун бир мартада нечта қила олишингизни ўлчаймиз.' : `${VARS[p.v].n}: ${p.sets.join(', ')} та. Тахминан ${p.min} дақиқа.${H.ctype(S, d) ? ` Кейин стул: ${H.CTYPES[H.ctype(S, d)].n.toLowerCase()}.` : ''}`);
      put(2000 + i, at(d, S.set.evening), 'Бугунги чизиқ ҳали чизилмаган', i ? LINES[k % LINES.length] : 'Девордан 5 та ҳам серияни сақлайди.');
    }
    if (list.length) await LN.schedule({ notifications: list });
  } catch (e) { console.warn('sched', e); }
}
export async function restNotif(ms, body) { if (!native) return; try { if (await perm(false)) await LN.schedule({ notifications: [{ id: 9001, title: 'Дам тугади', body, channelId: 'dam', schedule: { at: new Date(Date.now() + ms), allowWhileIdle: true } }] }); } catch (e) { } }
export async function cancelRest() { if (!native) return; try { await LN.cancel({ notifications: [{ id: 9001 }] }); } catch (e) { } }
export async function testNotif() { if (!native) return 'web'; if (!(await askPerm())) return 'no'; await LN.schedule({ notifications: [{ id: 9002, title: 'Отжимания 2027', body: 'Эслатмалар ишлаяпти.', schedule: { at: new Date(Date.now() + 3000), allowWhileIdle: true } }] }); return 'ok'; }
export const awake = async on => { if (native) try { on ? await KeepAwake.keepAwake() : await KeepAwake.allowSleep(); } catch (e) { } };
export const buzz = async (S, ms = 40) => { if (!S.set.vib) return; if (native) try { await Haptics.vibrate({ duration: ms }); } catch (e) { } else if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { } };
let ac; export function beep(S, f = 880, t = .12, delay = 0) {
  if (!S.set.sound) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + delay; o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(.35, s + .01); g.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t + .02); } catch (e) { }
}
export async function exportFile(S) {
  const name = `otjimaniya-zaxira-${C.today()}.json`, data = JSON.stringify(S);
  if (native) { const r = await Filesystem.writeFile({ path: name, data, directory: 'CACHE', encoding: 'utf8' }); await Share.share({ title: name, files: [r.uri] }); }
  else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); }
}
export async function sharePng(blob, text) {
  if (!native) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'otjimaniya-2027.png'; a.click(); return; }
  const b64 = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
  const r = await Filesystem.writeFile({ path: 'otjimaniya-2027.png', data: b64, directory: 'CACHE' }); await Share.share({ text, files: [r.uri] });
}
export function onBack(fn) { if (native) App.addListener('backButton', () => { if (!fn()) App.exitApp(); }); }
export function onResume(fn) { if (native) App.addListener('resume', fn); document.addEventListener('visibilitychange', () => { if (!document.hidden) fn(); }); }
