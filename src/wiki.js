/* Русча Википедиядан: йил саҳифаси (бутун йил бир марта юкланади) ва «шу кун» рўйхати. */
const M = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const p2 = n => String(n).padStart(2, '0');
export function parseYear(x) {
  const o = {}, a = x.indexOf('== События =='); if (a < 0) return o;
  let s = x.slice(a + 13); const e = s.search(/\n== [^=]/); if (e > 0) s = s.slice(0, e);
  let k = null; const re = new RegExp(`^(\\d{1,2})(?:\\s*[—–-]\\s*\\d{1,2})?\\s+(${M.join('|')})(?:\\s*[—–-]\\s*\\d{1,2}\\s+(?:${M.join('|')}))?(?:\\s*[—–-]\\s*(.*))?$`);
  for (const l0 of s.split('\n')) {
    const l = l0.trim(); if (!l) continue; if (l[0] === '=') { k = null; continue; }
    const m = l.match(re), put = t => { t = t.trim(); if (t.length > 14) (o[k] = o[k] || []).push(t[0].toUpperCase() + t.slice(1)); };
    if (m) { k = p2(M.indexOf(m[2]) + 1) + '-' + p2(m[1]); if (m[3]) { put(m[3]); k = null; } } else if (k && /^\d/.test(l) === false) put(l);
  }
  return o;
}
const get = async u => { const c = new AbortController(), t = setTimeout(() => c.abort(), 25e3); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } };
export async function year(y) { const j = await get(`https://ru.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&titles=${y}&redirects=1&format=json&origin=*`); const o = parseYear(Object.values(j.query.pages)[0].extract || ''); if (!Object.keys(o).length) throw new Error('empty'); return o; }
export async function onDay(m, d) { const j = await get(`https://ru.wikipedia.org/api/rest_v1/feed/onthisday/events/${p2(m)}/${p2(d)}`); return j.events.filter(e => e.text && e.year < 2000).map(e => [e.year, e.text[0].toUpperCase() + e.text.slice(1)]).sort((a, b) => a[0] - b[0]); }
