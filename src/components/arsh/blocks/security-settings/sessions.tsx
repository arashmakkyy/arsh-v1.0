import { useEffect, useRef, useState } from "react";
import { cn } from "./cn";
import type { SecuritySession } from "./data";
import { Glyph } from "./glyphs";
import { btnBase, btnGhost, SectionHead } from "./parts";

const ICONS = { laptop: "laptop", phone: "phone", monitor: "monitor", tablet: "tablet" } as const;

export function Sessions({ sessions, setSessions, onRevoke, onSignOutOthers, announce }: {
  sessions: SecuritySession[];
  setSessions: (s: SecuritySession[]) => void;
  onRevoke?: (s: SecuritySession) => void;
  onSignOutOthers?: () => void;
  announce: (msg: string) => void;
}) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | undefined>(undefined);
  const start = useRef(0);
  const revokeRefs = useRef(new Map<string, HTMLButtonElement>());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const others = sessions.filter((s) => !s.current);

  useEffect(() => () => cancelAnimationFrame(raf.current ?? 0), []);

  const revoke = (session: SecuritySession, index: number) => {
    const remaining = sessions.filter((s) => s.id !== session.id);
    setSessions(remaining);
    onRevoke?.(session);
    announce(`Session revoked: ${session.device}`);
    requestAnimationFrame(() => {
      const next = remaining.slice(index).find((s) => !s.current) ?? [...remaining].reverse().find((s) => !s.current);
      if (next) revokeRefs.current.get(next.id)?.focus();
      else headingRef.current?.focus();
    });
  };

  const signOutOthers = () => {
    setSessions(sessions.filter((s) => s.current));
    onSignOutOthers?.();
    announce("Signed out of other sessions");
  };

  const beginHold = () => {
    if (!others.length || holding) return;
    setHolding(true);
    start.current = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start.current) / 1200);
      setProgress(p);
      if (p >= 1) {
        setHolding(false); setProgress(0); signOutOthers(); return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const endHold = () => {
    cancelAnimationFrame(raf.current ?? 0);
    setHolding(false); setProgress(0);
  };

  return (
    <section aria-label="Active sessions" className="border-t border-border px-5 py-4 @max-[560px]:px-4 @max-[560px]:py-3.5">
      <div ref={headingRef} tabIndex={-1} className="outline-none">
        <SectionHead icon={<Glyph name="monitor" />} title="Active sessions"
          count={sessions.length} desc="Signed in within 30 days." />
      </div>
      <ul>
        {sessions.map((session, i) => {
          return (
            <li key={session.id}
              className={cn("flex items-center gap-3 py-2", i > 0 && "border-t border-border-subtle")}>
              <span aria-hidden className="shrink-0 text-secondary">
                <Glyph name={ICONS[session.icon]} className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-medium leading-[18.2px] text-foreground">
                  <bdi dir="ltr">{session.device}</bdi>
                  {session.badge && <span>{session.badge}</span>}
                </p>
                <p className="mt-[2px] text-[12px] leading-[16.8px] text-muted">
                  <bdi dir="ltr">{session.detail}</bdi>
                </p>
              </div>
              {!session.current && (
                <button type="button" ref={(el) => { if (el) revokeRefs.current.set(session.id, el); }}
                  aria-label={`Revoke ${session.device} session in ${session.detail.split("·")[1]?.trim() ?? ""}`}
                  className={cn(btnBase, btnGhost)} onClick={() => revoke(session, i)}>
                  Revoke
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-3">
        <p className="min-w-[200px] flex-1 text-[13px] leading-[18.2px] text-secondary">
          You stay signed in on this device
        </p>
        <button type="button" aria-label="Sign out of other sessions" disabled={!others.length}
          aria-describedby="security-hold-hint"
          className="relative inline-flex h-8 shrink-0 touch-none select-none items-center justify-center gap-2 overflow-hidden rounded-[14px] border border-border bg-surface px-3 text-[13px] font-medium leading-[18.2px] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)] disabled:pointer-events-none disabled:opacity-50"
          onPointerDown={beginHold} onPointerUp={endHold} onPointerLeave={endHold} onPointerCancel={endHold}
          onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); beginHold(); } }}
          onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") endHold(); }}
          onContextMenu={(e) => e.preventDefault()}>
          <span aria-hidden className="absolute inset-0 origin-left bg-[var(--accent)] rtl:origin-right"
            style={{ transform: `scaleX(${progress})` }} />
          <span aria-hidden className="relative flex items-center gap-2">
            <Glyph name="signOut" className="size-[18px]" />
            Sign out of other sessions
          </span>
          <span aria-hidden className="absolute inset-0 flex items-center justify-center gap-2 text-accent-foreground"
            style={{ clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` }}>
            <Glyph name="signOut" className="size-[18px]" />
            Sign out of other sessions
          </span>
        </button>
        <span id="security-hold-hint" className="sr-only">
          Press and hold for 1.2 seconds to confirm. With a keyboard, hold Space or Enter.
        </span>
      </div>
    </section>
  );
}
