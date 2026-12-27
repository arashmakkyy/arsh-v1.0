// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  field: "arsh-rating-field [display:grid] [justify-items:start] [gap:6px] [min-width:0]",
  label: "arsh-rating-label [color:var(--foreground)] [font-size:var(--text-sm)] [font-weight:500] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)]",
  row: "arsh-rating-row [display:flex] [flex-wrap:wrap] [align-items:center] [column-gap:8px] [row-gap:2px] [max-width:100%]",
  stars: "arsh-rating-stars [--cell:36px] [--glyph:24px] [display:inline-flex] [gap:2px] [margin-inline:calc((var(--glyph)_-_var(--cell))_/_2)] [touch-action:pan-y] [user-select:none] [-webkit-user-select:none] [.arsh-rating-sm_&]:[--cell:28px] [.arsh-rating-sm_&]:[--glyph:18px] [.arsh-rating-lg_&]:[--cell:44px] [.arsh-rating-lg_&]:[--glyph:30px] [.arsh-rating-field[data-disabled]_&]:[opacity:.5]",
  sm: "arsh-rating-sm",
  lg: "arsh-rating-lg",
  cell: "arsh-rating-cell [position:relative] [display:grid] [width:var(--cell)] [height:var(--cell)] [flex:none] [place-items:center] [border-radius:calc(var(--radius-control)_-_6px)]",
  hit: "arsh-rating-hit [position:absolute] [inset:0] [margin:0] [border:0] [border-radius:inherit] [padding:0] [background:transparent] [cursor:pointer] [-webkit-tap-highlight-color:transparent] [&:focus-visible]:[outline:none] [&:disabled]:[cursor:default]",
  half: "arsh-rating-half [z-index:1] [inset-inline-end:50%] [border-start-end-radius:0] [border-end-end-radius:0]",
  lift: "arsh-rating-lift [display:grid] [width:var(--glyph)] [height:var(--glyph)] [pointer-events:none]",
  pop: "arsh-rating-pop [display:grid] [width:var(--glyph)] [height:var(--glyph)] [pointer-events:none]",
  base: "arsh-rating-base [display:grid] [grid-area:1_/_1] [&_svg]:[width:var(--glyph)] [&_svg]:[height:var(--glyph)] [&_svg]:[fill:transparent] [&_svg]:[stroke:var(--border-strong)] [&_svg]:[transition:fill_var(--duration-standard)_var(--ease-standard),stroke_var(--duration-standard)_var(--ease-standard)] [.arsh-rating-stars[data-rated]_&_svg]:[fill:var(--border)] [.arsh-rating-stars[data-rated]_&_svg]:[stroke:var(--border)] motion-reduce:[&_svg]:[transition:none]",
  kept: "arsh-rating-kept [display:grid] [grid-area:1_/_1] [&_svg]:[width:var(--glyph)] [&_svg]:[height:var(--glyph)] [color:color-mix(in_oklab,var(--warning)_30%,transparent)] [&_svg]:[fill:currentColor] [&_svg]:[stroke:currentColor]",
  fill: "arsh-rating-fill [display:grid] [grid-area:1_/_1] [&_svg]:[width:var(--glyph)] [&_svg]:[height:var(--glyph)] [color:var(--warning)] [&_svg]:[fill:currentColor] [&_svg]:[stroke:currentColor]",
  value: "arsh-rating-value [display:inline-grid] [color:var(--text-secondary)] [font-size:var(--text-sm)] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)] [font-variant-numeric:tabular-nums] [white-space:nowrap] [transition:color_var(--duration-fast)_var(--ease-standard)] [&[data-empty]]:[color:var(--text-muted)] [&_>_*]:[grid-area:1_/_1] [.arsh-rating-field[data-disabled]_&]:[opacity:.5] motion-reduce:[transition:none]",
  sizer: "arsh-rating-sizer [visibility:hidden]",
  description: "arsh-rating-description [color:var(--text-muted)] [font-size:var(--text-xs)] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)] [font-variant-numeric:tabular-nums]",
  roll: "arsh-rating-roll [position:relative] [display:block]",
  word: "arsh-rating-word [display:inline-block] [white-space:pre]",
  srOnly: "arsh-rating-srOnly [position:absolute] [width:1px] [height:1px] [overflow:hidden] [clip-path:inset(50%)] [white-space:nowrap]",
};

export default styles;
