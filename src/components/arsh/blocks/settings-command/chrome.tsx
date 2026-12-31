import type { RefObject } from "react";
import { motion } from "motion/react";
import { cn } from "./cn";
import { ACCENT_SOFT, ACCENT_TEXT, FOCUS, KBD, MUTED, NAV_INK } from "./controls";
import type { SettingDefinition, SettingsSection } from "./data";
import { SettingIcon } from "./icons";
import { motionTokens, pickTransition } from "./motion";

interface ChromeProps {
  title: string;
  sections: SettingsSection[];
  settings: SettingDefinition[];
  changedIds: string[];
  activeSection: string;
  paletteOpen: boolean;
  reduced: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onOpenPalette: () => void;
  onGoSection: (id: string) => void;
}

export function SettingsChrome({ title, sections, settings, changedIds, activeSection, paletteOpen, reduced, triggerRef, onOpenPalette, onGoSection }: ChromeProps) {
  const openPalette = onOpenPalette;
  const goSection = onGoSection;
  return (
    <>
      <header className="col-span-full flex items-center gap-4 border-b border-border ps-5 pe-3 @max-[719px]:ps-4">
        <h2 className="font-[family-name:var(--font-display)] text-[13px] leading-[14.3px] font-medium tracking-[-0.13px] @max-[480px]:hidden">
          <bdi dir="auto">{title}</bdi>
        </h2>
        <div className="ms-auto flex w-[300px] max-w-full @max-[480px]:w-full">
          <button
            ref={triggerRef}
            type="button"
            onClick={openPalette}
            aria-haspopup="dialog"
            aria-expanded={paletteOpen}
            className={cn(
              "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[14px] border border-[color:color-mix(in_oklab,var(--foreground)_4%,var(--surface))] bg-background px-3 text-[13px] leading-[18.85px] shadow-resting transition-colors duration-150 hover:bg-[color:color-mix(in_oklab,var(--foreground)_2%,var(--surface))]",
              MUTED,
              FOCUS,
            )}
          >
            <SettingIcon name="search" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-start">Search settings</span>
            <kbd className={cn(KBD, "@max-[480px]:hidden")}><bdi dir="ltr">⌘K</bdi></kbd>
          </button>
        </div>
      </header>

      <nav
        aria-label="Settings sections"
        className="overflow-y-auto border-e border-border bg-[color:color-mix(in_oklab,var(--foreground)_1.5%,var(--background))] px-2 py-3 @max-[719px]:overflow-visible @max-[719px]:border-e-0 @max-[719px]:border-b @max-[719px]:px-3 @max-[719px]:py-2"
      >
        <ul className="flex flex-col gap-[1px] @max-[719px]:grid @max-[719px]:grid-cols-3 @max-[719px]:gap-[2px]">
          {sections.map((section) => {
            const active = section.id === activeSection;
            const edited = settings.some((s) => s.section === section.id && changedIds.includes(s.id));
            return (
              <li key={section.id}>
                <button
                  type="button"
                  aria-current={active ? "true" : undefined}
                  onClick={() => goSection(section.id)}
                  className={cn(
                    "relative flex h-8 w-full cursor-pointer items-center gap-[10px] rounded-lg px-[10px] text-[13px] leading-[18.85px] transition-colors duration-150 @max-[719px]:justify-center @max-[719px]:px-1 @max-[719px]:text-xs @max-[719px]:leading-[17.4px]",
                    active ? ACCENT_TEXT : NAV_INK,
                    FOCUS,
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="sc-nav-highlight"
                      transition={pickTransition(reduced, motionTokens.spring.snappy)}
                      className={cn("absolute inset-0 rounded-lg", ACCENT_SOFT)}
                    />
                  )}
                  <SettingIcon name={section.icon} className={cn("relative size-4 shrink-0 @max-[719px]:hidden", !active && MUTED)} />
                  <span className="relative min-w-0 flex-1 truncate text-start @max-[719px]:flex-none @max-[719px]:text-center">
                    <bdi dir="auto">{section.label}</bdi>
                  </span>
                  {edited && (
                    <>
                      <span className={cn("relative size-[6px] shrink-0 rounded-full", "bg-[color:var(--accent)] dark:bg-[color:color-mix(in_oklab,var(--accent)_62%,white)]")} />
                      <span className="sr-only">Edited</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

    </>
  );
}
