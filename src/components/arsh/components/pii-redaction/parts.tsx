import type { CSSProperties, ReactNode } from "react";
import { AtSign, CreditCard, Phone, Shield, User } from "lucide-react";
import { motion } from "motion/react";
import { ClaudeLogo } from "../../lib/brand-icons";
import type { PiiEntity, PiiRedactionLabels, PiiType } from "./types";

export const TYPE_ORDER: PiiType[] = ["name", "email", "phone", "card"];
const TYPE_ICON = { name: User, email: AtSign, phone: Phone, card: CreditCard };
const TYPE_VAR: Record<PiiType, string> = {
  name: "var(--accent)", email: "var(--tone-orchid)",
  phone: "var(--tone-amber)", card: "var(--tone-teal)",
};
const typeStyle = (t: PiiType) => ({ "--pii": TYPE_VAR[t] }) as CSSProperties;
const chipCls =
  "rounded-[8px] bg-[color-mix(in_oklab,var(--pii)_14%,transparent)] px-[5px] py-px text-[12px] leading-[19px] text-[color-mix(in_oklab,var(--pii)_72%,var(--foreground))]";
const markCls =
  "rounded-[8px] bg-[color-mix(in_oklab,var(--pii)_16%,transparent)] px-[3px] py-px text-foreground transition-colors duration-200";

/** Original text with revealed entities tinted in their type color. */
export function MarkedText({ text, entities, revealed, labels }: {
  text: string; entities: PiiEntity[]; revealed: number; labels: PiiRedactionLabels;
}) {
  const parts: ReactNode[] = [];
  let cursor = 0;
  entities.forEach((e, i) => {
    parts.push(<span key={`t${i}`}>{text.slice(cursor, e.start)}</span>);
    parts.push(
      <mark key={`m${i}`} style={typeStyle(e.type)}
        aria-label={`${labels.types[e.type]}, redacted as ${e.token.slice(1, -1)}`}
        className={i < revealed ? markCls : "bg-transparent text-foreground"}>
        {e.value}
      </mark>,
    );
    cursor = e.end;
  });
  parts.push(<span key="end">{text.slice(cursor)}</span>);
  return <>{parts}</>;
}

/** Safe prompt / restored reply with token chips or tinted values. */
export function TokenText({ text, entities, restored }: {
  text: string; entities: PiiEntity[]; restored?: boolean;
}) {
  const byToken = new Map(entities.map((e) => [e.token, e]));
  const pieces = text.split(/(\[[A-Z]+_\d+\])/g);
  return (
    <>
      {pieces.map((piece, i) => {
        const e = byToken.get(piece);
        if (!e) return <span key={i}>{piece}</span>;
        return restored ? (
          <mark key={i} style={typeStyle(e.type)} className={markCls}>{e.value}</mark>
        ) : (
          <span key={i} style={typeStyle(e.type)} className={chipCls}>
            <bdi dir="ltr">{piece}</bdi>
          </span>
        );
      })}
    </>
  );
}

