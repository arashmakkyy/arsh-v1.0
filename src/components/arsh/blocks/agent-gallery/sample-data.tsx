import type { ReactNode } from "react";
import {
  ClaudeLogo, DatadogLogo, GeminiLogo, GitHubLogo, GmailLogo,
  GoogleCalendarLogo, GoogleSheetsLogo, HubSpotLogo, IntercomLogo,
  LinearLogo, NotionLogo, OktaLogo, OpenAILogo, PostgresLogo, SentryLogo,
  SlackLogo, StripeLogo, WebflowLogo, ZendeskLogo,
} from "./brand-icons";
import type { AgentTemplate, AgentWorkspace } from "./types";

function mono(node: ReactNode, cls = "text-foreground") {
  return <span className={`${cls} [&_path]:fill-current`}>{node}</span>;
}

function mark(name: string): ReactNode {
  if (name.startsWith("Claude")) return <ClaudeLogo size={16} />;
  if (name.startsWith("GPT")) return mono(<OpenAILogo size={16} />);
  if (name.startsWith("Gemini")) return <GeminiLogo size={16} />;
  switch (name) {
    case "HubSpot": return <HubSpotLogo size={16} />;
    case "Slack": return <SlackLogo size={16} />;
    case "Gmail":
      return mono(<GmailLogo size={16} />, "text-[oklch(0.626_0.206_29)]");
    case "Google Calendar": return <GoogleCalendarLogo size={16} />;
    case "Google Sheets": return <GoogleSheetsLogo size={16} />;
    case "Notion": return mono(<NotionLogo size={16} />);
    case "Stripe": return <StripeLogo size={16} />;
    case "Zendesk": return <ZendeskLogo size={16} />;
    case "Intercom":
      return (
        <span dir="ltr" className="block h-4 w-4 overflow-hidden text-foreground [&_path]:fill-current [&_svg]:h-full [&_svg]:w-auto [&_svg]:max-w-none">
          <IntercomLogo size={16} />
        </span>
      );
    case "Linear": return <LinearLogo size={16} />;
    case "GitHub": return mono(<GitHubLogo size={16} />);
    case "Sentry":
      return mono(<SentryLogo size={16} />, "text-[oklch(0.32_0.07_290)] dark:text-[oklch(0.74_0.09_290)]");
    case "PostgreSQL": return <PostgresLogo size={16} />;
    case "Okta": return <OktaLogo size={16} />;
    case "Datadog":
      return mono(<DatadogLogo size={16} />, "text-[oklch(0.42_0.14_300)] dark:text-[oklch(0.76_0.1_300)]");
    case "Webflow": return <WebflowLogo size={16} />;
    default: return null;
  }
}

export const defaultWorkspaces: AgentWorkspace[] = [
  { id: "northwind", name: "Northwind", detail: "Business \u00B7 48 seats" },
  { id: "northwind-sandbox", name: "Northwind sandbox", detail: "Test data" },
];

