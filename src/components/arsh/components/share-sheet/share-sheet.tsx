import { SquareArrowOutUpRight } from "lucide-react";
import { motion, useDragControls, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { PanelFace } from "./panel-face";
import { ACCENT_FILL, SentFace } from "./parts";
import type { ShareSheetProps } from "./types";
import { useShareSheet, type Face } from "./use-share-sheet";

export function ShareSheet(props: ShareSheetProps) {
  const {
    title, link, people, access, channels = [], label = "Share",
    align = "end", sheetOnPhones = true, className,
  } = props;
  const reduced = useReducedMotion() ?? false;
  const s = useShareSheet(props, reduced);
  const [sizes, setSizes] = useState<Record<Face, { w: number; h: number }>>({
    trigger: { w: 86, h: 32 }, panel: { w: 384, h: 442 }, sent: { w: 304, h: 196 },
  });
  const [phone, setPhone] = useState(false);
  const [rtl, setRtl] = useState(false);
  const faceRefs = useRef<Partial<Record<Face, HTMLDivElement | null>>>({});
  const dragControls = useDragControls();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 520px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    if (s.rootRef.current) setRtl(getComputedStyle(s.rootRef.current).direction === "rtl");
    return () => mq.removeEventListener("change", update);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const observers = (Object.keys(faceRefs.current) as Face[]).map((key) => {
      const el = faceRefs.current[key];
      if (!el) return null;
      const ro = new ResizeObserver(() => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        if (w > 0) setSizes((prev) =>
          Math.abs(prev[key].w - w) < 0.5 && Math.abs(prev[key].h - h) < 0.5
            ? prev : { ...prev, [key]: { w, h } });
      });
      ro.observe(el);
      return ro;
    });
    return () => observers.forEach((ro) => ro?.disconnect());
  }, []);

  const sheet = sheetOnPhones && phone && s.face !== "trigger";
  const shapeFace: Face = sheet ? "trigger" : s.face;
  const size = sizes[shapeFace];
  const triggerSize = sizes.trigger;
  const inlineOffset = align === "start" ? 0
    : align === "center" ? (triggerSize.w - size.w) / 2 : triggerSize.w - size.w;
  const shapeX = rtl ? triggerSize.w - size.w - inlineOffset : inlineOffset;
  const shapeY = (triggerSize.h - size.h) / 2;
  const spring = pickTransition(reduced, { type: "spring", stiffness: 330, damping: 33, mass: 1 });

  const panel = (
    <PanelFace
      title={title} link={link} people={people} access={access} channels={channels}
      accessValue={s.accessValue} accessOpen={s.accessOpen} picked={s.picked}
      channelStates={s.channelStates} copied={s.copied} sending={s.sending} error={s.error}
      warnPick={s.warnPick} flyingId={s.fly?.person.id ?? null} shakeKey={s.shakeKey}
      reduced={reduced} labels={s.labels} copyRef={s.copyRef}
      avatarRefs={s.avatarRefs} chipAvatarRefs={s.chipAvatarRefs}
      onClose={() => s.close(true)} onCopy={s.handleCopy}
      onToggleAccess={() => s.setAccessOpen((o) => !o)}
      onPickAccess={(value) => { s.setAccessValue(value); s.setAccessOpen(false); }}
      onChannel={s.handleChannel} onTogglePerson={s.togglePerson} onSend={s.handleSend}
    />
  );
  const sent = (
    <SentFace
      people={s.picked} heading={s.heading} sub={s.sentSub} labels={s.labels}
      doneRef={s.doneRef} onUndo={s.handleUndo} onDone={s.handleDone}
    />
  );

  const faceLayer = (key: Face, content: ReactNode) => (
    <motion.div
      key={key}
      ref={(el) => { faceRefs.current[key] = el; }}
      inert={shapeFace !== key}
      aria-hidden={shapeFace !== key}
      className="absolute"
      initial={false}
      animate={{
        opacity: shapeFace === key ? 1 : 0,
        filter: shapeFace === key ? "blur(0px)" : "blur(4px)",
        scale: shapeFace === key ? 1 : 0.96,
        visibility: shapeFace === key ? "inherit" : "hidden",
      }}
      transition={{
        duration: reduced ? 0.12 : 0.2,
        ease: motionTokens.ease.standard,
        visibility: { delay: shapeFace === key ? 0 : 0.2 },
      }}
      style={{ left: 0, top: 0, pointerEvents: shapeFace === key ? "auto" : "none" }}
    >
      {sheet && key !== "trigger"
        ? <div style={{ width: sizes[key].w, height: sizes[key].h }} />
        : content}
    </motion.div>
  );

  return (
    <div ref={s.rootRef} className={`relative inline-block font-sans ${className ?? ""}`}>
      <span aria-hidden="true" className="invisible flex h-8 items-center gap-2 px-3 text-[13px] font-medium">
        <SquareArrowOutUpRight size={16} strokeWidth={1.5} />
        {label}
      </span>
      <motion.div
        initial={false}
        animate={{
          width: size.w, height: size.h, x: shapeX, y: shapeY,
          borderRadius: shapeFace === "trigger" ? 13 : 24,
        }}
        transition={spring}
        className={`absolute overflow-hidden ${
          shapeFace === "trigger"
            ? ACCENT_FILL
            : "bg-surface shadow-[0_16px_36px_-10px_oklch(0_0_0/0.16),0_2px_6px_-2px_oklch(0_0_0/0.05)]"
        }`}
        style={{ left: 0, top: 0, zIndex: s.face === "trigger" ? undefined : 40 }}
      >
        {faceLayer("trigger", (
          <button
            ref={s.triggerRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={s.face !== "trigger"}
            onClick={() => s.setFace("panel")}
            className="flex h-8 cursor-pointer items-center gap-2 px-3 text-[13px] leading-[1.45] font-medium whitespace-nowrap [touch-action:manipulation] focus-visible:shadow-[var(--focus-ring)] focus-visible:outline-none"
          >
            <SquareArrowOutUpRight size={16} strokeWidth={1.5} aria-hidden="true" />
            <bdi>{label}</bdi>
          </button>
        ))}
        {faceLayer("panel", panel)}
        {faceLayer("sent", sent)}
      </motion.div>

      {sheet && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="fixed inset-0 z-40 bg-[oklch(0_0_0/0.35)]"
            onClick={() => s.close(false)}
          />
          <motion.div
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 500) s.close(false);
            }}
            initial={reduced ? { opacity: 0 } : { y: "110%" }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            transition={spring}
            className="fixed inset-x-2 bottom-2 z-50 overflow-hidden rounded-[24px] bg-surface shadow-[0_16px_36px_-10px_oklch(0_0_0/0.16),0_2px_6px_-2px_oklch(0_0_0/0.05)] [--share-sheet-width:100%]"
          >
            <div
              aria-hidden="true"
              className="flex cursor-grab justify-center pt-2 pb-1 [touch-action:none]"
              onPointerDown={(e) => dragControls.start(e)}
            >
              <span className="h-1 w-9 rounded-full bg-border-strong" />
            </div>
            {s.face === "panel" ? panel : <div className="flex justify-center">{sent}</div>}
          </motion.div>
        </>
      )}

      {s.fly && (
        <motion.img
          src={s.fly.person.avatar}
          alt=""
          aria-hidden="true"
          initial={{ x: s.fly.from.x, y: s.fly.from.y, scale: 1 }}
          animate={{ x: s.fly.to.x, y: s.fly.to.y, scale: 0.6 }}
          transition={{ duration: 0.38, ease: motionTokens.ease.standard }}
          className="pointer-events-none fixed z-[60] size-10 origin-top-left rounded-full object-cover"
          style={{ left: 0, top: 0 }}
        />
      )}
      <span key={s.announce.key} role="status" className="sr-only">{s.announce.text}</span>
    </div>
  );
}
