import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { AvatarUpload, type AvatarUploadHandle } from "../../components/arsh/components/avatar-upload";

/**
 * Glossy iridescent "photo" orbs used as sample portraits: blurred colour
 * bands over a radial base, a vertical light streak, a bright inner rim
 * crescent and a dark outer rim ring, clipped to a circle on transparency
 * so the crop stage shows no square edge. Layer: [cx, cy, rx, ry, rot, colour, opacity, blur].
 */
type OrbLayer = [number, number, number, number, number, string, number, number];
interface OrbSpec { base: [number, string][]; layers: OrbLayer[]; rim: string; streak: string; glow: string; }

function orb(spec: OrbSpec): string {
  const stops = spec.base.map(([o, c]) => `<stop offset="${o}%" stop-color="${c}"/>`).join("");
  const blur = (id: string, d: number) =>
    `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
  const filters = spec.layers.map((l, i) => blur(`b${i}`, l[7])).join("") + blur("fs", 17) + blur("fr", 2.2);
  const bands = spec.layers.map(([cx, cy, rx, ry, rot, c, o], i) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" ` +
    `filter="url(#b${i})" transform="rotate(${rot} ${cx} ${cy})"/>`).join("");
  const arc = (d: string, c: string, o: number, w: number, f = "") =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" ${f}/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 384 384">` +
    `<defs><radialGradient id="g" cx="50%" cy="50%" r="56%" fx="38%" fy="32%">${stops}</radialGradient>` +
    `<radialGradient id="v" cx="50%" cy="50%" r="50%">` +
    `<stop offset="66%" stop-color="${spec.rim}" stop-opacity="0"/>` +
    `<stop offset="88%" stop-color="${spec.rim}" stop-opacity="0.2"/>` +
    `<stop offset="100%" stop-color="${spec.rim}" stop-opacity="0.34"/></radialGradient>` +
    `<clipPath id="c"><circle cx="192" cy="192" r="190"/></clipPath>${filters}</defs>` +
    `<g clip-path="url(#c)"><circle cx="192" cy="192" r="190" fill="url(#g)"/>${bands}` +
    // vertical light streak + bright core, left of centre
    `<ellipse cx="166" cy="198" rx="52" ry="174" fill="${spec.streak}" opacity="0.36" filter="url(#fs)" transform="rotate(6 166 198)"/>` +
    `<ellipse cx="158" cy="190" rx="20" ry="154" fill="#ffffff" opacity="0.26" filter="url(#fs)" transform="rotate(6 158 190)"/>` +
    // specular highlight, top-left
    `<ellipse cx="122" cy="82" rx="72" ry="34" fill="#ffffff" opacity="0.42" filter="url(#fs)" transform="rotate(-24 122 82)"/>` +
    `<circle cx="192" cy="192" r="190" fill="url(#v)"/>` +
    // bottom glow bounce
    arc("M 74 322 A 172 172 0 0 0 310 322", spec.glow, 0.55, 11, `filter="url(#fs)"`) +
    // bright inner rim: strong upper-left crescent, softer lower-left + base
    arc("M 196 15 A 177 177 0 0 0 16 188", "#ffffff", 0.8, 4, `filter="url(#fr)"`) +
    arc("M 16 188 A 177 177 0 0 0 150 362", "#ffffff", 0.38, 4, `filter="url(#fr)"`) +
    `<circle cx="192" cy="192" r="181" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2"/>` +
    // dark outer rim ring
    `<circle cx="192" cy="192" r="187.5" fill="none" stroke="${spec.rim}" stroke-opacity="0.4" stroke-width="3.5"/></g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const SAMPLES = [
  { name: "Andre Williams", src: orb({
    base: [[0, "#cfc8ff"], [30, "#8f83ec"], [58, "#5a48c8"], [84, "#382a96"], [100, "#241a66"]],
    layers: [
      [116, 100, 150, 96, -28, "#cdc6ff", 0.9, 26], [182, 252, 186, 46, -8, "#3fd9dc", 0.78, 20],
      [326, 320, 142, 98, -24, "#2c1e7e", 0.9, 28], [52, 306, 100, 96, 0, "#6a4ed8", 0.8, 28],
      [330, 80, 114, 76, -30, "#9d8ff5", 0.8, 26], [214, 138, 116, 88, -20, "#a89bf8", 0.65, 28],
    ], rim: "#3a2a7e", streak: "#bfeef2", glow: "#3fd9dc" }) },
  { name: "Sofia Ramirez", src: orb({
    base: [[0, "#d8f6ff"], [26, "#7fd4f6"], [50, "#3a7de8"], [78, "#2a55d8"], [100, "#1a3aa0"]],
    layers: [
      [322, 192, 152, 192, -6, "#2450d0", 0.78, 34], [192, 362, 182, 72, 0, "#35d6e8", 0.92, 22],
      [66, 202, 62, 182, 4, "#5fc4ec", 0.55, 26], [104, 74, 116, 66, -24, "#eefbff", 0.85, 22],
      [340, 338, 108, 92, 0, "#122a86", 0.8, 28],
    ], rim: "#2a4a9e", streak: "#d9fbff", glow: "#35d6e8" }) },
  { name: "Mateo Alvarez", src: orb({
    base: [[0, "#dcf8ff"], [30, "#8fe0f4"], [56, "#35a8e0"], [82, "#1770bc"], [100, "#0f4c84"]],
    layers: [
      [126, 100, 148, 92, -26, "#c8f2fb", 0.9, 26], [282, 232, 140, 122, -20, "#1468b8", 0.9, 28],
      [150, 340, 166, 80, -14, "#4fe0d0", 0.9, 26], [58, 262, 92, 116, 10, "#2a9ed8", 0.85, 28],
      [326, 72, 110, 72, -28, "#7ad6f4", 0.8, 24],
    ], rim: "#1a5a8e", streak: "#e2fbff", glow: "#4fe0d0" }) },
];
const INITIAL = orb({
  base: [[0, "#ffe9d2"], [30, "#f8c39c"], [56, "#f09a7e"], [82, "#d97f6e"], [100, "#7fae9c"]],
  layers: [
    [318, 66, 128, 72, -42, "#8fe6cc", 0.95, 22], [290, 192, 92, 148, -34, "#a9ecd9", 0.7, 28],
    [196, 356, 196, 72, -10, "#7fe0c4", 0.95, 24], [150, 198, 152, 120, -14, "#f69c7c", 0.92, 28],
    [94, 124, 110, 84, -20, "#fcd2ac", 0.9, 24], [46, 244, 82, 132, 8, "#c97a68", 0.3, 28],
  ], rim: "#8a7a6c", streak: "#fff3e2", glow: "#7fe0c4" });

async function srcToFile(src: string, name: string): Promise<File> {
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("sample"));
    img.src = src;
  });
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 384;
  canvas.getContext("2d")?.drawImage(img, 0, 0, 384, 384);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("sample"))), "image/png"),
  );
  return new File([blob], name, { type: "image/png" });
}

const chip =
  "inline-flex h-11 cursor-pointer items-center gap-2 rounded-[13px] max-[480px]:h-8 border border-border-subtle bg-surface px-3 text-[13px] font-medium leading-[18.85px] text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]";

export function AvatarUploadDemo() {
  const ref = useRef<AvatarUploadHandle>(null);
  const [failNext, setFailNext] = useState(false);
  const failRef = useRef(false);
  failRef.current = failNext;

  const pickSample = async (sample: (typeof SAMPLES)[number]) => {
    const file = await srcToFile(sample.src, `${sample.name}.png`);
    ref.current?.selectFile(file);
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center p-8 max-[480px]:p-6">
      <section
        aria-label="Profile photo demo"
        className="flex w-full max-w-[544px] flex-col gap-[18px] rounded-[24px] border border-border bg-surface p-5 font-sans shadow-resting max-[480px]:rounded-none max-[480px]:border-0 max-[480px]:bg-transparent max-[480px]:p-4 max-[480px]:shadow-none"
      >
        <AvatarUpload
          ref={ref}
          name="Chloe Nguyen"
          src={INITIAL}
          onUpload={async (_image, { report, signal }) => {
            const shouldFail = failRef.current;
            const steps = 24;
            for (let i = 1; i <= steps; i++) {
              await new Promise((r) => setTimeout(r, 55));
              if (signal.aborted) throw new Error("aborted");
              report(i / steps);
              // Fail part-way so the ring stops where it was, as a partial arc.
              if (shouldFail && i === 14) {
                setFailNext(false);
                throw new Error("Upload failed. Your previous photo is unchanged.");
              }
            }
          }}
          onRemove={() => {}}
        />
        <div className="flex flex-wrap gap-3 border-t border-border-subtle pt-[18px] max-[480px]:border-t-0">
          <div className="flex flex-col gap-2">
            <span className="text-xs leading-[17.4px] tracking-[-0.07px] text-secondary">
              Try a sample
            </span>
            <div className="flex gap-2">
              {SAMPLES.map((sample) => (
                <button
                  key={sample.name}
                  type="button"
                  aria-label={`Use photo of ${sample.name}`}
                  onClick={() => void pickSample(sample)}
                  className="size-11 cursor-pointer overflow-hidden rounded-full border border-border bg-surface-muted p-0 transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] motion-reduce:transition-none"
                >
                  <img src={sample.src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs leading-[17.4px] tracking-[-0.07px] text-secondary">
              Test errors
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={chip}
                onClick={() =>
                  ref.current?.selectFile(
                    new File([new Uint8Array(13_000_000)], "photo.jpg", {
                      type: "image/jpeg",
                    }),
                  )
                }
              >
                <bdi>12 MB photo</bdi>
              </button>
              <button
                type="button"
                className={chip}
                onClick={() =>
                  ref.current?.selectFile(
                    new File(["%PDF-1.4"], "document.pdf", { type: "application/pdf" }),
                  )
                }
              >
                PDF file
              </button>
              <button
                type="button"
                role="checkbox"
                aria-checked={failNext}
                aria-label="Fail next upload"
                onClick={() => setFailNext((v) => !v)}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-surface px-3 text-xs font-medium leading-[17.4px] tracking-[-0.07px] text-secondary transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
              >
                <span
                  aria-hidden="true"
                  className={`grid size-3.5 place-items-center rounded-[4px] border ${
                    failNext
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border-strong bg-surface text-transparent"
                  }`}
                >
                  <Check className="size-3" strokeWidth={1.5} />
                </span>
                Fail next upload
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
