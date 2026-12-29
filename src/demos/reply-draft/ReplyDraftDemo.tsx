import { useRef, useState } from "react";
import {
  ReplyDraft,
  replyDraftSampleMessage,
  simulateReplyDraft,
} from "../../components/arsh/components/reply-draft";
import type { ReplyDraftRequest } from "../../components/arsh/components/reply-draft";

/** Glossy teal orb avatar matching the reference sample sender. */
const ORB_AVATAR =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
      <defs>
        <radialGradient id="o" cx="34%" cy="28%" r="85%">
          <stop offset="0%" stop-color="#d9f4f6"/>
          <stop offset="32%" stop-color="#7fc9d6"/>
          <stop offset="62%" stop-color="#2e7f9c"/>
          <stop offset="88%" stop-color="#14506e"/>
          <stop offset="100%" stop-color="#0c3a54"/>
        </radialGradient>
        <radialGradient id="g" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="36" cy="36" r="35" fill="url(#o)"/>
      <ellipse cx="25" cy="19" rx="13" ry="8" fill="url(#g)" transform="rotate(-24 25 19)"/>
      <path d="M8 52a35 35 0 0 0 56 0" fill="none" stroke="#bfe9ef" stroke-opacity="0.55" stroke-width="2.5"/>
      <ellipse cx="50" cy="55" rx="10" ry="5" fill="#9fd8e2" opacity="0.35"/>
    </svg>`,
  );

export function ReplyDraftDemo() {
  const [simulateError, setSimulateError] = useState(false);
  const errorRef = useRef(false);
  errorRef.current = simulateError;

  const generate = async (request: ReplyDraftRequest) => {
    if (errorRef.current) {
      setSimulateError(false);
      await new Promise((resolve) => setTimeout(resolve, 700));
      throw new Error("The model timed out.");
    }
    return simulateReplyDraft(request);
  };

  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full flex-col items-center justify-center gap-3 p-6"
    >
      <a
        href="#reply-draft-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px]"
      >
        Skip to reply draft
      </a>
      <div id="reply-draft-demo" className="flex w-full justify-center">
        <ReplyDraft
          message={{
            ...replyDraftSampleMessage,
            from: { ...replyDraftSampleMessage.from, avatar: ORB_AVATAR },
          }}
          generate={generate}
          autoPlay
        />
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={simulateError}
        aria-label="Simulate draft error"
        onClick={() => setSimulateError((value) => !value)}
        className="flex h-[38px] items-center gap-3 text-[13px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span
          className={`flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors duration-200 ${
            simulateError ? "bg-accent" : "bg-control-track"
          }`}
        >
          <span
            className={`size-[18px] rounded-full bg-control-thumb shadow-resting transition-transform duration-200 rtl:-scale-x-100 ${
              simulateError ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""
            }`}
          />
        </span>
        Simulate draft error
      </button>
    </div>
  );
}
