import { cn } from "../cn";
import { supportLabels } from "../labels";

type ShotTone = "sky" | "violet" | "teal";

interface ShotEvent {
  tone: ShotTone;
  x: number;
  y: number;
  width: number;
  height: number;
  copy?: boolean;
}

const DAYS = [
  { label: "Mon 9", x: 38 },
  { label: "Tue 10", x: 94 },
  { label: "Wed 11", x: 150 },
  { label: "Thu 12", x: 206 },
  { label: "Fri 13", x: 262 },
];

const HOURS = [
  { label: "9:00", y: 34, textY: 42 },
  { label: "10:00", y: 64, textY: 72 },
  { label: "11:00", y: 94, textY: 102 },
  { label: "12:00", y: 124, textY: 132 },
  { label: "13:00", y: 154, textY: 162 },
];

const EVENTS: ShotEvent[] = [
  { tone: "sky", x: 36, y: 36, width: 50, height: 56 },
  { tone: "sky", x: 42, y: 66, width: 44, height: 56, copy: true },
  { tone: "violet", x: 36, y: 126, width: 50, height: 26 },
  { tone: "violet", x: 42, y: 156, width: 44, height: 26, copy: true },
  { tone: "teal", x: 92, y: 66, width: 50, height: 56 },
  { tone: "teal", x: 98, y: 96, width: 44, height: 56, copy: true },
  { tone: "sky", x: 92, y: 156, width: 50, height: 26 },
  { tone: "violet", x: 148, y: 36, width: 50, height: 26 },
  { tone: "violet", x: 154, y: 66, width: 44, height: 26, copy: true },
  { tone: "sky", x: 148, y: 96, width: 50, height: 56 },
  { tone: "sky", x: 154, y: 126, width: 44, height: 56, copy: true },
  { tone: "sky", x: 204, y: 66, width: 50, height: 26 },
  { tone: "sky", x: 210, y: 96, width: 44, height: 26, copy: true },
  { tone: "teal", x: 204, y: 126, width: 50, height: 56 },
  { tone: "teal", x: 210, y: 156, width: 44, height: 30, copy: true },
  { tone: "teal", x: 260, y: 36, width: 50, height: 56 },
  { tone: "teal", x: 266, y: 66, width: 44, height: 56, copy: true },
  { tone: "violet", x: 260, y: 126, width: 50, height: 26 },
  { tone: "violet", x: 266, y: 156, width: 44, height: 26, copy: true },
];

function eventStyle(tone: ShotTone) {
  return {
    fill: `color-mix(in oklab, var(--tone-${tone}) 20%, var(--surface))`,
    stroke: `color-mix(in oklab, var(--tone-${tone}) 55%, var(--surface))`,
    strokeWidth: 0.8,
  };
}

/** Synthetic calendar screenshot that illustrates duplicated bookings after a clock change. */
export function CalendarShot({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 190"
      role="img"
      aria-label={supportLabels.attachment.screenshotAlt}
      className={cn("block h-auto w-full", className)}
    >
      <rect x="0" y="0" width="320" height="190" style={{ fill: "var(--surface)" }} />
      <rect
        x="0"
        y="0"
        width="320"
        height="22"
        style={{ fill: "color-mix(in oklab, var(--foreground) 4%, var(--surface))" }}
      />
      {[10, 20, 30].map((cx) => (
        <circle
          key={cx}
          cx={cx}
          cy="11"
          r="3"
          style={{ fill: "color-mix(in oklab, var(--foreground) 16%, var(--surface))" }}
        />
      ))}
      {DAYS.map((day) => (
        <text key={day.label} x={day.x} y="29" fontSize={7} fontWeight={500} fill="var(--text-muted)" fontFamily="var(--font-body)">
          {day.label}
        </text>
      ))}
      {HOURS.map((hour) => (
        <g key={hour.label}>
          <line x1="34" x2="316" y1={hour.y} y2={hour.y} stroke="var(--border)" strokeWidth={0.6} />
          <text x="6" y={hour.textY} fontSize={7} fontWeight={500} fill="var(--text-muted)" fontFamily="var(--font-body)">
            {hour.label}
          </text>
        </g>
      ))}
      <line x1="34" x2="316" y1="184" y2="184" stroke="var(--border)" strokeWidth={0.6} />
      {EVENTS.map((event, index) => (
        <rect
          key={`${event.tone}-${event.x}-${event.y}-${index}`}
          x={event.x}
          y={event.y}
          width={event.width}
          height={event.height}
          rx="3"
          strokeDasharray={event.copy ? "2 1.5" : undefined}
          style={eventStyle(event.tone)}
        />
      ))}
    </svg>
  );
}
