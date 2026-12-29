import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Gift } from "lucide-react";
import { ReferralActions } from "./actions";
import { ReferralAvatar, RollNumber, StagePill, Swap } from "./parts";
import { useReferral } from "./use-referral";
import {
  DEFAULT_LABELS, referralShareUrl,
  type Referral, type ReferralCardLabels, type ReferralMilestone, type ShareChannel,
} from "./types";

export interface ReferralCardProps {
  link?: string;
  reward?: number;
  currency?: string;
  title?: string;
  description?: string;
  referrals?: Referral[];
  milestone?: ReferralMilestone;
  shareMessage?: string;
  maxInvites?: number;
  simulate?: boolean;
  onCopy?: (link: string) => void;
  onShare?: (channel: ShareChannel, url: string) => void;
  onInvite?: (emails: string[], options: { signal: AbortSignal }) => void | Promise<unknown>;
  onMilestone?: (milestone: ReferralMilestone) => void;
  labels?: Partial<ReferralCardLabels>;
  className?: string;
}

const SUCCESS_TEXT =
  "text-[oklch(from_var(--tone-green)_calc(0.52_+_max(l_-_0.52,0)_*_0.96)_calc(c_*_1.35)_calc(h_-_12))]";
const SUCCESS_BG =
  "bg-[oklch(from_var(--tone-green)_calc(0.52_+_max(l_-_0.52,0)_*_0.96)_calc(c_*_1.35)_calc(h_-_12))]";

