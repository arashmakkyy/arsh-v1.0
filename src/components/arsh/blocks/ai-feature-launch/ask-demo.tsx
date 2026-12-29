import { ClaudeLogo, LinearLogo, NotionLogo, SlackLogo } from "./brand-icons";
import { Panel, Shimmer, Streamed, fade } from "./panel";

const SOURCES = [
  { mark: <NotionLogo size={13} />, label: "Pricing review" },
  { mark: (<span className="text-secondary [&_path]:fill-current"><LinearLogo size={13} /></span>), label: "GRO-412" },
  { mark: <SlackLogo size={13} />, label: "#launch-q4" },
];

export function AskDemo(time: number) {
  const searching = time >= 450 && time < 5800;
  const answered = time >= 1250 && time < 5800;
  return (
    <Panel className="px-4 py-3.5">
      <p
        className="ms-auto w-fit max-w-full truncate rounded-2xl bg-surface-muted px-3 py-1.5 font-medium"
        style={{ opacity: fade(time, 80, 320), transform: `translateY(${(1 - fade(time, 80, 320)) * 4}px)` }}
      >
        <bdi dir="ltr">What did we decide on annual pricing?</bdi>
      </p>
      <div className="mt-3 flex items-start gap-2" style={{ opacity: searching ? 1 : 0 }}>
        <ClaudeLogo size={14} className="mt-0.5 shrink-0" />
        {answered ? (
          <div className="min-w-0">
            <p dir="ltr">
              <Streamed
                text="Annual plans get 20% off, agreed in Monday's pricing review. It ships with the new pricing page on Tuesday, Nov 3."
                time={time}
                start={1250}
                chunkMs={65}
              />
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {SOURCES.map((s, i) => (
                <span
                  key={s.label}
                  className="flex h-6 items-center gap-1.5 rounded-full border border-border px-2 text-[11px] leading-none text-secondary"
                  style={{ opacity: fade(time, 2150 + i * 140, 2350 + i * 140) }}
                >
                  {s.mark}
                  <bdi dir="ltr">{s.label}</bdi>
                </span>
              ))}
            </div>
          </div>
        ) : (
          <Shimmer>Searching 3 sources</Shimmer>
        )}
      </div>
    </Panel>
  );
}
