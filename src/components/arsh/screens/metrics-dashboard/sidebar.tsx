import { useEffect, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  ArrowUpDown, Bookmark, CalendarDays, Check, ChevronDown, FileText,
  MapPin, MonitorSmartphone, PanelLeft, Plus, Share2,
} from "lucide-react";
import { twMerge } from "tailwind-merge";
import { REALTIME_BARS, SITES } from "./data";
import { DEFAULT_LABELS as L } from "./labels";
import { GoalsIcon, GoogleMark, OnlineIcon, Orb, OverviewIcon, SiteMark } from "./parts";
import type { SiteId, ViewId } from "./types";

export interface SavedView { id: string; name: string; meta: string; icon: string }
export const SAVED_VIEWS: SavedView[] = [
  { id: "launch", name: "Launch week", meta: "Nov 3", icon: "calendar" },
  { id: "pricing", name: "Pricing page", meta: "30d", icon: "file" },
  { id: "organic", name: "Organic search", meta: "90d", icon: "google" },
  { id: "dach", name: "DACH visitors", meta: "30d", icon: "pin" },
];

type NavIcon = (p: { className?: string }) => React.ReactNode;
const lucideNav = (Icon: typeof Share2): NavIcon =>
  function NavGlyph({ className }: { className?: string }) {
    return <Icon size={16} strokeWidth={1.5} aria-hidden className={className} />;
  };
const NAV: { section?: string; items: { id: ViewId; label: string; icon: NavIcon; count?: string }[] }[] = [
  { items: [{ id: "overview", label: L.overview, icon: OverviewIcon }] },
  {
    section: L.growth,
    items: [
      { id: "sources", label: L.sources, icon: lucideNav(Share2) },
      { id: "locations", label: L.locations, icon: lucideNav(MapPin) },
      { id: "goals", label: L.goals, icon: GoalsIcon, count: "6" },
    ],
  },
  {
    section: L.product,
    items: [
      { id: "pages", label: L.pages, icon: lucideNav(FileText) },
      { id: "devices", label: L.devices, icon: lucideNav(MonitorSmartphone) },
    ],
  },
];

function SavedIcon({ icon }: { icon: string }) {
  const p = { size: 16, strokeWidth: 1.5, className: "shrink-0 text-muted" } as const;
  if (icon === "google") return <GoogleMark className="shrink-0" />;
  if (icon === "calendar") return <CalendarDays {...p} />;
  if (icon === "pin") return <MapPin {...p} />;
  return <FileText {...p} />;
}

