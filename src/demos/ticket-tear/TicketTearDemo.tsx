import { useState } from "react";
import { Check } from "lucide-react";
import { TicketTear } from "../../components/arsh/components/ticket-tear";

function Mark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]">
      <path
        d="M4 20V11a8 8 0 0 1 16 0v9M8.5 20v-8a3.5 3.5 0 0 1 7 0v8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function DottedReset() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.5 12a8.5 8.5 0 1 1-2.6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="0.1 3.6" strokeLinecap="round" />
      <path d="M21 3v5h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TicketTearDemo() {
  const [torn, setTorn] = useState(false);
  return (
    <div
      data-accent="blue"
      className="@container flex min-h-full w-full items-center justify-center bg-background px-6 py-10 text-foreground"
    >
      <a
        href="#ticket-tear-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="ticket-tear-demo" className="w-[400px] max-w-full">
        <TicketTear
          torn={torn}
          onTornChange={setTorn}
          label="Tear off stub to check in"
          stub={
            <div className="flex h-full flex-col items-center justify-center rounded-e-[20px] bg-accent px-2 py-4 text-center text-control-thumb dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]">
              <span className="text-xs leading-[17.4px] text-control-thumb/80">
                <bdi>Pull down</bdi>
              </span>
              <span className="mt-3 text-sm leading-[15.4px] font-medium">
                <bdi>Row F</bdi>
              </span>
              <span className="text-sm leading-[15.4px] font-medium">
                <bdi>Seat 12</bdi>
              </span>
            </div>
          }
        >
          <div className="px-6 py-5">
            <div className="flex h-[22px] items-center justify-between">
              <Mark />
              <span className="text-xs leading-[17.4px] text-text-secondary">
                <bdi>Oct 14, 2026</bdi>
              </span>
            </div>
            <p className="mt-[20px] text-xl leading-[22px] font-medium tracking-[-0.6px]">
              <bdi>Arsh Conf</bdi>
            </p>
            <p className="text-[13px] leading-[18.85px] text-text-secondary">
              <bdi>Teatro Tivoli, Lisbon</bdi>
            </p>
            <dl className="mt-[20px] flex gap-6 border-t border-dashed border-border pt-3">
              <div>
                <dt className="text-xs leading-[17.4px] font-medium text-text-muted">Guest</dt>
                <dd className="text-[13px] leading-[18.85px] font-medium">
                  <bdi>Emma Collins</bdi>
                </dd>
              </div>
              <div>
                <dt className="text-xs leading-[17.4px] font-medium text-text-muted">Doors</dt>
                <dd className="text-[13px] leading-[18.85px] font-medium">
                  <bdi dir="ltr">18:30</bdi>
                </dd>
              </div>
            </dl>
          </div>
        </TicketTear>
        <div className="mt-6 flex h-8 items-center justify-between">
          {torn ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[color-mix(in_oklab,var(--tone-green)_32%,var(--surface))] bg-[color-mix(in_oklab,var(--tone-green)_10%,var(--surface))] px-2 py-0.5 text-[13px] leading-[18.85px] font-medium text-[color-mix(in_oklab,var(--tone-green)_88%,var(--foreground))]">
              <Check size={12} aria-hidden="true" />
              Checked in
            </span>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => setTorn(false)}
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[13px] border border-border-subtle bg-surface-muted px-3 text-[13px] leading-[18.85px] font-medium transition-colors duration-150 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              torn ? "text-foreground" : "text-[color-mix(in_oklab,var(--foreground)_62%,var(--surface))]"
            }`}
          >
            <DottedReset />
            New ticket
          </button>
        </div>
      </div>
    </div>
  );
}
