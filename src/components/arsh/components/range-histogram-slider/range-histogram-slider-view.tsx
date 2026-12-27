"use client";

export function RangeHistogramSliderView(props: Record<string, any>) {
  const { Thumb, bars, className, clipPath, cn, disabled, dragging, formatValue, highOf, label, labelId, lastActive, lowOf, motion, name, names, onKeyDown, onPointerDown, onPointerEnd, onPointerMove, reduced, styles, thumbs, thumbsRef, trackRef, values } = props;
  return (<div className={cn(styles.root, className)} data-disabled={disabled || undefined} data-dragging={dragging !== null || undefined}>
    <div className={styles.header}>
      <span id={labelId} className={styles.label}>{label}</span>
      <span className={styles.readout} aria-hidden="true">{formatValue(values[0])}<span className={styles.dash}>–</span>{formatValue(values[1])}</span>
    </div>
    <div className={styles.control} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onLostPointerCapture={onPointerEnd} onMouseDown={(event: any) => event.preventDefault()}>
      <div className={styles.chart} aria-hidden="true">
        <div className={styles.bars}>{bars}</div>
        <motion.div className={cn(styles.bars, styles.lit)} style={{ clipPath }}>{bars}</motion.div>
      </div>
      <div className={styles.row}>
        <div ref={trackRef} className={styles.track}><motion.div className={styles.fill} style={{ clipPath }} /></div>
        <div ref={thumbsRef} className={styles.thumbs}>
          {values.map((item: any, index: any) => <Thumb key={index} index={index} shown={thumbs[index]!.shown} value={item} text={formatValue(item)} low={lowOf(index, values)} high={highOf(index, values)} label={names[index]!}
            active={lastActive === index} lifted={dragging === index} disabled={disabled} reduced={reduced} onKeyDown={(event: any) => onKeyDown(index, event)} />)}
        </div>
      </div>
    </div>
    {name && values.map((item: any, index: any) => <input key={index} type="hidden" name={name} value={item} disabled={disabled} />)}
  </div>);
}
