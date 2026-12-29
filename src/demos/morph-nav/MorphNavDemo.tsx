import { useState } from "react";
import {
  BarChart3, BookOpen, Boxes, CircleHelp, CodeXml, DraftingCompass, FileText,
  Map, MessageCircle, Newspaper, Rocket, ShieldCheck, Workflow, Wrench,
} from "lucide-react";
import { FeatureCard, FooterLink, MorphNav, type MorphNavItem, type MorphNavSearchEntry } from "../../components/arsh/components/morph-nav";
import { BrandMark, InteriorScene } from "./art";
import { NotebookScene } from "./art-notebook";
import { TeamScene } from "./art-team";

const items: MorphNavItem[] = [
  {
    value: "product",
    label: "Product",
    links: [
      { label: "Planning", description: "Roadmaps, cycles, and dependencies", icon: <Map /> },
      { label: "Docs", description: "Specs that stay in sync with the work", icon: <FileText /> },
      { label: "Insights", description: "Cycle time and throughput by team", icon: <BarChart3 /> },
      { label: "Automations", description: "Rules that triage, assign, and remind", icon: <Workflow /> },
      { label: "Integrations", description: "GitHub, Slack, Figma, and 60 more", icon: <Boxes /> },
      { label: "Security", description: "SSO, audit logs, and data residency", icon: <ShieldCheck /> },
    ],
    feature: (
      <FeatureCard title="Fieldwork 4.0 is here" description="Plan, write, and ship from one place">
        <InteriorScene />
      </FeatureCard>
    ),
    footer: <FooterLink>Automations can now run on a schedule</FooterLink>,
  },
  {
    value: "solutions",
    label: "Solutions",
    links: [
      { label: "Engineering", description: "Ship on a steady, visible cadence", icon: <CodeXml /> },
      { label: "Product design", description: "Critique, handoff, and QA in one loop", icon: <DraftingCompass /> },
      { label: "Operations", description: "Requests with clear owners and dates", icon: <Wrench /> },
      { label: "Startups", description: "Free for your first year", icon: <Rocket /> },
    ],
    feature: (
      <FeatureCard title="How Brightline cut planning time by 40%" description="Rachel Adams, VP of Engineering">
        <TeamScene />
      </FeatureCard>
    ),
  },
  {
    value: "resources",
    label: "Resources",
    links: [
      { label: "Documentation", description: "Guides and API reference", icon: <BookOpen /> },
      { label: "Changelog", description: "What shipped this week", icon: <Newspaper /> },
      { label: "Community", description: "12,400 teams trading notes", icon: <MessageCircle /> },
      { label: "Help center", description: "Answers from our support team", icon: <CircleHelp /> },
    ],
    feature: (
      <FeatureCard title="A calm planning week" description="Guide · 12 min read">
        <NotebookScene />
      </FeatureCard>
    ),
  },
  { value: "pricing", label: "Pricing", href: "#pricing" },
];

const searchItems: MorphNavSearchEntry[] = [
  { label: "Planning", description: "Roadmaps, cycles, and dependencies", group: "Product", icon: <Map /> },
  { label: "Automations", description: "Rules that triage, assign, and remind", group: "Product", icon: <Workflow /> },
  { label: "Pricing", description: "Free, Team at $10, and Enterprise", group: "Company", icon: <BarChart3 />, keywords: "plans cost" },
  { label: "Documentation", description: "Guides and API reference", group: "Resources", icon: <BookOpen /> },
  { label: "Changelog", description: "What shipped this week", group: "Resources", icon: <Newspaper /> },
  { label: "Docs", description: "Specs that stay in sync with the work", group: "Product", icon: <FileText /> },
  { label: "Insights", description: "Cycle time and throughput by team", group: "Product", icon: <BarChart3 /> },
  { label: "Integrations", description: "GitHub, Slack, Figma, and 60 more", group: "Product", icon: <Boxes /> },
  { label: "Security", description: "SSO, audit logs, and data residency", group: "Product", icon: <ShieldCheck /> },
  { label: "Engineering", description: "Ship on a steady, visible cadence", group: "Solutions", icon: <CodeXml /> },
  { label: "Community", description: "12,400 teams trading notes", group: "Resources", icon: <MessageCircle /> },
  { label: "Help center", description: "Answers from our support team", group: "Resources", icon: <CircleHelp /> },
];

export function MorphNavDemo() {
  const [compact, setCompact] = useState(false);
  const [caption, setCaption] = useState("Explore the menu or search");
  return (
    <div className="flex min-h-full w-full flex-col items-center px-4 font-sans text-foreground sm:px-6">
      <div className="h-[137px] shrink-0 sm:h-[190px]" />
      <div className="w-[760px] max-w-full">
        <MorphNav
          label="Fieldwork"
          brand={{ name: "Fieldwork", mark: <BrandMark />, href: "#" }}
          items={items}
          search={{ placeholder: "Search Fieldwork", items: searchItems }}
          action={{ label: "Start free", href: "#start" }}
          compact={compact}
          onNavigate={(destination) => setCaption(`Opened ${destination.label}`)}
        />
      </div>
      <div className="min-h-6 flex-1" />
      <p aria-live="polite" className="text-center text-[13px] leading-[18.85px] text-[var(--text-muted)]">
        <bdi>{caption}</bdi>
      </p>
      <div
        role="radiogroup"
        aria-label="Bar size"
        className="mt-3 flex items-center gap-0.5 rounded-[14px] border border-[var(--border-subtle)] bg-[var(--surface-muted)] p-[3px]"
      >
        {(["Full", "Compact"] as const).map((option) => {
          const active = compact === (option === "Compact");
          return (
            <button
              key={option}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setCompact(option === "Compact")}
              className={`h-8 cursor-pointer rounded-[11px] px-3.5 text-[13px] leading-[18.85px] font-medium transition-colors focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)] ${
                active
                  ? "bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-resting)] dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.17,0.72)))_c_h)]"
                  : "text-[var(--text-muted)] hover:text-foreground"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
      <div className="h-[150px] shrink-0 sm:h-[190px]" />
    </div>
  );
}
