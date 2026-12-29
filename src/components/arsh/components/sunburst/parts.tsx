import { AnimatePresence, motion } from "motion/react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { seriesColor } from "./colors";
import { shareText, type FlatNode } from "./geometry";
import type { SunburstLabels } from "./types";

function Digit({ digit, reduced }: { digit: number; reduced: boolean }) {
  return (
    <span className="relative inline-block h-[1.25em] overflow-hidden align-top">
      <span className="invisible">{digit}</span>
      <motion.span
        aria-hidden="true"
        className="absolute inset-0 flex flex-col"
        initial={false}
        animate={{ y: `${-digit * 1.25}em` }}
        transition={pickTransition(reduced, motionTokens.spring.smooth)}
      >
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className="block h-[1.25em] leading-[1.25]">
            {i}
          </span>
        ))}
      </motion.span>
    </span>
  );
}

export function RollingValue({ text, reduced }: { text: string; reduced: boolean }) {
  return (
    <bdi dir="ltr" className="inline-flex leading-[1.25] tabular-nums">
      <AnimatePresence initial={false}>
        {[...text].map((char, index) => (
          <motion.span
            key={`c${text.length - index}`}
            className="inline-block overflow-hidden"
            initial={reduced ? false : { width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { width: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
          >
            {/\d/.test(char) ? (
              <Digit digit={Number(char)} reduced={reduced} />
            ) : (
              <span className="inline-block h-[1.25em] leading-[1.25]">{char}</span>
            )}
          </motion.span>
        ))}
      </AnimatePresence>
    </bdi>
  );
}

export function Breadcrumb({
  path,
  label,
  onZoom,
}: {
  path: FlatNode[];
  label: string;
  onZoom: (id: string) => void;
}) {
  return (
    <nav aria-label={`${label} path`} className="-ms-1.5 flex h-8 min-w-0 items-center gap-1.5 overflow-hidden">
      <AnimatePresence initial={false} mode="popLayout">
        {path.map((node, index) => {
          const current = index === path.length - 1;
          return (
            <motion.span
              key={node.node.id}
              layout
              initial={{ opacity: 0, x: 8, filter: "blur(3px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: -8, filter: "blur(3px)" }}
              transition={motionTokens.spring.smooth}
              className="flex shrink-0 items-center gap-1.5"
            >
              {index > 0 ? (
                <span aria-hidden="true" className="text-[13px] text-muted">
                  /
                </span>
              ) : null}
              {current ? (
                <span aria-current="page" className="px-1.5 text-[13px] font-medium leading-[1.45] text-foreground">
                  <bdi>{node.node.label}</bdi>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onZoom(node.node.id)}
                  className="cursor-pointer rounded-lg px-1.5 py-1 text-[13px] font-medium leading-[1.45] text-secondary transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <bdi>{node.node.label}</bdi>
                </button>
              )}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </nav>
  );
}

export function Legend({
  focus,
  activeId,
  format,
  labels,
  reduced,
  onActive,
  onZoom,
}: {
  focus: FlatNode;
  activeId: string | null;
  format: (value: number) => string;
  labels: SunburstLabels;
  reduced: boolean;
  onActive: (id: string | null) => void;
  onZoom: (id: string) => void;
}) {
  return (
    <ul className="grid w-full content-center @min-[640px]:w-[320px]">
      {focus.children.map((child) => {
        const active = activeId === child.node.id;
        const dimmed = activeId !== null && !active;
        const share = shareText(child.value, focus.value);
        return (
          <li key={child.node.id}>
            <button
              type="button"
              aria-label={`${child.path.map((p) => p.node.label).join(", ")}, ${format(child.value)}, ${share} of ${focus.node.label}. ${labels.zoomIn}`}
              onMouseEnter={() => onActive(child.node.id)}
              onMouseLeave={() => onActive(null)}
              onFocus={() => onActive(child.node.id)}
              onBlur={() => onActive(null)}
              onClick={() => onZoom(child.node.id)}
              className={`grid h-9 w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2.5 rounded-xl px-2.5 text-[13px] leading-[1.45] transition-[background-color,color,opacity] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                active ? "bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)]" : "hover:bg-surface-muted"
              } ${dimmed ? "opacity-55" : ""}`}
            >
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: seriesColor(child.topIndex, child.depth - 1) }}
              />
              <span className={`min-w-0 truncate text-start ${active ? "font-medium text-foreground" : "text-secondary"}`}>
                <bdi>{child.node.label}</bdi>
              </span>
              <span className="font-medium tabular-nums text-foreground">
                <RollingValue text={format(child.value)} reduced={reduced} />
              </span>
              <span className="w-10 text-end tabular-nums text-muted">
                <bdi dir="ltr">{share}</bdi>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function ChartTooltip({
  node,
  total,
  format,
  labels,
  style,
}: {
  node: FlatNode;
  total: number;
  format: (value: number) => string;
  labels: SunburstLabels;
  style: React.CSSProperties;
}) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={motionTokens.spring.responsive}
      style={style}
      className="pointer-events-none absolute z-10 min-w-[150px] rounded-[14px] border border-border bg-surface px-3 py-2.5 shadow-floating"
    >
      <p className="truncate text-xs leading-[1.45] text-muted">
        <bdi>{node.path.slice(0, -1).map((p) => p.node.label).join(" / ")}</bdi>
      </p>
      <div className="mt-0.5 flex items-baseline justify-between gap-5 text-[13px] leading-[1.45]">
        <span className="truncate font-medium text-foreground">
          <bdi>{node.node.label}</bdi>
        </span>
        <span className="font-medium tabular-nums text-foreground">
          <bdi dir="ltr">{format(node.value)}</bdi>
        </span>
      </div>
      <p className="mt-0.5 text-xs leading-[1.45] text-muted">
        <bdi dir="ltr">{shareText(node.value, total)}</bdi> {labels.ofTotal}
      </p>
    </motion.div>
  );
}

export function HiddenTable({
  nodes,
  label,
  format,
  labels,
}: {
  nodes: FlatNode[];
  label: string;
  format: (value: number) => string;
  labels: SunburstLabels;
}) {
  return (
    <div className="sr-only">
      <table>
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{labels.path}</th>
            <th scope="col">{labels.value}</th>
            <th scope="col">{labels.shareOfParent}</th>
          </tr>
        </thead>
        <tbody>
          {nodes.slice(1).map((node) => (
            <tr key={node.node.id}>
              <th scope="row">{node.path.slice(1).map((p) => p.node.label).join(" / ")}</th>
              <td>{format(node.value)}</td>
              <td>{shareText(node.value, node.parent?.value ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
