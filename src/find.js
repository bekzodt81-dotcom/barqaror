/* Гуруҳлаш: айнан бир хил (SHA-256), ўхшаш (dHash ≤ 6 фарқ ва 10 дақиқа ичида), скриншот, катта видео */
export const ham = (a, b) => { let n = 0; for (let i = 0; i < 64; i++) if (a[i] !== b[i]) n++; return n; };
export const sameSize = L => { const m = {}; L.forEach(x => (m[x.s] = m[x.s] || []).push(x)); return Object.values(m).filter(g => g.length > 1).flat(); };
/* сақлаб қолинадигани: энг эскиси, асл нусха кўпинча шу; номида (1), copy бўлмагани афзал */
const keep = g => [...g].sort((a, b) => /\(\d+\)|copy|копия/i.test(a.n) - /\(\d+\)|copy|копия/i.test(b.n) || a.d - b.d);
export const dupes = L => { const m = {}; L.forEach(x => { if (x.h) (m[x.h + x.s] = m[x.h + x.s] || []).push(x); }); return Object.values(m).filter(g => g.length > 1).map(keep); };
export const alike = (L, used) => { const P = L.filter(x => !x.v && x.p && !used.has(x.u) && x.p.includes('1') && x.p.includes('0')).sort((a, b) => a.d - b.d), o = []; let g = []; for (const x of P) { if (g.length && x.d - g.at(-1).d < 6e5 && ham(g[0].p, x.p) <= 6) g.push(x); else { if (g.length > 1) o.push(g); g = [x]; } } if (g.length > 1) o.push(g); return o.map(k => [...k].sort((a, b) => b.s - a.s)); };
export const shots = (L, t) => L.filter(x => !x.v && /screenshot|скриншот|screen_shot/i.test(x.b + ' ' + x.n) && t - x.d > 30 * 864e5);
export const big = L => L.filter(x => x.v && x.s > 50 * 1048576).sort((a, b) => b.s - a.s);
export const mb = b => b >= 1073741824 ? (b / 1073741824).toFixed(1).replace('.', ',') + ' ГБ' : b >= 1048576 ? Math.round(b / 1048576) + ' МБ' : Math.max(1, Math.round(b / 1024)) + ' КБ';
