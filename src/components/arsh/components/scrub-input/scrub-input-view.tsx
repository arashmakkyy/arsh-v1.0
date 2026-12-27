"use client";

export function ScrubInputView(props: Record<string, any>) {
  const { AnimatePresence, ariaLabel, className, cn, createPortal, current, cursorX, cursorY, cycleUnit, disabled, duration, ease, fill, handleRef, hydrated, id, inputRef, invalid, label, labelIsText, lean, max, min, motion, multiplier, onHandleClick, onHandleDoubleClick, onHandleDown, onHandleMove, onHandleUp, onInputBlur, onInputFocus, onInputKeyDown, reduced, rest, scrubbing, setDraft, shellOrigin, shellRef, shellScale, showTrack, size, spring, styles, text, unit, unitList, valueText } = props;
  return (<div className={cn(styles.root, className)} data-size={size} data-disabled={disabled ? "" : undefined}
    data-scrubbing={scrubbing ? "" : undefined} data-invalid={invalid ? "" : undefined}>
    <motion.div ref={shellRef} className={styles.shell} aria-hidden="true" style={{ scaleX: shellScale, originX: shellOrigin }}>
      {showTrack && <motion.span className={styles.fill} style={{ scaleX: fill }} />}
    </motion.div>
    <label ref={handleRef} htmlFor={id} className={styles.handle} data-text={labelIsText ? "" : undefined}
      onPointerDown={onHandleDown} onPointerMove={onHandleMove} onPointerUp={onHandleUp} onPointerCancel={onHandleUp}
      onClick={onHandleClick} onDoubleClick={onHandleDoubleClick}>
      {label}
    </label>
    <motion.div className={styles.body} style={{ x: lean }}>
      <input
        {...rest}
        ref={inputRef}
        id={id}
        className={styles.input}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        role="spinbutton"
        aria-label={ariaLabel}
        aria-valuenow={current}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-valuetext={valueText}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        value={text}
        onChange={(event: any) => setDraft(event.target.value)}
        onFocus={onInputFocus}
        onBlur={onInputBlur}
        onKeyDown={onInputKeyDown}
      />
      {unit && (unitList.length > 1
        ? <button type="button" className={styles.unit} data-cycle="" disabled={disabled} onClick={cycleUnit} aria-label={`Unit: ${unit}. Change unit`}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={unit} className={styles.unitText}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(2px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, filter: "blur(2px)", transition: { duration: duration.instant } }}
                transition={reduced ? { duration: duration.instant } : spring.snappy}>{unit}</motion.span>
            </AnimatePresence>
          </button>
        : <span className={styles.unit} aria-hidden="true">{unit}</span>)}
    </motion.div>
    <AnimatePresence>
      {multiplier && !scrubbing?.locked && <motion.span key="tag" className={styles.tag} aria-hidden="true"
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, transition: { duration: duration.instant } }} transition={reduced ? { duration: duration.instant } : spring.snappy}>
        {multiplier}
      </motion.span>}
    </AnimatePresence>
    {hydrated && scrubbing?.locked && createPortal(
      <motion.div className={styles.cursor} style={{ x: cursorX, y: cursorY }} aria-hidden="true"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: duration.instant, ease: [...ease.standard] }}>
        <svg width="26" height="16" viewBox="0 0 26 16" className={styles.cursorGlyph}>
          <path d="M1.5 8 L7.5 2.5 V6 H18.5 V2.5 L24.5 8 L18.5 13.5 V10 H7.5 V13.5 Z" />
        </svg>
        <AnimatePresence>
          {multiplier && <motion.span key="multiplier" className={styles.multiplier}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .9, y: -2 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: duration.instant } }} transition={reduced ? { duration: duration.instant } : spring.snappy}>
            {multiplier}
          </motion.span>}
        </AnimatePresence>
      </motion.div>, document.body)}
  </div>);
}
