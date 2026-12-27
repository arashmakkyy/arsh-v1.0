"use client";

import { useState } from "react";
import { cn } from "../cn";
import { initialsOf, tonePairFor } from "../format";

export interface AvatarProps {
  name: string;
  src?: string;
  size?: number;
  presence?: "online" | null;
  /** Ring color around the presence dot; match the surface behind the avatar. */
  presenceRing?: string;
  className?: string;
}

/** Initials avatar with a deterministic tone gradient, optional photo and presence dot. */
export function Avatar({
  name,
  src,
  size = 28,
  presence = null,
  presenceRing = "ring-surface",
  className,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;
  const [from, to] = tonePairFor(name);
  const fontSize = Math.max(9, Math.round(size * 0.36));

  return (
    <span
      aria-hidden="true"
      className={cn("relative inline-flex flex-none select-none items-center justify-center rounded-full", className)}
      style={{ width: size, height: size }}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailedSrc(src ?? null)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        <span
          className="grid size-full place-items-center rounded-full font-semibold leading-none tracking-[-0.01em] text-[var(--neutral-0)] dark:text-[var(--background)]"
          style={{
            backgroundImage: `linear-gradient(135deg, var(--tone-${from}), var(--tone-${to}))`,
            fontSize,
          }}
        >
          {initialsOf(name)}
        </span>
      )}
      {presence === "online" ? (
        <span
          className={cn(
            "absolute end-[-1px] bottom-[-1px] size-2.5 rounded-full bg-success ring-2",
            presenceRing,
          )}
        />
      ) : null}
    </span>
  );
}
