// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  field: "arsh-otp-input-field [display:grid] [min-width:0]",
  label: "arsh-otp-input-label [margin-bottom:8px] [color:var(--foreground)] [font-size:var(--text-sm)] [font-weight:500] [line-height:var(--leading-body)]",
  inputs: "arsh-otp-input-inputs [position:relative] [display:flex] [width:fit-content] [max-width:100%] [gap:8px] [@media(max-width:360px)]:[gap:6px]",
  slot: "arsh-otp-input-slot [position:relative] [display:grid] [width:42px] [height:48px] [min-width:0] [flex:0_1_42px] [@media(max-width:360px)]:[height:44px]",
  input: "arsh-otp-input-input [width:100%] [height:100%] [min-width:0] [border:1px_solid_var(--border)] [border-radius:var(--radius-control)] [background:var(--surface)] [color:transparent] [caret-color:var(--accent)] [font:inherit] [font-size:var(--text-lg)] [font-variant-numeric:tabular-nums] [text-align:center] [outline:none] [transition:border-color_var(--duration-fast)_var(--ease-standard),background-color_var(--duration-fast)_var(--ease-standard)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover:not(:disabled,_[data-filled=true],_[aria-invalid=true])]:[border-color:var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover:not(:disabled,_[data-filled=true],_[aria-invalid=true])]:[background:var(--surface-muted)] [&[data-filled=true]]:[border-color:var(--accent)] [&[data-filled=true]]:[background:var(--accent-subtle)] [&:focus-visible]:[outline:none] [&[aria-invalid=true]]:[border-color:var(--danger)] [&[aria-invalid=true]]:[background:color-mix(in_srgb,var(--danger)_7%,var(--surface))] [&:disabled]:[cursor:not-allowed] [&:disabled]:[opacity:.48] [&:disabled]:[background:var(--surface-muted)] [@media(forced-colors:active)]:[&:focus-visible]:[outline:2px_solid_CanvasText] [@media(forced-colors:active)]:[&:focus-visible]:[outline-offset:2px] [@media(forced-colors:active)]:[color:CanvasText] motion-reduce:[transition:none]",
  glyph: "arsh-otp-input-glyph [position:absolute] [inset:0] [display:grid] [place-items:center] [color:var(--foreground)] [font-size:var(--text-lg)] [font-variant-numeric:tabular-nums] [pointer-events:none] [.arsh-otp-input-input:disabled_~_&]:[opacity:.48] [@media(forced-colors:active)]:[display:none]",
  ring: "arsh-otp-input-ring [position:absolute] [top:0] [inset-inline-start:0] [height:100%] [z-index:2] [border:1px_solid_var(--accent-strong)] [border-radius:var(--radius-control)] [pointer-events:none] [transition:border-color_var(--duration-fast)_var(--ease-standard)] [.arsh-otp-input-inputs[data-invalid=true]_&]:[border-color:var(--danger)] [@media(forced-colors:active)]:[display:none] motion-reduce:[transition:none]",
  messageSlot: "arsh-otp-input-messageSlot [display:block] [overflow:hidden]",
  description: "arsh-otp-input-description [display:block] [padding-top:8px] [font-size:var(--text-xs)] [line-height:var(--leading-body)] [color:var(--text-muted)]",
  error: "arsh-otp-input-error [display:block] [padding-top:8px] [font-size:var(--text-xs)] [line-height:var(--leading-body)] [color:var(--danger)]",
  words: "arsh-otp-input-words [position:relative] [display:block]",
  word: "arsh-otp-input-word [display:inline-block] [white-space:pre]",
  srOnly: "arsh-otp-input-srOnly [position:absolute] [width:1px] [height:1px] [overflow:hidden] [clip-path:inset(50%)] [white-space:nowrap]",
};

export default styles;
