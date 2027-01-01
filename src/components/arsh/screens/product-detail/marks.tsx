import { AmazonLogo, GoogleLogo, InstagramOutlineLogo, TikTokLogo } from "./brand-icons";

/** Fictional store mark: a leaf cut into a rounded tile. */
export function StoreMark({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-[8px] bg-foreground text-background"
      style={{ width: size, height: size }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M5 19C5 10 11 4.5 20 4c-.5 9-5 15-13 15H5Zm0 0c2-5 6-9.5 11-12"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

/** Real channel marks from the shared brand-icons library. */
export function ChannelMark({ id, size = 16 }: { id: string; size?: number }) {
  if (id === "amazon") return <AmazonLogo size={size} />;
  if (id === "instagram") return <InstagramOutlineLogo size={size} />;
  if (id === "tiktok") return <TikTokLogo size={size} />;
  if (id === "google") {
    return (
      <span aria-hidden className="inline-flex shrink-0 [&_path]:fill-[#4285F4]">
        <GoogleLogo size={size} />
      </span>
    );
  }
  return null;
}

/** Glossy gradient orb used for people without a photo. */
export function PersonOrb({ hue, size = 26 }: { hue: number; size?: number }) {
  return (
    <span
      aria-hidden
      className="shrink-0 rounded-full"
      style={{
        width: size,
        height: size,
        background: [
          `radial-gradient(circle at 32% 28%, oklch(96% 0.03 ${hue}) 0%, transparent 42%)`,
          `radial-gradient(circle closest-side at 50% 88%, oklch(52% 0.16 ${hue + 40}) 0%, transparent 78%)`,
          `radial-gradient(circle at 50% 45%, oklch(78% 0.11 ${hue}) 0%, oklch(58% 0.15 ${hue}) 72%, oklch(44% 0.13 ${hue}) 100%)`,
        ].join(","),
        boxShadow: "inset 0 0 0 1px oklch(0% 0 0 / 0.08)",
      }}
    />
  );
}

export function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span aria-hidden className="flex items-center gap-[1px] text-foreground">
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, Math.round(rating * 2) / 2 - i));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <svg width={size} height={size} viewBox="0 0 24 24" className="absolute inset-0 text-border-strong" fill="currentColor" aria-hidden>
              <path d="M12.0 1.0L15.4 7.3L22.5 8.6L17.5 13.8L18.5 20.9L12.0 17.8L5.5 20.9L6.5 13.8L1.5 8.6L8.6 7.3Z" />
            </svg>
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12.0 1.0L15.4 7.3L22.5 8.6L17.5 13.8L18.5 20.9L12.0 17.8L5.5 20.9L6.5 13.8L1.5 8.6L8.6 7.3Z" />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}
