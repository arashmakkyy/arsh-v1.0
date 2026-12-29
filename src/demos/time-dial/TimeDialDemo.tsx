import { useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { TimeDial, type TimeDialCity } from "../../components/arsh/components/time-dial";

const CITIES: TimeDialCity[] = [
  { id: "nyc", name: "New York", code: "NYC", offset: -240 },
  { id: "sf", name: "San Francisco", code: "SF", offset: -420 },
  { id: "lon", name: "London", code: "LON", offset: 60 },
  { id: "tyo", name: "Tokyo", code: "TYO", offset: 540 },
];
const INITIAL = 21 * 60;
const WORKING: [number, number] = [540, 1080];

const atWorkCount = (value: number) =>
  CITIES.filter((c) => {
    const m = ((value + c.offset) % 1440 + 1440) % 1440;
    return m >= WORKING[0] && m < WORKING[1];
  }).length;

export function TimeDialDemo() {
  const [value, setValue] = useState(INITIAL);
  const [homeId, setHomeId] = useState("nyc");
  const findOverlap = () => {
    let best = value;
    let bestCount = -1;
    let bestDistance = Infinity;
    for (let v = 0; v < 1440; v += 15) {
      const count = atWorkCount(v);
      const distance = Math.abs(v - value);
      if (count > bestCount || (count === bestCount && distance < bestDistance)) {
        best = v; bestCount = count; bestDistance = distance;
      }
    }
    setValue(best);
  };
  return (
    <div data-accent="blue" className="flex h-full w-full items-center justify-center bg-background px-6 py-4 sm:p-8">
      <div className="flex w-full max-w-[720px] flex-col gap-4">
        <TimeDial
          cities={CITIES}
          value={value}
          onValueChange={setValue}
          homeId={homeId}
          onHomeChange={setHomeId}
          weekday={1}
          workingHours={WORKING}
          label="Call time"
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-3 max-[600px]:flex-col max-[600px]:justify-center">
          <span className="text-[13px] text-secondary">
            <bdi dir="ltr">{atWorkCount(value)} of {CITIES.length} offices at work</bdi>
          </span>
          <span className="flex gap-2">
            <button
              type="button"
              onClick={findOverlap}
              className="flex h-8 items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-(--control-thumb) outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
              style={{ backgroundColor: "light-dark(var(--accent), oklch(from var(--accent) 0.63 c h))" }}
            >
              <Sparkles strokeWidth={1.5} className="size-4" />
              Find overlap
            </button>
            <button
              type="button"
              onClick={() => { setValue(INITIAL); setHomeId("nyc"); }}
              className="flex h-8 items-center gap-2 rounded-[13px] border border-border bg-surface-muted px-3 text-[13px] font-medium text-secondary outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
            >
              <RotateCcw strokeWidth={1.5} className="size-4" />
              Reset
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
