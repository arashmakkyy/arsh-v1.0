// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  button: "arsh-copy-button-button [display:inline-flex] [width:max-content] [max-width:100%] [min-height:var(--control-height-sm)] [align-items:center] [justify-content:center] [gap:var(--space-2)] [border:1px_solid_var(--border)] [border-radius:var(--radius-control)] [padding-block:0] [padding-inline:var(--space-3)] [background:var(--surface)] [color:var(--foreground)] [font:inherit] [font-size:var(--text-sm)] [font-weight:500] [line-height:1] [cursor:pointer] [touch-action:manipulation] [user-select:none] [-webkit-user-select:none] [-webkit-tap-highlight-color:transparent] [transition:background-color_var(--duration-fast)_var(--ease-standard),border-color_var(--duration-fast)_var(--ease-standard),color_var(--duration-fast)_var(--ease-standard)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover:not(:disabled)]:[background:var(--surface-muted)] [@media(hover:none)]:[&:active:not(:disabled)]:[background:var(--surface-muted)] [&:disabled]:[cursor:not-allowed] [&:disabled]:[opacity:.5] motion-reduce:[transition:none]",
  plain: "arsh-copy-button-plain [@media(hover:hover)_and_(pointer:fine)]:[&:hover:not(:disabled)]:[color:var(--foreground)] [@media(hover:none)]:[&:active:not(:disabled)]:[color:var(--foreground)] [border-color:transparent] [background:transparent] [color:var(--text-secondary)]",
  glyph: "arsh-copy-button-glyph [position:relative] [display:grid] [flex:none] [place-items:center] [color:inherit] [transition:color_var(--duration-fast)_var(--ease-standard)] [&[data-state=copied]]:[color:var(--success)] [&[data-state=error]]:[color:var(--danger)] motion-reduce:[transition:none]",
  glyphLayer: "arsh-copy-button-glyphLayer [display:grid] [grid-area:1_/_1] [place-items:center] [&_svg]:[display:block] [&_svg]:[overflow:visible]",
  label: "arsh-copy-button-label [display:inline-grid] [min-width:0] [align-items:center] [justify-items:center] [white-space:nowrap]",
  sizer: "arsh-copy-button-sizer [grid-area:1_/_1] [padding-block:2px] [white-space:nowrap] [visibility:hidden]",
  word: "arsh-copy-button-word [grid-area:1_/_1] [padding-block:2px] [white-space:nowrap] [display:block]",
  iconOnly: 'arsh-copy-button-iconOnly [width:var(--control-height-sm)] [padding:0] [@media(pointer:coarse)]:[position:relative] [@media(pointer:coarse)]:[&::after]:[position:absolute] [@media(pointer:coarse)]:[&::after]:[inset:calc((40px_-_var(--control-height-sm))_/_-2)] [@media(pointer:coarse)]:[&::after]:[content:""]',
  srOnly: "arsh-copy-button-srOnly [position:absolute] [width:1px] [height:1px] [overflow:hidden] [clip:rect(0,0,0,0)] [white-space:nowrap]",
};

export default styles;
