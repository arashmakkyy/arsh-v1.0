import { PrizeWheel } from "../../components/arsh/components/prize-wheel";

export function PrizeWheelDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background px-6 py-10 text-foreground"
    >
      <a
        href="#prize-wheel-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        Skip to demo
      </a>
      <div id="prize-wheel-demo" className="w-full max-w-[880px]">
        <PrizeWheel showOdds={false} description="" />
      </div>
    </div>
  );
}
