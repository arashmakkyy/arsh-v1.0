import type { ReactNode } from "react";

const KW = new Set(["export","const","let","var","function","return","if","else","await","async","import","from","type","new","typeof","instanceof","for","of","in","while","switch","case","break","continue","try","catch","throw","class","extends","default","true","false","null","undefined","this"]);
const BUILTIN = new Set(["Math","JSON","AbortSignal","Promise","Error","Date","Object","Array","String","Number","Boolean","console","fetch","setTimeout","clearTimeout","process","require","describe","it","expect"]);
const TYPE = new Set(["number","string","boolean","void","unknown","any","never","object","symbol","bigint"]);

const CLS: Record<string, string> = {
  kw: "text-[color-mix(in_oklab,var(--tone-violet)_88%,var(--foreground))]",
  fn: "text-[color-mix(in_oklab,var(--tone-rose)_82%,var(--foreground))]",
  type: "text-[color-mix(in_oklab,var(--tone-sky)_85%,var(--foreground))]",
  num: "text-[color-mix(in_oklab,var(--tone-amber)_85%,var(--foreground))]",
  str: "text-[color-mix(in_oklab,var(--tone-green)_82%,var(--foreground))]",
  com: "text-muted italic",
};

const TOKEN = /(\/\*.*?\*\/|\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(\s*\()?/g;

export function highlight(text: string, language: "ts" | "md"): ReactNode {
  if (language === "md") {
    return text.startsWith("#") ? <span className="font-medium">{text}</span> : text;
  }
  const trimmed = text.trimStart();
  if (trimmed.startsWith("/*") || trimmed.startsWith("*") || trimmed.startsWith("//")) {
    return <span className={CLS.com}>{text}</span>;
  }
  const out: ReactNode[] = [];
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [full, com, str, num, word, paren] = m;
    if (com) out.push(<span key={k++} className={CLS.com}>{com}</span>);
    else if (str) out.push(<span key={k++} className={CLS.str}>{str}</span>);
    else if (num) out.push(<span key={k++} className={CLS.num}>{num}</span>);
    else if (word) {
      const cls = KW.has(word) ? CLS.kw
        : TYPE.has(word) || BUILTIN.has(word) || (/^[A-Z][a-z]/.test(word) && !paren) ? CLS.type
        : paren ? CLS.fn : undefined;
      out.push(cls ? <span key={k++} className={cls}>{word}</span> : word);
      if (paren) out.push(paren);
    } else out.push(full);
    last = m.index + full.length;
    if (full.length === 0) TOKEN.lastIndex++;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.length ? out : text;
}
