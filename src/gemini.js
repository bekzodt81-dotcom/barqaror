/* Google Gemini: калит фойдаланувчининг ўзиники, фақат телефонда туради. */
const API = 'https://generativelanguage.googleapis.com'; export const MODELS = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.5-flash-lite'];
export class GErr extends Error { constructor(k, m) { super(m || k); this.k = k; } }
export const say = e => ({ key: 'Gemini калити нотўғри ёки ўчирилган. Созламадан текширинг.', nokey: 'Аввал Созламада Gemini калитини киритинг.', quota: 'Gemini лимити тугади. Бироздан кейин ёки эртага қайта уриниб кўринг.', net: 'Интернет йўқ ёки узилди. Алоқа бўлганда қайта уриниб кўринг.', busy: 'Gemini ҳозир банд. Бир-икки дақиқадан кейин уриниб кўринг.', block: 'Gemini бу мазмунга жавоб беришни рад этди.', empty: 'Gemini бўш жавоб қайтарди. Қайта уриниб кўринг.', region: 'Gemini бу ҳудуд ёки ҳисоб учун очиқ эмас.', stop: 'Тўхтатилди.' }[e.k] || 'Gemini хатоси: ' + (e.message || '').slice(0, 140));
const nap = ms => new Promise(r => setTimeout(r, ms));
async function call(url, key, init, sig) { let r; try { r = await fetch(url, { ...init, signal: sig, headers: { ...init.headers, 'x-goog-api-key': key } }); } catch (e) { throw new GErr(sig?.aborted ? 'stop' : 'net'); } if (r.ok) return r; let j = {}; try { j = (await r.json()).error || {}; } catch (e) { } const m = j.message || `HTTP ${r.status}`, s = r.status; throw new GErr(s === 401 || s === 403 || /api key/i.test(m) ? 'key' : /location is not supported/i.test(m) ? 'region' : s === 429 ? 'quota' : s === 404 ? 'model' : s >= 500 ? 'busy' : 'bad', m); }
export async function ask({ key, parts, system, schema, signal, max = 65536 }) {
  if (!key) throw new GErr('nokey'); let last;
  for (const model of MODELS) for (let n = 0, form = 0; n < 2;) {
    const g = { maxOutputTokens: max }; if (schema && form === 0) g.responseFormat = { text: { mimeType: 'application/json', schema } }; if (schema && form === 1) Object.assign(g, { responseMimeType: 'application/json', responseSchema: schema });
    try {
      const r = await call(`${API}/v1beta/models/${model}:generateContent`, key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts }], ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}), generationConfig: g }) }, signal), j = await r.json(), c = j.candidates?.[0];
      if (j.promptFeedback?.blockReason || ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'RECITATION'].includes(c?.finishReason)) throw new GErr('block'); const text = (c?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim(); if (!text) throw new GErr('empty');
      return { text, cut: c.finishReason === 'MAX_TOKENS', model, data: schema ? json(text) : null };
    } catch (e) { last = e; if (!(e instanceof GErr)) throw e; if (e.k === 'bad' && schema && form < 2) { form++; continue; } if (e.k === 'busy' || e.k === 'empty') { n++; if (n < 2) await nap(1500); continue; } if (e.k === 'model' || e.k === 'quota') break; throw e; }
  } throw last;
}
export function json(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); try { return JSON.parse(a >= 0 && b > a ? t.slice(a, b + 1) : t); } catch (e) { throw new GErr('empty'); } }
/* 12 МБ дан катта аудио алоҳида юкланади ва ишлатилгач Google'дан ўчирилади */
export async function upload(key, blob, mime, signal) {
  const s = await call(`${API}/upload/v1beta/files`, key, { method: 'POST', headers: { 'X-Goog-Upload-Protocol': 'resumable', 'X-Goog-Upload-Command': 'start', 'X-Goog-Upload-Header-Content-Length': String(blob.size), 'X-Goog-Upload-Header-Content-Type': mime, 'Content-Type': 'application/json' }, body: JSON.stringify({ file: { display_name: 'ovoz' } }) }, signal), u = s.headers.get('x-goog-upload-url'); if (!u) throw new GErr('bad', 'upload url');
  let f = (await (await call(u, key, { method: 'POST', headers: { 'X-Goog-Upload-Offset': '0', 'X-Goog-Upload-Command': 'upload, finalize' }, body: blob }, signal)).json()).file; for (let i = 0; f.state === 'PROCESSING' && i < 60; i++) { await nap(2000); f = await (await call(`${API}/v1beta/${f.name}`, key, {}, signal)).json(); } if (f.state && f.state !== 'ACTIVE') throw new GErr('bad', 'file'); return f;
}
export const drop = (key, f) => call(`${API}/v1beta/${f.name}`, key, { method: 'DELETE' }).catch(() => { });
export const test = key => ask({ key, parts: [{ text: 'Фақат "ҳа" деб жавоб бер.' }], max: 1024 });
