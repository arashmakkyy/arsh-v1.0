import { ArrowDownRight, ArrowUpRight, MousePointerClick, ZoomIn, ZoomOut } from "lucide-react";
import { num, pct } from "./data";
import { CompanyMark } from "./marks";
import { candleLabel, movingAverage } from "./series";
import type { AverageId, Candle, MarketSymbol, RangeId } from "./types";

const RANGES: RangeId[] = ["1D", "5D", "1M", "6M", "1Y"];

export function Quote({ symbol, price }: { symbol: MarketSymbol; price: number }) {
  const change = price - symbol.previousClose;
  const changePct = (change / symbol.previousClose) * 100;
  const stats: [string, string, boolean][] = [
    ["Open", num(symbol.open), false], ["High", num(symbol.high), false],
    ["Low", num(symbol.low), false], ["Volume", symbol.volume, false],
    ["Mkt cap", symbol.marketCap ?? "—", true], ["P/E", symbol.pe?.toFixed(1) ?? "—", true],
  ];
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-4">
      <div>
        <div className="flex items-center gap-2">
          <CompanyMark ticker={symbol.ticker} size={18} />
          <h1 className="text-[15px] font-medium leading-[16.5px] text-foreground">{symbol.name}</h1>
          <span className="text-[12.5px] leading-[17.5px] text-muted">
            <bdi dir="ltr">{symbol.ticker}, {symbol.exchange}</bdi></span>
        </div>
        <div className="mt-1.5 flex items-baseline gap-2.5">
          <span className="text-[32px] font-medium leading-[35.2px] tracking-[-0.02em] tabular-nums text-foreground">
            <bdi dir="ltr">${num(price)}</bdi></span>
          <span className={`flex items-center gap-0.5 whitespace-nowrap text-[13px] font-medium leading-[18.2px] tabular-nums ${change >= 0 ? "text-tone-green" : "text-tone-rose"}`}>
            {change >= 0 ? <ArrowUpRight size={14} strokeWidth={1.5} /> : <ArrowDownRight size={14} strokeWidth={1.5} />}
            <bdi dir="ltr">{change >= 0 ? "+" : "−"}{num(Math.abs(change))} ({pct(changePct)})</bdi>
          </span>
          <span className="text-[13px] leading-[18.2px] text-muted">today</span>
        </div>
      </div>
      <dl className="grid grid-cols-4 gap-x-5 max-[600px]:w-full max-[600px]:grid-cols-4 min-[880px]:grid-cols-6">
        {stats.map(([k, val, wide]) => (
          <div key={k} className={wide ? "max-[880px]:hidden" : ""}>
            <dt className="text-[11.5px] leading-[16.1px] text-muted">{k}</dt>
            <dd className="mt-0.5 text-[13px] leading-[18.2px] tabular-nums text-foreground"><bdi dir="ltr">{val}</bdi></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Toolbar({ range, onRange, averages, onToggleAverage, onZoom }: {
  range: RangeId; onRange: (r: RangeId) => void;
  averages: AverageId[]; onToggleAverage: (a: AverageId) => void;
  onZoom: (dir: "in" | "out" | "reset") => void;
}) {
  const pill = (id: AverageId, label: string, dash: string) => {
    const on = averages.includes(id);
    return (
      <button key={id} type="button" aria-pressed={on} onClick={() => onToggleAverage(id)}
        className="flex h-8 items-center gap-2 whitespace-nowrap rounded-xl border border-border bg-surface px-3 text-[13px] leading-[18.2px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-border-strong">
        <span aria-hidden className={`h-[2.5px] w-4 rounded-full ${dash} ${on ? "" : "opacity-35"}`} />
        <bdi dir="ltr">{label}</bdi>
      </button>
    );
  };
  const zoomBtn = (dir: "in" | "out" | "reset", label: string, Icon: typeof ZoomIn) => (
    <button key={dir} type="button" aria-label={label} onClick={() => onZoom(dir)}
      className="grid h-8 w-8 place-items-center rounded-xl text-secondary outline-none hover:bg-surface-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-border-strong">
      <Icon size={17} strokeWidth={1.5} /></button>
  );
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pb-1 pt-3">
      <div role="group" aria-label="Chart range" className="flex rounded-[14px] bg-surface-muted p-1 max-[600px]:w-full"
        onKeyDown={e => {
          const i = RANGES.indexOf(range);
          if (e.key === "ArrowRight") onRange(RANGES[Math.min(RANGES.length - 1, i + 1)]!);
          if (e.key === "ArrowLeft") onRange(RANGES[Math.max(0, i - 1)]!);
        }}>
        {RANGES.map(r => (
          <button key={r} type="button" aria-pressed={range === r} onClick={() => onRange(r)}
            className={`h-8 rounded-[10px] px-3 text-[13px] leading-[18.2px] outline-none focus-visible:ring-2 focus-visible:ring-border-strong max-[600px]:flex-1 ${
              range === r ? "bg-surface text-foreground shadow-[0_1px_3px_oklch(20%_0_0/0.12)]" : "text-muted hover:text-foreground"}`}>
            <bdi dir="ltr">{r}</bdi></button>
        ))}
      </div>
      <div className="ms-auto flex items-center gap-2">
        {pill("ma20", "MA 20", "bg-tone-sky")}
        {pill("ma50", "MA 50", "bg-tone-amber")}
        {zoomBtn("in", "Zoom in", ZoomIn)}
        {zoomBtn("out", "Zoom out", ZoomOut)}
        {zoomBtn("reset", "Reset zoom", MousePointerClick)}
      </div>
    </div>
  );
}

export function Readout({ candle, candles, index, range, averages, volume }: {
  candle: Candle; candles: Candle[]; index: number; range: RangeId;
  averages: AverageId[]; volume: string;
}) {
  const prevClose = candles[index - 1]?.close ?? candle.open;
  const changePct = ((candle.close - prevClose) / prevClose) * 100;
  const ma20 = movingAverage(candles, 20)[index];
  const ma50 = movingAverage(candles, 50)[index];
  const item = (k: string, val: string, cls = "text-foreground") => (
    <span key={k} className="whitespace-nowrap">
      <span className="text-muted">{k}</span>{" "}
      <span className={`tabular-nums ${cls}`}><bdi dir="ltr">{val}</bdi></span>
    </span>
  );
  return (
    <p aria-live="off" className="pointer-events-none absolute start-5 top-2 z-10 flex max-w-[calc(100%-24px)] flex-wrap gap-x-2.5 text-[12.5px] leading-[17.5px] max-[600px]:start-3 max-[600px]:gap-x-[7px] max-[600px]:text-[11.5px] max-[600px]:leading-[16px] max-[360px]:gap-x-[12px] max-[360px]:text-[11.5px]">
      <span className="font-medium text-foreground max-[600px]:w-full">{candleLabel(candle.time, range)}</span>
      {item("O", num(candle.open))}{item("H", num(candle.high))}
      {item("L", num(candle.low))}{item("C", num(candle.close))}
      <span className={`whitespace-nowrap tabular-nums max-[360px]:w-full ${changePct >= 0 ? "text-tone-green" : "text-tone-rose"}`}>
        <bdi dir="ltr">{pct(changePct)}</bdi></span>
      <span aria-hidden className="hidden h-0 w-full max-[600px]:block" />
      {item("Vol", volume)}
      {averages.includes("ma20") && ma20 != null && (
        <span className="whitespace-nowrap"><span className="text-tone-sky">MA 20</span>{" "}
          <span className="tabular-nums text-foreground"><bdi dir="ltr">{num(ma20)}</bdi></span></span>)}
      {averages.includes("ma50") && ma50 != null && (
        <span className="whitespace-nowrap"><span className="text-tone-amber">MA 50</span>{" "}
          <span className="tabular-nums text-foreground"><bdi dir="ltr">{num(ma50)}</bdi></span></span>)}
    </p>
  );
}
