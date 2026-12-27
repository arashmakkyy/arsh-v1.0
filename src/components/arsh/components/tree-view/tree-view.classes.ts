// Tailwind utility map generated for this Arsh UI item. Do not edit by hand.
const styles: Record<string, string> = {
  tree: "arsh-tree-view-tree [display:block] [width:100%] [min-width:0] [box-sizing:border-box] [padding-block:6px_8px] [padding-inline:8px] [border:1px_solid_var(--border)] [border-radius:16px] [background:var(--surface)] [color:var(--foreground)] [overflow:hidden]",
  row: "arsh-tree-view-row [position:relative] [display:flow-root] [min-width:0] [height:38px]",
  item: "arsh-tree-view-item [position:relative] [display:flex] [width:100%] [min-width:0] [height:36px] [margin-top:2px] [align-items:center] [gap:8px] [padding-block:0] [padding-inline:10px] [padding-inline-start:calc(10px_+_(var(--tree-depth)_-_1)_*_18px)] [border:0] [border-radius:10px] [background:transparent] [color:var(--text-secondary)] [font:inherit] [font-size:var(--text-sm)] [line-height:1] [text-align:start] [cursor:pointer] [outline:none] [transition:color_var(--duration-fast)_var(--ease-standard),background-color_var(--duration-fast)_var(--ease-standard)] [&[aria-selected=true]]:[color:var(--foreground)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[background:var(--surface-muted)] [@media(hover:hover)_and_(pointer:fine)]:[&:hover]:[color:var(--foreground)] motion-reduce:[transition:none]",
  selection: "arsh-tree-view-selection [position:absolute] [inset:0] [z-index:0] [border-radius:10px] [background:var(--surface-muted)]",
  branch: "arsh-tree-view-branch [position:absolute] [top:4px] [bottom:4px] [inset-inline-start:calc(16.5px_+_(var(--tree-depth)_-_2)_*_18px)] [z-index:1] [width:1px] [background:var(--border)] [transform-origin:top] [pointer-events:none]",
  disclosure: "arsh-tree-view-disclosure [position:relative] [z-index:1] [display:grid] [width:14px] [height:16px] [flex:0_0_14px] [place-items:center] [color:var(--text-muted)]",
  icon: "arsh-tree-view-icon [position:relative] [z-index:1] [display:grid] [width:16px] [height:16px] [flex:0_0_16px] [place-items:center] [color:var(--text-muted)] [transition:color_var(--duration-fast)_var(--ease-standard)] motion-reduce:[transition:none]",
  label: "arsh-tree-view-label [position:relative] [z-index:1] [min-width:0] [overflow:hidden] [line-height:1.45] [text-overflow:ellipsis] [white-space:nowrap]",
  folder: "arsh-tree-view-folder [color:var(--text-secondary)] [.arsh-tree-view-item[aria-expanded=true]_&]:[color:var(--foreground)] [.arsh-tree-view-item[aria-selected=true]_&]:[color:var(--foreground)]",
  folderGlyph: "arsh-tree-view-folderGlyph [position:absolute] [inset:0] [display:grid] [place-items:center]",
  typescript: "arsh-tree-view-typescript [color:color-mix(in_oklab,#3178c6_78%,var(--foreground))]",
  stylesheet: "arsh-tree-view-stylesheet [color:color-mix(in_oklab,#8b6ace_73%,var(--foreground))]",
  markdown: "arsh-tree-view-markdown [color:color-mix(in_oklab,#38896b_74%,var(--foreground))]",
  json: "arsh-tree-view-json [color:color-mix(in_oklab,#c48637_78%,var(--foreground))]",
};

export default styles;
