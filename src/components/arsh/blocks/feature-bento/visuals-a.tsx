import { ChartLine, FileText, Mail, Plug, Receipt, Search, UserPlus, CornerDownLeft } from "lucide-react";
import { bentoSamples as s } from "./feature-bento-data";
import { cardStyle, EASE, Orb, SERIES_AMBER, SERIES_BLUE, SPRING } from "./shared";

const tag =
  "absolute flex h-[18px] items-center whitespace-nowrap rounded-[6px] px-[6px] py-px text-[12px] leading-[16px] font-medium text-[var(--background)]";

function Cursor({ color, label }: { color: string; label: string }) {
  return (
    <span className="absolute top-[12.9px] -start-px block h-[14px] w-[12px]" style={{ color }}>
      <svg viewBox="0 0 12 14" className="block h-[14px] w-[12px]" aria-hidden>
        <path d="M1 1 L11 6.2 L6.4 7.4 L8.6 12 L6.8 12.9 L4.7 8.4 L1.6 11.4 Z" fill="currentColor" />
      </svg>
      <span className={tag} style={{ background: color, insetInlineStart: 9, top: 12 }}>
        <bdi dir="ltr">{label}</bdi>
      </span>
    </span>
  );
}

export function SyncVisual({ playing }: { playing: boolean }) {
  const move = { transition: `transform 0.2s ${EASE}` };
  return (
    <div
      dir="ltr"
      className="flex w-full max-w-[440px] flex-col gap-[6px] rounded-[18px] border border-border px-4 pt-3 pb-4 shadow-[var(--shadow-resting)]"
      style={cardStyle}
    >
      <div className="mb-1 flex h-6 items-center gap-2 text-muted">
        <FileText size={14} aria-hidden />
        <span className="text-[12px] leading-[16.8px] font-medium text-foreground">{s.docTitle}</span>
        <span className="ms-auto flex ps-[6px]">
          <Orb kind="sky" className="-ms-[6px] block size-6 rounded-full" />
          <Orb kind="mint" className="-ms-[6px] block size-6 rounded-full" />
          <Orb kind="deep" className="-ms-[6px] block size-6 rounded-full" />
        </span>
      </div>
      <p className="relative text-[13px] leading-[22.1px] text-secondary @max-[559px]/bento:text-[12px] @max-[559px]/bento:leading-[20.4px]">
        {s.docShip}
        <span className="relative inline-block">
          <span
            className="absolute top-px -start-[2px] h-[20.1px] w-[calc(100%+4px)] origin-left rounded-[4px] rtl:origin-right"
            style={{
              background: `color-mix(in oklab, ${SERIES_BLUE} 20%, transparent)`,
              transform: playing ? "scaleX(1)" : "scaleX(0)",
              ...move,
            }}
          />
          <span className="relative text-foreground">{s.docDate}</span>
          <span
            className="absolute inset-0"
            style={{ transform: playing ? "translateX(100%)" : "translateX(0)", ...move }}
          >
            <Cursor color={SERIES_BLUE} label={s.docPeople[0] ?? ""} />
          </span>
        </span>
      </p>
      <p className="text-[13px] leading-[22.1px] text-secondary @max-[559px]/bento:text-[12px] @max-[559px]/bento:leading-[20.4px]">{s.docPricing}</p>
      <p className="relative text-[13px] leading-[22.1px] text-secondary @max-[559px]/bento:text-[12px] @max-[559px]/bento:leading-[20.4px]">
        {s.docDraft}
        <span
          className="inline-block overflow-hidden align-bottom whitespace-nowrap"
          style={{
            maxWidth: playing ? "6ch" : 0,
            transition: `max-width ${playing ? "0.2s" : "0.15s"} ${EASE}`,
          }}
        >
          {s.docTyped.replace(/^ /, "\u00a0")}
        </span>
        <span
          className="relative ms-px inline-block h-[14.9px] w-[2px] @max-[559px]/bento:h-[13.8px] rounded-[1px] align-[-2px]"
          style={{ background: SERIES_AMBER }}
        >
          <span
            className={tag}
            style={{ background: SERIES_AMBER, insetInlineStart: 6, top: -10.5 }}
          >
            <bdi dir="ltr">{s.docPeople[1] ?? ""}</bdi>
          </span>
        </span>
      </p>
    </div>
  );
}

const COMMAND_ICONS = [UserPlus, Receipt, Plug, ChartLine, Mail];

