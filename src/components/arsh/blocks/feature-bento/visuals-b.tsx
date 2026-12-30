import { Building2, Check, Hash, Shield, User, Users, Zap } from "lucide-react";
import { bentoSamples as s } from "./feature-bento-data";
import { cardStyle, EASE, SERIES_BLUE, SPRING } from "./shared";

const FLOW_ICONS = [Zap, Building2, Hash];
const ROLE_ICONS = [Shield, Users, User];

export function FlowVisual({ playing }: { playing: boolean }) {
  return (
    <ol dir="ltr" className="relative flex w-full max-w-[260px] flex-col gap-[10px]">
      <li aria-hidden className="absolute top-5 bottom-5 start-[19px] w-px bg-border-strong">
        <span
          className="absolute inset-0 origin-top"
          style={{
            background: SERIES_BLUE,
            transform: playing ? "scaleY(1)" : "scaleY(0)",
            transition: `transform 0.2s ${EASE}`,
          }}
        />
      </li>
      {s.flowSteps.map((label, i) => {
        const Icon = FLOW_ICONS[i] ?? Zap;
        return (
          <li
            key={label}
            className="relative flex h-[38px] items-center gap-[10px] rounded-[13px] border border-border px-[11px] py-[9px] font-medium text-foreground"
            style={cardStyle}
          >
            <Icon
              size={14}
              aria-hidden
              className={playing ? "text-foreground" : "text-muted"}
              style={{ transition: `color 0.2s ${EASE}` }}
            />
            {label}
            <span
              className="ms-auto grid size-[18px] place-items-center rounded-full bg-[color-mix(in_oklab,var(--tone-green)_14%,transparent)] text-tone-green"
              style={{
                opacity: playing ? 1 : 0,
                transform: playing ? "scale(1)" : "scale(0.85)",
                transition: playing
                  ? `opacity 0.2s ${EASE}, transform 0.44s ${SPRING}`
                  : `opacity 0.15s ${EASE}, transform 0.15s ${EASE}`,
              }}
            >
              <Check size={14} aria-hidden />
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function PermissionsVisual({ playing }: { playing: boolean }) {
  return (
    <div dir="ltr" className="flex w-full max-w-[300px] flex-col gap-2">
      <div className="rounded-[16px] border border-border px-[14px] py-[2px]" style={cardStyle}>
        {s.roles.map((role, i) => {
          const Icon = ROLE_ICONS[i] ?? User;
          const on = role.on || playing;
          return (
            <div
              key={role.name}
              className={`grid grid-cols-[14px_1fr_30px] items-center gap-3 py-[10px] ${
                i < s.roles.length - 1 ? "border-b border-border-subtle" : ""
              }`}
            >
              <Icon size={14} className="text-foreground" aria-hidden />
              <span className="flex flex-col justify-self-center">
                <span className="font-medium text-foreground">{role.name}</span>
                <span className="text-muted">{role.detail}</span>
              </span>
              <span
                className="flex h-[18px] w-[30px] items-center rounded-full"
                style={{
                  background: on ? "var(--control-on)" : "var(--control-track)",
                  transition: `background-color 0.2s ${EASE}`,
                }}
              >
                <span
                  className="ms-[2px] block size-[14px] rounded-full shadow-[var(--control-thumb-shadow)]"
                  style={{
                    background: on ? "var(--control-glyph)" : "var(--control-thumb)",
                    transform: on ? "translateX(12px)" : "translateX(0)",
                    transition: playing
                      ? `transform 0.44s ${SPRING}, background-color 0.2s ${EASE}`
                      : `transform 0.2s ${EASE}, background-color 0.2s ${EASE}`,
                  }}
                />
              </span>
            </div>
          );
        })}
      </div>
      <span
        className="flex items-center gap-1 self-end pe-1 font-medium text-tone-green"
        style={{
          opacity: playing ? 1 : 0,
          transform: playing ? "translateY(0)" : "translateY(-3px)",
          transition: `opacity ${playing ? "0.2s" : "0.1s"} ${EASE}, transform ${playing ? "0.2s" : "0.1s"} ${EASE}`,
        }}
      >
        <Check size={14} aria-hidden />
        {s.saved}
      </span>
    </div>
  );
}

function Swap({ now, then, playing }: { now: string; then: string; playing: boolean }) {
  const base = "absolute inset-0 whitespace-nowrap";
  const trans = `opacity 0.2s ${EASE}, transform 0.2s ${EASE}`;
  return (
    <span className="relative block h-full">
      <span
        className={base}
        style={{
          opacity: playing ? 0 : 1,
          transform: playing ? "translateY(-3px)" : "translateY(0)",
          transition: trans,
        }}
      >
        {now}
      </span>
      <span
        className={base}
        style={{
          opacity: playing ? 1 : 0,
          transform: playing ? "translateY(0)" : "translateY(3px)",
          transition: trans,
        }}
      >
        {then}
      </span>
    </span>
  );
}

export function HistoryVisual({ playing }: { playing: boolean }) {
  const move = playing ? `transform 0.44s ${SPRING}` : `transform 0.2s ${EASE}`;
  return (
    <div
      dir="ltr"
      className="flex w-full max-w-[320px] flex-col gap-[10px] rounded-[16px] border border-border px-4 pt-[14px] pb-3"
      style={cardStyle}
    >
      <div className="h-[16.8px] text-muted">
        <Swap now={s.historyCurrent} then={s.historyViewing} playing={playing} />
      </div>
      <p className="h-[18.2px] text-[13px] leading-[18.2px] font-medium text-foreground">
        <Swap now={s.historyNow} then={s.historyThen} playing={playing} />
      </p>
      <div className="relative mx-[7px] h-[18px]">
        <span className="absolute inset-x-0 top-[8px] h-[2px] rounded-[1px] bg-border-strong/50" />
        {[0, 20, 40, 60, 80, 100].map((x) => (
          <span
            key={x}
            className="absolute top-[6px] size-[6px] -translate-x-1/2 rounded-full bg-border-strong"
            style={{ insetInlineStart: `${x}%` }}
          />
        ))}
        <span
          className="absolute inset-x-0 top-[8px] h-[2px] origin-left rounded-[1px] rtl:origin-right"
          style={{
            background: SERIES_BLUE,
            transform: playing ? "scaleX(0.4)" : "scaleX(1)",
            transition: move,
          }}
        />
        <span
          className="absolute inset-0"
          style={{ transform: playing ? "translateX(40%)" : "translateX(100%)", transition: move }}
        >
          <span
            className="absolute top-[2px] -start-[7px] block size-[14px] rounded-full border-2 shadow-[var(--shadow-resting)]"
            style={{ ...cardStyle, borderColor: SERIES_BLUE }}
          />
        </span>
      </div>
      <div className="flex justify-between text-muted">
        <span>{s.historyStart}</span>
        <span>{s.historyEnd}</span>
      </div>
    </div>
  );
}
