"use client";

/* ------------------------------------------------------------------------------------------------
 * Markdown and HTML. Small, dependency free converters for the subset the editor writes.
 * ---------------------------------------------------------------------------------------------- */

export type BlockType = "p" | "h1" | "h2" | "h3" | "ul" | "ol" | "blockquote" | "pre" | "hr";

export const ZWSP = /\u200b/g;

export const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const safeUrl = (url: string) => /^(https?:|mailto:|tel:|\/|#)/i.test(url.trim());

/** Adds a scheme to bare domains so `example.com/docs` becomes a working link. */
export function normalizeUrl(input: string) {
  const url = input.trim();
  if (!url) return "";
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith("/") || url.startsWith("#")) return url;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url)) return `mailto:${url}`;
  return `https://${url}`;
}

export function inlineMarkdown(text: string) {
  const codes: string[] = [];
  let out = escapeHtml(text).replace(/`([^`]+)`/g, (_, code: string) => `\u0000${codes.push(code) - 1}\u0000`);
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, url: string) => safeUrl(url) ? `<a href="${url}">${label}</a>` : label);
  out = out.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "<strong>$2</strong>");
  out = out.replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<s>$1</s>");
  out = out.replace(/(^|[^\w*])\*(?=\S)([^*]*?\S)\*(?!\*)/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^\w_])_(?=\S)([^_]*?\S)_(?![\w_])/g, "$1<em>$2</em>");
  return out.replace(/\u0000(\d+)\u0000/g, (_, index: string) => `<code>${codes[Number(index)]}</code>`);
}

export function listMarkdown(lines: string[]) {
  const items = lines.map(line => {
    const match = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line)!;
    return { indent: match[1]!.replace(/\t/g, "  ").length, tag: /\d/.test(match[2]!) ? "ol" : "ul", text: match[3]! };
  });
  let html = "";
  const stack: { indent: number; tag: string }[] = [];
  for (const item of items) {
    while (stack.length > 1 && item.indent < stack[stack.length - 1]!.indent) html += `</li></${stack.pop()!.tag}>`;
    const top = stack[stack.length - 1];
    if (!top || item.indent > top.indent) { html += `<${item.tag}><li>`; stack.push({ indent: item.indent, tag: item.tag }); }
    else if (top.tag !== item.tag) { html += `</li></${top.tag}><${item.tag}><li>`; top.tag = item.tag; }
    else html += "</li><li>";
    html += inlineMarkdown(item.text);
  }
  while (stack.length) html += `</li></${stack.pop()!.tag}>`;
  return html;
}

/** Converts Markdown to the editor's HTML: headings (three levels), lists, quotes, fenced code, rules, and inline marks. */
export function markdownToHtml(markdown: string) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  const paragraph: string[] = [];
  const flush = () => { if (paragraph.length) { out.push(`<p>${inlineMarkdown(paragraph.join(" "))}</p>`); paragraph.length = 0; } };
  const isItem = (line: string) => /^\s*([-*+]|\d+[.)])\s+/.test(line);
  for (let index = 0; index < lines.length;) {
    const line = lines[index]!;
    if (/^\s*```/.test(line)) {
      flush();
      const code: string[] = [];
      index++;
      while (index < lines.length && !/^\s*```/.test(lines[index]!)) code.push(lines[index++]!);
      index++;
      out.push(`<pre>${escapeHtml(code.join("\n")) || "<br>"}</pre>`);
      continue;
    }
    if (!line.trim()) { flush(); index++; continue; }
    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) { flush(); const level = Math.min(3, heading[1]!.length); out.push(`<h${level}>${inlineMarkdown(heading[2]!)}</h${level}>`); index++; continue; }
    if (/^ {0,3}([-*_])( *\1){2,} *$/.test(line)) { flush(); out.push("<hr>"); index++; continue; }
    if (/^\s*>/.test(line)) {
      flush();
      const quote: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index]!)) quote.push(lines[index++]!.replace(/^\s*>\s?/, ""));
      out.push(`<blockquote>${quote.map(inlineMarkdown).join("<br>")}</blockquote>`);
      continue;
    }
    if (isItem(line)) {
      flush();
      const items: string[] = [];
      while (index < lines.length && isItem(lines[index]!)) items.push(lines[index++]!);
      out.push(listMarkdown(items));
      continue;
    }
    paragraph.push(line.trim());
    index++;
  }
  flush();
  return out.join("") || "<p><br></p>";
}

export function wrapMark(inner: string, mark: string) {
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(inner)!;
  return match[2] ? `${match[1]}${mark}${match[2]}${mark}${match[3]}` : inner;
}

export function inlineToMarkdown(node: Node): string {
  let out = "";
  node.childNodes.forEach(child => {
    if (child.nodeType === Node.TEXT_NODE) { out += (child as Text).data.replace(ZWSP, ""); return; }
    if (child.nodeType !== Node.ELEMENT_NODE) return;
    const element = child as HTMLElement;
    switch (element.nodeName) {
      case "BR": out += "\n"; break;
      case "STRONG": case "B": out += wrapMark(inlineToMarkdown(element), "**"); break;
      case "EM": case "I": out += wrapMark(inlineToMarkdown(element), "_"); break;
      case "S": case "STRIKE": case "DEL": out += wrapMark(inlineToMarkdown(element), "~~"); break;
      case "CODE": out += `\`${(element.textContent ?? "").replace(ZWSP, "")}\``; break;
      case "A": out += `[${inlineToMarkdown(element)}](${element.getAttribute("href") ?? ""})`; break;
      case "UL": case "OL": break;
      default: out += inlineToMarkdown(element);
    }
  });
  return out;
}

