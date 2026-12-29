import { FigmaLogo, LinearLogo, NotionLogo, RetoolLogo, VercelLogo } from "../../lib/brand-icons";
import type { EnrichColumnRow, EnrichContext, EnrichColumnSource } from "./types";

/**
 * Retool glyph cropped from the vendored wordmark artwork (viewBox 512x110,
 * glyph occupies the leading 110x110 square), tinted with the foreground
 * token so it reads black in light mode and white in dark, per reference.
 */
function RetoolMark() {
  return (
    <span aria-hidden="true" className="relative inline-block size-4 shrink-0 overflow-hidden text-foreground">
      <span className="absolute top-0" style={{ left: 0 }}>
        <RetoolLogo size={16} className="h-4 w-[74.5px] max-w-none [&_path]:fill-current" />
      </span>
    </span>
  );
}

export const SAMPLE_ROWS: EnrichColumnRow[] = [
  { id: "linear", name: "Linear", domain: "linear.app", logo: <LinearLogo size={16} /> },
  { id: "vercel", name: "Vercel", domain: "vercel.com", logo: <VercelLogo size={16} /> },
  { id: "notion", name: "Notion", domain: "notion.com", logo: <NotionLogo size={16} /> },
  { id: "figma", name: "Figma", domain: "figma.com", logo: <FigmaLogo size={16} /> },
  { id: "retool", name: "Retool", domain: "retool.com", logo: <RetoolMark /> },
];

interface SampleAnswer {
  value: string;
  source: EnrichColumnSource;
  reading: string;
}

const ANSWERS: Record<string, SampleAnswer> = {
  linear: {
    value: "180 people · Series C, $82M (Jun 2025)",
    source: { label: "linear.app/now", href: "https://linear.app/now" },
    reading: "linear.app/now",
  },
  vercel: {
    value: "820 people · Series F, $300M (Sep 2025)",
    source: { label: "vercel.com/blog", href: "https://vercel.com/blog" },
    reading: "vercel.com/blog",
  },
  notion: {
    value: "1,100 people · Series C, $275M (Oct 2021)",
    source: { label: "crunchbase.com", href: "https://www.crunchbase.com" },
    reading: "crunchbase.com",
  },
  figma: {
    value: "1,700 people · IPO on the NYSE (Jul 2025)",
    source: { label: "sec.gov", href: "https://www.sec.gov" },
    reading: "sec.gov",
  },
  retool: {
    value: "",
    source: { label: "techcrunch.com", href: "https://techcrunch.com" },
    reading: "techcrunch.com",
  },
};

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(new DOMException("Aborted", "AbortError"));
      },
      { once: true },
    );
  });
}

/** Local simulation: search, read a source, then settle (Retool fails). */
export async function simulateEnrich(
  row: EnrichColumnRow,
  context: EnrichContext,
): Promise<{ value: string; source?: EnrichColumnSource }> {
  const answer = ANSWERS[row.id];
  context.setActivity("Searching the web");
  await wait(280, context.signal);
  context.setActivity(`Reading ${answer?.reading ?? row.domain ?? "the web"}`);
  await wait(320, context.signal);
  if (!answer || !answer.value) throw new Error("No dated source found");
  return { value: answer.value, source: answer.source };
}
