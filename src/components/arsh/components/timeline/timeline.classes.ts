// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  root: "arsh-timeline-root [--marker:28px] [--marker-top:8px] [--line-gap:4px] [position:relative] [display:grid] [min-width:0] [color:var(--foreground)]",
  scroller: "arsh-timeline-scroller [min-width:0] [overflow-anchor:none] [&[data-scrolls]]:[max-height:var(--timeline-height)] [&[data-scrolls]]:[overflow-y:auto] [&[data-scrolls]]:[overscroll-behavior:contain] [&[data-scrolls]]:[scrollbar-color:var(--border-strong)_transparent] [&[data-scrolls]]:[scrollbar-width:thin] [&[data-scrolls]]:[mask-image:linear-gradient(to_bottom,#000_calc(100%_-_var(--timeline-feather)),transparent)] [&[data-scrolls]]:[transition:--timeline-feather_var(--duration-standard)_var(--ease-standard)] [&[data-more]]:[--timeline-feather:36px] motion-reduce:[&[data-scrolls]]:[transition:--timeline-feather_var(--duration-instant)_var(--ease-standard)]",
  group: "arsh-timeline-group [position:relative] [&[data-entering]]:[overflow:clip]",
  day: "arsh-timeline-day [position:sticky] [z-index:2] [top:0] [display:flex] [align-items:baseline] [justify-content:space-between] [gap:var(--space-3)] [padding-block:var(--space-2)_var(--space-2)] [padding-inline:0_var(--space-3)] [background:var(--timeline-surface,var(--surface))] [color:var(--foreground)] [font-size:var(--text-sm)] [font-weight:500] [line-height:var(--leading-body)]",
  count: "arsh-timeline-count [color:var(--text-muted)] [font-size:var(--text-xs)] [font-weight:400] [font-variant-numeric:tabular-nums]",
  rolling: "arsh-timeline-rolling [display:inline-flex]",
  place: "arsh-timeline-place [position:relative] [display:inline-flex] [overflow:clip] [overflow-clip-margin:.15em]",
  rise: "arsh-timeline-rise [position:relative] [display:inline-flex]",
  riseLine: "arsh-timeline-riseLine [display:inline-block] [white-space:nowrap]",
  list: "arsh-timeline-list [margin-block:0_var(--space-3)] [margin-inline:0] [padding:0] [list-style:none]",
  item: "arsh-timeline-item [position:relative] [padding-inline-start:calc(var(--marker)_+_var(--space-2))] [&[data-entering]]:[overflow:clip]",
  marker: 'arsh-timeline-marker [position:absolute] [z-index:1] [top:var(--marker-top)] [inset-inline-start:0] [display:grid] [width:var(--marker)] [height:var(--marker)] [place-items:center] [border-radius:var(--radius-pill)] [color:var(--text-secondary)] [&_img]:[display:block] [&_img]:[width:100%] [&_img]:[height:100%] [&_img]:[border-radius:inherit] [&_img]:[object-fit:cover] [&::after]:[content:""] [&::after]:[position:absolute] [&::after]:[inset:0] [&::after]:[border:1px_solid_color-mix(in_oklab,var(--foreground)_10%,transparent)] [&::after]:[border-radius:inherit] [&::after]:[pointer-events:none] [&[data-tone]]:[background:var(--surface)] [&[data-tone=success]]:[background:color-mix(in_oklab,var(--success)_12%,var(--surface))] [&[data-tone=success]]:[color:var(--success)] [&[data-tone=danger]]:[background:color-mix(in_oklab,var(--danger)_12%,var(--surface))] [&[data-tone=danger]]:[color:var(--danger)] [&_svg]:[width:14px] [&_svg]:[height:14px] [&_svg]:[stroke-width:2]',
  segment: "arsh-timeline-segment [position:absolute] [top:calc(var(--marker-top)_+_var(--marker)_+_var(--line-gap))] [bottom:calc(var(--line-gap)_-_var(--marker-top))] [inset-inline-start:calc(var(--marker)_/_2_-_.5px)] [width:1px] [background:var(--border-strong)] [transform-origin:50%_0]",
  content: "arsh-timeline-content [min-width:0]",
  trigger: "arsh-timeline-trigger [display:grid] [width:100%] [grid-template-columns:minmax(0,1fr)_auto] [align-items:start] [column-gap:var(--space-3)] [margin:0] [padding-block:12px] [padding-inline:var(--space-3)] [border:0] [border-radius:var(--radius-control)] [background:transparent] [color:inherit] [font:inherit] [text-align:start] [-webkit-tap-highlight-color:transparent] [transition:background-color_var(--duration-fast)_var(--ease-standard)] [button&]:[grid-template-columns:minmax(0,1fr)_auto_16px] [button&]:[cursor:pointer] [@media(hover:hover)_and_(pointer:fine)]:[button&:hover]:[background:var(--surface-muted)] [button&:active]:[background:var(--surface-muted)] [@media(max-width:420px)]:[column-gap:var(--space-2)] [@media(max-width:420px)]:[padding-inline:var(--space-2)] motion-reduce:[transition:none]",
  text: "arsh-timeline-text [display:grid] [min-width:0] [gap:2px]",
  title: "arsh-timeline-title [color:var(--text-secondary)] [font-size:var(--text-sm)] [line-height:20px]",
  actor: "arsh-timeline-actor [color:var(--foreground)] [font-weight:500]",
  meta: "arsh-timeline-meta [color:var(--text-muted)] [font-size:var(--text-xs)] [line-height:var(--leading-body)]",
  time: "arsh-timeline-time [display:flex] [min-width:2.75rem] [justify-content:flex-end] [color:var(--text-muted)] [font-size:var(--text-xs)] [line-height:20px] [font-variant-numeric:tabular-nums] [white-space:nowrap]",
  chevron: "arsh-timeline-chevron [display:grid] [height:20px] [place-items:center] [color:var(--text-muted)]",
  detail: "arsh-timeline-detail [overflow:clip] [overflow-clip-margin:4px]",
  detailInner: "arsh-timeline-detailInner [padding-block:0_var(--space-4)] [padding-inline:var(--space-3)] [color:var(--text-secondary)] [font-size:var(--text-sm)] [line-height:var(--leading-body)] [@media(max-width:420px)]:[padding-inline:var(--space-2)]",
  srOnly: "arsh-timeline-srOnly [position:absolute] [width:1px] [height:1px] [overflow:hidden] [clip-path:inset(50%)] [white-space:nowrap]",
};

export default styles;
