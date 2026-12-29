import { useRef, useState } from "react";
import {
  TldrToggle,
  simulateTldr,
  tldrSampleArticle,
} from "../../components/arsh/components/tldr-toggle";
import type { TldrRequest } from "../../components/arsh/components/tldr-toggle";
import { LinearLogo } from "../../components/arsh/lib/brand-icons";

/** Glossy violet-blue orb avatar matching the reference sample author. */
const ORB_AVATAR =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
      <defs>
        <radialGradient id="o" cx="36%" cy="26%" r="88%">
          <stop offset="0%" stop-color="#eef0ff"/>
          <stop offset="30%" stop-color="#b9bcf2"/>
          <stop offset="58%" stop-color="#7d84e8"/>
          <stop offset="84%" stop-color="#4a55c4"/>
          <stop offset="100%" stop-color="#2e3796"/>
        </radialGradient>
        <radialGradient id="g" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="p" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f2b8e6" stop-opacity="0.75"/>
          <stop offset="100%" stop-color="#f2b8e6" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="36" cy="36" r="35" fill="url(#o)"/>
      <ellipse cx="55" cy="52" rx="17" ry="13" fill="url(#p)"/>
      <ellipse cx="25" cy="18" rx="14" ry="8" fill="url(#g)" transform="rotate(-24 25 18)"/>
      <path d="M9 54a35 35 0 0 0 54 0" fill="none" stroke="#cdd2ff" stroke-opacity="0.6" stroke-width="2.5"/>
    </svg>`,
  );

export function TldrToggleDemo() {
  const [simulateFailure, setSimulateFailure] = useState(false);
  const failureRef = useRef(false);
  failureRef.current = simulateFailure;

  const summarize = (request: TldrRequest) =>
    simulateTldr(request, { fail: failureRef.current });

  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full flex-col items-center justify-center gap-4 p-6"
    >
      <a
        href="#tldr-toggle-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px]"
      >
        Skip to TL;DR toggle
      </a>
      <div id="tldr-toggle-demo" className="flex w-full justify-center">
        <TldrToggle
          article={{
            ...tldrSampleArticle,
            source: {
              name: "Linear blog",
              mark: (
                <span className="text-foreground [&_path]:fill-current">
                  <LinearLogo size={14} />
                </span>
              ),
            },
            author: { name: "Olivia Bennett", avatar: ORB_AVATAR },
          }}
          summarize={summarize}
          simulated
          autoPlay
        />
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={simulateFailure}
        aria-label="Simulate a failure"
        onClick={() => setSimulateFailure((value) => !value)}
        className="flex h-[38px] items-center gap-3 text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span
          className={`flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors duration-200 ${
            simulateFailure ? "bg-accent" : "bg-control-track"
          }`}
        >
          <span
            className={`size-[18px] rounded-full bg-control-thumb shadow-resting transition-transform duration-200 ${
              simulateFailure ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""
            }`}
          />
        </span>
        Simulate a failure
      </button>
    </div>
  );
}
