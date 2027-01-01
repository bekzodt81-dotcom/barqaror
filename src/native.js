import { Capacitor, registerPlugin } from '@capacitor/core';
import { LocalNotifications as LN } from '@capacitor/local-notifications';
import { Preferences } from '@capacitor/preferences';
import { Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';
import * as C from './core.js';
export const native = Capacitor.isNativePlatform();
const Bio = registerPlugin('Bio'), KEY = 'qarz1';
const read = j => { try { const o = JSON.parse(j), f = C.fresh(); return C.valid(o) ? { ...f, ...o, set: { ...f.set, ...o.set } } : null; } catch (e) { return null; } };
/* Асосий нусха Preferences'да, localStorage тезкор кўзгу: қайси бири янгироқ бўлса, ўша олинади */
export async function loadState() {
  let a = null, b = null; try { a = read(localStorage.getItem(KEY)); } catch (e) { }
  if (native) b = read((await Preferences.get({ key: KEY })).value);
  return a && b ? ((a.rev || 0) >= (b.rev || 0) ? a : b) : a || b || C.fresh();
}
let chain = Promise.resolve();
export function saveState(S) {
  S.rev = Date.now(); const j = JSON.stringify(S); let ok = false; try { localStorage.setItem(KEY, j); ok = true; } catch (e) { }
  if (!native) return Promise.resolve(ok);
  return chain = chain.then(() => Preferences.set({ key: KEY, value: j })).then(() => true, () => ok);
}
/* Буюм расмлари IndexedDB'да */
let dbp; const db = () => dbp = dbp || new Promise((y, n) => { const r = indexedDB.open('qarz', 1); r.onupgradeneeded = () => r.result.createObjectStore('ph'); r.onsuccess = () => y(r.result); r.onerror = () => n(r.error); });
const tx = async (m, f) => { const d = await db(); return new Promise((y, n) => { const t = d.transaction('ph', m), q = f(t.objectStore('ph')); t.oncomplete = () => y(q && q.result); t.onerror = () => n(t.error); }); };
export const putPhoto = (id, u) => tx('readwrite', s => s.put(u, id)), getPhoto = id => tx('readonly', s => s.get(id)), delPhoto = id => tx('readwrite', s => s.delete(id));
export async function shrink(file) {
  const u = URL.createObjectURL(file); try {
    const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1400 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85);
  } finally { URL.revokeObjectURL(u); }
}
/* Эслатмалар */
let rt; export function resched(S) { if (!native) return; clearTimeout(rt); rt = setTimeout(() => sched(S).catch(e => console.warn('sched', e)), 700); }
export async function allowed(ask) { if (!native) return true; try { let p = await LN.checkPermissions(); if (p.display !== 'granted' && ask) p = await LN.requestPermissions(); return p.display === 'granted'; } catch (e) { return false; } }
const chan = () => LN.createChannel({ id: 'muddat', name: 'Қайтариш муддатлари', importance: 4, vibration: true });
let busy = null, again = null;
async function sched(S) {
  if (busy) { again = S; return; } busy = true;
  try {
    const q = (await LN.getPending()).notifications.filter(n => n.id < 900000); if (q.length) await LN.cancel({ notifications: q.map(n => ({ id: n.id })) });
    if (!(await allowed(false))) return; await chan();
    const [h, m] = S.set.time.split(':').map(Number), L = C.agenda(S, C.today()).map(g => { const t = C.pd(g.d); t.setHours(h, m, 0, 0); return { id: C.diff('2026-01-01', g.d), title: g.title, body: g.body.split('\n')[0], largeBody: g.body, channelId: 'muddat', schedule: { at: t, allowWhileIdle: true } }; }).filter(n => n.schedule.at > Date.now() + 5000);
    if (L.length) await LN.schedule({ notifications: L });
  } finally { busy = null; if (again) { const s = again; again = null; sched(s); } }
}
export async function testNotif() { if (!native) return 'web'; if (!(await allowed(true))) return 'no'; await chan(); await LN.schedule({ notifications: [{ id: 900001, title: 'Қарз дафтари', body: 'Эслатмалар ишлаяпти.', channelId: 'muddat', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] }); return 'ok'; }
/* Қулф */
export const bioReady = async () => { if (!native) return false; try { return (await Bio.available()).ok; } catch (e) { return false; } };
export const bioAsk = async () => { try { return (await Bio.verify({ title: 'Қарз дафтари', cancel: 'PIN киритиш' })).ok; } catch (e) { return false; } };
export const hide = on => { if (native) Bio.hide({ on }).catch(() => { }); };
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
export const salt = () => hex(crypto.getRandomValues(new Uint8Array(16)));
export async function hash(pin, s) { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(pin), 'PBKDF2', false, ['deriveBits']); return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: e.encode(s), iterations: 120000, hash: 'SHA-256' }, k, 256)); }
/* Файллар */
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s); };
export async function shareFile(name, u8, type) {
  if (native) { const r = await Filesystem.writeFile({ path: name, data: b64(u8), directory: 'CACHE' }); try { await Share.share({ title: name, files: [r.uri] }); } catch (e) { if (!/cancel/i.test(e.message || '')) throw e; return false; } return true; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u8], { type })); a.download = name; a.click(); return true;
}
export async function backup(S) {
  const photos = {}; for (const r of S.recs) if (r.photo) { const u = await getPhoto(r.id); if (u) photos[r.id] = u; }
  return shareFile(`qarz-daftari-zaxira-${C.today()}.json`, new TextEncoder().encode(JSON.stringify({ ...S, set: { ...S.set, pin: null, salt: null, bio: false }, photos })), 'application/json');
}
export const onBack = f => { if (native) App.addListener('backButton', () => { if (!f()) App.minimizeApp(); }); };
export const onState = f => { if (native) App.addListener('appStateChange', s => f(s.isActive)); else document.addEventListener('visibilitychange', () => f(!document.hidden)); };
