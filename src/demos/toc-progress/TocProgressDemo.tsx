import { useRef } from "react";
import { TocProgress, type TocProgressItem } from "../../components/arsh/components/toc-progress";

const ITEMS: TocProgressItem[] = [
  { id: "toc-cold-starts", label: "Cold starts", level: 1 },
  { id: "toc-measuring", label: "Measuring startup", level: 1 },
  { id: "toc-tracing", label: "Tracing every phase", level: 2 },
  { id: "toc-resolution", label: "Module resolution", level: 3 },
  { id: "toc-lazy-loading", label: "Loading on demand", level: 1 },
  { id: "toc-splitting", label: "Splitting the bundle", level: 2 },
  { id: "toc-results", label: "Results", level: 1 },
];

const SECTIONS: {
  id: string;
  heading: string;
  level: 1 | 2 | 3;
  body: string[];
  code?: string;
}[] = [
  {
    id: "toc-cold-starts",
    heading: "Cold starts",
    level: 1,
    body: [
      "Checkout waits for a price before opening the payment sheet. That took 38 ms on a warm instance and up to 1.9 seconds on a cold one.",
      "Most delays came just after a deploy or on the first order of the day.",
    ],
  },
  {
    id: "toc-measuring",
    heading: "Measuring startup",
    level: 1,
    body: [
      "We logged when the process started, the runtime was ready, the first import resolved and the first response went out.",
      "Sampling every cold request, instead of one in a hundred like the rest of our traces, gave us 40,000 boots in the first three days. That was enough to split the numbers by region, deploy and memory size.",
    ],
  },
  {
    id: "toc-tracing",
    heading: "Tracing every phase",
    level: 2,
    body: [
      "We added the timestamps to the existing request log instead of a new pipeline. That kept the change to 40 lines and let us compare cold and warm requests in the same query.",
    ],
    code: 'boot.mark("runtime-ready");\nconst pricing = await import("./pricing");\nboot.mark("first-import");',
  },
  {
    id: "toc-resolution",
    heading: "Module resolution",
    level: 3,
    body: [
      "Resolution alone cost 610 ms, because every import walked up six directories looking for a package manifest. Bundling the function into one file removed the walk entirely.",
      "Evaluation was the other half. Several SDKs ran setup code at import time, opening connection pools and reading configuration files the pricing path never touched.",
    ],
  },
  {
    id: "toc-lazy-loading",
    heading: "Loading on demand",
    level: 1,
    body: [
      "The bundle fixed resolution, but evaluation was still slow. The answer was to stop evaluating code a request might never need.",
    ],
  },
  {
    id: "toc-splitting",
    heading: "Splitting the bundle",
    level: 2,
    body: [
      "We split the function into a small entry that handles the common path and three chunks for tax, currency conversion and fraud checks. Only one checkout in five needs any of them.",
      "The entry went from 2.3 MB to 190 KB. Chunks load on first use and stay cached for the life of the instance.",
    ],
  },
  {
    id: "toc-results",
    heading: "Results",
    level: 1,
    body: [
      "Cold starts dropped from 1.9 seconds to 740 ms at the 95th percentile, a 61 percent cut, and cold instances now serve one request in forty. Warm latency did not move.",
      "Checkout abandonment on first requests after a deploy fell from 6.1 to 4.4 percent over the following month.",
    ],
  },
];

const UPCOMING =
  "light-dark(color-mix(in oklab, var(--text-secondary) 55%, var(--text-muted)), color-mix(in oklab, var(--text-secondary) 25%, var(--text-muted)))";

export function TocProgressDemo() {
  const articleRef = useRef<HTMLDivElement | null>(null);
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-6 py-6 font-sans text-foreground"
    >
      <div className="grid h-[min(581px,calc(100dvh-48px))] w-full max-w-[864px] grid-cols-1 grid-rows-[auto_minmax(0,1fr)] content-start gap-4 min-[720px]:grid-rows-none min-[720px]:h-[480px] min-[720px]:grid-cols-[624px_224px] min-[720px]:items-start">
        <aside className="order-first px-4 pt-4 pb-3 min-[720px]:order-last min-[720px]:px-0 min-[720px]:pt-2 min-[720px]:pb-0">
          <TocProgress items={ITEMS} scrollContainer={articleRef} offset={28} />
        </aside>
        <div
          ref={articleRef}
          className="min-h-0 overflow-y-auto [scrollbar-width:thin] min-[720px]:h-[480px] min-[720px]:rounded-3xl min-[720px]:border min-[720px]:border-border min-[720px]:bg-surface"
        >
          <article className="w-full px-5 pt-6 pb-12 text-[13px] leading-[21.45px] tracking-[-0.005em] text-secondary min-[720px]:w-[576px] min-[720px]:px-9 min-[720px]:pt-8">
            <header className="mb-2 border-b border-border-subtle pb-6">
              <h2 className="text-[15px] leading-[16.5px] font-medium tracking-[-0.03em] text-foreground">
                <bdi>Cutting cold starts by 61%</bdi>
              </h2>
              <p className="mt-2 text-xs leading-[19.8px]" style={{ color: UPCOMING }}>
                <bdi>Maya Lindqvist · Sep 18, 2026</bdi>
              </p>
            </header>
            {SECTIONS.map((section) => {
              const Heading = section.level === 1 ? "h3" : section.level === 2 ? "h4" : "h5";
              return (
                <section
                  key={section.id}
                  className={section.level === 1 ? "pt-6" : "pt-4"}
                >
                  <Heading
                    id={section.id}
                    className={
                      section.level === 1
                        ? "font-display text-[13px] leading-[14.3px] font-medium tracking-[-0.03em] text-foreground outline-none"
                        : "text-[13px] leading-[14.3px] font-medium tracking-[-0.005em] outline-none " +
                          (section.level === 2 ? "text-foreground" : "text-secondary")
                    }
                  >
                    <bdi>{section.heading}</bdi>
                  </Heading>
                  <div className="mt-3 space-y-3">
                    {section.body.map((paragraph) => (
                      <p key={paragraph.slice(0, 24)}>
                        <bdi>{paragraph}</bdi>
                      </p>
                    ))}
                    {section.code && (
                      <pre
                        dir="ltr"
                        className="mt-4 overflow-x-auto rounded-[14px] border border-border-subtle bg-surface-muted px-3.5 py-3 font-mono text-xs leading-[19.2px] text-foreground"
                      >
                        {section.code}
                      </pre>
                    )}
                  </div>
                </section>
              );
            })}
          </article>
        </div>
      </div>
    </div>
  );
}
