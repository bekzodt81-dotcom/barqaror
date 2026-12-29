import { AlignmentType, BorderStyle, Document, Packer, PageOrientation, Paragraph, Table, TableCell, TableLayoutType, TableRow, TextRun, VerticalAlign, WidthType, Footer, PageNumber } from 'docx';
import { lat } from './cal.js';
const F = 'Times New Roman', P = (t, o = {}) => new Paragraph({ alignment: o.a || AlignmentType.LEFT, spacing: { after: o.s ?? 0, before: o.b || 0 }, keepNext: o.k, children: [new TextRun({ text: t, font: F, size: (o.z || 14) * 2, bold: o.w })] });
/* rows: [[...ячейкалар]], w: устун кенглиги (DXA), жами 9638 (A4, ён ҳошия 1.75 см) */
export async function make({ title, sub, head, rows, w, sign, script, unit }) {
  const T = s => script === 'k' ? String(s) : lat(String(s), script === 'n'), b = { style: BorderStyle.SINGLE, size: 4, color: '000000' }, cell = (t, i, h) => new TableCell({ width: { size: w[i], type: WidthType.DXA }, borders: { top: b, bottom: b, left: b, right: b }, margins: { top: 60, bottom: 60, left: 90, right: 90 }, verticalAlign: VerticalAlign.CENTER, children: [P(T(t), { z: 12, w: h, a: h || i === 0 ? AlignmentType.CENTER : AlignmentType.LEFT })] });
  const D = new Document({ creator: '', title: T(title), styles: { default: { document: { run: { font: F, size: 28 } } } }, sections: [{ properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.PORTRAIT }, margin: { top: 1134, bottom: 1134, left: 1300, right: 968 } } }, footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], font: F, size: 22 })] })] }) }, children: [
    ...(sign.boss ? [P(T('«ТАСДИҚЛАЙМАН»'), { a: AlignmentType.RIGHT, w: 1 }), ...sign.boss.split('\n').map(x => P(T(x), { a: AlignmentType.RIGHT })), P('«____» ______________ 2027', { a: AlignmentType.RIGHT, s: 360 })] : []),
    ...(unit ? [P(T(unit), { a: AlignmentType.CENTER, w: 1 })] : []), P(T(title), { a: AlignmentType.CENTER, w: 1, s: sub ? 60 : 240 }), ...(sub ? [P(T(sub), { a: AlignmentType.CENTER, s: 240 })] : []),
    new Table({ width: { size: 9638, type: WidthType.DXA }, columnWidths: w, layout: TableLayoutType.FIXED, rows: [new TableRow({ tableHeader: true, cantSplit: true, children: head.map((h, i) => cell(h, i, 1)) }), ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i)) }))] }),
    ...(sign.me ? sign.me.split('\n').map((x, i) => P(T(x), { b: i ? 0 : 480, w: 1 })) : [])] }] });
  return Packer.toBase64String(D);
}
