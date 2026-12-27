"use client";

import type { CSSProperties } from "react";

export function StreamgraphView(props: Record<string, any>) {
  const { activeKey, announce, categoryLabel, className, cn, colorOf, cursor, cursorSpring, data, directLabels, empty, emptyLabel, figure, format, height, hidden, index, label, labels, last, legend, motion, offset, onKeyDown, onPointerDown, onPointerMove, paths, picks, plot, reading, reduced, series, setHover, setLegendKey, stackOrder, styles, summary, tip, tipLeft, tipTop, toggle, visible } = props;
  return (<figure ref={figure} className={cn(styles.figure, className)} aria-label={label}>
    {legend && series.length > 1 && <div className={styles.legend} role="group" aria-label={`${label} layers`} onPointerLeave={() => setLegendKey(null)}>
      {series.map((line: any, at: any) => <button key={line.key} type="button" className={styles.toggle} aria-pressed={!hidden.includes(line.key)} data-active={activeKey === line.key || undefined} data-dim={(activeKey !== null && activeKey !== line.key) || undefined} onClick={() => toggle(line.key)}
        onPointerEnter={(event: any) => { if (event.pointerType === "mouse") setLegendKey(line.key); }} onFocus={(event: any) => { if (event.currentTarget.matches(":focus-visible")) setLegendKey(line.key); }} onBlur={() => setLegendKey(null)}
        style={{ "--series": colorOf(line, at) } as CSSProperties}>
        <span className={styles.swatch} aria-hidden="true" />
        <span className={styles.toggleLabel}>{line.label}</span>
      </button>)}
    </div>}
    <div className={styles.chart} data-active={index !== null || undefined} data-layer={activeKey ? true : undefined}>
      <div ref={plot} className={styles.plot} style={{ height }} role="group" tabIndex={empty ? -1 : 0} aria-roledescription="stream graph" aria-label={`${label}. Use left and right arrows to move through time, up and down to change layer.`}
        onPointerMove={onPointerMove} onPointerDown={onPointerDown} onPointerUp={(event: any) => { if (event.pointerType !== "mouse") setHover(null); }} onPointerCancel={() => setHover(null)} onPointerLeave={(event: any) => { if (event.pointerType === "mouse") setHover(null); }}
        onKeyDown={onKeyDown} onBlur={() => setHover(null)} onFocus={(event: any) => { if (event.currentTarget.matches(":focus-visible") && !empty) setHover((current: any) => current ?? { index: last, key: null, y: null }); }}>
        <svg className={styles.svg} width="100%" height={height} aria-hidden="true" focusable="false">
          {series.map((line: any, at: any) => <path key={line.key} ref={(node: any) => { if (node) paths.current.set(line.key, node); else paths.current.delete(line.key); }} className={styles.layer} data-active={activeKey === line.key || undefined} data-custom={line.color ? true : undefined} style={{ "--series": colorOf(line, at) } as CSSProperties} />)}
          <motion.line className={styles.crosshair} x1={0} x2={0} y1={0} y2={height} style={{ x: reduced ? cursor : cursorSpring }} />
          {directLabels && series.map((line: any) => <text key={line.key} ref={(node: any) => { if (node) labels.current.set(line.key, node); else labels.current.delete(line.key); }} className={styles.label} data-active={activeKey === line.key || undefined} data-custom={line.color ? true : undefined} data-hidden={hidden.includes(line.key) || undefined} data-dim={(activeKey !== null && activeKey !== line.key) || undefined} textAnchor="middle" dominantBaseline="central">{line.label}</text>)}
        </svg>
        <motion.div ref={tip} className={styles.tooltip} style={{ x: tipLeft, y: tipTop }} aria-hidden="true">
          <p className={styles.tipTitle}>{reading?.label ?? ""}</p>
          {stackOrder(series.length, offset).reverse().map((at: any) => series[at]!).filter((line: any) => !hidden.includes(line.key)).map((line: any) => <p key={line.key} className={styles.tipRow} data-active={activeKey === line.key || undefined} data-dim={(activeKey !== null && activeKey !== line.key) || undefined} style={{ "--series": colorOf(line, series.indexOf(line)) } as CSSProperties}>
            <span className={styles.tipSwatch} />
            <span className={styles.tipName}>{line.label}</span>
            <span className={styles.tipValue}>{reading ? format(reading.values[line.key] ?? 0, line) : ""}</span>
          </p>)}
        </motion.div>
        {(empty || visible.length === 0) && <p className={styles.message}>{empty ? emptyLabel : "Choose a layer to show"}</p>}
      </div>
      <div className={styles.axis} aria-hidden="true">
        {picks.map((at: any) => { const share = last > 0 ? at / last : .5; const item = data[at]!; return <span key={`${item.key}`} className={styles.axisLabel} style={{ left: `${share * 100}%`, translate: `${-share * 100}% 0` }}>{item.axisLabel}</span>; })}
      </div>
    </div>
    <p className={styles.srOnly} aria-live="polite" aria-atomic="true">{announce}</p>
    <p className={styles.srOnly}>{summary}</p>
    {!empty && <div className={styles.srOnly}><table>
      <caption>{label}</caption>
      <thead><tr><th scope="col">{categoryLabel}</th>{series.map((line: any) => <th key={line.key} scope="col">{line.label}</th>)}</tr></thead>
      <tbody>{data.map((item: any) => <tr key={item.key}><th scope="row">{item.label}</th>{series.map((line: any) => <td key={line.key}>{format(item.values[line.key] ?? 0, line)}</td>)}</tr>)}</tbody>
    </table></div>}
  </figure>);
}