export function Sidebar({ site, onSite, view, onView, saved, onSaved, onSaveView, collapsed, onCollapse, online }: {
  site: SiteId; onSite: (s: SiteId) => void;
  view: ViewId; onView: (v: ViewId) => void;
  saved: string | null; onSaved: (id: string) => void; onSaveView: () => void;
  collapsed: boolean; onCollapse: () => void; online: number;
}) {
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [live, setLive] = useState(online);
  useEffect(() => { setLive(online); }, [online]);
  useEffect(() => {
    const t = setInterval(() => setLive((v) => Math.max(24, v + Math.round((Math.random() - 0.46) * 7))), 4000);
    return () => clearInterval(t);
  }, []);
  const current = SITES.find((s) => s.id === site) ?? SITES[0]!;

  return (
    <aside className={twMerge("flex h-full shrink-0 flex-col p-2 text-[13px]", collapsed ? "w-16" : "w-[248px]")}>
      <div className="relative">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button"
              className="flex h-10 w-full items-center gap-2 rounded-[14px] ps-1.5 pe-10 text-start hover:bg-surface-muted"
              aria-label={current.host}>
              <SiteMark />
              {!collapsed && (
                <>
                  <span className="font-medium" dir="ltr">{current.host}</span>
                  <ChevronDown size={14} strokeWidth={1.5} className="text-muted" aria-hidden />
                </>
              )}
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content sideOffset={6} align="start"
              className="z-50 w-[248px] rounded-[14px] border border-border bg-surface p-1.5 shadow-[var(--shadow-floating)]">
              {SITES.map((s) => (
                <DropdownMenu.Item key={s.id} onSelect={() => onSite(s.id)}
                  className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-2 py-2 outline-none data-[highlighted]:bg-surface-muted">
                  <SiteMark size={28} tone={s.id === "docs" ? "var(--tone-violet)" : s.id === "status" ? "var(--tone-teal)" : undefined} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium" dir="ltr">{s.host}</span>
                    <span className="block text-[12px] text-muted">{s.sub}</span>
                  </span>
                  {site === s.id && <Check size={15} strokeWidth={2} className="text-accent" aria-hidden />}
                </DropdownMenu.Item>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
        {!collapsed && (
          <button type="button" onClick={onCollapse} aria-label={L.collapseSidebar}
            className="absolute end-0 top-1 grid size-8 place-items-center rounded-[14px] text-secondary hover:bg-surface-muted">
            <PanelLeft size={16} strokeWidth={1.5} aria-hidden className="rtl:-scale-x-100" />
          </button>
        )}
      </div>

      <nav className="mt-3 flex flex-col" aria-label="Analytics">
        {NAV.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-[21px]" : ""}>
            {group.section && !collapsed && (
              <button type="button" aria-expanded={!closed[group.section]}
                onClick={() => setClosed((c) => ({ ...c, [group.section!]: !c[group.section!] }))}
                className="flex h-[22px] items-center gap-1 rounded-[8px] px-2 text-[12px] text-muted hover:text-foreground">
                {group.section}
                <ChevronDown size={12} strokeWidth={1.5} aria-hidden
                  className={twMerge("transition-transform", closed[group.section] && "-rotate-90 rtl:rotate-90")} />
              </button>
            )}
            {!(group.section && closed[group.section]) && group.items.map((item) => {
              const active = view === item.id && !saved;
              const Icon = item.icon;
              return (
                <button key={item.id} type="button" onClick={() => onView(item.id)}
                  aria-current={active ? "page" : undefined} title={collapsed ? item.label : undefined}
                  className={twMerge(
                    "mt-0.5 flex h-8 w-full items-center gap-2 rounded-[10px] ps-3 pe-2.5 text-start",
                    active ? "bg-accent/[0.11] font-medium text-accent" : "text-secondary hover:bg-surface-muted hover:text-foreground",
                    collapsed && "justify-center ps-0 pe-0",
                  )}>
                  <Icon className="shrink-0" />
                  {!collapsed && <span className="flex-1">{item.label}</span>}
                  {!collapsed && item.count && <span className="text-[12px] text-muted tabular-nums">{item.count}</span>}
                </button>
              );
            })}
          </div>
        ))}

        {!collapsed && (
          <div className="mt-[21px]">
            <div className="flex items-center">
              <button type="button" aria-expanded={!closed.saved}
                onClick={() => setClosed((c) => ({ ...c, saved: !c.saved }))}
                className="flex h-[22px] items-center gap-1 rounded-[8px] px-2 text-[12px] text-muted hover:text-foreground">
                <Bookmark size={13} strokeWidth={1.5} aria-hidden />
                {L.savedViews}
                <ChevronDown size={12} strokeWidth={1.5} aria-hidden
                  className={twMerge("transition-transform", closed.saved && "-rotate-90 rtl:rotate-90")} />
              </button>
              <button type="button" onClick={onSaveView} aria-label={L.saveCurrentView}
                className="ms-auto grid size-8 place-items-center rounded-[13px] text-secondary hover:bg-surface-muted">
                <Plus size={16} strokeWidth={1.5} aria-hidden />
              </button>
            </div>
            {!closed.saved && SAVED_VIEWS.map((v) => (
              <button key={v.id} type="button" onClick={() => onSaved(v.id)}
                aria-current={saved === v.id ? "true" : undefined}
                className={twMerge(
                  "mt-0.5 flex h-8 w-full items-center gap-2 rounded-[8px] ps-3 pe-2.5 text-start",
                  saved === v.id ? "bg-accent/[0.11] font-medium text-accent" : "text-secondary hover:bg-surface-muted hover:text-foreground",
                )}>
                <SavedIcon icon={v.icon} />
                <span className="flex-1 truncate">{v.name}</span>
                <span className="text-[12px] text-muted">{v.meta}</span>
              </button>
            ))}
          </div>
        )}
      </nav>

      <div className="mt-auto">
        {!collapsed && (
          <div className="px-2 pb-3">
            <div className="flex items-center gap-1.5">
              <OnlineIcon className="shrink-0 text-accent" />
              <span className="flex-1 text-secondary">{L.onlineNow}</span>
              <span aria-live="polite" className="font-medium tabular-nums">{live}</span>
            </div>
            <div className="mt-2 flex h-7 items-end gap-[2px]" aria-hidden>
              {REALTIME_BARS.map((h, i) => (
                <span key={i} className="w-[5px] rounded-t-[2px]"
                  style={{
                    height: `${Math.round(h * 28)}px`,
                    background: i === REALTIME_BARS.length - 1 ? "var(--accent)" : "color-mix(in oklab, var(--accent) 30%, transparent)",
                  }} />
              ))}
            </div>
          </div>
        )}
        <button type="button"
          className={twMerge("flex h-12 w-full items-center gap-2.5 rounded-[10px] ps-1.5 pe-2.5 text-start hover:bg-surface-muted", collapsed && "justify-center ps-0 pe-0")}>
          <Orb />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">Chloe Nguyen</span>
                <span className="block truncate text-[12px] text-muted" dir="ltr">chloe@halden.io</span>
              </span>
              <ArrowUpDown size={14} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
