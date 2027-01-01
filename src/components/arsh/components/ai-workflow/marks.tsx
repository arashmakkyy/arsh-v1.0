import {
  ClaudeLogo,
  GitHubLogo,
  GmailSolidLogo,
  GoogleSheetsLogo,
  HubSpotLogo,
  LinearLogo,
  NotionLogo,
  SlackLogo,
  StripeLogo,
  ZendeskLogo,
} from "../../lib/brand-icons";
import type { WorkflowApp, WorkflowAppId } from "./types";

const LOGOS: Record<Exclude<WorkflowAppId, "branch">, (size: number) => React.ReactNode> = {
  gmail: (size) => <GmailSolidLogo size={size} />,
  claude: (size) => <ClaudeLogo size={size} />,
  slack: (size) => <SlackLogo size={size} />,
  linear: (size) => <LinearLogo size={size} />,
  notion: (size) => <NotionLogo size={size} />,
  sheets: (size) => <GoogleSheetsLogo size={size} />,
  hubspot: (size) => <HubSpotLogo size={size} />,
  zendesk: (size) => <ZendeskLogo size={size} />,
  github: (size) => <GitHubLogo size={size} />,
  stripe: (size) => <StripeLogo size={size} />,
};

/** Real brand logos from the shared brand-icons library. */
export function AppMark({ app, size = 16 }: { app: WorkflowApp; size?: number }) {
  if (typeof app !== "string") {
    return (
      <span aria-hidden className="inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
        {app.mark ?? app.name.charAt(0)}
      </span>
    );
  }
  if (app === "branch") return <BranchGlyph size={size} />;
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      {LOGOS[app](size)}
    </span>
  );
}

interface GlyphProps { size?: number; className?: string }

function Glyph({ size = 14, className, children }: GlyphProps & { children: React.ReactNode }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className}>
      {children}
    </svg>
  );
}

export function CheckGlyph(props: GlyphProps) {
  return <Glyph {...props}><path d="M5 14L8.5 17.5L19 6.5" /></Glyph>;
}

export function RotateGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <path d="M3.99219 2V5.13219C3.99219 5.42605 4.35943 5.55908 4.54746 5.33333C6.37759 3.2875 9.03718 2 11.9973 2C17.5173 2 21.9922 6.47715 21.9922 12C21.9922 15.9582 19.6937 19.3793 16.3592 21" />
      <path d="M11.7269 22.0003C12.1938 22.0003 12.6533 21.9691 13.1033 21.9086M2.25756 8.66699C2.14516 9.06418 2.05696 9.4656 1.99219 9.86925M2.02676 13.5383C2.09706 13.9384 2.18863 14.3345 2.30071 14.7247M3.8251 17.9966C4.06343 18.35 4.32178 18.6902 4.59928 19.0149M7.42075 21.361C7.77446 21.5634 8.14261 21.7466 8.52446 21.9086" />
    </Glyph>
  );
}

export function CircleAlertGlyph(props: GlyphProps) {
  return (
    <Glyph {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8V12" />
      <path d="M12.125 15.75H12M12.25 15.75C12.25 15.8881 12.1381 16 12 16C11.8619 16 11.75 15.8881 11.75 15.75C11.75 15.6119 11.8619 15.5 12 15.5C12.1381 15.5 12.25 15.6119 12.25 15.75Z" />
    </Glyph>
  );
}

export function XGlyph(props: GlyphProps) {
  return <Glyph {...props}><path d="M18.9991 19L5 5.00098" /><path d="M19 5L5.00092 18.999" /></Glyph>;
}

export function PlusGlyph(props: GlyphProps) {
  return <Glyph {...props}><path d="M12.001 4.00101V20.001" /><path d="M20.001 12.001L4.00098 12.001" /></Glyph>;
}

export function BranchGlyph({ size = 16 }: GlyphProps) {
  return (
    <Glyph size={size}>
      <circle cx="6" cy="5" r="2.25" />
      <circle cx="6" cy="19" r="2.25" />
      <circle cx="18" cy="9" r="2.25" />
      <path d="M6 7.25v9.5M18 11.25c0 3.5-3 4.75-7 4.75H8.25" />
    </Glyph>
  );
}
