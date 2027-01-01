/* PDF (A4 саҳифалар) ва Excel: ташқи хизматсиз, телефоннинг ўзида. */
import { zipSync, strToU8 } from 'fflate';
import * as C from './core.js';
const DIR = { out: 'Мен берганман', in: 'Мен олганман' };
const stat = (r, d) => !C.isOpen(r) ? 'Қайтарилган' : C.group(r, d) === 'late' ? 'Кечиккан' : C.group(r, d) === 'none' ? 'Муддатсиз' : 'Очиқ';
const order = (S, recs) => [...recs].sort((a, b) => (C.isOpen(b) - C.isOpen(a)) || C.person(S, a.pid).name.localeCompare(C.person(S, b.pid).name, 'ru') || a.date.localeCompare(b.date));
export function pages(S, recs, title) {
  const W = 1240, H = 1754, K = 2, M = 80, d = C.today(), out = []; let c, x, y, n = 0;
  const F = (s, w = 400) => x.font = `${w} ${s}px "Commissioner Variable", sans-serif`;
  const T = (s, X, Y, o = {}) => { F(o.s || 21, o.w); x.fillStyle = o.c || '#1d2a44'; x.textAlign = o.a || 'left'; s = String(s); if (o.m) while (s.length > 1 && x.measureText(s).width > o.m) s = s.slice(0, -2) + '…'; x.fillText(s, X, Y); };
  const col = [M, 330, 530, 720, 900, 1020], head = ['Ким', 'Нима', 'Миқдор', 'Қолди', 'Берилган', 'Муддат'];
  const page = () => { c = document.createElement('canvas'); c.width = W * K; c.height = H * K; x = c.getContext('2d'); x.scale(K, K); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); out.push(c); n++; T(`${n}-бет`, W - M, H - 50, { a: 'right', s: 18, c: '#66728a' }); T('Қарз дафтари', M, H - 50, { s: 18, c: '#66728a' }); y = 110; };
  const line = (Y, col = '#c9d6e6', w = 1) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(M, Y); x.lineTo(W - M, Y); x.stroke(); };
  const th = () => { head.forEach((h, i) => T(h, col[i], y, { s: 18, w: 600, c: '#66728a' })); line(y + 14, '#1d2a44', 1.5); y += 48; };
  page(); T(title, M, y, { s: 42, w: 700, m: W - 2 * M }); y += 42; T(`${C.fdate(d)} ${d.slice(0, 4) === String(new Date().getFullYear()) ? d.slice(0, 4) : ''} ҳолатига`, M, y, { s: 21, c: '#66728a' }); y += 62;
  for (const [k, ttl] of [['qarz', 'Қарз'], ['omonat', 'Омонат']]) { const t = C.totals(recs.filter(r => r.kind === k)); for (const [dir, l, cl] of [['out', `${ttl}: менга қайтаришади`, '#2346b8'], ['in', `${ttl}: мен қайтараман`, '#c4283a']]) { const s = C.sum2(t[dir]); if (!s.length) continue; T(l, M, y, { s: 23 }); T(s.join('   '), W - M, y, { s: 25, w: 700, c: cl, a: 'right' }); y += 42; } }
  for (const dir of ['out', 'in']) {
    const L = order(S, recs.filter(r => r.dir === dir)); if (!L.length) continue;
    if (y > H - 300) page(); y += 40; T(DIR[dir], M, y, { s: 28, w: 700, c: dir === 'out' ? '#2346b8' : '#c4283a' }); y += 46; th();
    for (const r of L) {
      if (y > H - 130) { page(); th(); } const it = C.item(r), s = stat(r, d), u = C.nextDue(r), off = C.isOpen(r) ? '#1d2a44' : '#66728a';
      T(C.person(S, r.pid).name, col[0], y, { w: 600, m: 235, c: off }); T(r.kind === 'omonat' ? 'Омонат' : 'Қарз', col[1], y, { m: 185, c: off });
      T(it ? r.title : C.money(r.amount, r.cur), col[2], y, { m: it ? 360 : 180, c: off }); if (!it) T(C.money(C.left(r), r.cur), col[3], y, { w: 600, m: 170, c: off });
      T(num(r.date), col[4], y, { s: 19, c: off }); T(u ? num(u) : s === 'Қайтарилган' ? num(C.closedOn(r)) : '', col[5], y, { s: 19, c: off }); y += 26;
      T(s, col[5], y, { s: 17, c: s === 'Кечиккан' ? '#c4283a' : '#66728a' }); if (r.note) T(r.note, col[0], y, { s: 17, c: '#66728a', m: 620 }); y += 14; line(y); y += 34;
    }
  }
  return out;
}
const num = s => s.split('-').reverse().join('.');
export async function pdf(S, recs, title) {
  await document.fonts.load('700 20px "Commissioner Variable"', 'Ққ'); await document.fonts.load('400 20px "Commissioner Variable"', 'Ққabc 09');
  const J = []; for (const c of pages(S, recs, title)) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)); J.push([new Uint8Array(await b.arrayBuffer()), c.width, c.height]); c.width = 1; }
  return makePdf(J, 595, 842);
}
export function makePdf(J, w, h) {
  const P = [], pos = []; let len = 0; const put = b => { b = typeof b === 'string' ? strToU8(b, true) : b; P.push(b); len += b.length; }, obj = (i, s, bin) => { pos[i] = len; put(`${i} 0 obj\n${s}\n`); if (bin) { put('stream\n'); put(bin); put('\nendstream\n'); } put('endobj\n'); };
  put('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${J.length}/Kids[${J.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`);
  J.forEach(([b, iw, ih], i) => { const o = 3 + i * 3, s = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`; obj(o, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</I ${o + 2} 0 R>>>>/Contents ${o + 1} 0 R>>`); obj(o + 1, `<</Length ${s.length}>>`, strToU8(s)); obj(o + 2, `<</Type/XObject/Subtype/Image/Width ${iw}/Height ${ih}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${b.length}>>`, b); });
  const n = 3 + J.length * 3, xr = len; put(`xref\n0 ${n}\n0000000000 65535 f \n` + pos.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${n}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`);
  const o = new Uint8Array(len); let i = 0; for (const b of P) { o.set(b, i); i += b.length; } return o;
}
/* Excel */
const E = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ser = s => C.diff('1899-12-30', s), A = i => String.fromCharCode(65 + i);
function sheet(head, rows, w) {
  const cell = (v, r, c) => { const a = A(c) + r; if (v == null || v === '') return ''; if (r === 1) return `<c r="${a}" s="1" t="inlineStr"><is><t>${E(v)}</t></is></c>`; if (typeof v === 'number') return `<c r="${a}" s="3"><v>${v}</v></c>`; if (v.d) return `<c r="${a}" s="2"><v>${ser(v.d)}</v></c>`; return `<c r="${a}" t="inlineStr"><is><t xml:space="preserve">${E(v)}</t></is></c>`; };
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((x, i) => `<col min="${i + 1}" max="${i + 1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${[head, ...rows].map((R, i) => `<row r="${i + 1}">${R.map((v, c) => cell(v, i + 1, c)).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${A(head.length - 1)}${rows.length + 1}"/></worksheet>`;
}
export function xlsx(S, recs) {
  const d = C.today(), D = s => s ? { d: s } : '', nm = r => C.person(S, r.pid).name, cur = r => r.cur === 'USD' ? 'доллар' : 'сўм', kd = r => r.kind === 'omonat' ? 'Омонат' : 'Қарз', L = order(S, recs), m = L.filter(r => !C.item(r)), it = L.filter(C.item);
  const sh = [['Пул', sheet(['Ким', 'Йўналиш', 'Тури', 'Миқдор', 'Қайтарилди', 'Қолди', 'Валюта', 'Берилган сана', 'Кейинги муддат', 'Ҳолати', 'Изоҳ'], m.map(r => [nm(r), DIR[r.dir], kd(r), r.amount, C.paid(r), C.left(r), cur(r), D(r.date), D(C.nextDue(r)), stat(r, d), r.note]), [24, 16, 10, 15, 15, 15, 9, 14, 15, 13, 32])],
  ['Буюмлар', sheet(['Ким', 'Йўналиш', 'Буюм', 'Берилган сана', 'Муддат', 'Қайтарилган сана', 'Ҳолати', 'Изоҳ'], it.map(r => [nm(r), DIR[r.dir], r.title, D(r.date), D(r.due), D(r.closed), stat(r, d), r.note]), [24, 16, 28, 14, 14, 17, 13, 32])],
  ['Тўловлар', sheet(['Сана', 'Ким', 'Йўналиш', 'Тури', 'Миқдор', 'Валюта'], m.flatMap(r => r.pays.map(p => [p.date, r, p])).sort((a, b) => a[0].localeCompare(b[0])).map(([dt, r, p]) => [D(dt), nm(r), DIR[r.dir], kd(r), p.amount, cur(r)]), [13, 24, 16, 10, 15, 9])],
  ['Жадвал', sheet(['Ким', 'Йўналиш', 'Муддат', 'Миқдор', 'Қолди', 'Валюта'], m.filter(r => r.plan).flatMap(r => C.parts(r).map(p => [nm(r), DIR[r.dir], D(p.due), p.amount, p.rest, cur(r)])), [24, 16, 13, 15, 15, 9])]];
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', N = 'http://schemas.openxmlformats.org', o = {
    '[Content_Types].xml': `${X}<Types xmlns="${N}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sh.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="${N}/package/2006/relationships"><Relationship Id="rId1" Type="${N}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${X}<workbook xmlns="${N}/spreadsheetml/2006/main" xmlns:r="${N}/officeDocument/2006/relationships"><sheets>${sh.map(([n], i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="${N}/package/2006/relationships">${sh.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${N}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId9" Type="${N}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${X}<styleSheet xmlns="${N}/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="dd\\.mm\\.yyyy"/><numFmt numFmtId="165" formatCode="#,##0.##"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCE9DF"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" borderId="0" xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="3" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`
  }; sh.forEach(([, x], i) => o[`xl/worksheets/sheet${i + 1}.xml`] = x);
  // Доллар тийинлари кўринсин: бутун бўлмаган сонларга 2 хонали формат
  for (const k in o) { if (k.includes('sheet') && k.startsWith('xl/work')) o[k] = o[k].replace(/s="3"><v>(\d+\.\d+)</g, 's="4"><v>$1<'); }
  o['xl/styles.xml'] = o['xl/styles.xml'].replace('<cellXfs count="4">', '<cellXfs count="5">').replace('<xf numFmtId="3" applyNumberFormat="1"/></cellXfs>', '<xf numFmtId="3" applyNumberFormat="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>').replace(/<numFmts.*?<\/numFmts>/, '<numFmts count="1"><numFmt numFmtId="164" formatCode="dd\\.mm\\.yyyy"/></numFmts>');
  return zipSync(Object.fromEntries(Object.entries(o).map(([k, v]) => [k, strToU8(v)])));
}