export function listToMarkdown(list: Element, indent: string): string {
  let number = 1;
  return Array.from(list.children).filter(item => item.nodeName === "LI").map(item => {
    const marker = list.nodeName === "OL" ? `${number++}. ` : "- ";
    const nested = Array.from(item.children).filter(child => child.nodeName === "UL" || child.nodeName === "OL").map(child => listToMarkdown(child, indent + " ".repeat(marker.length)));
    return [`${indent}${marker}${inlineToMarkdown(item).trim()}`, ...nested].join("\n");
  }).join("\n");
}

export function blockToMarkdown(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return (node as Text).data.replace(ZWSP, "").trim();
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const element = node as HTMLElement;
  switch (element.nodeName) {
    case "H1": return `# ${inlineToMarkdown(element).trim()}`;
    case "H2": return `## ${inlineToMarkdown(element).trim()}`;
    case "H3": return `### ${inlineToMarkdown(element).trim()}`;
    case "HR": return "---";
    case "PRE": return `\`\`\`\n${(element.textContent ?? "").replace(ZWSP, "").replace(/\n$/, "")}\n\`\`\``;
    case "UL": case "OL": return listToMarkdown(element, "");
    case "BLOCKQUOTE": {
      const blocks = Array.from(element.children).some(child => BLOCK_TAGS.has(child.nodeName));
      const body = blocks ? Array.from(element.childNodes).map(blockToMarkdown).filter(Boolean).join("\n\n") : inlineToMarkdown(element).trim();
      return body.split("\n").map(line => line ? `> ${line}` : ">").join("\n");
    }
    default: return inlineToMarkdown(element).trim();
  }
}

/** Converts editor HTML (or an element) to Markdown. */
export function htmlToMarkdown(input: string | HTMLElement) {
  const root = typeof input === "string" ? parseHtml(input) : input;
  return Array.from(root.childNodes).map(blockToMarkdown).filter(Boolean).join("\n\n");
}

export function parseHtml(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const root = document.createElement("div");
  root.appendChild(template.content);
  return root;
}

export const insertAfter = (reference: Node, ...nodes: Node[]) => { let at = reference; nodes.forEach(node => { at.parentNode!.insertBefore(node, at.nextSibling); at = node; }); };

export const insertBefore = (reference: Node, ...nodes: Node[]) => nodes.forEach(node => reference.parentNode!.insertBefore(node, reference));

export const replaceNode = (old: Node, ...nodes: Node[]) => { insertBefore(old, ...nodes); old.parentNode!.removeChild(old); };

export const appendNodes = (parent: Node, ...nodes: Node[]) => nodes.forEach(node => parent.appendChild(node));

export const INLINE_MAP: Record<string, string> = { B: "strong", STRONG: "strong", I: "em", EM: "em", S: "s", STRIKE: "s", DEL: "s", CODE: "code", A: "a", BR: "br" };

export const BLOCK_MAP: Record<string, string> = { P: "p", H1: "h1", H2: "h2", H3: "h3", H4: "h3", H5: "h3", H6: "h3", UL: "ul", OL: "ol", LI: "li", BLOCKQUOTE: "blockquote", PRE: "pre", HR: "hr" };

export const DROP = new Set(["SCRIPT", "STYLE", "META", "LINK", "TITLE", "TEMPLATE", "IFRAME", "OBJECT", "EMBED", "SVG", "CANVAS", "IMG", "VIDEO", "AUDIO", "INPUT", "BUTTON", "SELECT", "TEXTAREA", "HEAD"]);

export const BLOCK_TAGS = new Set(["P", "H1", "H2", "H3", "LI", "PRE", "BLOCKQUOTE", "DIV", "UL", "OL", "HR"]);