export function TypeCells({ entities, revealed, phase, labels }: {
  entities: PiiEntity[]; revealed: number; phase: string; labels: PiiRedactionLabels;
}) {
  const scanned = phase !== "idle";
  return (
    <ul className="grid grid-cols-4 gap-x-3 px-[2px] @max-[520px]:grid-cols-2 @max-[520px]:gap-y-[10px]">
      {TYPE_ORDER.map((type) => {
        const found = entities.filter((e) => e.type === type);
        const shown = found.length > 0 && entities.indexOf(found[0]!) < revealed;
        const Icon = TYPE_ICON[type];
        const value = !scanned ? labels.notScanned
          : shown ? found.map((e) => e.token).join(" ")
          : phase === "scanning" ? labels.checking : labels.noneFound;
        return (
          <li key={type} style={typeStyle(type)} className="min-w-0">
            <span className={`flex items-center gap-2 text-[13px] leading-5 ${shown ? "text-foreground" : "text-secondary"}`}>
              <Icon size={14} aria-hidden className={shown ? "text-(--pii)" : "text-muted"} />
              {labels.types[type]}
            </span>
            <span className={`ms-[22px] block truncate text-[12px] leading-[18px] transition-opacity duration-200 ${shown ? "text-[color-mix(in_oklab,var(--pii)_72%,var(--foreground))]" : "text-muted"}`}>
              <bdi dir={shown ? "ltr" : undefined}>{value}</bdi>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function FlowLabel({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <motion.span
      animate={active ? { opacity: [1, 0.45, 1] } : { opacity: 1 }}
      transition={active ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 }}
      className={`whitespace-nowrap text-[13px] leading-[19px] ${active ? "text-foreground" : "text-secondary"}`}
    >
      {children}
    </motion.span>
  );
}

export function Flow({ phase, labels, model }: {
  phase: string; labels: PiiRedactionLabels;
  model: { name: string; mark?: ReactNode };
}) {
  const guarded = ["redacted", "sending", "thinking", "streaming", "restoring", "done"].includes(phase);
  const dot = phase === "scanning" ? "scan" : phase === "sending" ? "send" : null;
  const seg = (id: string) => (
    <span className="relative mx-2 h-px min-w-4 flex-1 bg-border-subtle" aria-hidden>
      {dot === id && (
        <motion.span
          initial={{ insetInlineStart: "0%" }}
          animate={{ insetInlineStart: "calc(100% - 6px)" }}
          transition={{ duration: 0.46, ease: [0.65, 0, 0.35, 1] }}
          className="absolute -top-[2.5px] size-[6px] rounded-full bg-accent"
        />
      )}
    </span>
  );
  return (
    <div aria-hidden className="flex h-7 items-center px-[2px]">
      <span className="me-2 size-5 shrink-0 rounded-full"
        style={{ background: "radial-gradient(circle at 32% 28%, var(--surface) 0%, color-mix(in oklab, var(--tone-sky) 55%, var(--surface)) 38%, var(--accent) 100%)" }} />
      <span className="@max-[520px]:hidden"><FlowLabel active={phase === "idle" || phase === "scanning"}>{labels.you}</FlowLabel></span>
      {seg("scan")}
      <Shield size={16} className={`me-2 shrink-0 ${guarded ? "text-success" : "text-muted"}`} />
      <FlowLabel active={phase === "scanning" || phase === "restoring"}>{labels.guard}</FlowLabel>
      {seg("send")}
      <span className="me-2 flex shrink-0">{model.mark ?? <ClaudeLogo size={16} />}</span>
      <span className="min-w-0 truncate">
        <FlowLabel active={["sending", "thinking", "streaming"].includes(phase)}>
          <bdi dir="ltr">{model.name}</bdi>
        </FlowLabel>
      </span>
    </div>
  );
}

export function OriginalSwitch({ checked, disabled, label, onChange }: {
  checked: boolean; disabled: boolean; label: string; onChange: (v: boolean) => void;
}) {
  return (
    <span className="flex items-center gap-2">
      <label htmlFor="pii-show-original"
        className={`text-[13px] leading-[19px] @max-[400px]:text-[12px] ${disabled ? "text-muted" : "text-secondary"}`}>
        {label}
      </label>
      <button id="pii-show-original" type="button" role="switch" aria-checked={checked}
        aria-label={label} disabled={disabled} onClick={() => onChange(!checked)}
        className={`flex h-7 w-[42px] shrink-0 cursor-pointer items-center rounded-full outline-none transition-opacity focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-50 @max-[400px]:h-11 @max-[400px]:w-11 @max-[400px]:justify-center`}>
        <span className="flex h-6 w-[42px] items-center rounded-full px-[3px] transition-colors duration-200"
          style={{ background: checked
            ? "light-dark(var(--accent), oklch(from var(--accent) max(l, min(l + 0.08, 0.63)) c h))"
            : "var(--control-track)" }}>
          <motion.span animate={{ x: checked ? 18 : 0 }} transition={{ duration: 0.2 }}
            className="size-[18px] rounded-full bg-control-thumb shadow-resting rtl:-scale-x-100" />
        </span>
      </button>
    </span>
  );
}
