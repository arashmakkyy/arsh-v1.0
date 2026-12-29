import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ALargeSmall, Bell, BellOff, Headphones, Presentation, Volume1, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { motionTokens } from "../../lib/motion-tokens";
import { ChannelsDetail, DetailShell, FocusDetail } from "./details";
import { Meter } from "./meter";
import { Swap } from "./shared";
import { Tile } from "./tile";
import { clamp, defaultFormatTime, type ControlCenterProps, type ControlCenterState, type FocusSession } from "./types";

type DetailKind = "focus" | "notifications" | null;

export function ControlCenter({
  focusModes,
  channels,
  people = [],
  defaultVolume = 60,
  defaultTextSize = 100,
  formatTime = defaultFormatTime,
  onStateChange,
  label = "Quick settings",
  className,
}: ControlCenterProps) {
  const [session, setSession] = useState<FocusSession | null>(null);
  const [master, setMaster] = useState(true);
  const [channelValues, setChannelValues] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(channels.map((c) => [c.id, c.defaultOn ?? false])),
  );
  const [presenting, setPresenting] = useState(false);
  const [volume, setVolume] = useState(() => clamp(defaultVolume, 0, 100));
  const [textSize, setTextSize] = useState(() => clamp(defaultTextSize, 85, 130));
  const [detail, setDetail] = useState<DetailKind>(null);
  const chevronRefs = useRef<Partial<Record<Exclude<DetailKind, null>, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLElement>(null);

  const emit = useCallback(
    (patch: Partial<ControlCenterState>) => {
      onStateChange?.({
        focus: session,
        notifications: master,
        channels: channelValues,
        presenting,
        volume,
        textSize,
        ...patch,
      });
    },
    [onStateChange, session, master, channelValues, presenting, volume, textSize],
  );

  const closeDetail = useCallback(() => {
    setDetail((current) => {
      if (current) chevronRefs.current[current]?.focus();
      return null;
    });
  }, []);

  useEffect(() => {
    if (!detail) return;
    const dialog = panelRef.current?.querySelector<HTMLElement>('[role="dialog"]');
    dialog?.querySelector<HTMLElement>("button, [tabindex]")?.focus();
  }, [detail]);

  const onPanelKeyDown = (event: KeyboardEvent) => {
    if (!detail) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      closeDetail();
      return;
    }
    if (event.key !== "Tab") return;
    const dialog = panelRef.current?.querySelector<HTMLElement>('[role="dialog"]');
    if (!dialog) return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [tabindex="0"]',
    )].filter((el) => el.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  const startSession = (mode: string, minutes: number) => {
    const next: FocusSession = {
      mode,
      minutes,
      until: new Date(Date.now() + minutes * 60000).toISOString(),
    };
    setSession(next);
    emit({ focus: next });
  };

  const endSession = () => {
    setSession(null);
    emit({ focus: null });
  };

  const toggleFocusTile = () => {
    if (session) endSession();
    else if (focusModes[0]) startSession(focusModes[0].id, clamp(focusModes[0].defaultMinutes, 5, 120));
  };

  const activeMode = focusModes.find((m) => m.id === session?.mode);
  const FocusIcon = activeMode?.icon ?? Headphones;
  const onCount = channels.filter((c) => channelValues[c.id]).length;
  const VolumeIcon = volume === 0 ? VolumeX : volume < 50 ? Volume1 : Volume2;

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={panelRef}
        aria-label={label}
        onKeyDown={onPanelKeyDown}
        className={`relative h-[396px] w-[min(100%,22.5rem)] rounded-[30px] border border-border bg-surface p-2.5 font-sans text-foreground antialiased max-[360px]:p-2 ${className ?? ""}`}
      >
        <div inert={detail !== null} className="grid grid-cols-2 gap-2">
          <Tile
            layoutId="control-center-tile-focus"
            wide
            on={!!session}
            icon={<FocusIcon className="size-5" aria-hidden />}
            iconKey={activeMode?.id ?? "focus-off"}
            title={activeMode?.label ?? "Focus"}
            status={session ? `Until ${formatTime(new Date(session.until))}` : "Off"}
            expandLabel="Focus session settings"
            expandRef={(el) => { chevronRefs.current.focus = el; }}
            onToggle={toggleFocusTile}
            onExpand={() => setDetail("focus")}
          />
          <Tile
            layoutId="control-center-tile-notifications"
            on={master}
            icon={master
              ? <Bell className="size-5" aria-hidden />
              : <BellOff className="size-5" aria-hidden />}
            iconKey={master ? "bell" : "bell-off"}
            title={"Notifications"}
            status={master ? `${onCount} of ${channels.length} channels` : "Off"}
            expandLabel="Notification channels"
            expandRef={(el) => { chevronRefs.current.notifications = el; }}
            onToggle={() => { setMaster(!master); emit({ notifications: !master }); }}
            onExpand={() => setDetail("notifications")}
          />
          <Tile
            on={presenting}
            icon={<Presentation className="size-5" aria-hidden />}
            iconKey={presenting ? "presenting-on" : "presenting-off"}
            title={"Presenting"}
            status={presenting ? "Previews hidden" : "Off"}
            onToggle={() => { setPresenting(!presenting); emit({ presenting: !presenting }); }}
          />
          <div className="col-span-2 flex h-[170px] flex-col justify-center gap-3.5 px-1.5 pt-1 pb-1.5">
            <Meter
              label="Alert volume"
              icon={<Swap swapKey={volume === 0 ? "mute" : volume < 50 ? "low" : "high"}>
                <VolumeIcon className="size-4" aria-hidden />
              </Swap>}
              value={volume}
              min={0}
              max={100}
              step={1}
              valueText={`${Math.round(volume)}%`}
              onChange={(next) => { setVolume(next); emit({ volume: next }); }}
            />
            <Meter
              label="Text size"
              icon={<ALargeSmall className="size-4" aria-hidden />}
              value={textSize}
              min={85}
              max={130}
              step={5}
              valueText={`${Math.round(textSize)}%`}
              trailing={
                <span aria-hidden className="flex w-[26px] items-center justify-center">
                  <span
                    className="text-[13px] leading-[19px] font-medium text-foreground"
                    style={{ transform: `scale(${textSize / 100})` }}
                  >
                    Aa
                  </span>
                </span>
              }
              onChange={(next) => { setTextSize(next); emit({ textSize: next }); }}
            />
          </div>
        </div>
        <AnimatePresence>
          {detail && (
            <>
              <motion.div
                key="scrim"
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: motionTokens.duration.standard }}
                onClick={closeDetail}
                className="absolute inset-0 z-10 rounded-[30px] bg-[color-mix(in_oklab,var(--background)_55%,transparent)]"
              />
              <DetailShell
                key={detail}
                layoutId={`control-center-tile-${detail}`}
                title={detail === "focus" ? "Focus" : "Notifications"}
                icon={detail === "focus"
                  ? <FocusIcon className="size-5" aria-hidden />
                  : <Bell className="size-5" aria-hidden />}
                onClose={closeDetail}
              >
                {detail === "focus" ? (
                  <FocusDetail
                    modes={focusModes}
                    session={session}
                    formatTime={formatTime}
                    onStart={startSession}
                    onEnd={endSession}
                    onClose={closeDetail}
                  />
                ) : (
                  <ChannelsDetail
                    channels={channels}
                    values={channelValues}
                    master={master}
                    people={people}
                    onToggleMaster={() => { setMaster(!master); emit({ notifications: !master }); }}
                    onToggleChannel={(id) => {
                      const next = { ...channelValues, [id]: !channelValues[id] };
                      setChannelValues(next);
                      emit({ channels: next });
                    }}
                  />
                )}
              </DetailShell>
            </>
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
