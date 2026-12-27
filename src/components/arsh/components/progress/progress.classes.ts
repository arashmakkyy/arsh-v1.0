// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  progress: "arsh-progress-progress [width:100%] [color:var(--text-secondary)] [font-size:var(--text-sm)]",
  meta: "arsh-progress-meta [display:flex] [justify-content:space-between] [gap:12px] [margin-bottom:8px] [line-height:var(--leading-body)]",
  label: "arsh-progress-label [position:relative] [min-width:0]",
  line: "arsh-progress-line [display:block]",
  value: "arsh-progress-value [display:inline-flex] [flex:none] [align-items:center] [gap:4px] [color:var(--text-muted)] [font-variant-numeric:tabular-nums]",
  count: 'arsh-progress-count [display:inline-grid] [justify-items:end] [&::before]:[content:"100%"] [&::before]:[height:0] [&::before]:[overflow:hidden] [&::before]:[visibility:hidden]',
  done: "arsh-progress-done [display:grid] [place-items:center] [color:var(--success)]",
  track: "arsh-progress-track [height:7px] [overflow:hidden] [border:1px_solid_var(--border)] [border-radius:99px] [background:var(--surface-muted)]",
  fill: "arsh-progress-fill [display:block] [width:100%] [height:100%] [border-radius:inherit] [background:var(--accent)] [transition:background-color_var(--duration-standard)_var(--ease-standard)] [.arsh-progress-progress[data-complete]_&]:[background:var(--success)] [.arsh-progress-progress[data-complete]_&]:[transition-delay:var(--duration-standard)] motion-reduce:[transition:none] motion-reduce:[.arsh-progress-progress[data-complete]_&]:[transition:none]",
};

export default styles;
