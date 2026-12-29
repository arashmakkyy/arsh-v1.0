import { motion, useDragControls } from "motion/react";
import { ChevronUp, Globe, Play, X } from "lucide-react";
import type { ReactNode } from "react";
import { AirbnbLogo, FigmaLogo, SpotifyLogo } from "../../lib/brand-icons";
import type { LinkState, LinkUnfurlPreview } from "./types";
export const MUTED = "text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]";
export const ACCENT_TEXT = "text-[var(--lu-accent)] dark:text-[oklch(from_var(--lu-accent)_0.72_c_h)]";
// Airbnb glyph cropped from the vendored wordmark (512x161, glyph ~150x161).
function AirbnbMark() {
  return (
    <span aria-hidden="true" className="relative inline-block h-4 w-[14.9px] shrink-0 overflow-hidden">
      <span className="absolute top-0" style={{ left: 0 }}>
        <AirbnbLogo size={16} className="h-4 w-[50.9px] max-w-none" />
      </span>
    </span>
  );
}
function InitialTile({ name }: { name: string }) {
  return (
    <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center rounded-[5px] bg-surface-muted text-[10px] font-semibold text-secondary">
      {name.slice(0, 1)}
    </span>
  );
}
export function Favicon({ preview, loading }: { preview?: LinkUnfurlPreview; loading?: boolean }) {
  if (loading || !preview)
    return <Globe aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />;
  const mark: ReactNode =
    typeof preview.favicon === "string" ? (
      <img src={preview.favicon} alt="" className="size-4 shrink-0 rounded-[4px]" />
    ) : (
      (preview.favicon ?? <InitialTile name={preview.site} />)
    );
  return (
    <motion.span
      initial={{ scale: 0.4, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 520, damping: 22 }}
      className="flex size-4 shrink-0 items-center justify-center [&>svg]:size-4"
    >
      {mark}
    </motion.span>
  );
}
export const DEFAULT_SAMPLES: LinkUnfurlPreview[] = [
  {
    url: "https://www.airbnb.com/rooms/beachfront-loft-cascais",
    site: "Airbnb",
    title: "Beachfront loft in Cascais",
    description: "8 guests · 4 bedrooms · Ocean view",
    favicon: <AirbnbMark />,
  },
  {
    url: "https://www.figma.com/design/offsite-itinerary",
    site: "Figma",
    title: "Offsite itinerary, day by day",
    description: "14 frames · Edited 2 hours ago",
    favicon: <FigmaLogo size={16} />,
  },
  {
    url: "https://open.spotify.com/playlist/lisbon-evenings",
    site: "Spotify",
    title: "Lisbon evenings",
    description: "Playlist by Daniel Kim. 42 songs, 2 hr 51 min.",
    duration: "2:51:06",
    favicon: <SpotifyLogo size={16} />,
  },
];
export function Chip({
  link,
  instant,
  onToggle,
}: {
  link: LinkState;
  instant: boolean;
  onToggle: (id: string) => void;
}) {
  const loading = link.status === "loading";
  const label = loading
    ? link.url.replace(/^https?:\/\//, "")
    : (link.preview?.title ?? link.url.replace(/^https?:\/\//, ""));
  const open = link.open && !link.closing;
  return (
    <span
      contentEditable={false}
      data-link-id={link.id}
      role="button"
      tabIndex={-1}
      aria-label={
        link.preview
          ? `${link.preview.title}, ${link.preview.site} link`
          : `${link.url} link`
      }
      onClick={() => onToggle(link.id)}
      className={`relative mx-0.5 inline-flex h-[26px] max-w-[16em] cursor-pointer select-none items-center gap-1.5 overflow-hidden rounded-full ps-[5px] pe-2.5 align-[-7px] text-[13px] leading-none transition-colors ${
        open
          ? `bg-[color-mix(in_oklab,var(--lu-accent)_11%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--lu-accent)_34%,transparent)] dark:bg-[color-mix(in_oklab,var(--lu-accent)_20%,transparent)] ${ACCENT_TEXT}`
          : `bg-surface-muted ${loading ? MUTED : ACCENT_TEXT}`
      }`}
    >
      {loading && !instant ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(100deg,transparent_20%,color-mix(in_oklab,var(--lu-accent)_18%,transparent)_50%,transparent_80%)]"
          animate={{ x: ["-100%", "100%"] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}
      <Favicon preview={link.preview} loading={loading} />
      <motion.span
        key={label}
        initial={instant ? false : { y: 9, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 480, damping: 34 }}
        className="min-w-0 truncate"
      >
        <bdi>{label}</bdi>
      </motion.span>
    </span>
  );
}
export function PreviewCard({
  link,
  instant,
  speed,
  onCollapse,
  onRemove,
  onClosed,
}: {
  link: LinkState;
  instant: boolean;
  speed: number;
  onCollapse: (id: string) => void;
  onRemove: (id: string) => void;
  onClosed: (id: string) => void;
}) {
  const preview = link.preview;
  const dragControls = useDragControls();
  if (!preview) return null;
  const o = link.origin ?? { x: 0, y: -30, w: 160 };
  const closedClip = `inset(0px calc(100% - ${o.w}px) calc(100% - 26px) 0px round 13px)`;
  const openClip = "inset(0px 0px 0px 0px round 18px)";
  const spring = instant
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: (link.closing ? 340 : 210) * speed, damping: 30, mass: 0.9 };
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{
        height: link.closing ? 0 : "auto",
        opacity: link.closing ? 0 : 1,
      }}
      transition={spring}
      onAnimationComplete={() => {
        if (link.closing) onClosed(link.id);
      }}
      className="overflow-hidden"
    >
      <div className="pb-2.5">
        <motion.article
          aria-label={`${preview.site}: ${preview.title}`}
          drag={instant ? false : "y"}
          dragListener={false}
          dragControls={dragControls}
          dragSnapToOrigin
          dragElastic={0.12}
          onDragEnd={(_, info) => {
            if (info.offset.y < -34 || info.velocity.y < -450) onCollapse(link.id);
          }}
          initial={
            instant
              ? false
              : { clipPath: closedClip, x: o.x, y: o.y, scale: 0.98 }
          }
          animate={
            link.closing
              ? { clipPath: closedClip, x: o.x, y: o.y, scale: 0.98 }
              : { clipPath: openClip, x: 0, y: 0, scale: 1 }
          }
          transition={spring}
          className="group relative w-full max-w-[400px] rounded-[18px] bg-surface shadow-[inset_0_0_0_1px_var(--border-subtle),0_10px_28px_-18px_color-mix(in_oklab,var(--foreground)_35%,transparent)]"
        >
          <div className={`relative p-2 ${preview.image ? "pe-[124px]" : ""}`}>
            <div
              className="flex h-7 touch-none items-center gap-1.5 ps-1.5"
              onPointerDown={(e) => {
                if (!instant) dragControls.start(e);
              }}
            >
              <Favicon preview={preview} />
              <span className={`min-w-0 flex-1 truncate text-xs ${MUTED}`}>
                <bdi>{preview.site}</bdi>
              </span>
              <button
                type="button"
                aria-label={`Collapse preview of ${preview.title}`}
                onClick={() => onCollapse(link.id)}
                className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[13px] opacity-0 transition-opacity hover:bg-surface-muted focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--lu-accent)_45%,transparent)] group-hover:opacity-100 ${MUTED}`}
              >
                <ChevronUp aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                aria-label={`Remove link to ${preview.title}`}
                onClick={() => onRemove(link.id)}
                className={`flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[13px] opacity-0 transition-opacity hover:bg-surface-muted focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--lu-accent)_45%,transparent)] group-hover:opacity-100 ${MUTED}`}
              >
                <X aria-hidden="true" className="size-4" strokeWidth={1.5} />
              </button>
            </div>
            <div className="px-1.5 pb-1">
              <a
                href={preview.url}
                target="_blank"
                rel="noreferrer"
                className="block truncate text-[13px] font-medium leading-[18.85px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--lu-accent)_45%,transparent)]"
              >
                <bdi>{preview.title}</bdi>
              </a>
              {preview.description ? (
                <p className={`truncate text-xs leading-[17.4px] ${MUTED}`}>
                  <bdi>{preview.description}</bdi>
                </p>
              ) : null}
            </div>
            {preview.image ? (
              <div className="absolute end-2 top-2 h-[68px] w-[104px] overflow-hidden rounded-[10px] bg-surface-muted shadow-[inset_0_0_0_1px_var(--border-subtle)]">
                <img
                  src={preview.image}
                  alt={preview.imageAlt ?? ""}
                  className="size-full object-cover"
                  draggable={false}
                />
                {preview.duration ? (
                  <span className="absolute bottom-1.5 start-1.5 flex items-center gap-1 rounded-full bg-black/55 px-1.5 py-0.5 text-[11px] font-medium leading-none text-white">
                    <Play aria-hidden="true" className="size-2.5 fill-current" />
                    <bdi>{preview.duration}</bdi>
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>
        </motion.article>
      </div>
    </motion.div>
  );
}
