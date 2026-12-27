"use client";

export function SignaturePadView(props: Record<string, any>) {
  const { AnimatePresence, COLORS, Check, Choice, Download, Eraser, INK, IconButton, PAD_HEIGHT, PAD_WIDTH, Play, Redo2, SIZES, Square, Undo2, WIDTHS, X, blur, className, clear, cn, color, drawing, duration, ease, empty, hint, hintHidden, history, inkRef, label, liveRef, motion, nib, nibColor, onKeyDown, onPointerDown, onPointerMove, onPointerUp, padRef, redo, reduced, replaying, save, saved, setColor, setStatus, setWidth, showHint, signer, status, strokePath, strokes, styles, t, toggleReplay, uid, undo, visible, width, wiping } = props;
  return (<div className={cn(styles.root, className)} data-ink={color}>
    <div ref={padRef} className={styles.pad} tabIndex={0} role="img" aria-roledescription="signature pad"
      aria-label={`${label}. ${empty ? "Empty." : `${strokes.length} ${strokes.length === 1 ? "stroke" : "strokes"}.`} Draw with a pointer, pen, or finger.`}
      aria-describedby={`${uid}-keys`} data-drawing={drawing ? "" : undefined}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onKeyDown={onKeyDown}>
      <div className={styles.guide} aria-hidden="true">
        <X className={styles.mark} size={14} strokeWidth={1.75} />
        <span className={styles.baseline} />
        {signer && <span className={styles.signer}>{signer}</span>}
        <AnimatePresence initial={false}>
          {showHint && <motion.span key="hint" className={styles.hint} initial={hintHidden} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ ...hintHidden, transition: { duration: duration.fast, ease: [...ease.standard] } }}
            transition={reduced ? { duration: duration.instant } : { duration: duration.standard, ease: [...ease.enter] }}>{hint}</motion.span>}
        </AnimatePresence>
      </div>
      <div ref={inkRef} className={styles.ink}>
        <svg viewBox={`0 0 ${PAD_WIDTH} ${PAD_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          <AnimatePresence initial={false}>
            {visible.map(({ stroke, d }: any) => <motion.path key={stroke.id} className={styles.stroke} data-color={stroke.color}
              d={d ?? strokePath(stroke)} initial={history.fresh === stroke.id ? false : { opacity: 0 }} animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: wiping ? 0 : duration.standard, ease: [...ease.standard] } }}
              transition={{ duration: duration.standard, ease: [...ease.standard] }} />)}
          </AnimatePresence>
          <path ref={liveRef} className={styles.stroke} data-color={color} />
          {nib && <circle className={styles.nib} data-color={nibColor} cx={nib.x} cy={nib.y} r={WIDTHS[width].size * .9} />}
        </svg>
      </div>
      {wiping && <motion.span className={styles.sweep} aria-hidden="true" initial={{ x: "0%", opacity: 0 }} animate={{ x: "100%", opacity: [0, 1, 1, 0] }}
        transition={{ duration: .56, ease: [...ease.inOut], opacity: { duration: .56, times: [0, .12, .85, 1] } }} />}
    </div>

    <div className={styles.toolbar}>
      <div className={styles.group}>
        <Choice label="Ink color" options={COLORS} value={color} onChange={(next: any) => { setColor(next); setStatus(`${INK[next].label} selected`); }} layoutId={`${uid}-color`} reduced={reduced}
          render={(option: any) => <span className={styles.swatch} data-color={option} />} name={(option: any) => INK[option].label} />
        <span className={styles.divider} aria-hidden="true" />
        <Choice label="Stroke width" options={SIZES} value={width} onChange={(next: any) => { setWidth(next); setStatus(`${WIDTHS[next].label} nib selected`); }} layoutId={`${uid}-width`} reduced={reduced}
          render={(option: any) => <span className={styles.weight} style={{ width: WIDTHS[option].size + 2, height: WIDTHS[option].size + 2 }} />} name={(option: any) => WIDTHS[option].label} />
      </div>
      <div className={styles.group}>
        <IconButton label="Undo" onClick={undo} disabled={!history.past.length || wiping}><Undo2 size={18} strokeWidth={1.75} aria-hidden="true" /></IconButton>
        <IconButton label="Redo" onClick={redo} disabled={!history.future.length || wiping}><Redo2 size={18} strokeWidth={1.75} aria-hidden="true" /></IconButton>
        <IconButton label={replaying ? "Stop replay" : "Replay signature"} onClick={toggleReplay} disabled={empty || wiping} pressed={replaying}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={replaying ? "stop" : "play"} className={styles.swap} initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .6 }} transition={t}>
              {replaying ? <Square size={15} strokeWidth={1.75} aria-hidden="true" /> : <Play size={17} strokeWidth={1.75} aria-hidden="true" />}
            </motion.span>
          </AnimatePresence>
        </IconButton>
        <IconButton label="Clear signature" onClick={clear} disabled={empty || wiping}><Eraser size={18} strokeWidth={1.75} aria-hidden="true" /></IconButton>
      </div>
    </div>

    <div className={styles.exports}>
      <span className={styles.exportLabel}>Save as</span>
      {(["png", "svg"] as const).map((kind: any) => <button key={kind} type="button" className={styles.export} onClick={() => save(kind)} disabled={empty}
        aria-label={`Download ${kind.toUpperCase()}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={saved === kind ? "done" : saved === "failed" ? "failed" : "idle"} className={styles.exportContent}
            initial={{ opacity: 0, y: reduced ? 0 : 4, filter: reduced ? "blur(0px)" : `blur(${blur.subtle}px)` }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: reduced ? 0 : -4, transition: { duration: duration.instant } }} transition={reduced ? { duration: duration.instant } : { duration: duration.fast, ease: [...ease.enter] }}>
            {saved === kind ? <><Check size={15} strokeWidth={1.75} aria-hidden="true" />Saved</> : <><Download size={15} strokeWidth={1.75} aria-hidden="true" />{kind.toUpperCase()}</>}
          </motion.span>
        </AnimatePresence>
      </button>)}
    </div>
    <p id={`${uid}-keys`} className={styles.srOnly}>Press Control or Command Z to undo, add Shift to redo, and Delete to clear.</p>
    <p className={styles.srOnly} role="status" aria-live="polite">{status}</p>
  </div>);
}
