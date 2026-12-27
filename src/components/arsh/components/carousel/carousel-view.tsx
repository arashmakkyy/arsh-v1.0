"use client";

export function CarouselView(props: Record<string, any>) {
  const { AnimatePresence, ChevronLeft, ChevronRight, Dot, Pause, Play, Slide, announcement, canRotate, className, cn, count, dragging, drains, finish, iconEnter, iconIn, iconOut, iconRest, id, index, isValidElement, label, last, motion, motionTokens, onKeyDown, onPointerDown, onPointerMove, playRef, playing, progress, reduced, rootRef, rootStyle, select, setFocusPaused, setHovered, slideLabel, slides, styles, swallowClick, tabRefs, target, toggleRotation, trackRef, viewportRef, x } = props;
  return (<section ref={rootRef} className={cn(styles.root, className)} style={rootStyle} aria-roledescription="carousel" aria-label={label} onKeyDown={onKeyDown}
    onFocus={(event: any) => setFocusPaused(event.target !== playRef.current && event.target.matches(":focus-visible"))}
    onBlur={(event: any) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocusPaused(false); }}>
    <div ref={viewportRef} className={styles.viewport} role="group" aria-label="Slides" tabIndex={0} data-dragging={dragging || undefined}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={(event: any) => finish(event, false)} onPointerCancel={(event: any) => finish(event, true)}
      onPointerEnter={(event: any) => { if (event.pointerType === "mouse") setHovered(true); }} onPointerLeave={() => setHovered(false)}
      onClickCapture={(event: any) => { if (swallowClick.current) { event.preventDefault(); event.stopPropagation(); swallowClick.current = false; } }}
      onDragStart={(event: any) => event.preventDefault()}>
      <motion.div ref={trackRef} className={styles.track} style={{ x }}>
        {slides.map((slide: any, i: any) => <Slide key={isValidElement(slide) && slide.key != null ? slide.key : i} id={`${id}-slide-${i}`} index={i} progress={progress} active={i === index} label={slideLabel(i, count)}>{slide}</Slide>)}
      </motion.div>
    </div>
    {count > 1 && <div className={styles.controls}>
      {canRotate && <button ref={playRef} type="button" className={styles.control} aria-label={playing ? "Pause slide rotation" : "Start slide rotation"} onClick={toggleRotation}>
        <span className={styles.iconSlot}><AnimatePresence initial={false}>
          <motion.span key={playing ? "pause" : "play"} className={styles.icon} initial={reduced ? { opacity: 0 } : iconIn} animate={iconRest} exit={reduced ? { opacity: 0, transition: { duration: motionTokens.duration.instant } } : iconOut} transition={reduced ? { duration: motionTokens.duration.instant } : iconEnter}>
            {playing ? <Pause size={15} strokeWidth={1.75} fill="currentColor" aria-hidden="true" /> : <Play size={15} strokeWidth={1.75} fill="currentColor" aria-hidden="true" />}
          </motion.span>
        </AnimatePresence></span>
      </button>}
      <div className={styles.tabs} role="tablist" aria-label="Choose a slide">
        {slides.map((_: any, i: any) => <Dot key={i} index={i} last={last} progress={progress} drain={drains[i]!} selected={i === index} label={slideLabel(i, count)} controls={`${id}-slide-${i}`}
          tabRef={(node: any) => { tabRefs.current[i] = node; }} onSelect={() => select(i)} />)}
      </div>
      <div className={styles.arrows}>
        <button type="button" className={styles.control} aria-label="Previous slide" aria-disabled={index === 0} onClick={() => { if (target.current > 0) select(target.current - 1); }}><ChevronLeft size={18} strokeWidth={1.75} aria-hidden="true" /></button>
        <button type="button" className={styles.control} aria-label="Next slide" aria-disabled={index === last} onClick={() => { if (target.current < last) select(target.current + 1); }}><ChevronRight size={18} strokeWidth={1.75} aria-hidden="true" /></button>
      </div>
    </div>}
    <span className={styles.visuallyHidden} aria-live="polite" aria-atomic="true">{announcement}</span>
  </section>);
}
