"use client";

import { useId, useRef, useState, useSyncExternalStore } from "react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { Check, RotateCcw, X } from "lucide-react";
import { motionTokens } from "./motion";
import styles from "./card-stack.classes";
import { cn } from "./cn";
import { Control, EmptySlot, FLICK, VISIBLE, noop, reducedFade, resistY, unresistY, velocityOf } from "./card-stack-helpers";
import type { CardDecision, CardProps, Exit, Point, Return } from "./card-stack-helpers";
import { useCardStack1 } from "./card-stack-hook";

export type { CardDecision } from "./card-stack-helpers";

/**
 * A deck of cards reviewed one at a time: drag or flick the top card left or right, or use the buttons and arrow keys.
 * Use it for quick, one-by-one triage where each item deserves a moment of attention: shortlisting destinations, candidates, or design options.
 * Use a list or table when people need to compare items side by side.
 */
export interface CardStackProps<T> {
  items: T[];
  getKey: (item: T) => string;
  /** A short name for the card, used in its accessible label and announcements, such as "Lisbon". */
  getLabel: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  onDecide?: (item: T, decision: CardDecision) => void;
  onUndo?: (item: T, decision: CardDecision) => void;
  onReset?: () => void;
  /** Action names for each side, used on the buttons and the stamps that appear while dragging. */
  labels?: { left: string; right: string };
  /** Past tense of each action for announcements, such as "skipped" and "shortlisted". */
  outcomes?: { left: string; right: string };
  /** Accessible name for the stack. */
  label?: string;
  /** Shown once every card has been decided. Receives a function that brings all cards back. */
  renderEmpty?: (reset: () => void) => ReactNode;
  className?: string;
}

function StackCard({ id, depth, decision, returnFrom, interactive, zIndex, label, labels, lift, reduced, fling, onRelease, onThrown, onGone, children }: CardProps) {
  const { cardRef, drag, homing, keep, lower, opacity, pass, presence, rotate, scale, shade, tilt, x, y } = useCardStack1({ decision, depth, fling, id, interactive, lift, onGone, onThrown, reduced, returnFrom });

  function down(event: ReactPointerEvent<HTMLDivElement>) {
    if (!interactive || event.button !== 0 || !event.isPrimary) return;
    if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [role='button']")) return;
    x.stop(); y.stop();
    homing.current = false;
    // Grabbing the top half tips the card the way the hand moves; grabbing the bottom half tips it the other way.
    if (Math.abs(x.get()) < 2) {
      const rect = event.currentTarget.getBoundingClientRect();
      tilt.set(event.clientY < rect.top + rect.height / 2 ? 1 : -1);
    }
    drag.current = { ox: event.clientX - x.get(), oy: event.clientY - unresistY(y.get()), samples: [{ t: event.timeStamp, x: event.clientX, y: event.clientY }] };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.setAttribute("data-dragging", "");
  }
  function move(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || !interactive) return;
    x.set(event.clientX - state.ox);
    y.set(resistY(event.clientY - state.oy));
    state.samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY });
    if (state.samples.length > 12) state.samples.shift();
  }
  function up(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current;
    drag.current = null;
    event.currentTarget.removeAttribute("data-dragging");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!state || !interactive) return;
    const velocity = event.type === "pointercancel" ? { x: 0, y: 0 } : velocityOf(state.samples, event.timeStamp);
    if (onRelease(id, { x: x.get(), y: y.get() }, velocity, event.currentTarget.offsetWidth)) return;
    // Below the threshold the card springs home, keeping the release velocity so it settles instead of stopping dead.
    if (reduced) { x.jump(0); y.jump(0); return; }
    animate(x, 0, { ...motionTokens.spring.morph, velocity: velocity.x });
    animate(y, 0, { ...motionTokens.spring.morph, velocity: velocity.y });
  }

  const flying = decision !== null;
  return <motion.div className={styles.slot} style={{ zIndex, scale, y: lower, opacity: presence }} aria-hidden={interactive ? undefined : true} inert={!interactive}>
    <motion.div
      ref={cardRef}
      className={styles.card}
      style={{ x, y, rotate, opacity }}
      data-top={interactive ? "" : undefined}
      data-flying={flying ? "" : undefined}
      role={interactive ? "group" : undefined}
      aria-label={interactive ? label : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className={styles.face}>
        {children}
        <motion.span className={styles.shade} style={{ opacity: shade }} aria-hidden="true" />
      </div>
      <motion.span className={styles.stamp} data-side="right" style={{ opacity: keep }} aria-hidden="true"><Check size={16} strokeWidth={2} />{labels.right}</motion.span>
      <motion.span className={styles.stamp} data-side="left" style={{ opacity: pass }} aria-hidden="true"><X size={16} strokeWidth={2} />{labels.left}</motion.span>
    </motion.div>
  </motion.div>;
}