export function ReferralCard(props: ReferralCardProps) {
  const {
    link = "https://northwind.app/r/emma20", reward = 20, currency = "USD",
    milestone = { goal: 5, reward: "3 months free", detail: "Applied to your next invoice" },
    shareMessage, maxInvites = 10, onCopy, onShare, onInvite, onMilestone, className = "",
  } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const simulate = props.simulate ?? !props.referrals;
  const money = useMemo(
    () => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );
  const rewardLabel = money.format(reward);
  const title = props.title ?? `Give ${rewardLabel}, get ${rewardLabel}`;
  const description = props.description ?? `You both earn ${rewardLabel} when a friend subscribes.`;
  const state = useReferral({ referrals: props.referrals, simulate, maxInvites, labels, onInvite });
  const { list } = state;
  const signedUp = list.filter((r) => r.stage !== "invited").length;
  const earnedCount = list.filter((r) => r.stage === "earned").length;
  const unlocked = earnedCount >= milestone.goal;
  const milestoneFired = useRef(false);
  useEffect(() => {
    if (unlocked && !milestoneFired.current) {
      milestoneFired.current = true;
      onMilestone?.(milestone);
    }
    if (!unlocked) milestoneFired.current = false;
  }, [unlocked, milestone, onMilestone]);

  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [shared, setShared] = useState<ShareChannel | null>(null);
  const copyTimer = useRef<number>(0);
  const display = link.replace(/^https?:\/\//, "");
  const slash = display.lastIndexOf("/");
  const linkBase = slash >= 0 ? display.slice(0, slash + 1) : "";
  const linkCode = slash >= 0 ? display.slice(slash + 1) : display;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopyState("copied");
      state.setAnnounce(labels.linkCopied);
      onCopy?.(link);
    } catch {
      setCopyState("failed");
    }
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopyState("idle"), 2000);
  };
  const share = (channel: ShareChannel) => {
    const url = referralShareUrl(channel, link, shareMessage);
    if (onShare) onShare(channel, url);
    else state.setAnnounce(labels.simulatedShare);
    setShared(channel);
    window.setTimeout(() => setShared(null), 1600);
  };

  const stats: [string, number, (n: number) => string][] = [
    [labels.invited, list.length, (n) => String(n)],
    [labels.signedUp, signedUp, (n) => String(n)],
    [labels.earned, earnedCount * reward, (n) => money.format(n)],
  ];
  const segments = Math.min(milestone.goal, 12);

  return (
    <div ref={state.rootRef} className={`@container mx-auto w-full max-w-[560px] ${className}`}>
      <div className="flex flex-col gap-4 rounded-[24px] border border-border bg-surface p-5 text-foreground">
        <header className="flex flex-col gap-1">
          <h3 className="font-display text-[15px] font-medium leading-[16.5px]"><bdi dir="ltr">{title}</bdi></h3>
          <p className="text-[13px] leading-5 text-secondary"><bdi dir="ltr">{description}</bdi></p>
        </header>

        <ReferralActions labels={labels} linkBase={linkBase} linkCode={linkCode} copyState={copyState}
          shared={shared} state={state} onCopyClick={copy} onShareClick={share} />

        <div className="flex flex-col gap-4 border-t border-border-subtle pt-5">
          <dl className="grid grid-cols-3 gap-4">
            {stats.map(([label, value, format]) => (
              <div key={label} className="min-w-0">
                <dt className="mb-0.5 text-xs font-medium leading-4 text-muted">{label}</dt>
                <dd className="text-[15px] leading-6 text-foreground">
                  <bdi dir="ltr"><RollNumber value={value} format={format} /></bdi>
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between gap-3 text-[13px] leading-5">
              <Swap k={unlocked ? "unlocked" : `more-${milestone.goal - earnedCount}`} className="min-w-0">
                {unlocked ? <Check size={16} className={SUCCESS_TEXT} aria-hidden /> : <Gift size={16} className="text-secondary" aria-hidden />}
                <span className={unlocked ? `font-medium ${SUCCESS_TEXT}` : "text-secondary"}>
                  <bdi dir="ltr">
                    {unlocked
                      ? labels.milestoneUnlocked(milestone.reward)
                      : labels.milestoneMore(milestone.goal - earnedCount, milestone.reward)}
                  </bdi>
                </span>
              </Swap>
              <span dir="ltr" className="shrink-0 tabular-nums text-muted">
                <RollNumber value={Math.min(earnedCount, milestone.goal)} format={(n) => String(n)} />
                {` of ${milestone.goal}`}
              </span>
            </div>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={milestone.goal}
              aria-valuenow={Math.min(earnedCount, milestone.goal)}
              aria-valuetext={labels.milestoneProgress(Math.min(earnedCount, milestone.goal), milestone.goal)}
              className="flex gap-1">
              {Array.from({ length: segments }, (_, i) => (
                <span key={i} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                  <motion.span
                    className={`absolute inset-y-0 start-0 rounded-full ${unlocked ? SUCCESS_BG : "bg-accent dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]"}`}
                    initial={false}
                    animate={{ width: earnedCount > i ? "100%" : "0%" }}
                    transition={{ duration: 0.24, delay: earnedCount > i ? i * 0.04 : 0, ease: "easeOut" }}
                  />
                </span>
              ))}
            </div>
          </div>

          <ul aria-label={labels.peopleLabel} className="h-[156px] overflow-y-auto border-t border-border-subtle [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <AnimatePresence initial={false}>
              {list.map((r, i) => (
                <motion.li key={r.id} layout="position"
                  initial={{ height: 0, opacity: 0 }} animate={{ height: 52, opacity: 1 }}
                  transition={{ type: "spring", duration: 0.24, bounce: 0 }}
                  className="overflow-hidden">
                  <div className={`flex h-[52px] items-center gap-3 ${i > 0 ? "border-t border-border-subtle" : ""}`}>
                    <ReferralAvatar referral={r} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-start text-[13px] font-medium leading-5"><bdi dir="ltr">{r.name ?? r.email}</bdi></span>
                      <span className="flex items-center gap-1 text-xs leading-4 text-muted">
                        <span dir="ltr" className="truncate @max-[470px]:hidden">{r.email}</span>
                        <span aria-hidden className="@max-[470px]:hidden">·</span>
                        <span className="shrink-0">{formatDate(r.invitedAt, labels.justNow)}</span>
                      </span>
                    </span>
                    <span className="w-[112px] shrink-0">
                      <StagePill stage={r.stage} rewardLabel={rewardLabel} labels={labels} />
                    </span>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>
        <span aria-live="polite" className="sr-only">{state.announce}</span>
      </div>
    </div>
  );
}

function formatDate(iso: string, justNow: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (Date.now() - d.getTime() < 60_000) return justNow;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
