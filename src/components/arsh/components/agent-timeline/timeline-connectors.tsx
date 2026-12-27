"use client";

import type { CSSProperties } from "react";
import { styles } from "./agent-timeline.classes";
import { linkBox, PORT_TOP, ROW_HEIGHT, ROW_PAD } from "./geometry";
import type { NormalizedHandoff } from "./normalize";

export interface ConnectorLayerProps {
  handoffs: NormalizedHandoff[];
  time: number;
  pathActive: boolean;
  hotHandoffs: Set<string> | null;
}

function isHot(handoff: NormalizedHandoff, pathActive: boolean, hot: Set<string> | null) {
  return pathActive && (hot?.has(handoff.id) ?? false);
}

export function TimelineLinks({ handoffs, time, pathActive, hotHandoffs }: ConnectorLayerProps) {
  const visible = handoffs
    .filter((handoff) => time >= handoff.at - 0.0001)
    .sort((a, b) => a.at - b.at);

  return (
    <div className={styles.links} aria-hidden="true">
      {visible.map((handoff) => {
        const box = linkBox({
          kind: handoff.kind,
          fromTime: handoff.fromTime,
          toTime: handoff.toTime,
          fromRow: handoff.fromRow,
          toRow: handoff.toRow,
        });
        const dir =
          handoff.kind === "dispatch"
            ? handoff.toRow > handoff.fromRow
              ? "down"
              : "up"
            : handoff.fromRow > handoff.toRow
              ? "up"
              : "down";
        const shape = handoff.kind === "dispatch" ? "out" : "in";
        return (
          <span
            key={handoff.id}
            className={styles.link}
            data-shape={shape}
            data-dir={dir}
            data-draw="true"
            data-hot={isHot(handoff, pathActive, hotHandoffs) ? "true" : undefined}
            style={
              {
                "--c": handoff.color,
                insetBlockStart: `${box.top}px`,
                height: `${box.height}px`,
                insetInlineStart: box.start,
                width: box.width,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}

export function TimelinePorts({ handoffs, time, pathActive, hotHandoffs }: ConnectorLayerProps) {
  const visible = handoffs
    .filter((handoff) => time >= handoff.at - 0.0001)
    .sort((a, b) => a.at - b.at);

  return (
    <div className={styles.ports} aria-hidden="true">
      {visible.map((handoff) => {
        const seconds = String(Number(handoff.dotTime.toFixed(6)));
        const top = ROW_PAD + ROW_HEIGHT * handoff.dotRow + PORT_TOP;
        return (
          <span
            key={handoff.id}
            className={styles.port}
            data-draw="true"
            data-hot={isHot(handoff, pathActive, hotHandoffs) ? "true" : undefined}
            style={
              {
                "--c": handoff.color,
                "--delay": handoff.kind === "result" ? "260ms" : "0ms",
                insetBlockStart: `${top}px`,
                insetInlineStart: `calc(${seconds} / var(--axis) * 100%)`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
