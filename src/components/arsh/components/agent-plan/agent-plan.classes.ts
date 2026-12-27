const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset";

const fineHover = "[@media(hover:hover)_and_(pointer:fine)]";

const styles: Record<string, string> = {
  root: "arsh-agent-plan [container-type:inline-size] flex w-full min-w-0 flex-col overflow-hidden rounded-panel border border-border bg-surface font-sans text-sm leading-body tracking-body text-foreground shadow-resting",
  header: "px-4 pb-2 pt-4 [@container(max-width:420px)]:px-3 [@container(max-width:420px)]:pt-3",
  headerRow: "flex min-w-0 items-center justify-between gap-3",
  headerLeft: "flex min-w-0 items-center gap-2",
  headerLabel: "truncate text-sm font-medium text-foreground",
  modelName: "truncate text-xs font-normal text-muted",
  headerRight: "flex shrink-0 items-center gap-1.5 text-xs font-medium tabular-nums text-muted",
  goal: "m-0 mt-1.5 text-sm leading-body text-secondary",
  progressWrap: "mt-3 overflow-hidden",
  progressTrack: "h-[2px] w-full overflow-hidden rounded-full bg-border-subtle",
  progressFill: "h-full rounded-full bg-accent",
  draftList: "m-0 list-none p-1",
  runList: "m-0 flex list-none flex-col p-1",
  rowBase:
    "group relative grid grid-cols-[32px_minmax(0,1fr)_52px] items-start gap-x-2 rounded-control px-2 py-1.5 [@container(max-width:420px)]:gap-x-1.5 [@container(max-width:420px)]:px-1.5",
  draftRow: "overflow-hidden",
  draftRowInner:
    "grid grid-cols-[32px_minmax(0,1fr)_52px] items-start gap-x-2 rounded-control px-2 py-1.5 transition-colors [@container(max-width:420px)]:gap-x-1.5 [@container(max-width:420px)]:px-1.5",
  runRow: "transition-colors",
  grip: `mt-0.5 grid size-7 cursor-grab touch-none place-items-center rounded-control border-0 bg-transparent text-muted [-webkit-tap-highlight-color:transparent] transition-colors ${fineHover}:hover:bg-surface-muted ${fineHover}:hover:text-foreground active:cursor-grabbing motion-reduce:transition-none ${focus}`,
  remove: `mt-0.5 grid size-7 place-items-center justify-self-end rounded-control border-0 bg-transparent text-muted opacity-100 [-webkit-tap-highlight-color:transparent] transition-[opacity,color,background-color] duration-150 ${fineHover}:opacity-0 ${fineHover}:group-hover:opacity-100 ${fineHover}:group-focus-within:opacity-100 ${fineHover}:focus-visible:opacity-100 ${fineHover}:hover:bg-surface-muted ${fineHover}:hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset motion-reduce:transition-none`,
  titleField: `block w-full resize-none overflow-hidden rounded-[10px] border-0 bg-transparent px-1.5 py-1 text-start text-sm font-medium leading-5 tracking-body text-foreground placeholder:text-muted transition-colors focus-visible:bg-surface-muted/70 ${focus} motion-reduce:transition-none`,
  streamingField:
    "min-h-7 px-1.5 py-1 text-start text-sm font-medium leading-5 tracking-body text-foreground",
  note: "mt-1 flex items-center gap-1.5 px-1.5 text-xs leading-4 text-muted",
  noteText: "truncate",
  runMain: "min-w-0",
  runTitle:
    "min-w-0 px-1.5 py-1 text-start text-sm font-medium leading-5 tracking-body transition-colors duration-200 motion-reduce:transition-none",
  runTitleDone: "text-secondary",
  runTitleDefault: "text-foreground",
  trail: "flex min-w-0 items-center justify-end pt-1.5 text-xs tabular-nums text-muted",
  skippedLabel: "truncate text-[11px] leading-4 text-muted",
  substeps: "mt-0.5 flex flex-col gap-0.5 pb-0.5 ps-1.5",
  substepLine: "flex items-center gap-2 text-xs leading-5 text-muted",
  substepIcon: "grid size-4 shrink-0 place-items-center text-muted",
  errorBlock: "mt-1 flex flex-col gap-1.5 px-1.5 pb-1.5",
  errorText: "flex items-start gap-1.5 text-xs leading-5 text-danger",
  errorWord: "font-medium",
  errorActions: "flex flex-wrap items-center gap-1.5",
  smallButton: `inline-flex h-7 items-center gap-1.5 rounded-control border border-border bg-surface px-2.5 text-xs font-medium text-foreground [-webkit-tap-highlight-color:transparent] transition-colors ${fineHover}:hover:bg-surface-muted ${focus} motion-reduce:transition-none`,
  footer:
    "border-t border-border-subtle px-3 py-3 [@container(max-width:420px)]:px-2.5 [@container(max-width:420px)]:py-2.5",
  footerRow: "flex flex-wrap items-center justify-between gap-2",
  draftActions:
    "flex w-full flex-wrap items-center justify-end gap-2 [@container(max-width:420px)]:grid [@container(max-width:420px)]:grid-cols-3 [@container(max-width:420px)]:gap-1.5",
  button: `inline-flex h-8 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-control px-3 text-xs font-medium [-webkit-tap-highlight-color:transparent] transition-[background-color,color,opacity,transform] ${focus} active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40 motion-reduce:transition-none motion-reduce:active:scale-100 [@container(max-width:420px)]:w-full [@container(max-width:420px)]:px-1.5`,
  buttonPrimary: "border-0 bg-foreground text-background",
  buttonPrimaryHover: `${fineHover}:hover:bg-foreground/90`,
  buttonSecondary: "border border-border bg-surface text-foreground",
  buttonSecondaryHover: `${fineHover}:hover:bg-surface-muted`,
  buttonGhost: "border-0 bg-transparent text-secondary",
  buttonGhostHover: `${fineHover}:hover:bg-surface-muted ${fineHover}:hover:text-foreground`,
  footerNote: "text-xs leading-5 text-muted",
  doneSummary: "min-w-0 flex-1",
  doneSummaryText: "m-0 text-sm leading-5 text-secondary [text-wrap:pretty]",
  doneMeta: "mt-1 text-xs leading-5 tabular-nums text-muted",
  empty: "px-4 py-6 text-center text-sm text-muted [@container(max-width:420px)]:px-3",
  swap: "inline-grid min-w-0 items-center",
  swapChild: "col-start-1 row-start-1 min-w-0",
  wash: "pointer-events-none absolute inset-0 rounded-control bg-accent-subtle",
  srOnly: "sr-only",
};

export { focus, styles };
export default styles;
