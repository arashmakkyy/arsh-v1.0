import { useState } from "react";
import { Bookmark, MessageCircleMore, UserRound } from "lucide-react";

function HouseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" />
    </svg>
  );
}
import { motion } from "motion/react";
import {
  LiquidTabBar,
  liquidPanelId,
  liquidTabId,
  type LiquidLabels,
} from "../../components/arsh/components/liquid-tab-bar";

const TABS = [
  { value: "home", label: "Home", icon: <HouseIcon />, activeIcon: <HouseIcon /> },
  { value: "saved", label: "Saved", icon: <Bookmark />, activeIcon: <Bookmark /> },
  {
    value: "inbox",
    label: "Inbox",
    icon: <MessageCircleMore />,
    activeIcon: <MessageCircleMore />,
    badge: 2,
    badgeLabel: "2 unread",
  },
  { value: "profile", label: "Profile", icon: <UserRound />, activeIcon: <UserRound /> },
];

const CAPTIONS: Record<string, string> = {
  home: "Your feed",
  saved: "3 saved places",
  inbox: "2 unread messages",
  profile: "Your profile",
};

const MODES: { value: LiquidLabels; label: string }[] = [
  { value: "active", label: "Active label" },
  { value: "always", label: "All labels" },
  { value: "none", label: "Icons only" },
];

export function LiquidTabBarDemo() {
  const [tab, setTab] = useState("home");
  const [labels, setLabels] = useState<LiquidLabels>("active");
  return (
    <div className="flex w-[560px] max-w-full flex-col items-center gap-4">
      <div className="flex h-[200px] flex-col items-center justify-center gap-4">
        <LiquidTabBar id="liquid-demo" tabs={TABS} value={tab} onValueChange={setTab} labels={labels} />
        <p
          id={liquidPanelId("liquid-demo", tab)}
          role="tabpanel"
          aria-labelledby={liquidTabId("liquid-demo", tab)}
          className="text-[13px] text-[color-mix(in_oklab,var(--text-secondary)_55%,var(--text-muted))]"
        >
          <bdi>{CAPTIONS[tab]}</bdi>
        </p>
      </div>
      <div role="group" aria-label="Labels" className="flex rounded-[14px] bg-surface-muted p-[3px] gap-[2px] shadow-[inset_0_0_0_1px_var(--border-subtle)]">
        {MODES.map((m) => {
          const active = labels === m.value;
          return (
            <button
              key={m.value}
              type="button"
              aria-pressed={active}
              onClick={() => setLabels(m.value)}
              className={`relative h-[30px] cursor-pointer rounded-[10px] px-3 text-[13px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-accent ${
                active
                  ? "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"
                  : "text-[color-mix(in_oklab,var(--text-secondary)_55%,var(--text-muted))]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="liquid-demo-mode"
                  className="absolute inset-0 rounded-[10px] bg-surface shadow-[0_1px_2px_oklch(0%_0_0/0.06)]"
                  transition={{ type: "spring", stiffness: 440, damping: 34 }}
                />
              )}
              <span className="relative">
                <bdi>{m.label}</bdi>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