export function CardStack<T>({ items, getKey, getLabel, renderCard, onDecide, onUndo, onReset, labels = { left: "Pass", right: "Keep" }, outcomes, label = "Cards", renderEmpty, className }: CardStackProps<T>) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const reduced = !!useReducedMotion() && hydrated;
  const hintId = useId();
  const [position, setPosition] = useState(0);
  const [history, setHistory] = useState<{ key: string; decision: CardDecision }[]>([]);
  const [flying, setFlying] = useState<string[]>([]);
  const [returning, setReturning] = useState<Record<string, Return>>({});
  const [message, setMessage] = useState("");
  const lift = useMotionValue(0);
  // Where each thrown card left the screen, so undo and start over can bring it back from there. Only those handlers read it,
  // so it lives in a ref: recording an exit must not re-render the stack in the very frame the throw starts.
  const exits = useRef<Record<string, Exit>>({});
  const flings = useRef(new Map<string, Point>());
  const top = items[position];
  const remaining = Math.max(0, items.length - position);

  function decide(decision: CardDecision) {
    if (!top) return;
    const key = getKey(top);
    lift.set(0);
    setPosition(position + 1);
    setHistory([...history, { key, decision }]);
    setFlying(current => [...current, key]);
    setReturning({});
    const left = remaining - 1;
    setMessage(`${getLabel(top)}${outcomes ? ` ${outcomes[decision]}` : `: ${labels[decision]}`}. ${left ? `${left} left.` : "All cards reviewed."}`);
    onDecide?.(top, decision);
  }

  function undo() {
    const last = history[history.length - 1];
    const item = last && items.find(entry => getKey(entry) === last.key);
    if (!last || !item) return;
    const exit = exits.current[last.key];
    setPosition(position - 1);
    setHistory(history.slice(0, -1));
    setFlying(current => current.filter(key => key !== last.key));
    setReturning(exit ? { [last.key]: { ...exit, delay: 0 } } : {});
    setMessage(`${getLabel(item)} restored.`);
    onUndo?.(item, last.decision);
  }

  function reset() {
    if (!history.length) return;
    // The deck deals itself back: the card that will sit deepest returns first, the top card last.
    const count = Math.min(VISIBLE, items.length);
    const back: Record<string, Return> = {};
    items.slice(0, count).forEach((item, index) => {
      const key = getKey(item), exit = exits.current[key];
      if (exit && index < position) back[key] = { ...exit, delay: (count - 1 - index) * .06 };
    });
    setPosition(0);
    setHistory([]);
    setFlying([]);
    setReturning(back);
    setMessage("All cards are back in the stack.");
    onReset?.();
  }

  function release(key: string, offset: Point, velocity: Point, width: number) {
    const direction = Math.sign(offset.x);
    if (!direction || !top || getKey(top) !== key) return false;
    const flick = Math.abs(velocity.x) > FLICK && Math.sign(velocity.x) === direction && Math.abs(offset.x) > 12;
    const far = Math.abs(offset.x) > Math.min(width * .35, 140) && !(Math.sign(velocity.x) === -direction && Math.abs(velocity.x) > 300);
    if (!flick && !far) return false;
    flings.current.set(key, velocity);
    decide(direction > 0 ? "right" : "left");
    return true;
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); decide(event.key === "ArrowRight" ? "right" : "left"); }
    else if (event.key === "Backspace" || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z")) { event.preventDefault(); undo(); }
  }

  const decided = new Map(history.map(entry => [entry.key, entry.decision]));
  const windowKeys = new Set(items.slice(position, position + VISIBLE).map(getKey));
  const rendered = items.filter(item => windowKeys.has(getKey(item)) || flying.includes(getKey(item)));
  const empty = position >= items.length && flying.length === 0;

  return <div className={cn(styles.root, className)}>
    <div className={styles.stage} role="group" aria-roledescription="card stack" aria-label={label} aria-describedby={hintId} tabIndex={0} onKeyDown={key}>
      {rendered.map(item => {
        const id = getKey(item), index = items.indexOf(item), decision = decided.get(id) ?? null;
        const depth = decision ? 0 : index - position;
        return <StackCard
          key={id}
          id={id}
          depth={depth}
          decision={decision}
          returnFrom={returning[id]}
          interactive={!decision && depth === 0}
          zIndex={decision ? 20 + flying.indexOf(id) : VISIBLE - depth}
          label={`${getLabel(item)}, ${index + 1} of ${items.length}`}
          labels={labels}
          lift={lift}
          reduced={reduced}
          fling={cardKey => { const velocity = flings.current.get(cardKey); flings.current.delete(cardKey); return velocity; }}
          onRelease={release}
          onThrown={(cardKey, exit) => { exits.current[cardKey] = exit; }}
          onGone={cardKey => setFlying(current => current.filter(entry => entry !== cardKey))}
        >{renderCard(item)}</StackCard>;
      })}
      <AnimatePresence initial={false}>
        {empty && <motion.div key="empty" className={styles.empty} initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, filter: `blur(${motionTokens.blur.soft}px)` }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, transition: { duration: motionTokens.duration.instant } }} transition={reduced ? reducedFade : { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] }}>
          {renderEmpty ? <EmptySlot render={renderEmpty} onReset={reset} /> : <>
            <p className={styles.emptyTitle}>All cards reviewed</p>
            <button type="button" className={styles.control} onClick={reset}><RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" />Start over</button>
          </>}
        </motion.div>}
      </AnimatePresence>
    </div>
    <div className={styles.controls}>
      <Control onClick={() => decide("left")} disabled={!top} reduced={reduced}><X size={16} strokeWidth={1.75} aria-hidden="true" />{labels.left}</Control>
      <Control onClick={undo} disabled={!history.length} reduced={reduced} tone="quiet"><RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" /><span className={styles.controlLabel}>Undo</span></Control>
      <Control onClick={() => decide("right")} disabled={!top} reduced={reduced} tone="primary"><Check size={16} strokeWidth={1.75} aria-hidden="true" />{labels.right}</Control>
    </div>
    <p id={hintId} className={styles.srOnly}>Drag the top card, or use the left and right arrow keys to {labels.left.toLowerCase()} or {labels.right.toLowerCase()} it. Backspace undoes the last decision.</p>
    <p className={styles.srOnly} role="status" aria-live="polite">{message}</p>
  </div>;
}

export default CardStack;

