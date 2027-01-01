import { useState } from "react";
import { Bookmark } from "lucide-react";
import { motion } from "motion/react";
import { CoverFlow } from "../../components/arsh/components/cover-flow";
import bixbyCreek from "./assets/bixby-creek.webp";
import capeNelson from "./assets/cape-nelson.webp";
import fjadrargljufur from "./assets/fjadrargljufur.webp";
import lagoLimides from "./assets/lago-limides.webp";
import lakeAgnes from "./assets/lake-agnes.webp";
import seceda from "./assets/seceda.webp";
import yosemite from "./assets/yosemite.webp";

interface Hike {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  imagePosition?: string;
  alt: string;
  distance: string;
  elevation: string;
  light: string;
}

const HIKES: Hike[] = [
  {
    id: "yosemite", title: "Yosemite Valley loop", subtitle: "Yosemite, California",
    image: yosemite, imagePosition: "50% 40%",
    alt: "Granite cliffs above a pine meadow in Yosemite Valley",
    distance: "7.2 mi", elevation: "400 ft", light: "Afternoon",
  },
  {
    id: "lake-agnes", title: "Lake Agnes Tea House", subtitle: "Banff, Alberta",
    image: lakeAgnes,
    alt: "A turquoise alpine lake below a snow-capped peak",
    distance: "4.5 mi", elevation: "1,300 ft", light: "Sunrise",
  },
  {
    id: "lago-limides", title: "Lago Limides", subtitle: "Cortina d'Ampezzo, Italy",
    image: lagoLimides, imagePosition: "50% 68%",
    alt: "A small alpine lake below a peak lit by sunset, framed by larches",
    distance: "2.6 mi", elevation: "750 ft", light: "Sunset",
  },
  {
    id: "seceda", title: "Seceda ridgeline", subtitle: "Val Gardena, Italy",
    image: seceda, imagePosition: "50% 20%",
    alt: "A green ridgeline below jagged Dolomite peaks",
    distance: "6.1 mi", elevation: "1,150 ft", light: "Morning",
  },
  {
    id: "fjadrargljufur", title: "Fjaðrárgljúfur rim", subtitle: "South Iceland",
    image: fjadrargljufur,
    alt: "A mossy canyon with a river winding through it",
    distance: "1.8 mi", elevation: "330 ft", light: "Any weather",
  },
  {
    id: "cape-nelson", title: "Cape Nelson lighthouse", subtitle: "Victoria, Australia",
    image: capeNelson,
    alt: "A tall white lighthouse on a grassy rocky coast at dusk",
    distance: "3.1 mi", elevation: "260 ft", light: "Blue hour",
  },
  {
    id: "bixby", title: "Bixby Creek Bridge", subtitle: "Big Sur, California",
    image: bixbyCreek, imagePosition: "30% 50%",
    alt: "An arch bridge over a coastal creek at sunset",
    distance: "3.4 mi", elevation: "550 ft", light: "Sunset",
  },
];

/** Rolling digit counter matching the reference stat readout. */
function Counter({ value }: { value: string }) {
  return (
    <span className="inline-flex [unicode-bidi:isolate]" dir="ltr" aria-label={value}>
      {value.split("").map((char, i) => (
        <span key={i} aria-hidden className="relative inline-block h-[18px] overflow-hidden">
          {/\d/.test(char) ? (
            <motion.span
              className="flex flex-col"
              animate={{ y: -Number(char) * 18 }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            >
              {"0123456789".split("").map((digit) => (
                <span key={digit} className="h-[18px] leading-[18px]">{digit}</span>
              ))}
            </motion.span>
          ) : (
            <span className="leading-[18px]">{char === " " ? "\u00a0" : char}</span>
          )}
        </span>
      ))}
    </span>
  );
}

export function CoverFlowDemo() {
  const [index, setIndex] = useState(2);
  const [saved, setSaved] = useState(false);
  const hike = HIKES[index] ?? HIKES[2]!;

  return (
    <div
      data-accent="blue"
      className="grid min-h-full w-full place-items-center bg-background px-6 py-6"
    >
      <div className="w-full max-w-[720px]">
        <CoverFlow
          label="Hikes for this fall"
          items={HIKES}
          defaultIndex={2}
          onIndexChange={setIndex}
        />
        <div className="mx-auto mt-4 flex w-full max-w-[540px] flex-col gap-4 border-t border-border-subtle pt-4 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between">
          <dl className="flex gap-6 max-[639px]:justify-between max-[639px]:px-1">
            <div className="min-[640px]:w-[84px]">
              <dt className="text-xs font-medium leading-4 text-text-secondary">Round trip</dt>
              <dd className="mt-0.5 text-sm font-medium leading-[18px] text-foreground">
                <Counter value={hike.distance} />
              </dd>
            </div>
            <div className="min-[640px]:w-[92px]">
              <dt className="text-xs font-medium leading-4 text-text-secondary">Elevation</dt>
              <dd className="mt-0.5 text-sm font-medium leading-[18px] text-foreground">
                <Counter value={hike.elevation} />
              </dd>
            </div>
            <div className="min-[640px]:w-[100px]">
              <dt className="text-xs font-medium leading-4 text-text-secondary">Best light</dt>
              <dd className="mt-0.5 text-sm leading-[18px] text-foreground">{hike.light}</dd>
            </div>
          </dl>
          <button
            type="button"
            aria-pressed={saved}
            onClick={() => setSaved((value) => !value)}
            className="flex h-11 items-center justify-center gap-2 rounded-[13px] bg-accent px-4 text-[13px] font-medium text-[var(--control-thumb)] min-[640px]:h-8"
          >
            <Bookmark size={15} strokeWidth={1.5} fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save hike"}
          </button>
        </div>
      </div>
    </div>
  );
}
