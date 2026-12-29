import { format } from "./data-grid-model";
import type { DataGridColumn, DataGridRow } from "./types";

const needsQuote = (s: string) => /[\t\n\r"]/.test(s);

export function toTsv(matrix: string[][]): string {
  return matrix
    .map((row) => row.map((c) => (needsQuote(c) ? `"${c.replace(/"/g, '""')}"` : c)).join("\t"))
    .join("\r\n");
}

export function parseTsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const src = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]!;
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"' && cell === "") quoted = true;
    else if (ch === "\t") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  row.push(cell);
  rows.push(row);
  while (rows.length > 1 && rows[rows.length - 1]!.every((c) => c === "")) rows.pop();
  return rows;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function toHtml(matrix: string[][]): string {
  const body = matrix
    .map((row) => `<tr>${row.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
    .join("");
  return `<table><tbody>${body}</tbody></table>`;
}

export function parseHtmlTable(html: string): string[][] | null {
  if (typeof DOMParser === "undefined") return null;
  const doc = new DOMParser().parseFromString(html, "text/html");
  const trs = [...doc.querySelectorAll("tr")];
  if (!trs.length) return null;
  return trs.map((tr) =>
    [...tr.querySelectorAll("td,th")].map((td) => (td.textContent ?? "").replace(/\s+/g, " ").trim()),
  );
}

export function toCsv(columns: DataGridColumn[], rows: DataGridRow[]): string {
  const cell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const lines = [
    columns.map((c) => cell(c.label)).join(","),
    ...rows.map((row) =>
      columns
        .map((c) => {
          const v = row[c.key];
          return cell(typeof v === "number" ? String(v) : format(v, c));
        })
        .join(","),
    ),
  ];
  return "﻿" + lines.join("\r\n");
}
