/* Овозлар ntfy.sh орқали йиғилади: рўйхатсиз, исмсиз. Хабарлар у ерда 12 соат туради,
   шунинг учун якуний ҳисоб алоҳида каналга қайта ёзилади. Ўз сервери бўлса, фақат шу файл алмашади. */
const B = 'https://ntfy.sh/', req = async (u, o) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15e3); try { const r = await fetch(u, { ...o, signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.text(); } finally { clearTimeout(t); } };
const ch = (g, d) => `shahar-ovozi-v1-${g}-${d}`;
export const parse = t => t.split('\n').map(l => { try { const j = JSON.parse(l); return j.event === 'message' ? { t: j.time, m: JSON.parse(j.message) } : null; } catch (e) { return null; } }).filter(Boolean);
export const count = (L, n) => { const u = {}; L.forEach(x => { const m = x.m; if (m && typeof m.u === 'string' && m.u.length < 20 && Number.isInteger(m.a) && m.a >= 0 && m.a < n) u[m.u] = m.a; }); const c = Array(n).fill(0); Object.values(u).forEach(a => c[a]++); return c; };
const sum = c => c.reduce((a, b) => a + b, 0);
export const vote = (g, d, u, a) => req(B + ch(g, d), { method: 'POST', body: JSON.stringify({ u, a }) });
export const live = async (g, d, n) => count(parse(await req(`${B}${ch(g, d)}/json?poll=1&since=all`)), n);
export async function result(g, d, n) {
  const [a, b] = await Promise.all([live(g, d, n), req(`${B}${ch(g, d)}-n/json?poll=1&since=all`).then(parse)]); let best = a, old = 0, fresh = 0;
  b.forEach(x => { const c = x.m && x.m.c; if (Array.isArray(c) && c.length === n && c.every(k => Number.isInteger(k) && k >= 0 && k < 1e6) && sum(c) >= sum(best)) { best = c; } if (Array.isArray(c)) { old = Math.max(old, sum(c)); fresh = Math.max(fresh, x.t); } });
  if (sum(best) > old || (sum(best) && Date.now() / 1e3 - fresh > 6 * 3600)) req(`${B}${ch(g, d)}-n`, { method: 'POST', body: JSON.stringify({ c: best }) }).catch(() => { });
  return best;
}
