"use client";

export function BrushChartView(props: Record<string, any>) {
  const { DAY, TOP, announce, area, band, change, className, cn, cx, cy, detail, drag, empty, emptyLabel, end, eventAt, events, figure, first, format, formatDate, formatTick, formatValue, inWindow, index, label, labelled, lastT, line, lowerBound, motion, nearest, onHandleKey, onPlotKey, onPlotMove, onStripDown, onStripMove, onStripUp, overview, overviewHeight, plot, plotH, points, reading, reduced, reset, reveal, setActive, setHoverEvent, shortDate, shownEvent, smooth, start, strip, styles, summary, ticks, tip, tipOn, tipSpringX, tipSpringY, tipX, tipY, to, trend, uid, width, windowText, wx0, wx1, x, xTicks, y } = props;
  return (<figure ref={figure} className={cn(styles.figure, className)} aria-label={label}>
    <div className={styles.chart} data-active={tipOn || undefined}>
      <div ref={plot} className={styles.plot} style={{ height: plotH }} role="group" tabIndex={empty ? -1 : 0} aria-roledescription="chart" aria-label={`${label}, ${windowText}. Use left and right arrows to read values.`}
        onPointerMove={onPlotMove} onPointerDown={(event: any) => { if (event.pointerType !== "mouse") { event.currentTarget.setPointerCapture?.(event.pointerId); setActive(nearest(event.clientX)); } }}
        onPointerUp={(event: any) => { if (event.pointerType !== "mouse") setActive(null); }} onPointerCancel={() => setActive(null)} onPointerLeave={(event: any) => { if (event.pointerType === "mouse") setActive(null); }}
        onKeyDown={onPlotKey} onBlur={() => setActive(null)} onDoubleClick={reset} onFocus={(event: any) => { if (event.currentTarget.matches(":focus-visible") && !empty) setActive((current: any) => current ?? to - 1); }}>
        <svg className={styles.svg} width="100%" height={plotH} aria-hidden="true" focusable="false">
          <defs><clipPath id={`${uid}-plot`}><rect x={0} y={-8} width={Math.max(0, width * (reduced ? 1 : reveal))} height={plotH + 16} /></clipPath></defs>
          {ticks.slice(1).map((value: any) => <line key={value} className={styles.grid} x1={0} x2="100%" y1={Math.round(y(value)) + .5} y2={Math.round(y(value)) + .5} />)}
          <line className={styles.baseline} x1={0} x2="100%" y1={plotH - .5} y2={plotH - .5} />
          {inWindow.map((event: any) => <line key={event.t} className={styles.eventRule} x1={Math.round(x(event.t)) + .5} x2={Math.round(x(event.t)) + .5} y1={TOP - 10} y2={plotH} data-active={shownEvent?.t === event.t || eventAt?.t === event.t || undefined} />)}
          <g clipPath={`url(#${uid}-plot)`}>
            <path className={styles.band} d={band} style={{ opacity: 1 - detail }} />
            <path className={styles.area} d={area} style={{ opacity: detail }} />
            <path className={styles.trend} d={trend} style={{ opacity: 1 - detail }} />
            <path className={styles.line} d={line} style={{ opacity: detail }} />
          </g>
          <line className={styles.crosshair} x1={Math.round(cx) + .5} x2={Math.round(cx) + .5} y1={TOP - 10} y2={plotH} />
          <circle className={styles.dot} cx={cx} cy={cy} r={4} />
        </svg>
        {inWindow.map((event: any) => { const px = x(event.t), i = events.indexOf(event); return <span key={event.t} className={styles.event} style={{ left: px }} data-labelled={labelled.has(event.t) || undefined} data-flip={labelled.get(event.t) || undefined} data-active={shownEvent?.t === event.t || eventAt?.t === event.t || undefined} aria-hidden="true"
          onPointerEnter={() => setHoverEvent(i)} onPointerLeave={() => setHoverEvent(null)} onPointerDown={(event: any) => event.stopPropagation()}>
          <span className={styles.eventDot} />
          <span className={styles.eventLabel}>{event.label}</span>
        </span>; })}
        <motion.div ref={tip} className={styles.tooltip} style={{ x: reduced ? tipX : tipSpringX, y: reduced ? tipY : tipSpringY }} aria-hidden="true">
          {shownEvent ? <>
            <p className={styles.tipTitle}>{formatDate(new Date(shownEvent.t))}</p>
            <p className={styles.tipValue}>{shownEvent.label}</p>
            {shownEvent.description && <p className={styles.tipNote}>{shownEvent.description}</p>}
          </> : reading ? <>
            <p className={styles.tipTitle}>{formatDate(new Date(reading.t))}</p>
            <p className={styles.tipValue}>{format(reading.value)}</p>
            {detail < 1 && index !== null && <p className={styles.tipNote}>{`${formatValue(Math.round(smooth[index]!.value))} seven day average`}</p>}
            {change !== null && <p className={styles.tipNote}>{`${change >= 0 ? "+" : "\u2212"}${Math.abs(change * 100).toFixed(1)}% vs a week earlier`}</p>}
            {eventAt && <p className={styles.tipEvent}><span className={styles.tipEventDot} />{eventAt.label}</p>}
          </> : null}
        </motion.div>
        {empty && <p className={styles.message}>{emptyLabel}</p>}
      </div>
      <div className={styles.gutter} aria-hidden="true">
        {ticks.map((value: any) => <span key={value} className={styles.tick} style={{ top: y(value) }}>{formatTick(value)}</span>)}
      </div>
      <div className={styles.axis} aria-hidden="true">
        {xTicks.map((tick: any) => { const px = x(tick.t); return <span key={tick.t} className={styles.axisLabel} style={{ left: px, translate: `${px < 24 ? 0 : px > width - 24 ? -100 : -50}% 0` }}>{tick.label}</span>; })}
      </div>
      <div ref={strip} className={styles.strip} style={{ height: overviewHeight }} onPointerDown={onStripDown} onPointerMove={onStripMove} onPointerUp={onStripUp} onPointerCancel={() => { drag.current = null; }} onDoubleClick={reset}>
        <svg className={styles.svg} width="100%" height={overviewHeight} aria-hidden="true" focusable="false">
          <defs><clipPath id={`${uid}-window`}><rect x={wx0} y={-2} width={Math.max(0, wx1 - wx0)} height={overviewHeight + 4} /></clipPath></defs>
          <path className={styles.overviewArea} d={overview.area} />
          <path className={styles.overviewLine} d={overview.line} />
          <g clipPath={`url(#${uid}-window)`}><path className={styles.overviewAreaIn} d={overview.area} /><path className={styles.overviewLineIn} d={overview.line} /></g>
          {overview.marks.map((mark: any) => <circle key={mark.t} className={styles.overviewEvent} cx={mark.x} cy={mark.y} r={2.5} />)}
        </svg>
        {!empty && <>
          <div className={styles.shade} data-edge="start" style={{ left: 0, width: Math.max(0, wx0) }} />
          <div className={styles.shade} data-edge="end" style={{ left: wx1, right: 0 }} />
          <div className={styles.window} style={{ left: wx0, width: Math.max(0, wx1 - wx0) }} role="slider" tabIndex={0} aria-label={`${label} window`} aria-roledescription="range window" aria-valuemin={first} aria-valuemax={lastT} aria-valuenow={Math.round(start)} aria-valuetext={windowText} onKeyDown={(event: any) => onHandleKey(event, "window")} />
          <div className={styles.handle} style={{ left: wx0 }} role="slider" tabIndex={0} aria-label="Window start" aria-valuemin={first} aria-valuemax={Math.round(end)} aria-valuenow={Math.round(start)} aria-valuetext={shortDate.format(start)} onKeyDown={(event: any) => onHandleKey(event, "start")}><span className={styles.grip} /></div>
          <div className={styles.handle} style={{ left: wx1 }} role="slider" tabIndex={0} aria-label="Window end" aria-valuemin={Math.round(start)} aria-valuemax={lastT} aria-valuenow={Math.round(end)} aria-valuetext={shortDate.format(end)} onKeyDown={(event: any) => onHandleKey(event, "end")}><span className={styles.grip} /></div>
        </>}
      </div>
    </div>
    <p className={styles.srOnly} aria-live="polite" aria-atomic="true">{announce}</p>
    <p className={styles.srOnly}>{summary}</p>
    {!empty && <div className={styles.srOnly}><table>
      <caption>{`${label}, ${windowText}`}</caption>
      <thead><tr><th scope="col">Date</th><th scope="col">{label}</th><th scope="col">Event</th></tr></thead>
      <tbody>{points.slice(lowerBound(points, start), lowerBound(points, end + 1)).map((point: any) => { const event = events.find((item: any) => Math.abs(item.t - point.t) < DAY / 2); return <tr key={point.t}><th scope="row">{shortDate.format(point.t)}</th><td>{format(point.value)}</td><td>{event ? `${event.label}${event.description ? `. ${event.description}` : ""}` : ""}</td></tr>; })}</tbody>
    </table></div>}
  </figure>);
}
