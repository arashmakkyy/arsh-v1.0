"use client";

import type { MotionStyle } from "motion/react";

export function ElasticSliderView(props: Record<string, any>) {
  const { AnimatePresence, bubble, bubbleAt, bubbleEnter, bubbleIn, bubbleOut, bubbleRest, bubbleX, className, clipPath, cn, current, disabled, dragging, duration, emit, endIcon, endShift, label, labelId, labelled, latest, markList, max, min, motion, motionTokens, name, onKeyDown, onPointerDown, onPointerEnd, onPointerMove, onValueCommit, originX, over, pct, pulse, reduced, rotate, scaleX, scaleY, setKeyed, showValue, spring, startIcon, startShift, styles, text, thumbRef, thumbX, tickRefs, trackRef } = props;
  return (<div className={cn(styles.root, className)} data-disabled={disabled || undefined} data-dragging={dragging || undefined} data-tag={bubble || undefined} data-marks={labelled.length > 0 || undefined}>
    <div className={styles.header}>
      <span id={labelId} className={styles.label}>{label}</span>
      {showValue && <span className={styles.readout} aria-hidden="true">{text}</span>}
    </div>
    <div className={styles.body}>
      {startIcon && <motion.span className={styles.start} style={{ x: startShift }} aria-hidden="true">{startIcon}</motion.span>}
      <div className={styles.control} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd} onMouseDown={(event: any) => event.preventDefault()}>
        <div ref={trackRef} className={styles.rail}>
          <motion.div className={styles.track} style={{ scaleX, scaleY, originX }}>
            <motion.div className={styles.fill} style={{ clipPath }} />
          </motion.div>
          {markList.filter((mark: any) => mark.value > min && mark.value < max).map((mark: any) => <span key={mark.value} ref={(node: any) => { if (node) tickRefs.current.set(mark.value, node); else tickRefs.current.delete(mark.value); }} className={styles.tick} data-on={mark.value <= current || undefined} style={{ left: `${pct(mark.value)}%` }} />)}
        </div>
        <div className={styles.thumbs}>
          <motion.div className={styles.layer} style={{ x: bubbleX }}>
            <motion.span className={styles.bubbleAnchor} style={{ x: over, "--at": bubbleAt } as MotionStyle}>
              <AnimatePresence>{bubble && <motion.span key="bubble" className={styles.bubble} aria-hidden="true" style={{ rotate }} initial={reduced ? { opacity: 0 } : bubbleIn} animate={bubbleRest} exit={reduced ? { opacity: 0, transition: { duration: duration.instant } } : bubbleOut} transition={reduced ? { duration: motionTokens.duration.fast } : bubbleEnter}>{text}</motion.span>}</AnimatePresence>
            </motion.span>
          </motion.div>
          <motion.div className={styles.layer} style={{ x: thumbX }}>
            <motion.div className={styles.shift} style={{ x: over }}>
              <motion.div ref={thumbRef} role="slider" data-thumb="" className={styles.thumb} tabIndex={disabled ? -1 : 0} aria-labelledby={labelId} aria-valuemin={min} aria-valuemax={max} aria-valuenow={current} aria-valuetext={text} aria-orientation="horizontal" aria-disabled={disabled || undefined}
                initial={false} animate={{ scale: dragging ? 1.28 : 1 }} transition={reduced ? { duration: 0 } : spring.snappy} onKeyDown={onKeyDown} onBlur={() => setKeyed(false)} />
            </motion.div>
          </motion.div>
        </div>
      </div>
      {endIcon && <motion.span className={styles.end} style={{ x: endShift }} aria-hidden="true">{endIcon}</motion.span>}
      {labelled.length > 0 && <div className={styles.marks} aria-hidden="true">
        {labelled.map((mark: any) => <span key={mark.value} className={styles.markLabel} data-on={mark.value === current || undefined} data-edge={mark.value === min ? "start" : mark.value === max ? "end" : undefined} style={{ left: `${pct(mark.value)}%` }}
          onClick={() => { if (disabled || mark.value === latest.current) return; emit(mark.value); pulse(mark.value, false); onValueCommit?.(mark.value); }}>{mark.label}</span>)}
      </div>}
    </div>
    {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
  </div>);
}

