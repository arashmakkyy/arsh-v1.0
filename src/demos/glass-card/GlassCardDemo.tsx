import { Calendar, UserPlus } from "lucide-react";
import { GlassCard } from "../../components/arsh/components/glass-card";
import { orbImage } from "./orb";

const STATS = [
  { label: "Sessions", value: "128" },
  { label: "Followers", value: "12.4k" },
  { label: "Replies in", value: "2 h" },
] as const;

export function GlassCardDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-4 py-10 text-foreground"
    >
      <a
        href="#glass-card-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="glass-card-demo" className="w-[328px] max-w-full">
        <GlassCard
          variant="profile"
          image={orbImage}
          imageAlt=""
          title="Jasmine Brooks"
          subtitle="Design lead, Lisbon"
        >
          <dl className="grid grid-cols-3">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="text-[12px] leading-[17.4px] font-medium text-secondary">
                  <bdi>{stat.label}</bdi>
                </dt>
                <dd className="mt-0.5 text-[13px] leading-[18.85px] font-medium text-foreground">
                  <bdi>{stat.value}</bdi>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              className="flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-accent bg-accent px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-control-thumb transition-colors duration-150 hover:border-accent-strong hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:border-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:border-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)]"
            >
              <UserPlus size={16} strokeWidth={1.5} aria-hidden="true" />
              Follow
            </button>
            <button
              type="button"
              className="flex h-8 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground transition-colors duration-150 hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Calendar size={16} strokeWidth={1.5} aria-hidden="true" />
              Book
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
