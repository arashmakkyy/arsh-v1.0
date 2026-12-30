import { motion, useReducedMotion } from "motion/react";
import { fmt, journeyLinks, linkCount, nodeById, pct1 } from "./data";
import { motionTokens, pickTransition } from "./motion";
import type { JourneyNodeId, JourneySegment } from "./types";

/** Rolling digit counter: glyphs roll in place, never overshoot. */
export function Rolling({ text, className = "" }: { text: string; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <span className={`relative inline-flex align-baseline ${className}`} dir="ltr">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex">
        {text.split("").map((ch, i) =>
          /\d/.test(ch) ? (
            <span key={i} className="relative inline-block h-[1.1em] w-[0.645em] overflow-hidden text-center leading-[1.1]">
              <motion.span
                className="flex flex-col"
                initial={false}
                animate={{ y: `-${Number(ch) * 1.1}em` }}
                transition={pickTransition(reduced, { ...motionTokens.spring.gentle, delay: 0.08 })}
              >
                {Array.from({ length: 10 }, (_, d) => (
                  <span key={d} className="leading-[1.1]">{d}</span>
                ))}
              </motion.span>
            </span>
          ) : (
            <span key={i} className="leading-[1.1]">{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}

export function TableGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10C20 10 22.375 11.8222 21.375 14.6667C20.375 17.5111 21.375 19.4074 22 20M20 10H4M20 10V4M4 10C4 10 1.625 11.8222 2.625 14.6667C3.625 17.5111 2.625 19.4074 2 20M4 10V4M22 4H20.75H20M2 4H3.25H4M4 4H20" />
      <path d="M11 7H13" />
    </svg>
  );
}

interface Row { label: string; count: number; share: number; muted?: boolean }
interface Group { heading: string; rows: Row[]; empty?: string }

function Groups({ groups, narrow }: { groups: Group[]; narrow: boolean }) {
  const reduced = useReducedMotion();
  return (
    <div className={`mt-5 grid ${narrow ? "grid-cols-1 gap-5" : "grid-cols-2 gap-7"}`}>
      {groups.map((g) => (
        <div key={g.heading}>
          <h4 className="text-[12px] leading-[1.1] text-muted">{g.heading}</h4>
          {g.empty ? (
            <p className="mt-2 text-[12px] leading-[17.4px] text-muted">{g.empty}</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-2.5">
              {g.rows.map((r) => (
                <li key={r.label} className="grid grid-cols-[1fr_48px_44px] gap-x-3 gap-y-1.5 text-[12px] leading-[17.4px]">
                  <span className="truncate"><bdi dir="ltr">{r.label}</bdi></span>
                  <span className="text-end tabular-nums"><Rolling text={fmt(r.count)} /></span>
                  <span className="text-end tabular-nums text-secondary">
                    <Rolling text={`${r.share.toFixed(1)}%`} />
                  </span>
                  <span className="relative col-span-3 h-[3px] overflow-hidden rounded-full bg-surface-muted">
                    <motion.span
                      className="absolute inset-y-0 start-0 rounded-full bg-(--jf-accent)"
                      initial={false}
                      animate={{ width: `${Math.min(100, r.share)}%` }}
                      transition={pickTransition(reduced, { ...motionTokens.spring.gentle, delay: 0.08 })}
                    />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

export function panelGroups(seg: JourneySegment, selected: JourneyNodeId | null): Group[] {
  const c = seg.counts;
  if (!selected) {
    return [
      { heading: "Largest drop-offs", rows: [
        { label: "Bounced after visiting", count: c.bounced, share: (c.bounced / c.visited) * 100 },
        { label: "Dropped during setup", count: c.dropped, share: (c.dropped / c["signed-up"]) * 100 },
      ] },
      { heading: "Plan after setup", rows: [
        { label: "Paid", count: c.paid, share: (c.paid / c.onboarded) * 100 },
        { label: "Free", count: c.free, share: (c.free / c.onboarded) * 100 },
      ] },
    ];
  }
  const incoming = journeyLinks.filter((l) => l.to === selected);
  const outgoing = journeyLinks.filter((l) => l.from === selected);
  return [
    { heading: "Came from", empty: incoming.length ? undefined : "Journey starts here",
      rows: incoming.map((l) => ({ label: nodeById(l.from).name,
        count: linkCount(seg, l.from, l.to),
        share: (linkCount(seg, l.from, l.to) / c[selected]) * 100 })) },
    { heading: "Went to", empty: outgoing.length ? undefined : "Journey ends here",
      rows: outgoing.map((l) => ({ label: nodeById(l.to).name,
        count: linkCount(seg, l.from, l.to),
        share: (linkCount(seg, l.from, l.to) / c[selected]) * 100 })) },
  ];
}

export { Groups };

export function FlowTable({ seg }: { seg: JourneySegment }) {
  return (
    <div className="px-4 @min-[560px]:px-5">
      <table className="w-full border-collapse text-[12px] leading-[17.4px]">
        <caption className="py-1 pb-2.5 text-start text-secondary">
          <bdi dir="ltr">Flows for {seg.label.toLowerCase()}, August</bdi>
        </caption>
        <colgroup>
          <col className="w-[24.6%]" /><col className="w-[29.35%]" />
          <col className="w-[16.8%]" /><col className="w-[29.25%]" />
        </colgroup>
        <thead>
          <tr className="border-b border-border-subtle text-start text-muted">
            {["From", "To", "Users", "Share of step"].map((h) => (
              <th key={h} scope="col" className="py-2 pe-3 text-start font-normal last:pe-0">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {journeyLinks.map((l) => {
            const count = linkCount(seg, l.from, l.to);
            return (
              <tr key={`${l.from}>${l.to}`} className="border-b border-border-subtle last:border-b-0">
                <td className="py-2 pe-3"><bdi dir="ltr">{nodeById(l.from).name}</bdi></td>
                <td className="py-2 ps-3 pe-3"><bdi dir="ltr">{nodeById(l.to).name}</bdi></td>
                <td className="py-2 pe-3 tabular-nums">{fmt(count)}</td>
                <td className="py-2 tabular-nums">{pct1(count, seg.counts[l.from])}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
