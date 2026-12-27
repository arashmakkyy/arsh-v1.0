const focus =
  "outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset";

const buttonBase =
  "arsh-agent-status-button relative inline-flex shrink-0 cursor-pointer touch-manipulation select-none items-center justify-center whitespace-nowrap border border-transparent font-sans text-sm font-medium leading-[1.45] tracking-normal [-webkit-tap-highlight-color:transparent] transition-[color,background-color,border-color,opacity,box-shadow] duration-[var(--duration-fast)] ease-standard";

const styles = {
  root: "arsh-agent-status relative inline-flex h-10 max-w-full flex-none items-center align-middle font-sans text-sm leading-[1.45] tracking-[-0.005em] text-foreground",
  surface:
    "arsh-agent-status-surface absolute top-0 z-[1] box-border flex flex-col overflow-hidden rounded-[20px] border border-border bg-surface data-[expanded=true]:z-30 data-[expanded=true]:rounded-[22px] data-[expanded=true]:shadow-floating",
  row: "relative flex h-[38px] min-w-0 flex-none items-center",
  head: `${focus} arsh-agent-status-head relative flex h-[38px] min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-[19px] border-0 bg-transparent ps-[7px] pe-[14px] text-start text-inherit transition-colors duration-150 [-webkit-tap-highlight-color:transparent] data-[actions]:pe-[10px] [font:inherit]`,
  orbSpace: "relative grid size-6 flex-none place-items-center",
  labelSlot:
    "arsh-agent-status-label-slot relative flex h-5 min-w-0 flex-[0_1_auto] items-center overflow-hidden",
  labelUnit: "arsh-agent-status-label-unit flex h-5 flex-none items-center gap-1.5 whitespace-nowrap",
  toneQuiet: "arsh-agent-status-tone-quiet",
  toneLive: "arsh-agent-status-tone-live",
  labelIcon: "arsh-agent-status-label-icon shrink-0 text-secondary",
  labelText: "arsh-agent-status-label-text text-sm font-normal leading-5",
  count: "arsh-agent-status-count tabular-nums",
  timer:
    "arsh-agent-status-timer ms-auto flex-none whitespace-nowrap ps-1 text-sm leading-5 tabular-nums text-muted",
  actions: "arsh-agent-status-actions flex flex-none items-center gap-1 pe-1",
  button: `${focus} ${buttonBase} h-[30px] min-h-[30px] gap-1.5 rounded-[15px] px-3`,
  buttonIcon: "min-w-8 px-0",
  secondary:
    "arsh-agent-status-secondary border-border bg-surface text-foreground hover:bg-surface-muted hover:shadow-resting active:bg-surface-muted active:text-foreground",
  accent:
    "arsh-agent-status-accent border-accent bg-accent text-accent-foreground hover:opacity-[.91] hover:shadow-resting active:opacity-[.84]",
  ghost:
    "arsh-agent-status-ghost border-transparent bg-transparent text-secondary hover:bg-surface-muted hover:text-foreground active:bg-surface-muted active:text-foreground",
  labelSlotButton:
    "arsh-agent-status-button-label-slot relative inline-flex min-w-0 items-center justify-center",
  labelContent: "arsh-agent-status-button-label-content inline-flex flex-none items-center",
  labelPhase:
    "arsh-agent-status-button-label-phase inline-flex items-center justify-center gap-2 whitespace-nowrap",
  icon: "size-4 shrink-0",
  body: "arsh-agent-status-body box-border grid w-[var(--panel-w)] flex-none grid-cols-[minmax(0,1fr)] gap-3 p-[6px_12px_12px]",
  progress: "arsh-agent-status-progress grid gap-2 pt-0.5",
  meta: "arsh-agent-status-meta flex items-center justify-between gap-3 whitespace-nowrap px-0.5 text-xs leading-4 tabular-nums text-muted",
  agentName: "arsh-agent-status-agent-name overflow-hidden text-ellipsis whitespace-nowrap",
  segments: "arsh-agent-status-segments flex h-[3px] gap-[3px]",
  segment:
    "arsh-agent-status-segment relative min-w-0 flex-1 overflow-hidden rounded-pill bg-border transition-colors duration-[var(--duration-standard)] ease-standard",
  segmentFill: "arsh-agent-status-segment-fill absolute inset-0 rounded-[inherit] bg-accent",
  steps: "arsh-agent-status-steps relative m-0 grid list-none p-0",
  step: "arsh-agent-status-step grid grid-cols-[16px_minmax(0,1fr)_auto] items-start gap-x-3 py-1",
  stepIcon: "arsh-agent-status-step-icon grid h-5 place-items-center text-muted",
  stepText: "arsh-agent-status-step-text relative min-w-0 text-sm leading-5 text-secondary",
  stepLabel: "arsh-agent-status-step-label block [overflow-wrap:anywhere]",
  stepTime:
    "arsh-agent-status-step-time min-w-[3ch] whitespace-nowrap text-end text-xs leading-5 tabular-nums text-muted",
  empty: "arsh-agent-status-empty m-0 px-0.5 pt-1 text-sm leading-5 text-secondary",
  footer: "arsh-agent-status-footer flex min-h-8 items-center gap-1.5",
  footerSlot: "arsh-agent-status-slot inline-flex",
  footerButton: `${focus} ${buttonBase} h-8 min-h-8 gap-2 rounded-[13px] px-3`,
  open: "arsh-agent-status-open ms-auto",
  openIcon: "w-8 px-0",
  ghosts:
    "arsh-agent-status-ghosts pointer-events-none invisible absolute start-0 top-0 size-0 overflow-hidden",
  ghostBox:
    "arsh-agent-status-ghost-box absolute start-0 top-0 box-border flex h-10 w-max items-center border border-transparent",
  srOnly: "sr-only",
} satisfies Record<string, string>;

export { focus, styles };
export default styles;
