import { SlideToConfirm } from "../../components/arsh/components/slide-to-confirm";

function OrbAvatar() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" className="shrink-0">
      <defs>
        <radialGradient id="slide-orb" cx="38%" cy="34%" r="78%">
          <stop offset="0%" stopColor="#f4fff9" />
          <stop offset="38%" stopColor="#9fe8c8" />
          <stop offset="72%" stopColor="#22b573" />
          <stop offset="100%" stopColor="#0a7d74" />
        </radialGradient>
      </defs>
      <circle cx="22" cy="22" r="21" fill="url(#slide-orb)" />
      <ellipse cx="16" cy="13" rx="9" ry="5" fill="#ffffff" opacity="0.55" />
      <path d="M8 34a17 17 0 0 0 28 0" fill="none" stroke="#0b6e63" strokeWidth="2" opacity="0.5" />
      <circle cx="22" cy="22" r="21" fill="none" stroke="#0d7a6c" strokeOpacity="0.35" />
    </svg>
  );
}

export function SlideToConfirmDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-6 py-10 text-foreground"
    >
      <a
        href="#slide-to-confirm-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <section
        id="slide-to-confirm-demo"
        className="w-full max-w-[400px] rounded-3xl border border-transparent bg-transparent p-6 min-[480px]:border-border min-[480px]:bg-surface"
      >
        <div className="flex items-center gap-3">
          <OrbAvatar />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-sm font-medium leading-[1.1]">
              <bdi>Emily Parker</bdi>
            </h3>
            <p className="truncate text-[13px] leading-[1.45] text-secondary">
              <bdi>Concert tickets</bdi>
            </p>
          </div>
          <p className="text-sm font-medium tabular-nums">
            <bdi dir="ltr">$240.00</bdi>
          </p>
        </div>
        <div className="mt-5">
          <SlideToConfirm
            label="Slide to send $240"
            pendingLabel="Sending"
            confirmedLabel="Sent to Emily"
            errorLabel="Not sent, slide to retry"
            onConfirm={() =>
              new Promise((resolve) => window.setTimeout(resolve, 1400))
            }
          />
        </div>
        <p className="mt-5 text-center text-xs text-muted">
          <bdi>Simulated transfer</bdi>
        </p>
      </section>
    </div>
  );
}
