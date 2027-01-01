interface GlyphProps {
  className?: string;
}

function Base({ className, children }: GlyphProps & { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export function ServiceGlyph({ id, className }: GlyphProps & { id: string }) {
  if (id === "api") {
    return (
      <Base className={className}>
        <path d="M16 7l3.07 2.64C20.36 10.75 21 11.31 21 12c0 .69-.64 1.25-1.93 2.36L16 17" />
        <path d="M8 7L4.93 9.64C3.64 10.75 3 11.31 3 12c0 .69.64 1.25 1.93 2.36L8 17" />
      </Base>
    );
  }
  if (id === "dashboard") {
    return (
      <Base className={className}>
        <rect x="3" y="3" width="7" height="7" rx="2.4" />
        <rect x="14" y="3" width="7" height="7" rx="2.4" />
        <rect x="3" y="14" width="7" height="7" rx="2.4" />
        <rect x="14" y="14" width="7" height="7" rx="2.4" />
      </Base>
    );
  }
  if (id === "webhooks") {
    return (
      <Base className={className}>
        <circle cx="7" cy="16.5" r="4" />
        <circle cx="17" cy="16.5" r="4" />
        <circle cx="12" cy="7.5" r="1.6" />
        <path d="M11 16.5h2M12.8 8.9l2.3 4.1M5.1 13.2L10.6 8" />
      </Base>
    );
  }
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="11" r="2" />
      <path d="M12 13v3" />
    </Base>
  );
}

export function ChevronGlyph({ className }: GlyphProps) {
  return (
    <Base className={className}>
      <path d="M18 9c0 0-4.42 6-6 6s-6-6-6-6" />
    </Base>
  );
}

export function AlertGlyph({ className }: GlyphProps) {
  return (
    <Base className={className}>
      <path d="M12 4.2 21 19.5H3Z" />
      <path d="M12 10v4.2" />
      <path d="M12 17.2h.01" />
    </Base>
  );
}

export function InvestigatingGlyph({ className }: GlyphProps) {
  return (
    <Base className={className}>
      <rect x="3" y="3" width="18" height="18" rx="4.5" />
      <path d="M7 14l2-2c.6-.6 1.4-.6 2 0l1 1c.6.6 1.4.6 2 0l3-3" />
    </Base>
  );
}

/** 28px status disc: tinted circle with a check, or an alert mark when degraded. */
export function StatusDisc({ degraded, className }: GlyphProps & { degraded: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className={className}>
      <circle
        cx="14"
        cy="14"
        r="14"
        className={
          degraded
            ? "fill-[color:color-mix(in_oklab,var(--warning)_16%,var(--surface))]"
            : "fill-[color:color-mix(in_oklab,var(--success)_14%,var(--surface))]"
        }
      />
      {degraded ? (
        <g
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          className="text-warning"
        >
          <path d="M14 8.5v7" />
          <path d="M14 19.4h.01" strokeWidth={2.6} />
        </g>
      ) : (
        <path
          d="M9 14.6l3.4 3.4L19.4 11"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-success"
        />
      )}
    </svg>
  );
}
