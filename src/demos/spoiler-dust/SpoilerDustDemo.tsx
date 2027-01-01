import { SpoilerDust } from "../../components/arsh/components/spoiler-dust";

export function SpoilerDustDemo() {
  return (
    <div className="flex min-h-full w-full flex-col items-center bg-background px-6 pt-[99px] pb-10 font-sans text-foreground min-[560px]:pt-[114px]">
      <a
        href="#spoiler-dust-demo"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to demo
      </a>
      <div id="spoiler-dust-demo" className="w-full max-w-[520px]">
        <SpoilerDust />
      </div>
    </div>
  );
}
