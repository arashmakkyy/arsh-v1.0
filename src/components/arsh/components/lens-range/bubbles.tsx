import type { LensEls } from "./paint";

/** Accent fill with the dark-mode lightness lift. */
export const accentBg =
  "bg-[var(--lens-accent)] dark:bg-[oklch(from_var(--lens-accent)_calc(max(l,min(l+0.08,0.63)))_c_h)]";

const piece = `absolute start-0 top-0 h-7 will-change-transform ${accentBg}`;

/**
 * Value bubbles: each pill is two round caps and a stretched middle, so a
 * new width springs instead of jumping. A bridge grows between them from
 * the center line when they fuse into one range pill. Decorative only;
 * the sliders carry every value.
 */
export function LensBubbles({ els, texts }: { els: LensEls; texts: [string, string, string] }) {
  return (
    <div aria-hidden="true" className="relative mt-2 h-9">
      {[0, 1].map((i) => (
        <span key={`cap-a-${i}`} ref={(el) => { els.caps[i * 2] = el; }} className={`${piece} w-7 rounded-full`} />
      ))}
      {[0, 1].map((i) => (
        <span
          key={`mid-${i}`}
          ref={(el) => { els.mids[i] = el; }}
          className={`${piece} w-[100px] origin-[0%_50%] rtl:origin-[100%_50%]`}
        />
      ))}
      {[0, 1].map((i) => (
        <span key={`cap-b-${i}`} ref={(el) => { els.caps[i * 2 + 1] = el; }} className={`${piece} w-7 rounded-full`} />
      ))}
      <span
        ref={(el) => { els.bridge = el; }}
        className={`${piece} w-[100px] origin-[0%_50%] opacity-0 rtl:origin-[100%_50%]`}
      />
      {[0, 1].map((i) => (
        <span
          key={`pointer-${i}`}
          ref={(el) => { els.pointers[i] = el; }}
          className={`absolute start-0 top-[27px] h-1.5 w-2.5 will-change-transform [clip-path:polygon(0_0,100%_0,50%_100%)] ${accentBg}`}
        />
      ))}
      {texts.map((text, i) => (
        <span
          key={`text-${i}`}
          ref={(el) => { els.texts[i] = el; }}
          className="absolute start-0 top-0 flex h-7 w-max items-center text-[13px] font-medium leading-none text-control-thumb will-change-transform"
          style={{ opacity: i === 2 ? 0 : 1 }}
        >
          <bdi dir="ltr">{text}</bdi>
        </span>
      ))}
    </div>
  );
}
