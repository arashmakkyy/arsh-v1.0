// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles = {
  presence: "arsh-alert-presence [min-width:0]",
  alert: "arsh-alert-alert [display:flex] [align-items:start] [gap:var(--space-3)] [border:1px_solid_var(--border)] [border-radius:var(--radius-control)] [padding:var(--space-4)] [background:var(--surface)] [box-shadow:var(--shadow-resting)]",
  icon: "arsh-alert-icon [position:relative] [display:grid] [flex:0_0_auto] [place-items:center] [width:18px] [height:18px] [margin-top:1px] [&_svg]:[display:block] [.arsh-alert-info_&]:[color:var(--info,var(--accent))] [.arsh-alert-success_&]:[color:var(--success)] [.arsh-alert-warning_&]:[color:var(--warning)] [.arsh-alert-danger_&]:[color:var(--danger)]",
  glyph: "arsh-alert-glyph [position:relative] [display:grid] [flex:0_0_auto] [place-items:center]",
  copy: "arsh-alert-copy [flex:1] [min-width:0]",
  content: "arsh-alert-content [position:relative]",
  title: "arsh-alert-title [position:relative] [display:block] [font-size:var(--text-sm)] [font-weight:500]",
  line: "arsh-alert-line [display:block]",
  description: "arsh-alert-description [position:relative] [margin-block:var(--space-1)_0] [margin-inline:0] [color:var(--text-secondary)] [font-size:var(--text-xs)] [&[data-motion-pop-id]]:[margin:0]",
  info: "arsh-alert-info",
  success: "arsh-alert-success",
  warning: "arsh-alert-warning",
  danger: "arsh-alert-danger",
  dismiss: "arsh-alert-dismiss [display:grid] [width:28px] [height:28px] [flex:0_0_auto] [place-items:center] [margin-block:-5px_-5px] [margin-inline:0_-6px] [border:0] [border-radius:var(--radius-pill)] [background:transparent] [color:var(--text-muted)] [cursor:pointer] [transition:transform_var(--duration-spring)_var(--ease-spring),background-color_var(--duration-fast)_var(--ease-standard),color_var(--duration-fast)_var(--ease-standard)] [&:active]:[transform:scale(.96)] [&:active]:[transition-duration:var(--duration-instant)] [&:active]:[transition-timing-function:var(--ease-standard)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[background:var(--surface-muted)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[color:var(--foreground)] motion-reduce:[transition:none] motion-reduce:[&:active]:[transform:none]",
} as const;

export default styles;
