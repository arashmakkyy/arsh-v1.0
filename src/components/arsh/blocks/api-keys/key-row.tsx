import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { AvatarOrb, EnvBadge, HoldToRevoke, IdleMark, ScopePill } from "./parts";
import { motionTokens, pickTransition } from "./motion";
import type { ApiKeyItem, ApiKeysLabels } from "./types";

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid content-start gap-1">
      <span className="text-xs leading-[17.4px] text-secondary">{label}</span>
      <span className="flex min-h-6 flex-wrap items-center gap-2 text-[13px] leading-[18.85px] text-foreground">
        {typeof children === "string" ? <bdi>{children}</bdi> : children}
      </span>
    </div>
  );
}

export function KeyRow({
  item,
  labels,
  expanded,
  highlighted,
  onToggle,
  onRevoke,
}: {
  item: ApiKeyItem;
  labels: ApiKeysLabels;
  expanded: boolean;
  highlighted: boolean;
  onToggle: () => void;
  onRevoke: () => void;
}) {
  const reduced = useReducedMotion();
  const ending = item.masked.slice(-4);
  const active = expanded || highlighted;
  return (
    <motion.div
      layout={!reduced}
      initial={reduced ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={pickTransition(reduced, motionTokens.spring.smooth)}
      className={
        "overflow-hidden rounded-[14px] transition-colors duration-200 " +
        (active ? "bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]" : "")
      }
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={onToggle}
        className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto_16px] items-center gap-x-5 px-3.5 py-2 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent @min-[701px]:grid-cols-[minmax(0,378fr)_minmax(0,348fr)_182px_16px]"
      >
        <span className="grid min-w-0 gap-0.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[13px] leading-[18.85px] font-medium text-foreground">
              {item.name}
            </span>
            <EnvBadge env={item.environment} labels={labels} />
          </span>
          <span className="font-mono text-xs leading-[17.4px] text-muted">
            {item.masked}
            <span className="sr-only">
              {labels.keyEndingIn} {ending}
            </span>
          </span>
        </span>
        <span className="hidden min-w-0 flex-wrap gap-1 @min-[701px]:flex">
          <span className="sr-only">{labels.scopes}:</span>
          {item.scopes.map((scope) => (
            <ScopePill key={scope} scope={scope} />
          ))}
        </span>
        <span className="grid justify-items-end gap-0.5 text-xs leading-[17.4px] @min-[701px]:justify-items-start">
          <span className="flex items-center gap-1 whitespace-nowrap text-secondary">
            {item.idle ? (
              <>
                <IdleMark />
                <span className="sr-only">Idle,</span>
              </>
            ) : null}
            {item.lastUsedLabel}
          </span>
          <span className="hidden whitespace-nowrap text-muted @min-[701px]:block">
            {`${labels.created} ${item.createdLabel}`}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={
            "size-4 text-muted transition-transform duration-200 " +
            (expanded ? "rotate-180 text-accent" : "")
          }
        />
      </button>
      <AnimatePresence initial={false}>
        {expanded ? (
          <motion.div
            key="detail"
            role="region"
            aria-label={`${item.name} details`}
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            className="overflow-hidden"
          >
            <div className="grid gap-x-5 gap-y-4 px-3.5 pt-1.5 pb-3.5 @min-[541px]:grid-cols-3">
              <Fact label={labels.createdBy}>
                <AvatarOrb name={item.createdBy} />
                {item.createdBy}
              </Fact>
              <Fact label={labels.lastRequest}>{item.lastRequestLabel}</Fact>
              <Fact label={labels.requests30d}>{item.requests30d}</Fact>
              <div className="@min-[701px]:hidden">
                <Fact label={labels.created}>{item.createdLabel}</Fact>
              </div>
              <div className="@min-[701px]:hidden">
                <Fact label={labels.scopes}>
                  {item.scopes.map((scope) => (
                    <ScopePill key={scope} scope={scope} />
                  ))}
                </Fact>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[color-mix(in_oklab,var(--accent)_16%,transparent)] px-3.5 py-3">
              <p className="min-w-0 text-[13px] leading-[18.85px] text-secondary">
                <bdi>{item.revokeNote ?? labels.revokeNote}</bdi>
              </p>
              <HoldToRevoke labels={labels} onConfirm={onRevoke} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
