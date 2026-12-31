import { PanelTop, User, UserPlus, Users } from "lucide-react";
import { GitHubLogo, LinearLogo } from "./brand-icons";
import type { OnboardingSurveyQuestion } from "./types";

const iconProps = { size: 16, strokeWidth: 1.6, "aria-hidden": true } as const;

function DesignIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M6.5 20.5 7.9 15.2c.3-1 .4-1.6.9-1.9.4-.3 1-.3 2.1-.3h2.4c1.1 0 1.6 0 2 .3.4.3.6.9.9 1.9l1.4 5.3" />
      <path d="M9.5 13 11.1 9.4C11.5 8.5 11.7 8 12 8s.5.5.9 1.4L14.5 13" />
    </svg>
  );
}


function StrokeIcon({ children }: { children: React.ReactNode }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
function CodeIcon() {
  return (
    <StrokeIcon>
      <path d="M16 7l3.1 2.6C20.4 10.8 21 11.3 21 12s-.6 1.2-1.9 2.4L16 17" />
      <path d="M8 7 4.9 9.6C3.6 10.8 3 11.3 3 12s.6 1.2 1.9 2.4L8 17" />
    </StrokeIcon>
  );
}
function ProductIcon() {
  return (
    <StrokeIcon>
      <path d="M10 10 5 22M14 10l5 12M12 4V2M12 17v2" />
      <circle cx="12" cy="7" r="3" />
      <path d="M3 13c2 3 5.3 5 9 5s7-2 9-5" />
    </StrokeIcon>
  );
}
function MarketingIcon() {
  return (
    <StrokeIcon>
      <path d="M9 6v8H6c-.9 0-1.4 0-1.8-.1C3.2 13.6 2.4 12.8 2.1 11.8 2 11.4 2 10.9 2 10s0-1.4.1-1.8C2.4 7.2 3.2 6.4 4.2 6.1 4.6 6 5.1 6 6 6h3Z" />
      <path d="M9 14l1 4.8c0 .1 0 .2 0 .3v.2c0 .9-.7 1.7-1.7 1.7-.8 0-1.5-.5-1.6-1.3L5.5 14" />
      <path d="M9 6h1c1.3 0 2.6-.4 3.6-1.2l2.1-1.6c.2-.1.4-.2.6-.2.4 0 .8.3.9.7.3 1.1.8 3 .8 5.3s-.5 4.2-.8 5.3c-.1.4-.5.7-.9.7-.2 0-.4-.1-.6-.2l-2.1-1.6C12.6 14.4 11.3 14 10 14H9V6Z" />
      <path d="M21 10h1M20.5 6l1-.6M20.5 14l1 .6" />
    </StrokeIcon>
  );
}

function TowerIcon() {
  return (
    <StrokeIcon>
      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18" />
      <path d="M13.5 9h3M13.5 13h3M13.5 17h3" />
      <path d="M4 22h16" />
    </StrokeIcon>
  );
}
function CityIcon() {
  return (
    <StrokeIcon>
      <path d="M5 22V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18" />
      <path d="M10.5 7h3M10.5 10h3M10.5 13h3" />
      <path d="M9 22v-5h6v5" />
      <path d="M3 22h18" />
    </StrokeIcon>
  );
}

export const onboardingSurveySampleQuestions: OnboardingSurveyQuestion[] = [
  {
    id: "role",
    title: "What's your role?",
    label: "Role",
    options: [
      { value: "engineering", label: "Engineering", icon: <CodeIcon /> },
      { value: "design", label: "Design", icon: <DesignIcon /> },
      { value: "product", label: "Product", icon: <ProductIcon /> },
      { value: "marketing", label: "Marketing", icon: <MarketingIcon /> },
    ],
  },
  {
    id: "team",
    title: "How big is your team?",
    label: "Team size",
    options: [
      { value: "just-me", label: "Just me", icon: <User {...iconProps} /> },
      { value: "2-10", label: "2 to 10", icon: <Users {...iconProps} /> },
      { value: "11-50", label: "11 to 50", icon: <TowerIcon /> },
      { value: "51-plus", label: "51 or more", icon: <CityIcon /> },
    ],
  },
  {
    id: "first",
    title: "What do you want to do first?",
    label: "First up",
    options: [
      { value: "linear", label: "Import from Linear", icon: <LinearLogo size={16} className="[&_path]:fill-current" /> },
      { value: "github", label: "Connect GitHub", icon: <GitHubLogo size={16} /> },
      { value: "invite", label: "Invite your team", icon: <UserPlus {...iconProps} /> },
      { value: "template", label: "Start from a template", icon: <PanelTop {...iconProps} /> },
    ],
  },
];

const ROLE_VIEWS: Record<string, string> = {
  engineering: "Creating Engineering views",
  design: "Creating Design views",
  product: "Creating Product views",
  marketing: "Creating Marketing views",
};
const TEAM_SEATS: Record<string, string> = {
  "just-me": "Adding your seat",
  "2-10": "Adding seats for a team of 10",
  "11-50": "Adding seats for a team of 50",
  "51-plus": "Adding seats for your whole team",
};
const FIRST_STEP: Record<string, string> = {
  linear: "Preparing your Linear import",
  github: "Preparing your GitHub connection",
  invite: "Preparing your team invites",
  template: "Preparing your starter template",
};

export function sampleSetupSteps(answers: Record<string, string>): string[] {
  return [
    ROLE_VIEWS[answers.role ?? ""] ?? "Creating your views",
    TEAM_SEATS[answers.team ?? ""] ?? "Adding your seats",
    FIRST_STEP[answers.first ?? ""] ?? "Preparing your workspace",
    "Applying your preferences",
  ];
}
