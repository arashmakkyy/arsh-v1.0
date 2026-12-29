import type { AnswerBlock } from "./types";

/** Parse streamed markdown into render blocks. Incomplete trailing
 *  table/code/list lines wait for their newline. */
export function parseMarkdown(md: string, streaming: boolean): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  const lines = md.split("\n");
  let i = 0;
  const complete = (idx: number) => !streaming || idx < lines.length - 1;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith("```")) {
      const info = line.slice(3).trim().split(/\s+/);
      const code: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").startsWith("```")) {
        if (complete(i)) code.push(lines[i] ?? "");
        i++;
      }
      i++;
      if (code.length || !streaming)
        blocks.push({
          type: "code",
          code: code.join("\n"),
          language: info[0] === "js" ? "JavaScript" : info[0],
          filename: info[1],
        });
      continue;
    }
    if (line.startsWith("### ") || line.startsWith("## ")) {
      blocks.push({ type: "heading", text: line.replace(/^#{2,3}\s+/, "") });
      i++;
      continue;
    }
    if (/^\|.*\|$/.test(line.trim())) {
      const rows: string[][] = [];
      while (i < lines.length && /^\|.*\|$/.test((lines[i] ?? "").trim())) {
        if (complete(i))
          rows.push(
            (lines[i] ?? "")
              .trim()
              .slice(1, -1)
              .split("|")
              .map(c => c.trim()),
          );
        i++;
      }
      const [columns, , ...body] = rows;
      if (columns && (body.length || !streaming))
        blocks.push({ type: "table", columns, rows: body });
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\s*([-*]|\d+\.)\s+/, ""));
        i++;
      }
      blocks.push({ type: "list", ordered, items });
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      (lines[i] ?? "").trim() &&
      !/^(#{2,3}\s|```|\||\s*([-*]|\d+\.)\s)/.test(lines[i] ?? "")
    ) {
      para.push(lines[i] ?? "");
      i++;
    }
    if (!para.length) {
      // Partial table/code marker mid-stream: wait for its newline.
      if (streaming) break;
      para.push(line);
      i++;
    }
    blocks.push({ type: "paragraph", text: para.join(" ") });
  }
  return blocks;
}

export function blocksToMarkdown(blocks: AnswerBlock[]): string {
  return blocks
    .map(b => {
      switch (b.type) {
        case "heading":
          return `### ${b.text}`;
        case "list":
          return b.items
            .map((item, idx) => (b.ordered ? `${idx + 1}. ${item}` : `- ${item}`))
            .join("\n");
        case "table":
          return [
            `| ${b.columns.join(" | ")} |`,
            `| ${b.columns.map(() => "---").join(" | ")} |`,
            ...b.rows.map(r => `| ${r.join(" | ")} |`),
          ].join("\n");
        case "code":
          return `\`\`\`${b.filename ?? ""}\n${b.code}\n\`\`\``;
        default:
          return b.text;
      }
    })
    .join("\n\n");
}

export type InlinePart =
  | { kind: "text"; text: string }
  | { kind: "bold"; text: string }
  | { kind: "code"; text: string }
  | { kind: "cite"; n: number };

export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = [];
  const re = /\*\*([^*]+)\*\*|`([^`]+)`|\[(\d+)\]/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    if (m.index > last) parts.push({ kind: "text", text: text.slice(last, m.index) });
    if (m[1] !== undefined) parts.push({ kind: "bold", text: m[1] });
    else if (m[2] !== undefined) parts.push({ kind: "code", text: m[2] });
    else parts.push({ kind: "cite", n: Number(m[3]) });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ kind: "text", text: text.slice(last) });
  return parts;
}
