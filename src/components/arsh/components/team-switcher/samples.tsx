"use client";

import { Users } from "lucide-react";
import {
  FigmaLogo,
  LinearLogo,
  NotionLogo,
  RaycastLogo,
  ResendLogo,
  StripeLogo,
  SupabaseLogo,
  VercelLogo,
} from "../../lib/brand-icons";
import type { Workspace } from "./types";

/** White mark on a brand tile; sized in em so it scales with the tile. */
const mark = "size-[0.62em] [&_path]:fill-current";
const INK = "oklch(0.15 0 0)";
const PAPER = "oklch(1 0 0)";

export const sampleWorkspaces: Workspace[] = [
  {
    id: "linear",
    name: "Linear",
    plan: "Enterprise",
    members: 214,
    role: "Admin",
    logo: <LinearLogo className={mark} />,
    tile: { background: "oklch(0.55 0.15 272)", color: PAPER },
  },
  {
    id: "vercel",
    name: "Vercel",
    plan: "Pro",
    members: 38,
    role: "Owner",
    logo: <VercelLogo className="size-[0.56em]" />,
    tile: { background: "oklch(0.05 0 0)", color: PAPER },
  },
  {
    id: "stripe",
    name: "Stripe",
    plan: "Enterprise",
    members: 1240,
    role: "Member",
    logo: <StripeLogo className={mark} />,
    tile: { background: "oklch(0.55 0.22 280)", color: PAPER },
  },
  {
    id: "figma",
    name: "Figma",
    plan: "Organization",
    members: 96,
    role: "Member",
    logo: <FigmaLogo className="size-[0.58em]" />,
    tile: { background: "oklch(0.22 0 0)", color: PAPER },
  },
  {
    id: "supabase",
    name: "Supabase",
    plan: "Team",
    members: 52,
    role: "Billing",
    logo: <SupabaseLogo className="size-[0.62em]" />,
    tile: { background: "oklch(0.21 0 0)", color: PAPER },
  },
  {
    id: "raycast",
    name: "Raycast",
    plan: "Pro",
    members: 24,
    role: "Guest",
    logo: <RaycastLogo className={mark} />,
    tile: { background: "oklch(0.68 0.18 22)", color: PAPER },
  },
];

/** Cropped leading glyph of the Resend wordmark. */
function ResendMark() {
  return (
    <span
      dir="ltr"
      className="block h-[0.62em] w-[0.62em] overflow-hidden"
      aria-hidden="true"
    >
      <ResendLogo className="h-[0.62em] w-[2.91em] max-w-none [&_path]:fill-current" />
    </span>
  );
}

export interface SampleInvite {
  code: string;
  workspace: Workspace;
}

export const sampleInvites: SampleInvite[] = [
  {
    code: "https://resend.com/invite/7HK2-QPLM",
    workspace: {
      id: "resend",
      name: "Resend",
      plan: "Pro",
      members: 18,
      role: "Member",
      logo: <ResendMark />,
      tile: { background: "oklch(0.05 0 0)", color: PAPER },
    },
  },
  {
    code: "https://notion.so/invite/4KD8-M2QX",
    workspace: {
      id: "notion",
      name: "Notion",
      plan: "Plus",
      members: 64,
      role: "Member",
      logo: <NotionLogo className="size-[0.64em]" />,
      tile: { background: PAPER, color: INK },
    },
  },
];

export function createdWorkspace(id: string, name: string): Workspace {
  return {
    id,
    name,
    plan: "Free",
    members: 1,
    role: "Owner",
    logo: <Users className="size-[0.52em]" strokeWidth={1.5} aria-hidden />,
    tile: { background: INK, color: PAPER },
  };
}
