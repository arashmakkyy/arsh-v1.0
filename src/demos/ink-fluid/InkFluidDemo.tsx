import { InkFluid } from "../../components/arsh/components/ink-fluid";

/**
 * Reference scene: a 744x440 surface card, accent-blue ink already swirling
 * in two soft arcs, centered copy ("Blue ink" / "Drag to stir"). On narrow
 * screens the card chrome drops and the ink runs full-bleed.
 */
export function InkFluidDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center p-2 sm:p-8">
      <InkFluid
        className="h-[440px] w-full max-w-[744px] bg-surface max-sm:bg-transparent sm:rounded-[24px] sm:border sm:border-border"
      >
        <button type="button" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-10 focus:rounded-full focus:bg-surface focus:px-3 focus:py-1 focus:text-[13px]">
          Skip ink background
        </button>
        <a href="#ink-fluid-copy" className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-12 focus:z-10 focus:rounded-full focus:bg-surface focus:px-3 focus:py-1 focus:text-[13px]">
          Jump to copy
        </a>
        <div id="ink-fluid-copy" className="flex h-[440px] flex-col items-center justify-center px-6 py-12 text-center">
          <h2 className="font-display text-[20px] font-medium leading-[22px] text-foreground">
            <bdi>Blue ink</bdi>
          </h2>
          <p className="mt-3 text-[13px] leading-[19px] text-secondary">
            <bdi>Drag to stir</bdi>
          </p>
        </div>
      </InkFluid>
    </div>
  );
}
