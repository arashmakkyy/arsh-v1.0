import { MarketTerminal } from "../../components/arsh/screens/market-terminal";

// Sample prices are pinned (tickInterval far beyond a viewing session) so the
// demo always opens on the same quotes; the Live control still pauses/resumes.
export function MarketTerminalDemo() {
  return (
    <div className="h-full w-full">
      <MarketTerminal tickInterval={3600000} />
    </div>
  );
}
