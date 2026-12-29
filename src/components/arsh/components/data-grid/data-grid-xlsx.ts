import { aggregate, defaultAggregate, isIsoDay } from "./data-grid-model";
import type { DataGridColumn, DataGridExportNode, DataGridRow } from "./types";

export interface DataGridXlsxOptions {
  sheetName?: string;
  freezeColumns?: number;
  totals?: boolean;
  widths?: Record<string, number>;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const colName = (i: number) => {
  let n = i + 1;
  let s = "";
  while (n > 0) {
    s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};
const excelDay = (isoDay: string) => Math.round(Date.parse(isoDay) / 86400000) + 25569;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of data) c = CRC_TABLE[(c ^ b) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/** Minimal stored (uncompressed) ZIP writer — enough for an .xlsx package. */
function zip(files: { name: string; data: Uint8Array }[]): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const file of files) {
    const name = enc.encode(file.name);
    const crc = crc32(file.data);
    const head = new DataView(new ArrayBuffer(30));
    head.setUint32(0, 0x04034b50, true);
    head.setUint16(4, 20, true);
    head.setUint16(8, 0, true);
    head.setUint32(14, crc, true);
    head.setUint32(18, file.data.length, true);
    head.setUint32(22, file.data.length, true);
    head.setUint16(26, name.length, true);
    chunks.push(new Uint8Array(head.buffer), name, file.data);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(4, 20, true);
    cen.setUint16(6, 20, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, file.data.length, true);
    cen.setUint32(24, file.data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + file.data.length;
  }
  const centralSize = central.reduce((a, c) => a + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, centralSize, true);
  end.setUint32(16, offset, true);
  const all = [...chunks, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(all.reduce((a, c) => a + c.length, 0));
  let at = 0;
  for (const c of all) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

// Style indexes: 0 plain, 1 bold, 2 number, 3 currency, 4 percent, 5 date, 6-8 bold numeric.
function styleFor(column: DataGridColumn, bold: boolean): number {
  const base =
    column.type === "currency" ? 3 : column.type === "percent" ? 4 : column.type === "date" ? 5 : column.type === "number" ? 2 : 0;
  if (!bold) return base;
  return base === 0 ? 1 : base + 4;
}

export function toXlsx(
  columns: DataGridColumn[],
  nodes: DataGridExportNode[],
  options: DataGridXlsxOptions = {},
): Uint8Array {
  const rowsXml: string[] = [];
  const outlines: { level: number; start: number; end: number }[] = [];
  let r = 0;
  const cellXml = (ci: number, value: string | number | null, column: DataGridColumn, bold: boolean, formula?: string) => {
    const ref = `${colName(ci)}${r}`;
    const style = styleFor(column, bold);
    const s = style ? ` s="${style}"` : "";
    if (formula) return `<c r="${ref}"${s}><f>${esc(formula)}</f></c>`;
    if (value === null || value === "") return `<c r="${ref}"${s}/>`;
    if (column.type === "date" && typeof value === "string" && isIsoDay(value))
      return `<c r="${ref}"${s}><v>${excelDay(value)}</v></c>`;
    if (typeof value === "number") {
      const v = column.type === "percent" ? value / 100 : value;
      return `<c r="${ref}"${s}><v>${v}</v></c>`;
    }
    return `<c r="${ref}"${s} t="inlineStr"><is><t>${esc(String(value))}</t></is></c>`;
  };
  const flatRows = (list: DataGridExportNode[]): DataGridRow[] =>
    list.flatMap((n) => ("children" in n && Array.isArray(n.children) ? flatRows(n.children) : [n as DataGridRow]));

  r = 1;
  rowsXml.push(
    `<row r="1">${columns.map((c, ci) => cellXml(ci, c.label, { ...c, type: "text" }, true)).join("")}</row>`,
  );
  const walk = (list: DataGridExportNode[], level: number) => {
    for (const node of list) {
      r++;
      if ("children" in node && Array.isArray(node.children)) {
        const kids = flatRows(node.children);
        const start = r + 1;
        const cells = columns.map((c, ci) => {
          if (ci === 0) return cellXml(ci, node.label, { ...c, type: "text" }, true);
          const kind = defaultAggregate(c);
          if (kind === "none") return cellXml(ci, null, c, true);
          const end = start + kids.length - 1;
          const fn = kind === "sum" ? 109 : kind === "average" ? 101 : kind === "count" ? 103 : kind === "min" ? 105 : 104;
          return kids.length
            ? cellXml(ci, null, c, true, `SUBTOTAL(${fn},${colName(ci)}${start}:${colName(ci)}${end})`)
            : cellXml(ci, aggregate(kids, c, kind), c, true);
        });
        const groupRow = r;
        walk(node.children, level + 1);
        outlines.push({ level: level + 1, start, end: r });
        rowsXml.push(`<row r="${groupRow}" outlineLevel="${level}">${cells.join("")}</row>`);
      } else {
        rowsXml.push(
          `<row r="${r}"${level ? ` outlineLevel="${level}"` : ""}>${columns
            .map((c, ci) => cellXml(ci, (node as DataGridRow)[c.key] ?? null, c, false))
            .join("")}</row>`,
        );
      }
    }
  };
  walk(nodes, 0);
  if (options.totals) {
    r++;
    const all = flatRows(nodes);
    rowsXml.push(
      `<row r="${r}">${columns
        .map((c, ci) => {
          const kind = defaultAggregate(c);
          if (ci === 0) return cellXml(ci, `${all.length} rows`, { ...c, type: "text" }, true);
          return cellXml(ci, kind === "none" ? null : aggregate(all, c, kind), c, true);
        })
        .join("")}</row>`,
    );
  }
  rowsXml.sort((a, b) => Number(/r="(\d+)"/.exec(a)![1]) - Number(/r="(\d+)"/.exec(b)![1]));

  const freeze = options.freezeColumns ?? 0;
  const sheet =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<sheetViews><sheetView workbookViewId="0"><pane xSplit="${freeze}" ySplit="1" topLeftCell="${colName(freeze)}2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>` +
    `<cols>${columns.map((c, ci) => `<col min="${ci + 1}" max="${ci + 1}" width="${((options.widths?.[c.key] ?? c.width ?? 140) / 7).toFixed(1)}" customWidth="1"/>`).join("")}</cols>` +
    `<sheetData>${rowsXml.join("")}</sheetData></worksheet>`;
  const styles =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
    `<numFmts count="2"><numFmt numFmtId="164" formatCode='"$"#,##0'/><numFmt numFmtId="165" formatCode='0.0%'/></numFmts>` +
    `<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>` +
    `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
    `<borders count="1"><border/></borders>` +
    `<cellXfs count="10">` +
    `<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>` +
    `<xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"/>` +
    `<xf numFmtId="3" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>` +
    `<xf numFmtId="164" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>` +
    `<xf numFmtId="165" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>` +
    `<xf numFmtId="14" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>` +
    `<xf numFmtId="3" fontId="1" fillId="0" borderId="0" applyNumberFormat="1" applyFont="1"/>` +
    `<xf numFmtId="164" fontId="1" fillId="0" borderId="0" applyNumberFormat="1" applyFont="1"/>` +
    `<xf numFmtId="165" fontId="1" fillId="0" borderId="0" applyNumberFormat="1" applyFont="1"/>` +
    `<xf numFmtId="14" fontId="1" fillId="0" borderId="0" applyNumberFormat="1" applyFont="1"/>` +
    `</cellXfs></styleSheet>`;
  const name = esc((options.sheetName ?? "Sheet1").slice(0, 31));
  const enc = new TextEncoder();
  const part = (s: string) => enc.encode(s);
  return zip([
    {
      name: "[Content_Types].xml",
      data: part(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
      ),
    },
    {
      name: "_rels/.rels",
      data: part(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
      ),
    },
    {
      name: "xl/workbook.xml",
      data: part(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      ),
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: part(
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
      ),
    },
    { name: "xl/worksheets/sheet1.xml", data: part(sheet) },
    { name: "xl/styles.xml", data: part(styles) },
  ]);
}
