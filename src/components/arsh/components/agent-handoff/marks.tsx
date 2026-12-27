"use client";

import { useEffect, useState } from "react";
import { cn } from "./cn";
import type { HandoffProvider } from "./types";

export function ClaudeMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      className={cn("size-3.5 shrink-0 text-tone-amber", className)}
    >
      <g fill="currentColor">
        <rect x="7.1" y="1.1" width="1.8" height="13.8" rx="0.9" />
        <rect
          x="7.1"
          y="1.1"
          width="1.8"
          height="13.8"
          rx="0.9"
          transform="rotate(45 8 8)"
        />
        <rect
          x="7.1"
          y="1.1"
          width="1.8"
          height="13.8"
          rx="0.9"
          transform="rotate(90 8 8)"
        />
        <rect
          x="7.1"
          y="1.1"
          width="1.8"
          height="13.8"
          rx="0.9"
          transform="rotate(135 8 8)"
        />
      </g>
    </svg>
  );
}

export function IntercomMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-4 shrink-0 text-tone-sky", className)}
    >
      <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
      <path
        d="M7.2 8.4v5.8M10.4 7v8.6M13.6 7v8.6M16.8 8.4v5.8"
        fill="none"
        stroke="var(--surface)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <path
        d="M7.4 17.2c1.5.9 3.1 1.3 4.6 1.3s3.1-.4 4.6-1.3"
        fill="none"
        stroke="var(--surface)"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ZendeskMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className={cn("size-4 shrink-0 text-tone-green", className)}
    >
      <rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
      <path
        d="M7 8.1h10L7 15.9h10"
        fill="none"
        stroke="var(--surface)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProviderMark({
  provider,
  className,
}: {
  provider: HandoffProvider;
  className?: string;
}) {
  if (provider === "intercom") return <IntercomMark className={className} />;
  if (provider === "zendesk") return <ZendeskMark className={className} />;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid size-4 shrink-0 place-items-center [&>svg]:size-full",
        className,
      )}
    >
      {provider.mark}
    </span>
  );
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "?";
  if (parts.length === 1) return first.slice(0, 2).toUpperCase();
  const last = parts[parts.length - 1] ?? first;
  return `${first[0] ?? ""}${last[0] ?? ""}`.toUpperCase();
}

export interface AvatarProps {
  name: string;
  src?: string;
  className?: string;
}

/** Decorative avatar: the visible name beside it carries the identity. */
export function Avatar({ name, src, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-grid size-8 shrink-0 select-none place-items-center overflow-hidden rounded-full border border-border bg-accent-subtle text-[10px] font-semibold leading-none tracking-wide text-foreground",
        className,
      )}
    >
      {src && !failed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
