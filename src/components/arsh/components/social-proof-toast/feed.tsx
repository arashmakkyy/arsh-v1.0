import {
  LinearLogo,
  RaycastLogo,
  ResendLogo,
  SupabaseLogo,
  VercelLogo,
} from "../../lib/brand-icons";
import type { SocialProofEvent } from "./types";

/**
 * Sample SaaS feed, oldest first, with the real brand marks from the
 * shared library. Resend ships as a wordmark, so it is cropped to its
 * leading "R" glyph in an overflow-hidden frame anchored physical-left.
 */
const resendMark = (
  <span
    dir="ltr"
    className="inline-flex w-[15px] shrink-0 overflow-hidden text-foreground [&_path]:fill-current"
  >
    <ResendLogo size={15} className="h-[15px] w-[70.5px] max-w-none shrink-0" />
  </span>
);
export const sampleSocialProofEvents: SocialProofEvent[] = [
  { id: "sofia", name: "Sofia", action: "started a Pro trial", meta: "Madrid", time: "2 min ago" },
  {
    id: "linear",
    name: "Linear",
    action: "upgraded to Business",
    meta: "48 seats",
    time: "4 min ago",
    logo: <LinearLogo size={18} />,
    verified: true,
  },
  {
    id: "daniel",
    name: "Daniel",
    action: "subscribed to Pro yearly",
    meta: "Seoul",
    time: "7 min ago",
    verified: true,
  },
  {
    id: "vercel",
    name: "Vercel",
    action: "added 12 seats to Team",
    meta: "San Francisco",
    time: "11 min ago",
    logo: <VercelLogo size={18} />,
    verified: true,
  },
  { id: "chloe", name: "Chloe", action: "booked a product demo", meta: "Melbourne", time: "14 min ago" },
  {
    id: "supabase",
    name: "Supabase",
    action: "moved to annual billing",
    meta: "Enterprise",
    time: "18 min ago",
    logo: <SupabaseLogo size={18} />,
    verified: true,
  },
  { id: "hannah", name: "Hannah", action: "started a Pro trial", meta: "Dublin", time: "21 min ago" },
  {
    id: "raycast",
    name: "Raycast",
    action: "upgraded to Business",
    meta: "32 seats",
    time: "26 min ago",
    logo: <RaycastLogo size={16} />,
    verified: true,
  },
  { id: "mateo", name: "Mateo", action: "invited 6 teammates", meta: "Buenos Aires", time: "30 min ago" },
  {
    id: "resend",
    name: "Resend",
    action: "renewed Enterprise",
    meta: "Annual plan",
    time: "34 min ago",
    logo: resendMark,
    verified: true,
  },
];
