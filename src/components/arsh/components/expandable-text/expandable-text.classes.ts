// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  root: "arsh-expandable-text-root [--expandable-text-lines:3] [display:grid] [justify-items:start] [gap:var(--space-2)] [min-width:0] [color:var(--text-secondary)] [font-size:var(--text-sm)] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)]",
  content: "arsh-expandable-text-content [position:relative] [width:100%] [min-width:0] [overflow:hidden] [overflow-wrap:anywhere] [&[data-clamped]]:[max-height:calc(var(--expandable-text-lines)_*_1.4em)] [&[data-clamped]]:[max-height:calc(var(--expandable-text-lines)_*_1lh)]",
  probe: "arsh-expandable-text-probe [position:absolute] [top:0] [inset-inline-start:0] [width:0] [height:calc(var(--expandable-text-lines)_*_1.4em)] [height:calc(var(--expandable-text-lines)_*_1lh)] [visibility:hidden] [pointer-events:none]",
  inner: "arsh-expandable-text-inner [&_>_:first-child]:[margin-top:0] [&_>_:last-child]:[margin-bottom:0] [&_p]:[margin-block:0_.75em] [&_p]:[margin-inline:0]",
  toggle: "arsh-expandable-text-toggle [display:inline-flex] [align-items:center] [gap:var(--space-1)] [min-height:28px] [margin-block:0_0] [margin-inline:-2px_0] [padding-block:0] [padding-inline:2px] [border:0] [border-radius:8px] [background:transparent] [color:var(--foreground)] [font:inherit] [font-weight:500] [cursor:pointer] [-webkit-tap-highlight-color:transparent] [transition:color_var(--duration-fast)_var(--ease-standard),transform_var(--duration-fast)_var(--ease-standard)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[color:var(--text-secondary)] [&:active]:[color:var(--text-muted)] motion-safe:[&:active]:[transform:scale(.97)] motion-reduce:[transition:none]",
  labels: "arsh-expandable-text-labels [display:inline-grid] [justify-items:start]",
  label: "arsh-expandable-text-label [grid-area:1_/_1] [opacity:0] [filter:blur(2px)] [transform:translateY(-4px)] [transition:opacity_var(--duration-standard)_var(--ease-standard),transform_var(--duration-considered)_var(--ease-standard),filter_var(--duration-standard)_var(--ease-standard)] [pointer-events:none] [&[data-active]]:[opacity:1] [&[data-active]]:[filter:blur(0)] [&[data-active]]:[transform:none] [.arsh-expandable-text-label_+_&:not([data-active])]:[transform:translateY(4px)] motion-reduce:[transition:none]",
  icon: "arsh-expandable-text-icon [display:inline-flex] [color:var(--text-muted)]",
};

export default styles;
