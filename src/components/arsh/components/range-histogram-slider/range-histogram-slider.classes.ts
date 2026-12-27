// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  root: "arsh-range-histogram-slider-root [--histogram-height:76px] [--histogram-thumb:22px] [--histogram-track:4px] [display:grid] [width:100%] [min-width:0] [gap:var(--space-3)] [color:var(--foreground)] [font-size:var(--text-sm)] [line-height:var(--leading-body)] [letter-spacing:var(--tracking-body)] [user-select:none] [-webkit-user-select:none] [&[data-dragging]]:[cursor:grabbing] [&[data-disabled]]:[opacity:.5]",
  header: "arsh-range-histogram-slider-header [display:flex] [min-width:0] [align-items:baseline] [justify-content:space-between] [gap:var(--space-4)]",
  label: "arsh-range-histogram-slider-label [min-width:0] [font-weight:500]",
  readout: "arsh-range-histogram-slider-readout [display:inline-flex] [flex:none] [align-items:baseline] [gap:.3em] [color:var(--text-secondary)] [font-variant-numeric:tabular-nums] [white-space:nowrap]",
  dash: "arsh-range-histogram-slider-dash [color:var(--text-muted)]",
  control: "arsh-range-histogram-slider-control [position:relative] [display:grid] [cursor:pointer] [touch-action:pan-y] [-webkit-tap-highlight-color:transparent] [.arsh-range-histogram-slider-root[data-dragging]_&]:[cursor:grabbing] [.arsh-range-histogram-slider-root[data-disabled]_&]:[cursor:not-allowed]",
  chart: "arsh-range-histogram-slider-chart [position:relative] [height:var(--histogram-height)] [margin-block:0] [margin-inline:calc(var(--histogram-thumb)_/_2)]",
  bars: "arsh-range-histogram-slider-bars [position:absolute] [inset:0] [display:flex] [align-items:flex-end] [gap:2px]",
  bar: "arsh-range-histogram-slider-bar [flex:1_1_0] [min-width:0] [border-start-start-radius:3px] [border-start-end-radius:3px] [border-end-end-radius:1px] [border-end-start-radius:1px] [background:color-mix(in_oklab,var(--foreground)_11%,transparent)] [.arsh-range-histogram-slider-lit_&]:[background:var(--control-fill)]",
  lit: "arsh-range-histogram-slider-lit",
  row: "arsh-range-histogram-slider-row [position:relative] [height:var(--control-height-sm)]",
  track: "arsh-range-histogram-slider-track [position:absolute] [top:50%] [inset-inline-end:calc(var(--histogram-thumb)_/_2)] [inset-inline-start:calc(var(--histogram-thumb)_/_2)] [height:var(--histogram-track)] [margin-top:calc(var(--histogram-track)_/_-2)] [border-radius:var(--radius-pill)] [background:var(--control-track)]",
  fill: "arsh-range-histogram-slider-fill [position:absolute] [inset:0] [border-radius:inherit] [background:var(--control-fill)]",
  thumbs: "arsh-range-histogram-slider-thumbs [position:absolute] [inset-block:0] [inset-inline:calc(var(--histogram-thumb)_/_2)] [pointer-events:none]",
  layer: "arsh-range-histogram-slider-layer [position:absolute] [inset:0]",
  guide: "arsh-range-histogram-slider-guide [position:absolute] [inset-inline-end:0] [bottom:50%] [width:1px] [height:calc(var(--histogram-height)_+_50%_+_2px)] [translate:50%_0] [background:color-mix(in_oklab,var(--foreground)_40%,transparent)] [opacity:0] [transform:scaleY(.6)] [transform-origin:50%_100%] [transition:opacity_var(--duration-fast)_var(--ease-standard),transform_var(--duration-standard)_var(--ease-enter)] [&[data-on]]:[opacity:1] [&[data-on]]:[transform:none] motion-reduce:[transition:none] motion-reduce:[transform:none]",
  thumb: 'arsh-range-histogram-slider-thumb [position:absolute] [top:50%] [inset-inline-end:0] [box-sizing:border-box] [width:var(--histogram-thumb)] [height:var(--histogram-thumb)] [translate:50%_-50%] [border:0] [border-radius:var(--radius-pill)] [background:var(--control-thumb)] [box-shadow:var(--control-thumb-shadow)] [pointer-events:auto] [cursor:grab] [&::after]:[content:""] [&::after]:[position:absolute] [&::after]:[inset:-11px] [&::after]:[border-radius:inherit] [.arsh-range-histogram-slider-root[data-dragging]_&]:[cursor:grabbing] [.arsh-range-histogram-slider-root[data-disabled]_&]:[cursor:not-allowed]',
};

export default styles;