export const defaultAgents: AgentTemplate[] = [
  { id: "lead-qualifier", name: "Lead qualifier", job: "Scores inbound demo requests and routes hot leads to the right rep.", category: "Sales", rating: 4.9, installs: 18200,
    model: { name: "Claude Sonnet 5.5", mark: mark("Claude Sonnet 5.5") },
    apps: [{ name: "HubSpot", mark: mark("HubSpot"), scope: "Read and update contacts and deals" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }, { name: "Gmail", mark: mark("Gmail"), scope: "Draft email for your review" }],
    preview: [{ mark: mark("HubSpot"), label: "HubSpot", text: "New demo request from Priya Shah, Lattice" }, { mark: mark("Claude Sonnet 5.5"), label: "Claude Sonnet 5.5", text: "Scored 86: 240 seats, fits your ideal profile" }, { mark: mark("Slack"), label: "Slack", text: "Sent to #hot-leads and assigned to Dana Kim" }] },
  { id: "meeting-prep", name: "Meeting prep", job: "Briefs the account owner 30 minutes before every customer call.", category: "Sales", rating: 4.8, installs: 11700,
    model: { name: "GPT-6.1 Sol", mark: mark("GPT-6.1 Sol") },
    apps: [{ name: "Google Calendar", mark: mark("Google Calendar"), scope: "Read your calendar events" }, { name: "HubSpot", mark: mark("HubSpot"), scope: "Read and update contacts and deals" }, { name: "Notion", mark: mark("Notion"), scope: "Read and edit pages you share" }],
    preview: [{ mark: mark("Google Calendar"), label: "Google Calendar", text: "Renewal call with Ramp at 2:30 PM" }, { mark: mark("HubSpot"), label: "HubSpot", text: "Pulled 3 open deals and last 5 emails" }, { mark: mark("Notion"), label: "Notion", text: "Brief ready: risks, champions, asks" }] },
  { id: "follow-up-writer", name: "Follow-up writer", job: "Drafts a recap with next steps as soon as each call ends.", category: "Sales", rating: 4.7, installs: 9400,
    model: { name: "Claude Haiku 5.5", mark: mark("Claude Haiku 5.5") },
    apps: [{ name: "Gmail", mark: mark("Gmail"), scope: "Draft email for your review" }, { name: "HubSpot", mark: mark("HubSpot"), scope: "Read and update contacts and deals" }],
    preview: [{ mark: mark("HubSpot"), label: "HubSpot", text: "Call with Vanta ended, notes attached" }, { mark: mark("Claude Haiku 5.5"), label: "Claude Haiku 5.5", text: "Found 3 next steps and 1 open question" }, { mark: mark("Gmail"), label: "Gmail", text: "Recap drafted to Marcus Lee for review" }] },
  { id: "renewal-watch", name: "Renewal watch", job: "Flags accounts with falling usage 60 days before renewal.", category: "Sales", rating: 4.6, installs: 5100,
    model: { name: "Gemini 4 Argon", mark: mark("Gemini 4 Argon") },
    apps: [{ name: "Stripe", mark: mark("Stripe"), scope: "Read customers, invoices and refunds" }, { name: "HubSpot", mark: mark("HubSpot"), scope: "Read and update contacts and deals" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("Stripe"), label: "Stripe", text: "Brex renews Dec 24 at $86,400 a year" }, { mark: mark("Gemini 4 Argon"), label: "Gemini 4 Argon", text: "Weekly active seats down 31% since Sept" }, { mark: mark("Slack"), label: "Slack", text: "Flagged in #renewals for Ana Ruiz" }] },
  { id: "ticket-triage", name: "Ticket triage", job: "Tags, prioritizes and routes new tickets to the right queue.", category: "Support", rating: 4.9, installs: 24600,
    model: { name: "Claude Haiku 5.5", mark: mark("Claude Haiku 5.5") },
    apps: [{ name: "Zendesk", mark: mark("Zendesk"), scope: "Read, tag and assign tickets" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("Zendesk"), label: "Zendesk", text: "Ticket #48213: SSO login loop after update" }, { mark: mark("Claude Haiku 5.5"), label: "Claude Haiku 5.5", text: "Tagged auth, priority high, queue Tier 2" }, { mark: mark("Slack"), label: "Slack", text: "Posted to #support-escalations" }] },
  { id: "reply-drafter", name: "Reply drafter", job: "Writes first replies from your help center, ready for review.", category: "Support", rating: 4.8, installs: 16300,
    model: { name: "Claude Sonnet 5.5", mark: mark("Claude Sonnet 5.5") },
    apps: [{ name: "Intercom", mark: mark("Intercom"), scope: "Read conversations and draft replies" }, { name: "Notion", mark: mark("Notion"), scope: "Read and edit pages you share" }],
    preview: [{ mark: mark("Intercom"), label: "Intercom", text: "How do I export invoices as CSV?" }, { mark: mark("Notion"), label: "Notion", text: "Matched help article Billing exports" }, { mark: mark("Claude Sonnet 5.5"), label: "Claude Sonnet 5.5", text: "Draft reply ready for your review" }] },
  { id: "refund-handler", name: "Refund handler", job: "Checks the order and refunds anything under your policy limit.", category: "Support", rating: 4.7, installs: 6800,
    model: { name: "GPT-6.1 Sol", mark: mark("GPT-6.1 Sol") },
    apps: [{ name: "Stripe", mark: mark("Stripe"), scope: "Read customers, invoices and refunds" }, { name: "Zendesk", mark: mark("Zendesk"), scope: "Read, tag and assign tickets" }],
    preview: [{ mark: mark("Zendesk"), label: "Zendesk", text: "Charged twice for the October invoice" }, { mark: mark("Stripe"), label: "Stripe", text: "Found duplicate charge of $49.00" }, { mark: mark("GPT-6.1 Sol"), label: "GPT-6.1 Sol", text: "Refund issued, under your $200 limit" }] },
  { id: "bug-reporter", name: "Bug reporter", job: "Turns confirmed bug reports into Linear issues with repro steps.", category: "Support", rating: 4.8, installs: 8900,
    model: { name: "Claude Sonnet 5.5", mark: mark("Claude Sonnet 5.5") },
    apps: [{ name: "Intercom", mark: mark("Intercom"), scope: "Read conversations and draft replies" }, { name: "Linear", mark: mark("Linear"), scope: "Create and update issues" }],
    preview: [{ mark: mark("Intercom"), label: "Intercom", text: "4 customers report blank PDF exports" }, { mark: mark("Claude Sonnet 5.5"), label: "Claude Sonnet 5.5", text: "Wrote repro steps for Safari 19" }, { mark: mark("Linear"), label: "Linear", text: "Filed ENG-2417 and linked 4 chats" }] },
  { id: "pull-request-reviewer", name: "PR reviewer", job: "Reviews every pull request and comments on risky changes.", category: "Engineering", rating: 4.9, installs: 31400,
    model: { name: "Claude Opus 5.5", mark: mark("Claude Opus 5.5") },
    apps: [{ name: "GitHub", mark: mark("GitHub"), scope: "Read code and comment on pull requests" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("GitHub"), label: "GitHub", text: "PR #1842 opened: Move billing to queues" }, { mark: mark("Claude Opus 5.5"), label: "Claude Opus 5.5", text: "Found a missing retry on webhook failures" }, { mark: mark("GitHub"), label: "GitHub", text: "Left 2 comments and requested changes" }] },
  { id: "incident-responder", name: "Incident responder", job: "Summarizes error spikes and pages the on call engineer.", category: "Engineering", rating: 4.8, installs: 12100,
    model: { name: "Claude Sonnet 5.5", mark: mark("Claude Sonnet 5.5") },
    apps: [{ name: "Sentry", mark: mark("Sentry"), scope: "Read issues and events" }, { name: "Datadog", mark: mark("Datadog"), scope: "Read monitors and metrics" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("Sentry"), label: "Sentry", text: "TypeError in checkout up 12x in 10 min" }, { mark: mark("Datadog"), label: "Datadog", text: "p95 latency on api-payments at 2.4s" }, { mark: mark("Slack"), label: "Slack", text: "Paged Sam Ortiz with a summary" }] },
  { id: "issue-groomer", name: "Issue groomer", job: "Dedupes, labels and sizes new issues every morning.", category: "Engineering", rating: 4.6, installs: 7300,
    model: { name: "Gemini 3.8 Flash", mark: mark("Gemini 3.8 Flash") },
    apps: [{ name: "Linear", mark: mark("Linear"), scope: "Create and update issues" }, { name: "GitHub", mark: mark("GitHub"), scope: "Read code and comment on pull requests" }],
    preview: [{ mark: mark("Linear"), label: "Linear", text: "14 new issues since yesterday" }, { mark: mark("Gemini 3.8 Flash"), label: "Gemini 3.8 Flash", text: "Merged 3 duplicates, sized the rest" }, { mark: mark("Linear"), label: "Linear", text: "Labeled and moved to Triage" }] },
  { id: "release-notes", name: "Release notes", job: "Writes changelog entries from merged pull requests.", category: "Engineering", rating: 4.7, installs: 10200,
    model: { name: "GPT-6 Luna", mark: mark("GPT-6 Luna") },
    apps: [{ name: "GitHub", mark: mark("GitHub"), scope: "Read code and comment on pull requests" }, { name: "Notion", mark: mark("Notion"), scope: "Read and edit pages you share" }],
    preview: [{ mark: mark("GitHub"), label: "GitHub", text: "Release v4.12.0 tagged with 23 PRs" }, { mark: mark("GPT-6 Luna"), label: "GPT-6 Luna", text: "Grouped into 5 features and 9 fixes" }, { mark: mark("Notion"), label: "Notion", text: "Changelog draft added to Releases" }] },
  { id: "blog-drafter", name: "Blog drafter", job: "Turns briefs into SEO ready drafts in your brand voice.", category: "Marketing", rating: 4.7, installs: 13500,
    model: { name: "Claude Sonnet 5.5", mark: mark("Claude Sonnet 5.5") },
    apps: [{ name: "Notion", mark: mark("Notion"), scope: "Read and edit pages you share" }, { name: "Webflow", mark: mark("Webflow"), scope: "Create CMS drafts, never publish" }],
    preview: [{ mark: mark("Notion"), label: "Notion", text: "Brief: How we cut onboarding to 3 days" }, { mark: mark("Claude Sonnet 5.5"), label: "Claude Sonnet 5.5", text: "Wrote 1,450 words with 4 sections" }, { mark: mark("Webflow"), label: "Webflow", text: "Saved as a CMS draft, not published" }] },
  { id: "campaign-reporter", name: "Campaign reporter", job: "Sends a weekly digest of spend, signups and CAC by channel.", category: "Marketing", rating: 4.6, installs: 6200,
    model: { name: "Gemini 4 Argon", mark: mark("Gemini 4 Argon") },
    apps: [{ name: "Google Sheets", mark: mark("Google Sheets"), scope: "Edit the sheets you choose" }, { name: "HubSpot", mark: mark("HubSpot"), scope: "Read and update contacts and deals" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("Google Sheets"), label: "Google Sheets", text: "Read spend for Oct 20 to Oct 26" }, { mark: mark("HubSpot"), label: "HubSpot", text: "Matched 312 signups to 6 channels" }, { mark: mark("Slack"), label: "Slack", text: "Digest posted to #growth" }] },
  { id: "launch-planner", name: "Launch planner", job: "Builds the launch checklist and chases owners until ship day.", category: "Marketing", rating: 4.6, installs: 4400,
    model: { name: "GPT-6.1 Sol", mark: mark("GPT-6.1 Sol") },
    apps: [{ name: "Notion", mark: mark("Notion"), scope: "Read and edit pages you share" }, { name: "Linear", mark: mark("Linear"), scope: "Create and update issues" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("Notion"), label: "Notion", text: "Launch brief: Workflows 2.0 on Nov 12" }, { mark: mark("Linear"), label: "Linear", text: "Created 18 tasks across 4 teams" }, { mark: mark("Slack"), label: "Slack", text: "Reminded 3 owners with tasks due" }] },
  { id: "lead-nurture", name: "Lead nurture", job: "Writes and sends follow up sequences to new signups.", category: "Marketing", rating: 4.7, installs: 8100,
    model: { name: "Claude Haiku 5.5", mark: mark("Claude Haiku 5.5") },
    apps: [{ name: "HubSpot", mark: mark("HubSpot"), scope: "Read and update contacts and deals" }, { name: "Gmail", mark: mark("Gmail"), scope: "Draft email for your review" }],
    preview: [{ mark: mark("HubSpot"), label: "HubSpot", text: "41 trial signups this week" }, { mark: mark("Claude Haiku 5.5"), label: "Claude Haiku 5.5", text: "Picked a sequence by role and company size" }, { mark: mark("Gmail"), label: "Gmail", text: "Queued 41 drafts for approval" }] },
  { id: "invoice-chaser", name: "Invoice chaser", job: "Sends polite reminders for overdue invoices and logs replies.", category: "Ops", rating: 4.8, installs: 9900,
    model: { name: "Claude Haiku 5.5", mark: mark("Claude Haiku 5.5") },
    apps: [{ name: "Stripe", mark: mark("Stripe"), scope: "Read customers, invoices and refunds" }, { name: "Gmail", mark: mark("Gmail"), scope: "Draft email for your review" }, { name: "Google Sheets", mark: mark("Google Sheets"), scope: "Edit the sheets you choose" }],
    preview: [{ mark: mark("Stripe"), label: "Stripe", text: "INV-2093 for $12,400 is 9 days overdue" }, { mark: mark("Gmail"), label: "Gmail", text: "Reminder drafted to the billing contact" }, { mark: mark("Google Sheets"), label: "Google Sheets", text: "Logged in AR tracker, row 214" }] },
  { id: "onboarding-buddy", name: "Onboarding buddy", job: "Sets up tools and a first week plan for every new hire.", category: "Ops", rating: 4.7, installs: 7600,
    model: { name: "GPT-6 Luna", mark: mark("GPT-6 Luna") },
    apps: [{ name: "Notion", mark: mark("Notion"), scope: "Read and edit pages you share" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }, { name: "Google Calendar", mark: mark("Google Calendar"), scope: "Read your calendar events" }],
    preview: [{ mark: mark("Notion"), label: "Notion", text: "Lena Fischer starts Monday in Design" }, { mark: mark("Google Calendar"), label: "Google Calendar", text: "Booked 6 intro meetings in week one" }, { mark: mark("Slack"), label: "Slack", text: "Added to 5 channels with a welcome note" }] },
  { id: "data-janitor", name: "Data janitor", job: "Finds duplicate and stale records in your database every night.", category: "Ops", rating: 4.5, installs: 3200,
    model: { name: "Gemini 3.8 Flash", mark: mark("Gemini 3.8 Flash") },
    apps: [{ name: "PostgreSQL", mark: mark("PostgreSQL"), scope: "Read only access to one database" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("PostgreSQL"), label: "PostgreSQL", text: "Scanned 1.2M rows in customers" }, { mark: mark("Gemini 3.8 Flash"), label: "Gemini 3.8 Flash", text: "Found 318 likely duplicates" }, { mark: mark("Slack"), label: "Slack", text: "Review list posted to #data-quality" }] },
  { id: "access-reviewer", name: "Access reviewer", job: "Audits who can reach which apps every quarter.", category: "Ops", rating: 4.8, installs: 5700,
    model: { name: "Claude Opus 5.5", mark: mark("Claude Opus 5.5") },
    apps: [{ name: "Okta", mark: mark("Okta"), scope: "Read users, groups and app access" }, { name: "GitHub", mark: mark("GitHub"), scope: "Read code and comment on pull requests" }, { name: "Slack", mark: mark("Slack"), scope: "Post in the channels you pick" }],
    preview: [{ mark: mark("Okta"), label: "Okta", text: "Checked 212 users across 34 apps" }, { mark: mark("GitHub"), label: "GitHub", text: "7 people who left still have access" }, { mark: mark("Slack"), label: "Slack", text: "Sent the Q4 review to #it-security" }] },
];
