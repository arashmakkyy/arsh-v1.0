import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { fill, type ToolCallData, type ToolCallLabels, type ToolCallValue } from "./types";

const WELL = "rounded-[14px] bg-surface-muted";
const MONO = "font-mono text-[12px] leading-[18px]";

function formatValue(value: ToolCallValue): string {
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}

export function InputView({ input }: { input: Record<string, ToolCallValue> }) {
  return (
    <div className={`${WELL} px-2.5 py-2`}>
      <dl dir="ltr" className={`${MONO} grid grid-cols-[36px_minmax(0,1fr)] gap-x-3 gap-y-0.5 text-start`}>
        {Object.entries(input).map(([key, value]) => (
          <div key={key} className="contents">
            <dt className="font-medium whitespace-nowrap text-muted">{key}</dt>
            <dd className="min-w-0 break-words whitespace-pre-wrap text-foreground">
              {formatValue(value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ShowMore({
  expanded,
  hiddenCount,
  kind,
  labels,
  onToggle,
}: {
  expanded: boolean;
  hiddenCount: number;
  kind: "lines" | "rows";
  labels: ToolCallLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className="relative z-10 mt-1 flex cursor-pointer items-center gap-1.5 rounded-[7px] py-1 pe-2 text-[12.5px] leading-[18px] text-secondary transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus focus-visible:outline-none"
    >
      <ChevronDown
        size={14}
        strokeWidth={1.5}
        aria-hidden
        className={"transition-transform duration-200 " + (expanded ? "rotate-180" : "")}
      />
      {expanded
        ? labels.showLess
        : fill(kind === "lines" ? labels.showMoreLines : labels.showMoreRows, {
            count: hiddenCount,
          })}
    </button>
  );
}

/** Syntax tint for one JSON line: keys foreground, strings green, numbers amber. */
function JsonLine({ line }: { line: string }) {
  const parts = line.split(/("(?:[^"\\]|\\.)*")/g);
  return (
    <div className="whitespace-pre">
      {parts.map((part, i) => {
        if (part.startsWith('"')) {
          const isKey = /^\s*:/.test(parts[i + 1] ?? "");
          return (
            <span
              key={i}
              style={
                isKey
                  ? undefined
                  : { color: "light-dark(var(--tone-green), oklch(from var(--tone-green) calc(l + 0.16) c h))" }
              }
            >
              {part}
            </span>
          );
        }
        return (
          <span key={i}>
            {part.split(/(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null)/g).map((tok, j) =>
              /^-?\d/.test(tok) ? (
                <span
                  key={j}
                  style={{
                    color:
                      "light-dark(oklch(from var(--tone-amber) calc(l - 0.06) c h), oklch(from var(--tone-amber) calc(l + 0.14) c h))",
                  }}
                >
                  {tok}
                </span>
              ) : (
                <span key={j}>{tok}</span>
              ),
            )}
          </span>
        );
      })}
    </div>
  );
}

export function outputCopyText(call: ToolCallData): string | undefined {
  const out = call.output;
  if (!out) return undefined;
  if (out.type === "json") return JSON.stringify(out.value, null, 2);
  if (out.type === "text") return out.text;
  if (out.type === "list")
    return out.items.map((i) => [i.lead, i.title, i.tag].filter(Boolean).join("\t")).join("\n");
  return [out.columns.join("\t"), ...out.rows.map((r) => r.map((c) => c ?? "").join("\t"))].join("\n");
}

export function OutputView({ call, labels }: { call: ToolCallData; labels: ToolCallLabels }) {
  const [expanded, setExpanded] = useState(false);
  const out = call.output;
  if (!out) return null;

  if (out.type === "text") {
    return (
      <div className={`${WELL} px-2.5 py-2`}>
        <p dir="auto" className="text-[13px] leading-[19px] whitespace-pre-wrap text-foreground">
          {out.text}
        </p>
      </div>
    );
  }

  if (out.type === "list") {
    const visible = expanded ? out.items : out.items.slice(0, 5);
    return (
      <div className={`${WELL} px-2.5 py-0.5`}>
        <ul>
          {visible.map((item, i) => (
            <li key={i} className="flex h-8 items-center gap-3">
              <span dir="ltr" className={`${MONO} w-9 shrink-0 text-muted`}>
                {item.lead ?? i + 1}
              </span>
              <span dir="auto" className="min-w-0 flex-1 truncate text-[13px] leading-[18.85px] text-foreground">
                {item.title}
              </span>
              {item.tag && (
                <span className="shrink-0 text-[12px] leading-[17.4px] text-secondary">
                  <bdi>{item.tag}</bdi>
                </span>
              )}
            </li>
          ))}
        </ul>
        {out.items.length > 5 && (
          <ShowMore
            expanded={expanded}
            hiddenCount={out.items.length - 5}
            kind="rows"
            labels={labels}
            onToggle={() => setExpanded((v) => !v)}
          />
        )}
      </div>
    );
  }

  if (out.type === "table") {
    const visible = expanded ? out.rows : out.rows.slice(0, 5);
    return (
      <div className={`${WELL} overflow-x-auto px-2.5 py-1.5`}>
        <table dir="ltr" className={`${MONO} w-full border-collapse text-start`}>
          <thead>
            <tr>
              {out.columns.map((col) => (
                <th key={col} scope="col" className="pe-4 pb-1 text-start font-medium text-muted">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row, i) => (
              <tr key={i} className="h-[26px]">
                {row.map((cell, j) => (
                  <td key={j} className="pe-4 whitespace-nowrap text-foreground">
                    {cell === null ? <span className="text-muted">null</span> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {out.rows.length > 5 && (
          <ShowMore
            expanded={expanded}
            hiddenCount={out.rows.length - 5}
            kind="rows"
            labels={labels}
            onToggle={() => setExpanded((v) => !v)}
          />
        )}
      </div>
    );
  }

  const lines = JSON.stringify(out.value, null, 2).split("\n");
  const visible = expanded ? lines : lines.slice(0, 10);
  return (
    <div className={`${WELL} overflow-x-auto px-2.5 py-2`}>
      <div dir="ltr" className={`${MONO} text-start text-foreground`} aria-hidden={false}>
        {visible.map((line, i) => (
          <JsonLine key={i} line={line} />
        ))}
      </div>
      {lines.length > 10 && (
        <ShowMore
          expanded={expanded}
          hiddenCount={lines.length - 10}
          kind="lines"
          labels={labels}
          onToggle={() => setExpanded((v) => !v)}
        />
      )}
    </div>
  );
}
