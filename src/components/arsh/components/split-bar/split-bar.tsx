"use client";

import { Legend } from "./legend";
import { Readout } from "./readout";
import { OutsideLane, SegmentLayer } from "./parts";
import type { SplitBarProps } from "./types";
import { useSplitBar } from "./use-split-bar";

/**
 * A single 100% bar split into shares: rest on a segment to widen it and
 * read its exact figures, toggle segments from the legend and the rest
 * reflow, with labels inside when they fit and on leader lines when they
 * don't.
 */
export function SplitBar(props: SplitBarProps) {
  const { title, description, unit, totalLabel = "Total", legend: showLegend = true, className, style } = props;
  const {
    labels,
    reduced,
    announcement,
    shakeId,
    rootRef,
    barRef,
    barWidth,
    rtl,
    layers,
    edgesFor,
    fitFor,
    outsidePlacements,
    segmentCentres,
    outsideLabels,
    highlighted,
    toggle,
    highlightFromPointer,
    onBarKeyDown,
    setHighlight,
    highlightSource,
    name,
    barLabel,
    legendEntries,
    total,
    shareText,
    valueFormat,
  } = useSplitBar(props);

  return (
    <figure
      ref={rootRef}
      className={`@container relative m-0 grid gap-3 text-foreground ${className ?? ""}`}
      style={style}
    >
      <div className="flex flex-wrap items-start gap-x-4 gap-y-1.5">
        {title || description ? (
          <div className="grid gap-0.5">
            {title ? (
              <span className="text-[14px] font-medium leading-[1.45]">
                <bdi dir="ltr">{title}</bdi>
              </span>
            ) : null}
            {description ? (
              <span className="text-[13px] leading-[1.45] text-secondary">
                <bdi dir="ltr">{description}</bdi>
              </span>
            ) : null}
          </div>
        ) : null}
        <Readout
          highlighted={highlighted}
          total={total}
          totalLabel={totalLabel}
          unit={unit}
          shareText={shareText}
          valueFormat={valueFormat}
          reduced={reduced}
        />
      </div>

      <div
        ref={barRef}
        role="group"
        aria-roledescription="split bar"
        aria-label={barLabel}
        tabIndex={0}
        onKeyDown={onBarKeyDown}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse") highlightFromPointer(event.clientX);
        }}
        onPointerDown={(event) => highlightFromPointer(event.clientX)}
        onPointerLeave={() => {
          if (highlightSource.current === "pointer") setHighlight(null, "pointer");
        }}
        onBlur={() => {
          if (highlightSource.current === "keyboard") setHighlight(null, "keyboard");
        }}
        className="relative h-11 touch-pan-y overflow-hidden rounded-[12px] bg-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {layers.map(({ placed: p, gone }) => {
          const edges = edgesFor(p);
          return (
            <SegmentLayer
              key={p.segment.id}
              placed={p}
              start={edges.start}
              end={edges.end}
              barWidth={barWidth}
              rtl={rtl}
              opacity={gone ? 0 : highlighted && highlighted.segment.id !== p.segment.id ? 0.5 : 1}
              fit={gone ? "none" : fitFor(p)}
              shareText={shareText(p.share)}
              reduced={reduced}
            />
          );
        })}
      </div>

      <OutsideLane
        placements={outsidePlacements}
        segmentCentres={segmentCentres}
        labels={outsideLabels}
        barWidth={barWidth}
        rtl={rtl}
        reduced={reduced}
      />

      {showLegend ? (
        <Legend
          entries={legendEntries}
          labels={labels}
          title={name}
          reduced={reduced}
          shakeId={shakeId}
          onToggle={toggle}
          onHighlight={(id) => setHighlight(id, "legend")}
        />
      ) : null}

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </figure>
  );
}
