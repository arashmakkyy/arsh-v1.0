"use client";

import { useRef, useState } from "react";
import { SpeechPlayer, simulateSpeech } from "../../components/arsh/components/speech-player";

export function SpeechPlayerDemo() {
  const [failNext, setFailNext] = useState(false);
  const failRef = useRef(false);
  failRef.current = failNext;
  return (
    <div data-accent="blue" className="grid min-h-dvh place-items-center px-6 py-6">
      <div className="w-full max-w-[640px]">
        <SpeechPlayer
          simulated
          synthesize={(request) => {
            const fail = failRef.current;
            if (fail) setFailNext(false);
            return simulateSpeech(request, { fail });
          }}
        />
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            role="switch"
            aria-checked={failNext}
            aria-label="Fail next voice request"
            onClick={() => setFailNext((v) => !v)}
            className="flex h-[38px] cursor-pointer items-center gap-3 text-[13px] text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span
              className={`flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors duration-150 ${
                failNext ? "bg-accent" : "bg-control-track"
              }`}
            >
              <span
                className={`h-[18px] w-[18px] rounded-full bg-control-thumb shadow-[var(--control-thumb-shadow)] transition-transform duration-150 ${
                  failNext ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""
                }`}
              />
            </span>
            <span>Fail next voice request</span>
          </button>
        </div>
      </div>
    </div>
  );
}