export function CommandVisual({ playing }: { playing: boolean }) {
  return (
    <div
      dir="ltr"
      className="w-full max-w-[300px] overflow-hidden rounded-[20px] border border-border shadow-[var(--shadow-raised)]"
      style={cardStyle}
    >
      <div className="flex h-[43.2px] items-center gap-2 border-b border-border-subtle px-[14px] py-3 text-muted">
        <Search size={14} aria-hidden />
        <span className="flex items-center text-[13px] leading-[18.2px] text-foreground">
          {s.query}
          <span
            className="inline-block overflow-hidden"
            style={{
              maxWidth: playing ? "1ch" : 0,
              transition: "max-width 0.1s steps(1)",
            }}
          >
            {s.queryTyped}
          </span>
        </span>
        <span className="-ms-[6px] h-4 w-[1.5px] bg-foreground" />
      </div>
      <ul className="relative flex flex-col gap-[2px] p-[6px]">
        <li
          aria-hidden
          className="absolute inset-x-[6px] top-[6px] h-[34px] rounded-[12px] bg-[color-mix(in_oklab,var(--foreground)_7%,transparent)]"
          style={{
            transform: playing ? "translateY(72px)" : "translateY(0)",
            transition: playing ? `transform 0.44s ${SPRING}` : `transform 0.2s ${EASE}`,
          }}
        />
        {s.commands.map((label, i) => {
          const Icon = COMMAND_ICONS[i] ?? FileText;
          const active = playing ? i === 2 : i === 0;
          return (
            <li
              key={label}
              className={`relative flex h-[34px] items-center gap-[10px] px-[10px] text-[13px] leading-[18.2px] transition-colors duration-150 ${
                active ? "text-foreground" : "text-secondary"
              }`}
              style={{ transitionTimingFunction: EASE }}
            >
              <Icon size={14} className="text-muted" aria-hidden />
              {label}
            </li>
          );
        })}
      </ul>
      <div className="flex h-[39px] items-center justify-between border-t border-border-subtle px-[14px] py-[10px] text-muted">
        <span className="flex items-center gap-[3px]">
          <kbd className="grid h-[18px] w-[18px] place-items-center rounded-[5px] border border-border text-[15px] leading-none font-semibold text-secondary">↑</kbd>
          <kbd className="grid h-[18px] w-[18px] place-items-center rounded-[5px] border border-border text-[15px] leading-none font-semibold text-secondary">↓</kbd>
          <span className="ms-[3px]">{s.commandMove}</span>
        </span>
        <span className="flex items-center gap-[3px]">
          <kbd className="grid h-[18px] w-[22px] place-items-center rounded-[5px] border border-border text-secondary">
            <CornerDownLeft size={14} aria-hidden />
          </kbd>
          <span className="ms-[3px]">{s.commandOpen}</span>
        </span>
      </div>
    </div>
  );
}

export function ChartVisual({ playing }: { playing: boolean }) {
  return (
    <div dir="ltr" className="flex w-full max-w-[280px] flex-col gap-[14px]">
      <div className="flex flex-col gap-[2px]">
        <span className="text-muted">{s.chartLabel}</span>
        <strong className="font-[family-name:var(--font-display)] text-[22px] leading-[24.2px] font-medium tracking-[-0.03em] text-foreground">
          {s.chartValue}
        </strong>
      </div>
      <div className="relative flex h-24 items-end gap-[6px]">
        <span
          className="absolute end-0 -top-1 rounded-[7px] bg-foreground px-[7px] py-[2px] font-medium text-[var(--background)]"
          style={{
            opacity: playing ? 1 : 0,
            transform: playing ? "translateY(0)" : "translateY(4px)",
            transition: `opacity 0.15s ${EASE}, transform 0.15s ${EASE}`,
          }}
        >
          {s.chartDelta}
        </span>
        {s.chartBars.map((h, i) => {
          const last = i === s.chartBars.length - 1;
          return (
            <span
              key={i}
              className="flex-1 rounded-t-[5px] rounded-b-[2px]"
              style={{
                height: `${h}%`,
                background:
                  last && playing
                    ? SERIES_BLUE
                    : "color-mix(in oklab, var(--foreground) 11%, transparent)",
                transform: last ? `scaleY(${playing ? 1 : 0.8})` : undefined,
                transformOrigin: "bottom",
                transition: last
                  ? `transform ${playing ? `0.44s ${SPRING}` : `0.2s ${EASE}`}, background-color 0.2s ${EASE}`
                  : undefined,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
