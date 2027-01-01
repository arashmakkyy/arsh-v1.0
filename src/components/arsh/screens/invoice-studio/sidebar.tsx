import {
  AlertCircle, Check, ChevronDown, ArrowDownUp, Clock, FilePenLine, FileText, PanelLeft, Users,
} from "lucide-react";
import { focusRing, iconButton, scrollArea } from "./classes";
import { money, moneyShort } from "./format";
import { AvatarOrb, ClientMarkIcon, StudioMark } from "./marks";
import type { InvoiceModel } from "./state";
import type { StatusFilter } from "./types";
import { Counter, Tip } from "./ui";

export function Sidebar({ model }: { model: InvoiceModel }) {
  const { labels } = model;
  const collapsed = model.collapsed;
  const nav: { filter: StatusFilter; label: string; icon: typeof FileText }[] = [
    { filter: "all", label: labels.allInvoices, icon: FileText },
    { filter: "draft", label: labels.drafts, icon: FilePenLine },
    { filter: "open", label: labels.open, icon: Clock },
    { filter: "overdue", label: labels.overdue, icon: AlertCircle },
    { filter: "paid", label: labels.paid, icon: Check },
  ];
  const rowBase = `flex h-8 w-full items-center gap-2.5 rounded-[10px] px-3 text-sm transition-colors ${focusRing}`;
  return (
    <aside
      aria-label={model.studio.name}
      className={`${model.navOpen ? "fixed inset-y-0 start-0 z-50 flex shadow-floating" : "hidden"} w-[248px] shrink-0 flex-col bg-surface-muted dark:bg-background min-[900px]:static min-[900px]:flex min-[900px]:shadow-none ${collapsed ? "min-[900px]:w-[68px]" : ""}`}
    >
      <div className="flex shrink-0 items-start gap-1 px-2 pt-3">
        <button
          type="button"
          onClick={() => model.openList("all")}
          className={`flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-[14px] ps-2 text-start hover:bg-surface ${focusRing} ${collapsed ? "min-[900px]:justify-center min-[900px]:ps-0" : ""}`}
        >
          <StudioMark size={28} tile />
          {!collapsed ? (
            <>
              <span className="truncate text-sm font-medium leading-[18px] text-foreground">
                <bdi dir="ltr">{model.studio.name}</bdi>
              </span>
              <ChevronDown className="size-3.5 shrink-0 text-muted" strokeWidth={1.6} aria-hidden />
            </>
          ) : null}
        </button>
        {!collapsed ? (
          <Tip label={labels.collapseSidebar}>
            <button
              type="button"
              aria-label={labels.collapseSidebar}
              onClick={() => model.setCollapsed(true)}
              className={`${iconButton} mt-1 max-[899px]:hidden`}
            >
              <PanelLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.6} aria-hidden />
            </button>
          </Tip>
        ) : null}
      </div>

      <nav aria-label={labels.invoices} className="mt-3 flex shrink-0 flex-col gap-0.5 px-2">
        {nav.map((item) => {
          const active = model.filter === item.filter && !model.clientFilter;
          const Icon = item.icon;
          return (
            <button
              key={item.filter}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => model.openList(item.filter)}
              className={`${rowBase} ${collapsed ? "min-[900px]:justify-center min-[900px]:px-0" : ""} ${
                active
                  ? "bg-accent/[0.08] font-medium text-accent-strong dark:text-accent"
                  : "text-foreground hover:bg-surface"
              }`}
            >
              <Icon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
              {!collapsed ? (
                <>
                  <span className="min-w-0 flex-1 truncate text-start leading-[18px]">{item.label}</span>
                  <span className={`text-xs tabular-nums ${active ? "" : "text-muted"}`}>{model.counts[item.filter]}</span>
                </>
              ) : null}
            </button>
          );
        })}
      </nav>

      {!collapsed ? (
        <div className={`mt-4 min-h-0 flex-1 px-2 ${scrollArea}`}>
          <button
            type="button"
            aria-expanded={model.clientsOpen}
            onClick={() => model.setClientsOpen(!model.clientsOpen)}
            className={`flex h-8 w-full items-center gap-2 rounded-[10px] px-3 text-sm text-foreground hover:bg-surface ${focusRing}`}
          >
            <Users className="size-4 shrink-0" strokeWidth={1.6} aria-hidden />
            <span className="leading-[18px]">{labels.clients}</span>
            <ChevronDown
              className={`size-3.5 text-muted transition-transform ${model.clientsOpen ? "" : "-rotate-90 rtl:rotate-90"}`}
              strokeWidth={1.6}
              aria-hidden
            />
          </button>
          {model.clientsOpen ? (
            <div className="mt-0.5 flex flex-col">
              {model.clientLedger.map(({ client, outstanding, overdue, drafts }) => {
                const active = model.view === "list" && model.clientFilter === client.id;
                const balance = overdue > 0 ? (
                  <span className="inline-flex items-center gap-1 text-xs tabular-nums text-danger">
                    <AlertCircle className="size-3" strokeWidth={1.6} aria-hidden />
                    <bdi dir="ltr">{moneyShort(overdue)}</bdi>
                  </span>
                ) : outstanding > 0 ? (
                  <span className="text-xs tabular-nums text-secondary"><bdi dir="ltr">{moneyShort(outstanding)}</bdi></span>
                ) : drafts > 0 ? (
                  <span className="text-xs tabular-nums text-muted">{drafts} draft</span>
                ) : (
                  <span className="text-xs text-muted">{labels.settled}</span>
                );
                const aria = overdue > 0
                  ? `${client.name}, ${money(outstanding)} outstanding, ${money(overdue)} overdue`
                  : outstanding > 0
                    ? `${client.name}, ${money(outstanding)} outstanding`
                    : drafts > 0
                      ? `${client.name}, ${drafts} draft, nothing owed`
                      : `${client.name}, settled`;
                return (
                  <button
                    key={client.id}
                    type="button"
                    aria-label={aria}
                    aria-current={active ? "page" : undefined}
                    onClick={() => model.openList("all", client.id)}
                    className={`${rowBase} ${active ? "bg-accent/[0.08]" : "hover:bg-surface"}`}
                  >
                    <ClientMarkIcon mark={client.mark} size={16} />
                    <span className="min-w-0 flex-1 truncate text-start leading-[19px] text-secondary">
                      <bdi dir="ltr">{client.name}</bdi>
                    </span>
                    {balance}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="min-h-0 flex-1" />
      )}

      {!collapsed ? (
        <button
          type="button"
          onClick={() => model.openList("paid")}
          className={`mx-2 flex h-[38px] shrink-0 items-center justify-between rounded-[10px] px-3 hover:bg-surface ${focusRing}`}
        >
          <span className="text-xs text-secondary">{labels.collected}</span>
          <span className="text-[15px] font-semibold text-foreground">
            <Counter value={model.collected} format={(v) => `$${v.toLocaleString("en-US")}`} />
          </span>
        </button>
      ) : null}
      <div className="shrink-0 px-2 pb-2 pt-1">
        <button
          type="button"
          onClick={() => model.setCollapsed(!collapsed)}
          className={`flex h-12 w-full items-center gap-2.5 rounded-[14px] px-2 text-start hover:bg-surface ${focusRing} ${collapsed ? "min-[900px]:justify-center min-[900px]:px-0" : ""}`}
        >
          <AvatarOrb size={28} />
          {!collapsed ? (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium leading-[18px] text-foreground">
                  <bdi dir="ltr">Emma Collins</bdi>
                </span>
                <span className="block truncate text-xs leading-4 text-muted">
                  <bdi dir="ltr">{model.studio.email}</bdi>
                </span>
              </span>
              <ArrowDownUp className="size-4 shrink-0 text-muted" strokeWidth={1.6} aria-hidden />
            </>
          ) : null}
        </button>
      </div>
    </aside>
  );
}
