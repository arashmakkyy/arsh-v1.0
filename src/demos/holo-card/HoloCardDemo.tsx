import { HoloCard } from "../../components/arsh/components/holo-card";

function Mark({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={size > 40 ? 1.7 : 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 20 L12 4 L20 20" />
      <path d="M7.6 20 L12 11.2 L16.4 20" />
      <path d="M10.4 20 L12 16.8 L13.6 20" />
    </svg>
  );
}

function Orb() {
  return (
    <div
      aria-hidden="true"
      className="relative aspect-square w-[48%] overflow-hidden rounded-full"
      style={{
        background:
          "radial-gradient(circle at 72% 34%, oklch(0.72 0.17 350) 0%, transparent 52%)," +
          "radial-gradient(circle at 26% 78%, oklch(0.78 0.15 200) 0%, transparent 55%)," +
          "radial-gradient(circle at 82% 82%, oklch(0.52 0.18 300) 0%, transparent 60%)," +
          "linear-gradient(100deg, transparent 42%, oklch(0.85 0.12 205 / 0.75) 50%, transparent 58%)," +
          "radial-gradient(circle at 40% 34%, oklch(0.88 0.09 215) 0%, oklch(0.66 0.15 285) 55%, oklch(0.46 0.16 312) 100%)",
        boxShadow:
          "inset 0 0 0 2px oklch(0.82 0.11 245 / 0.9), inset -18px -22px 34px oklch(0.38 0.15 305 / 0.55), inset 12px 14px 26px oklch(1 0 0 / 0.4), inset 0 -10px 18px oklch(0.8 0.13 200 / 0.35), inset 0 6px 10px oklch(1 0 0 / 0.55)",
      }}
    >
      <div
        className="absolute top-[9%] start-[16%] h-[34%] w-[46%] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(1 0 0 / 0.85) 0%, oklch(1 0 0 / 0) 70%)",
          transform: "rotate(-24deg)",
        }}
      />
      <div
        className="absolute bottom-[6%] start-[30%] h-[22%] w-[52%] rounded-full"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.88 0.12 195 / 0.45) 0%, oklch(0.88 0.12 195 / 0) 72%)",
        }}
      />
    </div>
  );
}

const stock =
  "absolute inset-0 rounded-[24px] shadow-[inset_0_0_0_1px_oklch(1_0_0/0.12)]";
const stockStyle = { backgroundColor: "oklch(0.16 0 0)", color: "oklch(0.97 0 0)" };

function Front() {
  return (
    <div className={stock} style={stockStyle}>
      <div className="absolute inset-x-5 top-5 flex items-start justify-between">
        <span style={{ color: "oklch(0.98 0 0)" }}>
          <Mark size={24} />
        </span>
        <span
          className="inline-flex items-center rounded-full px-2 py-0.5 text-xs leading-4 font-medium"
          style={{
            backgroundColor: "color-mix(in oklab, var(--accent) 9%, white)",
            color: "oklch(from var(--accent) calc(max(l, min(l + 0.08, 0.63))) c h)",
          }}
        >
          <bdi>Pro</bdi>
        </span>
      </div>
      <div className="absolute inset-x-0 top-[16%] flex justify-center">
        <Orb />
      </div>
      <div className="absolute inset-x-5 bottom-5">
        <p className="text-sm leading-[1.1] font-medium">
          <bdi>Jasmine Brooks</bdi>
        </p>
        <p className="mt-0.5 text-[13px] leading-[18.85px]" style={{ color: "oklch(0.78 0 0)" }}>
          <bdi>Design lead</bdi>
        </p>
        <dl
          className="mt-3.5 grid grid-cols-2 gap-3 border-t pt-3"
          style={{ borderColor: "oklch(1 0 0 / 0.14)" }}
        >
          <div>
            <dt className="text-xs leading-[17.4px] font-medium" style={{ color: "oklch(0.7 0 0)" }}>
              <bdi>Member since</bdi>
            </dt>
            <dd className="text-[13px] leading-[18.85px] font-medium">
              <bdi>2023</bdi>
            </dd>
          </div>
          <div>
            <dt className="text-xs leading-[17.4px] font-medium" style={{ color: "oklch(0.7 0 0)" }}>
              <bdi>Shipped</bdi>
            </dt>
            <dd className="text-[13px] leading-[18.85px] font-medium">
              <bdi>148</bdi>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function Back() {
  return (
    <div className={stock} style={stockStyle}>
      <div className="flex h-full flex-col items-center p-6 text-center">
        <span className="mt-[110px]" style={{ color: "oklch(0.94 0 0)" }}>
          <Mark size={72} />
        </span>
        <p className="mt-6 text-sm leading-[1.1] font-medium">
          <bdi>Arsh Pro</bdi>
        </p>
        <p className="mt-2 text-[13px] leading-[18.85px]" style={{ color: "oklch(0.76 0 0)" }}>
          <bdi>Founding member, March 2023</bdi>
        </p>
        <p
          className="mt-auto text-xs leading-[17.4px]"
          style={{ color: "oklch(0.66 0 0)" }}
        >
          <bdi>arsh.dev/jasmine</bdi>
        </p>
      </div>
    </div>
  );
}

export function HoloCardDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-4 py-8 text-foreground"
    >
      <a
        href="#holo-card-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="holo-card-demo" className="w-[290px] max-w-full">
        <HoloCard
          label="Jasmine Brooks, member card"
          front={<Front />}
          back={<Back />}
        />
      </div>
    </div>
  );
}
