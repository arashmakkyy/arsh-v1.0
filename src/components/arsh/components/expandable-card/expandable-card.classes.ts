// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  track: "arsh-expandable-card-track [display:flex] [width:100%] [min-width:0] [justify-content:center]",
  card: "arsh-expandable-card-card [width:100%] [max-width:var(--expandable-card-width,100%)] [overflow:hidden] [border:1px_solid_var(--border)] [border-radius:var(--radius-surface)] [background:var(--surface)] [box-shadow:var(--shadow-resting)] [&[data-expanded=true]]:[max-width:var(--expandable-card-expanded-width,var(--expandable-card-width,100%))] [&[data-measured]]:[max-width:100%]",
  trigger: "arsh-expandable-card-trigger [display:flex] [width:100%] [min-height:64px] [align-items:center] [justify-content:space-between] [gap:var(--space-5)] [border:0] [padding-block:var(--space-4)] [padding-inline:var(--space-5)] [background:transparent] [color:var(--foreground)] [font:inherit] [text-align:start] [cursor:pointer] [-webkit-tap-highlight-color:transparent] [transition:background-color_var(--duration-fast)_var(--ease-standard)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[background:var(--surface-muted)] [&:active]:[background:var(--surface-muted)] motion-reduce:[transition:none]",
  arrow: "arsh-expandable-card-arrow [@media(hover:hover)_and_(pointer:fine)]:[.arsh-expandable-card-trigger:hover_&]:[color:var(--foreground)] [display:inline-flex] [flex:0_0_auto] [align-items:center] [justify-content:center] [color:var(--text-muted)] [transition:color_var(--duration-fast)_var(--ease-standard)] [.arsh-expandable-card-card[data-expanded=true]_&]:[color:var(--foreground)] motion-reduce:[transition:none]",
  copy: "arsh-expandable-card-copy [min-width:0] [&_strong]:[display:block] [&_strong]:[font-size:var(--text-sm)] [&_strong]:[font-weight:500]",
  description: "arsh-expandable-card-description [display:block] [margin-top:4px] [color:var(--text-muted)] [font-size:var(--text-xs)] [font-variant-numeric:tabular-nums]",
  roll: "arsh-expandable-card-roll [position:relative] [display:block]",
  word: "arsh-expandable-card-word [display:inline-block] [white-space:pre]",
  srOnly: "arsh-expandable-card-srOnly [position:absolute] [width:1px] [height:1px] [overflow:hidden] [clip-path:inset(50%)] [white-space:nowrap]",
  panel: "arsh-expandable-card-panel [overflow:hidden] [box-shadow:inset_0_1px_0_var(--border)] [background:var(--surface-muted)] [color:var(--text-secondary)] [font-size:var(--text-sm)]",
  panelInner: "arsh-expandable-card-panelInner [max-width:none] [padding-block:var(--space-4)_var(--space-5)] [padding-inline:var(--space-5)]",
};

export default styles;
