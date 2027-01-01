/** Reference glyph anatomy harvested from the live preview DOM (stroke 1.6). */
interface GlyphProps { size?: number; strokeWidth?: number; className?: string }
function base({ size = 16, strokeWidth = 1.6, className }: GlyphProps) {
  return { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
    strokeWidth, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
    className, "aria-hidden": true } as const;
}
const SQUIRCLE = "M11 3H13C16.7712 3 18.6569 3 19.8284 4.17157C21 5.34315 21 7.22876 21 11V13C21 16.7712 21 18.6569 19.8284 19.8284C18.6569 21 16.7712 21 13 21H11C7.22876 21 5.34315 21 4.17157 19.8284C3 18.6569 3 16.7712 3 13V11C3 7.22876 3 5.34315 4.17157 4.17157C5.34315 3 7.22876 3 11 3Z";
export function PanelGlyph(p: GlyphProps) {
  return <svg {...base(p)}><path d={SQUIRCLE} /><path d="M15 3V21" /></svg>;
}
export function CalendarGlyph(p: GlyphProps) {
  return (<svg {...base(p)}><path d="M16 2V6M8 2V6" />
    <path d="M13 4H11C7.22876 4 5.34315 4 4.17157 5.17157C3 6.34315 3 8.22876 3 12V14C3 17.7712 3 19.6569 4.17157 20.8284C5.34315 22 7.22876 22 11 22H13C16.7712 22 18.6569 22 19.8284 20.8284C21 19.6569 21 17.7712 21 14V12C21 8.22876 21 6.34315 19.8284 5.17157C18.6569 4 16.7712 4 13 4Z" />
    <path d="M3 10H21" /></svg>);
}
export function LayersGlyph(p: GlyphProps) {
  return (<svg {...base(p)}>
    <path d="M8.643 3.146L6.938 3.934C4.313 5.147 3 5.754 3 6.75C3 7.746 4.313 8.353 6.938 9.566L8.643 10.354C10.295 11.118 11.121 11.5 12 11.5C12.879 11.5 13.705 11.118 15.357 10.354L17.062 9.566C19.687 8.353 21 7.746 21 6.75C21 5.754 19.687 5.147 17.062 3.934L15.357 3.146C13.705 2.382 12.879 2 12 2C11.121 2 10.295 2.382 8.643 3.146Z" />
    <path d="M3 12C3 12.996 4.313 13.603 6.938 14.816L8.643 15.604C10.295 16.368 11.121 16.75 12 16.75C12.879 16.75 13.705 16.368 15.357 15.604L17.062 14.816C19.687 13.603 21 12.996 21 12" />
    <path d="M3 17.25C3 18.246 4.313 18.853 6.938 20.066L8.643 20.854C10.295 21.618 11.121 22 12 22C12.879 22 13.705 21.618 15.357 20.854L17.062 20.066C19.687 18.853 21 18.246 21 17.25" /></svg>);
}
export function UsersGlyph(p: GlyphProps) {
  return (<svg {...base(p)}>
    <path d="M18.5 20.5C18.266 17.569 15.842 15.248 12.808 15.052L12 15C11.711 15.008 11.442 15.018 11.188 15.03C8.181 15.172 5.73 17.597 5.5 20.5" />
    <path d="M15.25 9.25C15.25 11.045 13.794 12.5 12 12.5C10.206 12.5 8.75 11.045 8.75 9.25C8.75 7.455 10.206 6 12 6C13.794 6 15.25 7.455 15.25 9.25Z" />
    <path d="M21.5 20.5C21.31 18.6 20.05 17.02 18.25 16.25M16.75 6.75C17.83 7.35 18.5 8.45 18.5 9.75C18.5 11.05 17.83 12.15 16.75 12.75" /></svg>);
}
export function BriefcaseGlyph(p: GlyphProps) {
  return (<svg {...base(p)}><rect x="2.5" y="7" width="19" height="13" rx="2.5" /><path d="M16 20V5.5A2.5 2.5 0 0 0 13.5 3h-3A2.5 2.5 0 0 0 8 5.5V20M2.5 13h19" /></svg>);
}
export function HeadphonesGlyph(p: GlyphProps) {
  return (<svg {...base(p)}><path d="M4 14V12C4 7.582 7.582 4 12 4C16.418 4 20 7.582 20 12V14" />
    <path d="M4 14H6C7.105 14 8 14.895 8 16V18C8 19.105 7.105 20 6 20H4Z" />
    <path d="M20 14H18C16.895 14 16 14.895 16 16V18C16 19.105 16.895 20 18 20H20Z" /></svg>);
}
export function FlagGlyph(p: GlyphProps) {
  return <svg {...base(p)}><path d="M5 21V4C5 3.448 5.448 3 6 3H19L15.5 8L19 13H5" /></svg>;
}
export function SproutGlyph(p: GlyphProps) {
  return (<svg {...base(p)}><path d="M12 21V11" />
    <path d="M12 11C12 7.686 9.314 5 6 5H4V7C4 10.314 6.686 13 10 13H12" />
    <path d="M12 9C12 5.686 14.686 3 18 3H20V5C20 8.314 17.314 11 14 11H12" /></svg>);
}
export function PlaneGlyph(p: GlyphProps) {
  return (<svg {...base(p)}>
    <path d="M10.5 13.5L3 11L3.5 8.5L10 10L15.5 3.5C16.2 2.7 17.4 2.5 18.2 3.1C19 3.7 19.1 4.9 18.5 5.7L13 12.5L14 19L11.5 19.5L10.5 13.5Z" /></svg>);
}
export function InboxGlyph(p: GlyphProps) {
  return (<svg {...base(p)}><path d="M3 13H8L9.5 16H14.5L16 13H21" />
    <path d="M5 5H19L21 13V18C21 19.657 19.657 21 18 21H6C4.343 21 3 19.657 3 18V13L5 5Z" /></svg>);
}
export function LinkGlyph(p: GlyphProps) {
  return (<svg {...base(p)}>
    <path d="M10 14L14 10M11 6L12.5 4.5C14.4 2.6 17.4 2.6 19.3 4.5C21.2 6.4 21.2 9.4 19.3 11.3L18 12.6" />
    <path d="M13 18L11.5 19.5C9.6 21.4 6.6 21.4 4.7 19.5C2.8 17.6 2.8 14.6 4.7 12.7L6 11.4" /></svg>);
}
