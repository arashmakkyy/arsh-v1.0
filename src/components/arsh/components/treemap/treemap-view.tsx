"use client";

import type { CSSProperties } from "react";

export function TreemapView(props: Record<string, any>) {
  const { AnimatePresence, STEPS, active, activeNode, blur, branchOf, center, className, cn, colorLabel, colored, describe, duration, ease, empty, emptyLabel, figure, focusTop, formatColor, formatValue, height, hi, hueOf, label, lo, motion, nodes, onKeyDown, onPointerMove, onTileClick, parentOf, percent, reduced, root, setActive, setPointer, shade, share, spring, stage, styles, tiles, tip, tipSpringX, tipSpringY, tipX, tipY, topOf, trail, zoomTo } = props;
  return (<figure ref={figure} className={cn(styles.figure, className)} aria-label={label}>
    <div className={styles.bar}>
      <nav className={styles.crumbs} aria-label={`${label} path`}>
        <ol className={styles.crumbList}>
          <AnimatePresence initial={false} mode="popLayout">
            {trail.map((node: any, index: any) => <motion.li key={node.id} className={styles.crumb} layout={reduced ? false : "position"} initial={{ opacity: 0, x: reduced ? 0 : -6, filter: reduced ? "none" : `blur(${blur.subtle}px)` }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={{ opacity: 0, x: reduced ? 0 : -6, transition: { duration: duration.instant, ease: [...ease.exit] } }} transition={{ ...spring.smooth }}>
              {index > 0 && <span className={styles.crumbSep} aria-hidden="true">/</span>}
              {index < trail.length - 1 ? <button type="button" className={styles.crumbButton} onClick={() => { zoomTo(node.id); setActive(null); }}>{node.label}</button> : <span className={styles.crumbCurrent} aria-current="location">{node.label}</span>}
            </motion.li>)}
          </AnimatePresence>
        </ol>
      </nav>
      <p className={styles.total}><AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={formatValue(center.value)} className={styles.totalValue} initial={{ opacity: 0, y: reduced ? 0 : 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -4 }} transition={{ duration: duration.standard, ease: [...ease.enter] }}>{formatValue(center.value)}</motion.span>
      </AnimatePresence></p>
    </div>
    <div ref={stage} className={styles.stage} style={{ height }} data-active={activeNode ? true : undefined} role="group" tabIndex={empty ? -1 : 0} aria-roledescription="treemap"
      aria-label={`${label}, ${center.label}. Arrow keys move between tiles, Enter zooms in, Escape zooms out.`}
      onKeyDown={onKeyDown} onBlur={() => setActive(null)} onPointerLeave={() => { setActive(null); setPointer(null); }}>
      {nodes.map((node: any) => { const top = topOf(node); return <div key={node.id} ref={(element: any) => { if (element) tiles.current.set(node.id, element); else tiles.current.delete(node.id); }} className={styles.tile}
        data-branch={node.children.length > 0 || undefined} data-active={active === node.id || undefined} data-lineage={focusTop?.id === node.id && active !== node.id || undefined} data-dim={focusTop !== null && top !== null && focusTop.id !== top.id || undefined}
        style={{ "--hue": hueOf(branchOf.get(node.id) ?? -1), "--fill": `color-mix(in oklab, ${hueOf(branchOf.get(node.id) ?? -1)} ${shade(node.color)}%, var(--surface))`, zIndex: node.depth } as CSSProperties}
        onPointerMove={(event: any) => { event.stopPropagation(); onPointerMove(event, node.id); }} onClick={(event: any) => { event.stopPropagation(); onTileClick(node); }}>
        <span className={styles.tileLabel}>{node.label}</span>
        <span className={styles.tileValue}>{formatValue(node.value)}</span>
      </div>; })}
      {empty && <p className={styles.message}>{emptyLabel}</p>}
      <motion.div ref={tip} className={styles.tooltip} style={{ x: reduced ? tipX : tipSpringX, y: reduced ? tipY : tipSpringY }} aria-hidden="true">
        {activeNode && <>
          <p className={styles.tipTitle}>{activeNode.path.slice(0, -1).join(" / ") || root.label}</p>
          <p className={styles.tipValue}><span className={styles.tipName}>{activeNode.label}</span><span className={styles.tipAmount}>{formatValue(activeNode.value)}</span></p>
          <p className={styles.tipNote}>{percent.format(share(activeNode, parentOf(activeNode)))} of {parentOf(activeNode).label}</p>
          {colored && activeNode.color !== null && <p className={styles.tipNote}>{colorLabel} {formatColor(activeNode.color)}</p>}
        </>}
      </motion.div>
    </div>
    {colored && <div className={styles.scale} aria-hidden="true">
      <span className={styles.scaleLabel}>{colorLabel}</span>
      <span className={styles.scaleEnd}>{formatColor(lo)}</span>
      <span className={styles.steps}>{Array.from({ length: STEPS }, (_: any, i: any) => <span key={i} className={styles.step} style={{ "--fill": `color-mix(in oklab, ${center.depth === 0 ? "var(--foreground)" : hueOf(branchOf.get(center.id) ?? -1)} ${Math.round(14 + (i / (STEPS - 1)) * 44)}%, var(--surface))` } as CSSProperties} />)}</span>
      <span className={styles.scaleEnd}>{formatColor(hi)}</span>
    </div>}
    <p className={styles.srOnly} aria-live="polite" aria-atomic="true">{activeNode ? describe(activeNode) : `${center.label}, ${formatValue(center.value)}`}</p>
    {!empty && <div className={styles.srOnly}><table>
      <caption>{label}</caption>
      <thead><tr><th scope="col">Path</th><th scope="col">Value</th><th scope="col">Share of parent</th>{colored && <th scope="col">{colorLabel}</th>}</tr></thead>
      <tbody>{nodes.map((node: any) => <tr key={node.id}><th scope="row">{node.path.join(" / ")}</th><td>{formatValue(node.value)}</td><td>{percent.format(share(node, parentOf(node)))}</td>{colored && <td>{node.color === null ? "" : formatColor(node.color)}</td>}</tr>)}</tbody>
    </table></div>}
  </figure>);
}

