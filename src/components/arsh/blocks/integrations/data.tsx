import {
  AmazonS3Logo,
  DropboxLogo,
  GmailSolidLogo,
  GoogleAnalyticsLogo,
  GoogleDrive2020Logo,
  MixpanelLogo,
  SlackLogo,
  SnowflakeLogo,
  ZoomWordmarkLogo,
} from "./brand-icons";
import type { Integration, SyncFrequency } from "./types";

export const SYNC_OPTIONS: Array<{ value: SyncFrequency; label: string; hint: string }> = [
  { value: "real-time", label: "Real time", hint: "Changes arrive within a few seconds." },
  { value: "15-minutes", label: "Every 15 minutes", hint: "Changes arrive in batches every 15 minutes." },
  { value: "hourly", label: "Every hour", hint: "Runs at the start of every hour." },
  { value: "daily", label: "Once a day", hint: "Runs once a day at 02:00 UTC." },
];

const EMMA_ORB = {
  base: "oklch(63% 0.155 259)",
  pool: "oklch(89% 0.07 48)",
  rim: "oklch(42% 0.1 275)",
  anatomy: "deep-pool" as const,
};
const MARCUS_ORB = {
  base: "oklch(58% 0.14 175)",
  pool: "oklch(89% 0.04 95)",
  rim: "oklch(42% 0.09 190)",
};

export const sampleIntegrations: Integration[] = [
  {
    id: "slack",
    name: "Slack",
    category: "Communication",
    description: "Post release notes and approval requests to the channels you pick.",
    logo: <SlackLogo size={20} />,
    connected: true,
    connectedBy: "Emma Collins",
    connectedOn: "Sep 3",
    orb: EMMA_ORB,
    sync: "real-time",
    scopes: [
      { icon: "read", text: "Read channel names and member lists" },
      { icon: "write", text: "Post and update messages in channels you choose" },
      { icon: "sync", text: "Unfurl project links shared in conversations" },
    ],
  },
  {
    id: "google-drive",
    name: "Google Drive",
    category: "Storage",
    description: "Attach docs and keep shared folders in step with their projects.",
    logo: <GoogleDrive2020Logo size={20} />,
    connected: true,
    connectedBy: "Marcus Johnson",
    connectedOn: "Aug 28",
    orb: MARCUS_ORB,
    sync: "15-minutes",
    scopes: [
      { icon: "read", text: "View files in folders shared with the workspace" },
      { icon: "write", text: "Create a folder for each new project" },
      { icon: "sync", text: "Mirror folder changes into project files" },
    ],
  },
  {
    id: "mixpanel",
    name: "Mixpanel",
    category: "Analytics",
    description: "Send product events and funnels to Mixpanel as they happen.",
    logo: <MixpanelLogo size={20} />,
    scopes: [
      { icon: "read", text: "Read the tracking plan and event schema" },
      { icon: "write", text: "Send workspace events to one Segment source" },
      { icon: "sync", text: "Replay the last 7 days of events after reconnecting" },
    ],
  },
  {
    id: "gmail",
    name: "Gmail",
    category: "Communication",
    description: "Turn customer emails into tracked requests with the thread attached.",
    logo: <GmailSolidLogo size={20} />,
    scopes: [
      { icon: "read", text: "Read messages sent to shared inboxes you pick" },
      { icon: "write", text: "Apply a label when a request is resolved" },
      { icon: "sync", text: "Import attachments up to 25 MB" },
    ],
  },
  {
    id: "dropbox",
    name: "Dropbox",
    category: "Storage",
    description: "Link team folders to projects without uploading files twice.",
    logo: <DropboxLogo size={20} />,
    scopes: [
      { icon: "read", text: "View the files and folders you select" },
      { icon: "write", text: "Add a comment when a file is approved" },
      { icon: "sync", text: "Keep file versions and previews up to date" },
    ],
  },
  {
    id: "google-analytics",
    name: "Google Analytics",
    category: "Analytics",
    description: "Track sign-ups and traffic on your public project pages.",
    logo: <GoogleAnalyticsLogo size={20} />,
    scopes: [
      { icon: "read", text: "Read saved cohorts to target announcements" },
      { icon: "write", text: "Create an annotation when a release ships" },
      { icon: "sync", text: "Send account and user properties" },
    ],
  },
  {
    id: "zoom",
    name: "Zoom",
    category: "Communication",
    description: "Attach recordings and transcripts to the meetings on each project.",
    logo: <ZoomWordmarkLogo size={20} />,
    scopes: [
      { icon: "read", text: "Read scheduled meetings and participants" },
      { icon: "write", text: "Create meeting links from project events" },
      { icon: "sync", text: "Import cloud recordings and transcripts" },
    ],
  },
  {
    id: "amazon-s3",
    name: "Amazon S3",
    category: "Storage",
    description: "Archive nightly exports and audit logs to a bucket you own.",
    logo: <AmazonS3Logo size={20} />,
    scopes: [
      { icon: "read", text: "List objects under the northwind/ prefix" },
      { icon: "write", text: "Write nightly exports to the bucket you choose" },
      { icon: "sync", text: "Keep 13 months of daily exports" },
    ],
  },
  {
    id: "snowflake",
    name: "Snowflake",
    category: "Analytics",
    description: "Sync projects, tasks, and time entries to your warehouse every night.",
    logo: <SnowflakeLogo size={20} />,
    scopes: [
      { icon: "read", text: "Read table sizes to estimate sync time" },
      { icon: "write", text: "Create tables in the schema you choose" },
      { icon: "sync", text: "Write incremental updates to those tables" },
    ],
  },
];
