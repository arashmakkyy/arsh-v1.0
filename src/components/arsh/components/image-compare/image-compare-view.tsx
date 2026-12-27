"use client";

export function ImageCompareView(props: Record<string, any>) {
  const { ChevronLeft, ChevronRight, after, afterAcross, afterChip, afterDown, afterShare, aspectRatio, before, beforeChip, beforeOpacity, capsule, className, clipPath, cn, commit, dragging, handleRef, handleX, handleY, label, labels, latest, motion, onKeyDown, onPointerDown, onPointerEnd, onPointerMove, orientation, pivotX, pivotY, pressedHandle, quiet, reduced, rootRef, setQuiet, spring, styles, theta } = props;
  return (<div ref={rootRef} className={cn(styles.root, className)} data-orientation={orientation} data-dragging={dragging || undefined} data-frame-keep="" style={{ aspectRatio }}
    onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd} onMouseDown={(event: any) => event.preventDefault()} onDragStart={(event: any) => event.preventDefault()}
    // Pointer capture sends the double-click to the frame, so it checks where the presses began.
    onDoubleClick={() => { if (pressedHandle.current && latest.current !== 50) commit(50); }}>
    <div className={styles.layer}>{after}</div>
    <motion.div className={styles.layer} style={{ clipPath }}>{before}</motion.div>
    {labels && <>
      <motion.span ref={beforeChip} className={styles.chip} style={{ opacity: beforeOpacity }} aria-hidden="true">{labels[0]}</motion.span>
      <motion.span ref={afterChip} className={styles.chip} data-place="end" style={{ opacity: afterAcross }} aria-hidden="true">{labels[1]}</motion.span>
      <motion.span className={styles.chip} data-place="bottom" style={{ opacity: afterDown }} aria-hidden="true">{labels[1]}</motion.span>
    </>}
    <motion.div className={styles.pivot} style={{ x: pivotX, y: pivotY }}>
      <motion.span className={styles.rotor} style={{ rotate: theta }}><span className={styles.line} /></motion.span>
      <motion.span className={styles.handleSlot} style={{ x: handleX, y: handleY }}>
        <motion.div ref={handleRef} data-handle="" data-quiet={quiet || undefined} className={styles.handle} role="slider" tabIndex={0} aria-label={label} aria-orientation={orientation}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={afterShare} aria-valuetext={`${afterShare}% after`}
          initial={false} animate={capsule} transition={reduced ? { duration: 0 } : spring.morph} onKeyDown={onKeyDown} onBlur={() => setQuiet(false)}>
          <motion.span className={styles.chevrons} style={{ rotate: theta }} aria-hidden="true">
            <motion.span className={styles.chevron} initial={false} animate={{ x: dragging ? -4 : 0 }} transition={reduced ? { duration: 0 } : spring.morph}><ChevronLeft size={16} strokeWidth={1.75} /></motion.span>
            <motion.span className={styles.chevron} initial={false} animate={{ x: dragging ? 4 : 0 }} transition={reduced ? { duration: 0 } : spring.morph}><ChevronRight size={16} strokeWidth={1.75} /></motion.span>
          </motion.span>
        </motion.div>
      </motion.span>
    </motion.div>
  </div>);
}
