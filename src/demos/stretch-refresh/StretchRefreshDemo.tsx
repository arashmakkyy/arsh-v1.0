import { useRef, useState, type ReactNode } from "react";
import { Check, X } from "lucide-react";
import { StretchRefresh } from "../../components/arsh/components/stretch-refresh";
import { RefreshGlyphIcon } from "../../components/arsh/components/stretch-refresh/parts";
import { ChairPhoto, CoastPhoto, Orb, ReceiptIcon } from "./art";

interface Entry {
  id: string;
  lead: string;
  rest: string;
  strong: string;
  quote?: string;
  meta: string;
  visual: ReactNode;
  isNew?: boolean;
}

const orb = (a: number, b: number, seed: string) => <Orb hueA={a} hueB={b} seed={seed} />;
const icon = (node: ReactNode, cls: string) => (
  <span className={`flex h-8 w-8 items-center justify-center ${cls}`}>{node}</span>
);

const INITIAL: Entry[] = [
  { id: "sarah-merge", lead: "Sarah Mitchell", rest: "merged", strong: "Retry failed card payments", meta: "Checkout · 14 min ago", visual: orb(340, 270, "sarah") },
  { id: "build-2481", lead: "Build 2481", rest: "passed on", strong: "staging", meta: "Deploys · 22 min ago", visual: icon(<Check size={20} />, "text-tone-green") },
  { id: "marcus-comment", lead: "Marcus Reed", rest: "commented on", strong: "Q4 roadmap", quote: "“Can search move to week 3? Filters depend on it.”", meta: "Planning · 38 min ago", visual: orb(25, 205, "marcus") },
  { id: "halden-invoice", lead: "Halden Supply", rest: "paid invoice", strong: "INV-2043", meta: "$4,820.00 · 1 hr ago", visual: icon(<ReceiptIcon />, "text-secondary") },
  { id: "jenny-photo", lead: "Jenny Tran", rest: "added a photo to", strong: "Spring lookbook", meta: "Brand · 2 hr ago", visual: orb(320, 255, "jenny") },
  { id: "ethan-close", lead: "Ethan Walsh", rest: "closed", strong: "Safari date picker jumps", meta: "Web app · 3 hr ago", visual: orb(245, 222, "ethan") },
  { id: "ryan-notes", lead: "Ryan Torres", rest: "published", strong: "September release notes", meta: "Docs · Yesterday", visual: orb(300, 200, "ryan") },
];

const BATCHES: Entry[][] = [
  [
    { id: "ethan-reply", lead: "Ethan Walsh", rest: "replied on", strong: "Retry failed card payments", quote: "“Shipping it after lunch.”", meta: "Checkout · Just now", visual: orb(245, 222, "ethan2") },
    { id: "build-2482", lead: "Build 2482", rest: "failed on", strong: "main", meta: "2 checkout tests · Just now", visual: icon(<X size={20} />, "text-tone-rose") },
    { id: "ryan-review", lead: "Ryan Torres", rest: "requested your review on", strong: "Search filters", meta: "Web app · Just now", visual: orb(300, 200, "ryan2") },
  ],
  [
    { id: "jenny-bigsur", lead: "Jenny Tran", rest: "added a photo to", strong: "Big Sur offsite", meta: "Events · Just now", visual: orb(320, 255, "jenny2") },
  ],
  [
    { id: "northwind-invoice", lead: "Northwind Co.", rest: "paid invoice", strong: "INV-2051", meta: "$1,260.00 · Just now", visual: icon(<ReceiptIcon />, "text-secondary") },
    { id: "marcus-assign", lead: "Marcus Reed", rest: "assigned you", strong: "Empty state copy", meta: "Planning · Just now", visual: orb(25, 205, "marcus2") },
  ],
];

function Row({ entry }: { entry: Entry }) {
  const photo =
    entry.id === "jenny-photo" ? <ChairPhoto /> : entry.id === "jenny-bigsur" ? <CoastPhoto /> : null;
  return (
    <div className="mx-[18px] border-b border-border-subtle py-3">
      <div className="flex gap-3">
        <span className="h-8 w-8 shrink-0 overflow-hidden rounded-full">{entry.visual}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary">
            <bdi dir="ltr">
              <span className="font-medium text-foreground">{entry.lead}</span> {entry.rest}{" "}
              <span className="font-medium text-foreground">{entry.strong}</span>
            </bdi>
          </p>
          {entry.quote ? (
            <p className="mt-0.5 text-[13px] leading-[18.85px] tracking-[-0.07px] text-secondary">
              <bdi dir="ltr">{entry.quote}</bdi>
            </p>
          ) : null}
          {photo ? (
            <span className="mb-0.5 mt-1.5 block w-fit overflow-hidden rounded-xl bg-surface-muted">{photo}</span>
          ) : null}
          <p className="text-[12px] leading-[17.4px] tracking-[-0.07px] text-muted">
            <bdi dir="ltr">{entry.meta}</bdi>
          </p>
        </div>
        <span className="flex w-2 shrink-0 justify-center pt-[7px]" aria-hidden={!entry.isNew}>
          {entry.isNew ? (
            <>
              <span className="sr-only">New.</span>
              <span className="h-2 w-2 rounded-full bg-accent dark:bg-[oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h)]" />
            </>
          ) : null}
        </span>
      </div>
    </div>
  );
}

/** Reference scene: Brightline activity card with a Reset footer. */
export function StretchRefreshDemo() {
  const [items, setItems] = useState<Entry[]>(INITIAL);
  const [subtitle, setSubtitle] = useState("Updated 14 min ago");
  const batch = useRef(0);
  const dirty = batch.current > 0;

  const onRefresh = async (): Promise<string> => {
    await new Promise((r) => setTimeout(r, 900));
    const fresh = BATCHES[batch.current];
    batch.current += 1;
    setSubtitle("Updated just now");
    if (!fresh) return "You’re up to date";
    setItems((prev) => [
      ...fresh.map((e) => ({ ...e, isNew: true })),
      ...prev.map((e) => ({ ...e, isNew: false })),
    ]);
    return fresh.length === 1 ? "1 new update" : `${fresh.length} new updates`;
  };

  const reset = () => {
    batch.current = 0;
    setItems(INITIAL);
    setSubtitle("Updated 14 min ago");
  };

  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center p-6">
      <a href="#stretch-refresh-reset" className="sr-only focus:not-sr-only">
        Skip to reset
      </a>
      <div className="flex w-[744px] max-w-full flex-col items-center">
        <div className="h-[368px] w-[376px] max-w-full ">
          <StretchRefresh
            title="Brightline activity"
            subtitle={subtitle}
            items={items}
            getKey={(e) => e.id}
            renderItem={(e) => <Row entry={e} />}
            onRefresh={onRefresh}
            refreshLabel="Refresh activity"
          />
        </div>
        <div className="flex w-[376px] max-w-full justify-end px-2 pt-3">
          <button
            id="stretch-refresh-reset"
            type="button"
            disabled={!dirty}
            onClick={reset}
            className="flex h-8 items-center gap-1.5 rounded-[13px] border border-border-subtle bg-surface-muted px-3 text-[13px] font-medium text-muted transition-colors enabled:cursor-pointer enabled:bg-surface enabled:text-secondary enabled:hover:bg-surface-muted disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <RefreshGlyphIcon size={15} mirrored />
            <bdi>Reset</bdi>
          </button>
        </div>
      </div>
    </div>
  );
}
