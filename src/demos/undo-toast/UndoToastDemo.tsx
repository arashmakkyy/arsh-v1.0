import { Archive, Inbox, RotateCcw, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { UndoToast, UndoToastRow, UndoToastRowAction } from "../../components/arsh/components/undo-toast";

interface Thread {
  id: string;
  from: string;
  subject: string;
  preview: string;
  time: string;
  hues: [number, number, number];
}

const THREADS: Thread[] = [
  { id: "emma", from: "Emma Collins", subject: "Brand review", preview: "I pushed it to 2 pm so Daniel can join from Lisbon.", time: "9:41", hues: [235, 55, 260] },
  { id: "daniel", from: "Daniel Kim", subject: "Invoice 2041", preview: "Updated with the corrected VAT number, same total.", time: "9:12", hues: [245, 190, 270] },
  { id: "sofia", from: "Sofia Ramirez", subject: "Offsite rooms", preview: "All twelve rooms are held until Friday at noon.", time: "8:30", hues: [255, 225, 285] },
  { id: "marcus", from: "Marcus Johnson", subject: "Checkout notes", preview: "Three small fixes and one bigger question about tax.", time: "Mon", hues: [170, 115, 195] },
  { id: "olivia", from: "Olivia Bennett", subject: "Signed contract", preview: "Countersigned and filed. Welcome aboard.", time: "Sun", hues: [275, 300, 240] },
  { id: "nathan", from: "Nathan Cole", subject: "Repo access", preview: "Approved for read access, ping me for write.", time: "Sat", hues: [320, 275, 350] },
];

/** Iridescent photo-orb avatar: deep saturated body, mottled blurred hue pools, dark rim, gloss. */
function Orb({ hues }: { hues: [number, number, number] }) {
  const [a, b, c] = hues;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" className="block size-9 shrink-0">
      <defs>
        <radialGradient id={`orb-base-${uid}`} cx="38%" cy="30%" r="85%">
          <stop offset="0%" stopColor={`oklch(78% 0.13 ${b})`} />
          <stop offset="42%" stopColor={`oklch(62% 0.19 ${a})`} />
          <stop offset="78%" stopColor={`oklch(48% 0.18 ${c})`} />
          <stop offset="100%" stopColor={`oklch(38% 0.15 ${c})`} />
        </radialGradient>
        <clipPath id={`orb-clip-${uid}`}><circle cx="18" cy="18" r="17" /></clipPath>
        <filter id={`orb-blur-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={`orb-blur-sm-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <g clipPath={`url(#orb-clip-${uid})`}>
        <circle cx="18" cy="18" r="17" fill={`url(#orb-base-${uid})`} />
        <g filter={`url(#orb-blur-${uid})`}>
          <ellipse cx="27" cy="26" rx="11" ry="8" fill={`oklch(76% 0.11 ${b})`} opacity="0.8" transform="rotate(-24 27 26)" />
          <ellipse cx="9" cy="27" rx="9" ry="7" fill={`oklch(45% 0.17 ${c})`} opacity="0.8" transform="rotate(18 9 27)" />
          <ellipse cx="24" cy="9" rx="10" ry="6" fill={`oklch(66% 0.17 ${c})`} opacity="0.65" transform="rotate(14 24 9)" />
          <path d="M4 20 Q14 12 22 18 T34 16 L34 24 Q24 28 15 23 T4 26 Z" fill={`oklch(82% 0.1 ${b})`} opacity="0.6" />
          <ellipse cx="13" cy="13" rx="8" ry="6" fill={`oklch(84% 0.09 ${b})`} opacity="0.7" transform="rotate(-18 13 13)" />
        </g>
        <ellipse cx="12" cy="9" rx="7" ry="4.5" fill="oklch(99% 0.01 0)" opacity="0.75"
          filter={`url(#orb-blur-sm-${uid})`} transform="rotate(-24 12 9)" />
        <path d="M3 24 A16 16 0 0 0 30 31" fill="none" stroke={`oklch(92% 0.06 ${b})`}
          strokeWidth="1.6" opacity="0.5" filter={`url(#orb-blur-sm-${uid})`} />
      </g>
      <circle cx="18" cy="18" r="16.6" fill="none" stroke={`oklch(32% 0.1 ${c})`} strokeWidth="1.4" opacity="0.75" />
      <circle cx="18" cy="18" r="17.4" fill="none" stroke={`oklch(55% 0.12 ${a})`} strokeWidth="0.7" opacity="0.45" />
    </svg>
  );
}

export function UndoToastDemo() {
  const [threads, setThreads] = useState<Thread[]>(THREADS);
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center bg-background px-4 py-8 font-sans text-foreground max-sm:px-0">
      <section className="flex h-[540px] w-[744px] flex-col max-w-full rounded-[24px] border border-border-subtle bg-surface p-2 shadow-[var(--shadow-resting)] max-sm:h-[560px] max-sm:rounded-none max-sm:border-0 max-sm:bg-background max-sm:p-3 max-sm:shadow-none">
        <div className="flex h-[46px] items-start justify-between px-[15px] pt-[13px] max-sm:px-3">
          <h3 className="text-sm leading-[15.4px] font-medium tracking-[-0.005em]">Inbox</h3>
          {threads.length === 0 && (
            <button
              type="button"
              onClick={() => setThreads(THREADS)}
              className="-mt-2 flex h-8 cursor-pointer items-center gap-2 rounded-[13px] px-3 text-[13px] font-medium text-[var(--text-muted)] transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
            >
              <RotateCcw size={14} strokeWidth={1.5} aria-hidden="true" />
              Refill inbox
            </button>
          )}
        </div>
        <UndoToast
          label="Conversations"
          items={threads}
          onItemsChange={setThreads}
          getKey={(thread) => thread.id}
          noun={["email", "emails"]}
          className="min-h-0 flex-1" style={{ paddingBottom: 76 }}
          empty={(
            <div className="flex flex-col items-center gap-2 pt-12 text-[var(--text-muted)]">
              <Inbox size={18} strokeWidth={1.5} aria-hidden="true" />
              <span className="text-[13px]">All caught up</span>
            </div>
          )}
          renderItem={(thread, { remove }) => (
            <UndoToastRow
              label={`${thread.from}, ${thread.subject}`}
              leading={<Orb hues={thread.hues} />}
              title={(
                <span className="flex min-w-0 flex-wrap gap-x-2 max-sm:flex-col">
                  <bdi className="font-medium">{thread.from}</bdi>
                  <bdi className="font-normal text-[var(--text-secondary)]">{thread.subject}</bdi>
                </span>
              )}
              description={<bdi className="max-sm:hidden">{thread.preview}</bdi>}
              meta={thread.time}
              shortcuts={{ e: () => remove("archive"), Backspace: () => remove("delete"), Delete: () => remove("delete") }}
              actions={(
                <>
                  <UndoToastRowAction label="Archive" icon={<Archive size={16} strokeWidth={1.5} />} onClick={() => remove("archive")} />
                  <UndoToastRowAction label="Delete" icon={<Trash2 size={16} strokeWidth={1.5} />} onClick={() => remove("delete")} />
                </>
              )}
            />
          )}
        />
      </section>
      <p className="mt-3.5 text-[13px] text-[var(--text-muted)]"><bdi>Archive or delete a message.</bdi></p>
    </div>
  );
}
