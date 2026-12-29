import { ToneTuner } from "../../components/arsh/components/tone-tuner";

/** Deep glossy blue orb avatar matching the reference sample recipient. */
const ORB_AVATAR =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">
      <defs>
        <radialGradient id="o" cx="36%" cy="30%" r="88%">
          <stop offset="0%" stop-color="#cfe6ff"/>
          <stop offset="30%" stop-color="#6aa8f2"/>
          <stop offset="62%" stop-color="#2563c9"/>
          <stop offset="88%" stop-color="#123a7d"/>
          <stop offset="100%" stop-color="#0a2654"/>
        </radialGradient>
        <radialGradient id="g" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="36" cy="36" r="35" fill="url(#o)"/>
      <ellipse cx="25" cy="18" rx="13" ry="8" fill="url(#g)" transform="rotate(-24 25 18)"/>
      <path d="M8 52a35 35 0 0 0 56 0" fill="none" stroke="#a9cdf7" stroke-opacity="0.55" stroke-width="2.5"/>
      <ellipse cx="51" cy="55" rx="10" ry="5" fill="#7db4f0" opacity="0.35"/>
    </svg>`,
  );

export function ToneTunerDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full flex-col items-center justify-center p-6 @max-[520px]:p-3"
    >
      <a
        href="#tone-tuner-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-control focus:bg-surface focus:px-3 focus:py-2 focus:text-[13px]"
      >
        Skip to tone tuner
      </a>
      <div id="tone-tuner-demo" className="flex w-full justify-center">
        <ToneTuner
          recipient={{ name: "Sofia Ramirez", subject: "Re: Duplicate charge", avatar: ORB_AVATAR }}
        />
      </div>
    </div>
  );
}
