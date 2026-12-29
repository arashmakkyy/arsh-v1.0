"use client";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { buildModel, formatFull, formatPct, SEG_VARS_CLASS } from "./funnel-math";
import { useFunnel, type FunnelGeometry } from "./use-funnel";
import { DropArrow, Headings, SideLabels, STRINGS, Tooltip } from "./parts";
import { SrData } from "./sr-data";
import type { FunnelChartProps } from "./types";
export const ROW_H = 84;
export function FunnelChart(props: FunnelChartProps) { const { stages, segments,
    label,
    unit = "",
    view = "total",
    flow = true,
    orientation = "auto",
    height = 200,
    formatValue, activeIndex,
    onActiveChange,
    emptyLabel = "No data",
    ref, className,
  } = props;
  const reduced = useReducedMotion();
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [innerActive, setInnerActive] = useState<number | null>(null);
  const active = activeIndex !== undefined ? activeIndex : innerActive;
  const focusedRef = useRef(false);
  const model = useMemo(() => buildModel(stages, segments, view), [stages, segments, view]);
  const n = stages.length;
  const [width, setWidth] = useState(0);
  const vertical =
    orientation === "vertical" || (orientation === "auto" && width > 0 && width < 420);
  const geo: FunnelGeometry = useMemo(() => { const bandAreaW = Math.min(148, Math.max(96, width * 0.48));
    const length = vertical ? n * ROW_H : width;
    const usable = vertical ? bandAreaW - 28 : height - 16;
    return { width, vertical,
      length,
      step: n > 0 ? length / n : length,
      center: vertical ? 8 + usable / 2 : height / 2,
      usable,
      plotW: vertical ? bandAreaW : width,
      plotH: vertical ? length : height,
      headerH: vertical ? 0 : 63.4,
      bandAreaW,
    };
  }, [vertical, n, height, width]);
  const engine = useFunnel({ model, active,
    flow, reduced,
    formatValue, geo,
    onWidth: setWidth,
  });
  const { rtl, tipStage } = engine;
  const { step, plotW, plotH } = geo;
  const setActive = useCallback(
    (index: number | null) => { if (activeIndex === undefined) setInnerActive(index);
      onActiveChange?.(index);
    },
    [activeIndex, onActiveChange],
  );
  const indexFromPointer = (event: React.PointerEvent<HTMLDivElement>) => { const rect = event.currentTarget.getBoundingClientRect();
    let pos = vertical ? event.clientY - rect.top : event.clientX - rect.left;
    if (!vertical && rtl) pos = rect.width - pos;
    return Math.min(n - 1, Math.max(0, Math.floor(pos / Math.max(1, step))));
  };
  const onKeyDown = (event: React.KeyboardEvent) => { const forward = rtl && !vertical ? "ArrowLeft" : "ArrowRight";
    const back = rtl && !vertical ? "ArrowRight" : "ArrowLeft";
    let next: number | null | undefined;
    if (event.key === forward || event.key === "ArrowDown") { next = Math.min(n - 1, (active ?? -1) + 1);
    } else if (event.key === back || event.key === "ArrowUp") { next = Math.max(0, (active ?? n) - 1);
    } else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = n - 1;
    else if (event.key === "Escape") next = null;
    if (next !== undefined) { event.preventDefault();
      setActive(next);
    }
  };
  const liveText =
    active === null
      ? ""
      : `${stages[active]?.label ?? ""}, ${(formatValue ?? formatFull)(model.shown[active] ?? 0)}${ unit ? ` ${unit}` : ""
        }${ active > 0
            ? `, ${formatPct((model.shown[active] ?? 0) / Math.max(1, model.shown[active - 1] ?? 1))} of the previous step, ${formatPct((model.shown[active] ?? 0) / Math.max(1, model.shown[0] ?? 1))} of the first`
            : ""
        }`;
  const layerCount = segments?.length ? segments.length : 1;
  const dpr = typeof window === "undefined" ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const register = (
    refs: React.MutableRefObject<Array<HTMLSpanElement | null>>,
    i: number,
    el: HTMLSpanElement | null,
  ) => { refs.current[i] = el;
  };
  return (
    <figure
      ref={(el) => { engine.figureRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as { current: HTMLElement | null }).current = el;
      }}
      className={`relative m-0 w-full text-foreground ${SEG_VARS_CLASS} ${className ?? ""}`}
    >
      <div
        role="group"
        aria-roledescription="funnel chart"
        aria-label={`${label}. ${STRINGS.instructions}`}
        tabIndex={0}
        className="relative rounded-[14px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        style={{ touchAction: "pan-y" }}
        onPointerMove={(event) => { if (event.pointerType === "touch" && event.buttons === 0) return;
          setActive(indexFromPointer(event));
        }}
        onPointerDown={(event) => setActive(indexFromPointer(event))}
        onPointerLeave={() => { if (!focusedRef.current) setActive(null);
        }}
        onFocus={() => { focusedRef.current = true;
          if (active === null) setActive(0);
        }}
        onBlur={() => { focusedRef.current = false;
          setActive(null);
        }}
        onKeyDown={onKeyDown}
      >
        <div
          ref={engine.columnRef}
          aria-hidden="true"
          className="pointer-events-none absolute start-0 top-0 rounded-[14px] bg-foreground opacity-0"
        />
        <Headings
          stages={stages}
          active={active}
          vertical={vertical}
          valueRefs={(i, el) => register(engine.valueRefs, i, el)}
          rateRefs={(i, el) => register(engine.rateRefs, i, el)}
        />
        <div className={vertical ? "flex" : ""}>
          <div className="relative flex-none" style={{ width: plotW, height: plotH }} aria-hidden="true">
            <div className={`absolute inset-0 ${!vertical && rtl ? "-scale-x-100" : ""}`}>
              <svg width={plotW} height={plotH} className="block">
                <defs>
                  <clipPath id={`${clipId}-focus`}>
                    <rect ref={engine.clipRectRef} x="0" y="0" width={step} height={plotH} />
                  </clipPath>
                </defs>
                {Array.from({ length: layerCount }, (_, i) => (
                  <path
                    key={`layer-${i}`}
                    ref={(el) => { engine.layerRefs.current[i] = el;
                    }}
                  />
                ))}
                <g ref={engine.glowGroupRef} clipPath={`url(#${clipId}-focus)`} opacity="0">
                  {Array.from({ length: layerCount }, (_, i) => (
                    <path
                      key={`glow-${i}`}
                      ref={(el) => { engine.glowRefs.current[i] = el;
                      }}
                    />
                  ))}
                </g>
              </svg>
              <canvas
                ref={engine.canvasRef}
                width={Math.max(1, Math.round(plotW * dpr))}
                height={Math.max(1, Math.round(plotH * dpr))}
                className="absolute inset-0 h-full w-full"
              />
            </div>
            {model.empty ? (
              <span className="absolute inset-0 grid place-items-center text-[13px] text-muted">
                {emptyLabel}
              </span>
            ) : null}
          </div>
          {vertical ? (
            <SideLabels
              stages={stages}
              model={model}
              active={active}
              rowHeight={ROW_H}
              valueRefs={(i, el) => register(engine.valueRefs, i, el)}
            />
          ) : null}
        </div>
        {!vertical ? (
          <div aria-hidden="true" className="relative h-[26px]">
            {stages.slice(0, -1).map((stage, i) => (
              <span
                key={stage.key}
                className="absolute top-2 flex -translate-x-1/2 items-center gap-[3px] text-xs leading-none text-muted rtl:translate-x-1/2"
                style={{ insetInlineStart: (i + 1) * step }}
              >
                <DropArrow />
                <span
                  ref={(el) => { engine.dropRefs.current[i] = el;
                  }}
                />
              </span>
            ))}
          </div>
        ) : null}
        {stages[tipStage] ? (
          <Tooltip
            stage={stages[tipStage]}
            prevStage={stages[tipStage - 1]}
            model={model}
            segments={segments}
            index={tipStage}
            unit={unit}
            formatValue={formatValue}
            tipRef={engine.tipRef}
          />
        ) : null}
      </div>
      <span aria-live="polite" className="sr-only">
        {liveText}
      </span>
      <SrData
        label={label}
        unit={unit}
        stages={stages}
        segments={segments}
        model={model}
        formatValue={formatValue}
      />
    </figure>
  );
}
export default FunnelChart;
