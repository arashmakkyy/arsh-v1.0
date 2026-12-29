import { useEffect, useRef, useState } from "react";
import {
  MorphBlock,
  SkeletonMorph,
} from "../../components/arsh/components/skeleton-morph";

function OrbAvatar() {
  return (
    <svg width="52" height="52" viewBox="0 0 52 52" aria-hidden="true" className="block shrink-0">
      <defs>
        <radialGradient id="sm-orb-base" cx="42%" cy="36%" r="80%">
          <stop offset="0%" stopColor="#c9f2f2" />
          <stop offset="30%" stopColor="#7fd8e0" />
          <stop offset="58%" stopColor="#5f8fd8" />
          <stop offset="84%" stopColor="#4b4fb8" />
          <stop offset="100%" stopColor="#2e2a8f" />
        </radialGradient>
        <filter id="sm-orb-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="4.2" />
        </filter>
        <clipPath id="sm-orb-clip">
          <circle cx="26" cy="26" r="25" />
        </clipPath>
      </defs>
      <g clipPath="url(#sm-orb-clip)">
        <circle cx="26" cy="26" r="25" fill="url(#sm-orb-base)" />
        <g filter="url(#sm-orb-blur)">
          <ellipse cx="40" cy="24" rx="15" ry="22" fill="#c93aa8" opacity="0.92" />
          <ellipse cx="44" cy="30" rx="11" ry="17" fill="#8b2fc0" opacity="0.85" />
          <ellipse cx="10" cy="26" rx="11" ry="20" fill="#35c4d8" opacity="0.9" />
          <ellipse cx="18" cy="38" rx="8" ry="9" fill="#e754a8" opacity="0.85" />
          <ellipse cx="27" cy="48" rx="17" ry="8" fill="#19d3e6" opacity="0.9" />
          <rect x="24.5" y="4" width="4.5" height="44" rx="2.2" fill="#8fe8ef" opacity="0.75" />
          <ellipse cx="17" cy="13" rx="11" ry="8" fill="#eafcf8" opacity="0.85" />
        </g>
        <path d="M7 16a22 22 0 0 1 14-10" fill="none" stroke="#ffffff" strokeOpacity="0.9" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="16" cy="12" rx="5" ry="2.6" fill="#ffffff" opacity="0.55" transform="rotate(-28 16 12)" />
      </g>
      <circle cx="26" cy="26" r="24.4" fill="none" stroke="#3730a3" strokeOpacity="0.55" strokeWidth="1.1" />
      <circle cx="26" cy="26" r="23.2" fill="none" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="0.7" />
    </svg>
  );
}

function ReloadIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      aria-hidden="true"
      className={spinning ? "animate-spin [animation-duration:1.4s]" : undefined}
    >
      <path d="M17.3 6.7A7.5 7.5 0 1 0 12 19.5" />
      <path d="M12 19.5A7.5 7.5 0 0 0 19.5 12" strokeDasharray="0.1 3.4" />
      <path d="M14.8 3.8 17.7 6.7l-2.9 2.9" />
    </svg>
  );
}

export function SkeletonMorphDemo() {
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const reload = () => {
    window.clearTimeout(timer.current);
    setLoading(true);
    timer.current = window.setTimeout(() => setLoading(false), 1400);
  };

  useEffect(() => {
    timer.current = window.setTimeout(() => setLoading(false), 1400);
    return () => window.clearTimeout(timer.current);
  }, []);

  return (
    <div className="relative grid min-h-dvh place-items-center p-2">
      <a
        href="#skeleton-morph-profile"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-10 focus:rounded-[13px] focus:border focus:border-border focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium"
      >
        <bdi>Skip to profile</bdi>
      </a>
      <div id="skeleton-morph-profile" className="mx-auto flex w-full max-w-[744px] flex-col items-center gap-5 px-4 py-8 max-[480px]:px-0">
        <SkeletonMorph
          loading={loading}
          loadingLabel="Loading profile"
          className="w-full max-w-[360px] rounded-[20px] border border-border bg-surface p-4 min-[480px]:p-5"
        >
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <MorphBlock radius="circle" width={52} height={52}>
                <OrbAvatar />
              </MorphBlock>
              <div className="flex flex-col gap-0.5">
                <MorphBlock width={124} lines={1} lineHeight={20}>
                  <p className="text-sm font-medium leading-5 text-foreground">
                    <bdi>Jasmine Brooks</bdi>
                  </p>
                </MorphBlock>
                <MorphBlock width={164} lines={1} lineHeight={18}>
                  <p className="text-[13px] leading-[18px] text-secondary">
                    <bdi>Design lead</bdi>
                  </p>
                </MorphBlock>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <MorphBlock width={90} lines={1} lineHeight={20}>
                <p className="text-[13px] leading-5 text-muted">
                  <bdi>
                    <span className="text-foreground">2.4k</span> followers
                  </bdi>
                </p>
              </MorphBlock>
              <MorphBlock width={90} height={32} radius={13}>
                <button
                  type="button"
                  aria-pressed={following}
                  onClick={() => setFollowing((v) => !v)}
                  className={`h-8 w-24 cursor-pointer rounded-[13px] border px-3 text-[13px] font-medium leading-[18.85px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_45%,transparent)] ${
                    following
                      ? "border-[color-mix(in_oklab,var(--foreground)_18%,var(--background))] bg-surface-muted text-foreground"
                      : "border-transparent bg-[var(--accent)] text-white dark:bg-[oklch(from_var(--accent)_min(l,0.63)_c_h)]"
                  }`}
                >
                  <bdi>{following ? "Following" : "Follow"}</bdi>
                </button>
              </MorphBlock>
            </div>
          </div>
        </SkeletonMorph>
        <button
          type="button"
          onClick={reload}
          className={`flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border px-3 text-[13px] font-medium leading-[18.85px] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[color-mix(in_oklab,var(--accent)_45%,transparent)] ${
            loading ? "bg-surface-muted text-muted" : "bg-surface text-foreground"
          }`}
        >
          <ReloadIcon spinning={loading} />
          <bdi>Reload</bdi>
        </button>
      </div>
    </div>
  );
}
