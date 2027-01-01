import { Capacitor, registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';
import * as C from './core.js';
export const native = Capacitor.isNativePlatform();
const Gallery = registerPlugin('Gallery'), KEY = 'xat1';
export async function load() { let j = null; try { j = native ? (await Preferences.get({ key: KEY })).value : localStorage.getItem(KEY); } catch (e) { } try { const o = JSON.parse(j), f = C.fresh(); return C.valid(o) ? { ...f, ...o, me: { ...f.me, ...o.me }, set: { ...f.set, ...o.set } } : f; } catch (e) { return C.fresh(); } }
export async function store(S) { const j = JSON.stringify(S); try { if (native) await Preferences.set({ key: KEY, value: j }); else localStorage.setItem(KEY, j); return true; } catch (e) { return false; } }
const b64 = b => new Promise((y, n) => { const r = new FileReader(); r.onload = () => y(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => n(r.error); r.readAsDataURL(b); });
/* Катта файл 3 МБ бўлакларда ёзилади, телефон хотираси тўлмасин */
async function toCache(name, blob) { const N = 3 * 1024 * 1024; let uri; for (let i = 0; i === 0 || i < blob.size; i += N) { const data = await b64(blob.slice(i, i + N)); if (!i) uri = (await Filesystem.writeFile({ path: name, data, directory: 'CACHE' })).uri; else await Filesystem.appendFile({ path: name, data, directory: 'CACHE' }); } return uri; }
export async function keep(name, blob) {
  if (!native) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); return 'Юкланмалар'; }
  const uri = await toCache(name, blob); try { await Gallery.save({ uri, name, mime: blob.type, album: 'Rasmiy xat' }); } finally { Filesystem.deleteFile({ path: name, directory: 'CACHE' }).catch(() => { }); } return 'Юкланмалар';
}
export async function send(name, blob) { if (!native) return keep(name, blob); const uri = await toCache(name, blob); try { await Share.share({ files: [uri] }); } catch (e) { if (!/cancel/i.test(e.message || '')) throw e; } }
export const onBack = f => { if (native) App.addListener('backButton', () => { if (!f()) App.minimizeApp(); }); };
export async function copy(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } }
export const openUrl = u => window.open(u, '_blank');
