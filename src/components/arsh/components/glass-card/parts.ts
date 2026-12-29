import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

export interface GlassCardProps {
  /** Photo behind the glass (full-bleed in `photo`, circular portrait in `profile`). */
  image: string;
  /** Alt text for the photo. Pass an empty string when it is decorative. */
  imageAlt: string;
  /** Main line in the glass panel, such as a name or a product. */
  title: string;
  /** Second line under the title. */
  subtitle?: ReactNode;
  /** Small element at the end of the header, such as a price or a rating.
   *  Defaults to a chevron that rotates as the card opens. */
  aside?: ReactNode;
  /** Detail content revealed when the card expands. Interactive elements
   *  inside stay interactive and do not toggle the card. */
  children?: ReactNode;
  /** Controlled expanded state. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the card expands or collapses. */
  onOpenChange?: (open: boolean) => void;
  /** Maximum tilt in degrees. 0 turns tilt off. */
  tilt?: number;
  /** `photo` fills the card with the image; `profile` centers it as a
   *  circular portrait over an ambient accent backdrop. */
  variant?: "photo" | "profile";
  /** Extra class on the card. Set its width here; the card keeps a 4 by 5 ratio. */
  className?: string;
  style?: CSSProperties;
}

export const AURORA =
  "radial-gradient(55% 16% at 55% 63%, oklch(from var(--accent) calc(l + 0.39) calc(c * 0.35) calc(h - 55)), transparent)," +
  "radial-gradient(65% 28% at 35% 75%, oklch(from var(--accent) calc(l + 0.17) calc(c * 0.95) calc(h - 35)), transparent)," +
  "radial-gradient(52% 34% at 75% 92%, oklch(from var(--accent) calc(l - 0.39) calc(c * 0.7) calc(h + 12)), transparent)," +
  "radial-gradient(66% 34% at 68% 37%, oklch(from var(--accent) calc(l - 0.3) calc(c * 0.95) calc(h + 8)), transparent)," +
  "radial-gradient(55% 36% at 18% 17%, oklch(from var(--accent) calc(l + 0.32) calc(c * 0.5) calc(h - 48)), transparent)";

export function useReducedTransparency() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

