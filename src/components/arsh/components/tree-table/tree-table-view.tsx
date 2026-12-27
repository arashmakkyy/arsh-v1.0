"use client";

import type { TreeTableCellContext, TreeTableRow } from "./tree-table";

export function TreeTableView<T>(props: Record<string, any>) {
  const { AnimatePresence, ArrowUp, Checkbox, ChevronRight, ChevronsDownUp, ChevronsUpDown, INDENT, LoaderCircle, ROW, RotateCw, allOn, byId, className, cx, cycleSort, duration, emptyState, everyOpen, exit, expandable, fade, fetchChildren, guides, handoff, label, lines, live, mixed, motion, onRowActivate, onRowKey, pendingVariants, reduced, ref, restColumns, rootRef, rowLabel, rowLines, rowRefs, selectable, selected, setFocusId, setHoverId, setOpen, shown, someOn, sort, sortKey, spring, status, style, styles, tabId, toggleAll, toggleEverything, toggleSelect, treeColumn, uid } = props;
  return (<div ref={(node: any) => { rootRef.current = node; if (typeof ref === "function") ref(node); else if (ref) ref.current = node; }}
    className={cx(styles.root, className)} style={style}>
    <div className={styles.scroller}>
      <div role="treegrid" aria-label={label} aria-multiselectable={selectable || undefined} aria-rowcount={rowLines.length + 1} className={styles.grid}>
        <div role="row" className={styles.header}>
          {selectable && <div role="columnheader" className={styles.checkCell}>
            <Checkbox aria-label={allOn ? "Clear selection" : "Select all rows"} tabIndex={-1} checked={allOn ? true : someOn ? "indeterminate" : false} onCheckedChange={toggleAll} />
          </div>}
          {shown.map((column: any) => {
            const sorted = sort?.columnId === column.id ? sort.direction : undefined;
            return <div key={column.id} role="columnheader" aria-sort={column.sortValue ? sorted ?? "none" : undefined} className={styles.headerCell} data-align={column.align} data-tree={column === treeColumn || undefined}>
              {column === treeColumn && expandable.length === 0 && <span className={styles.leaf} aria-hidden="true" />}
              {column === treeColumn && expandable.length > 0 && <button type="button" className={styles.expandAll} onClick={toggleEverything} aria-label={everyOpen ? "Collapse all" : "Expand all"} title={everyOpen ? "Collapse all" : "Expand all"}>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={everyOpen ? "in" : "out"} className={styles.glyph} initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .7, rotate: everyOpen ? -90 : 90 }} animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    exit={reduced ? { opacity: 0 } : { opacity: 0, scale: .7, rotate: everyOpen ? 90 : -90 }} transition={reduced ? { duration: duration.instant } : spring.snappy}>
                    {everyOpen ? <ChevronsDownUp size={16} strokeWidth={1.75} aria-hidden="true" /> : <ChevronsUpDown size={16} strokeWidth={1.75} aria-hidden="true" />}
                  </motion.span>
                </AnimatePresence>
              </button>}
              {column.sortValue ? <button type="button" className={styles.sort} data-sorted={sorted ? "" : undefined} onClick={() => cycleSort(column)}>
                <span className={styles.headerLabel}>{column.header}</span>
                <motion.span className={styles.sortIcon} initial={false} aria-hidden="true"
                  animate={{ opacity: sorted ? 1 : 0, rotate: sorted === "descending" ? 180 : 0, y: sorted || reduced ? 0 : 2 }}
                  transition={reduced ? { duration: 0 } : spring.snappy}><ArrowUp size={14} strokeWidth={1.75} /></motion.span>
              </button> : <span className={styles.headerLabel}>{column.header}</span>}
            </div>;
          })}
        </div>

        {rowLines.length === 0 && <div role="row" className={styles.empty}><div role="gridcell">{emptyState ?? "Nothing to show"}</div></div>}

        <AnimatePresence initial={false} custom={handoff}>
          {lines.map((line: any) => {
            const takesOver = line.kind === "row" && line.position === 1 && !!line.parentId && handoff.has(line.parentId);
            const enter = reduced ? { opacity: 0 } : { height: takesOver ? ROW : 0, opacity: 0 };
            const delay = reduced ? 0 : Math.min(line.position - 1, 8) * .018;
            if (line.kind !== "row") {
              const parent = byId.get(line.parentId);
              return <motion.div key={line.key} role="row" aria-level={line.depth} className={styles.row} data-pending={line.kind}
                initial={enter} animate={{ height: ROW, opacity: 1 }} variants={pendingVariants(line.parentId)} exit="leave" transition={fade(0)}>
                {selectable && <div role="gridcell" className={styles.checkCell} />}
                <div role="gridcell" className={styles.treeCell} style={{ paddingLeft: (line.depth - 1) * INDENT }}>
                  {guides(line.ancestors, line.depth)}
                  {line.kind === "loading" ? <span className={styles.pending}><LoaderCircle className={styles.spin} size={16} strokeWidth={1.75} aria-hidden="true" />Loading</span>
                    : <span className={styles.pending} data-tone="danger">Couldn&rsquo;t load
                      <button type="button" className={styles.retry} onClick={() => parent && fetchChildren(parent.row as TreeTableRow<T>)}><RotateCw size={14} strokeWidth={1.75} aria-hidden="true" />Retry</button>
                    </span>}
                </div>
                {restColumns.map((column: any) => <div key={column.id} role="gridcell" className={styles.cell} data-align={column.align}>
                  {line.kind === "loading" && <span className={styles.skeleton} aria-hidden="true" />}
                </div>)}
              </motion.div>;
            }
            const row = line.row as TreeTableRow<T>;
            const context: TreeTableCellContext<T> = { row, depth: line.depth, expanded: line.expanded };
            const checked = selected.has(line.key) ? true : mixed.has(line.key) ? "indeterminate" as const : false;
            const loading = status[line.key] === "loading";
            return <motion.div key={line.key} ref={(node: any) => { if (node) rowRefs.current.set(line.key, node); else rowRefs.current.delete(line.key); }}
              role="row" aria-level={line.depth} aria-posinset={line.position} aria-setsize={line.size} aria-expanded={line.expandable ? line.expanded : undefined}
              aria-selected={selectable ? checked === true : undefined} aria-busy={loading || undefined}
              tabIndex={tabId === line.key ? 0 : -1} className={styles.row} data-selected={checked === true || undefined} data-expandable={line.expandable || undefined}
              initial={enter} animate={{ height: ROW, opacity: 1 }} exit={exit} transition={fade(delay)}
              layout="position" layoutDependency={sortKey}
              onFocus={(event: any) => { if (event.target === event.currentTarget) setFocusId(line.key); }}
              onPointerEnter={() => setHoverId(line.key)} onPointerLeave={() => setHoverId((id: any) => id === line.key ? null : id)}
              onClick={() => { setFocusId(line.key); if (line.expandable) setOpen(row, !line.expanded); else onRowActivate?.(row); }}
              onKeyDown={(event: any) => onRowKey(event, line)}>
              {selectable && <div role="gridcell" className={styles.checkCell} onClick={(event: any) => event.stopPropagation()}>
                <Checkbox aria-label={rowLabel ? `Select ${rowLabel(row.data)}` : `Select row ${line.position} of ${line.size}`} tabIndex={-1} checked={checked} onCheckedChange={() => toggleSelect(line.key)} />
              </div>}
              {treeColumn && <div role="gridcell" className={styles.treeCell} style={{ paddingLeft: (line.depth - 1) * INDENT }} data-align={treeColumn.align}>
                {guides(line.ancestors, line.depth)}
                {line.expandable ? <button type="button" tabIndex={-1} aria-hidden="true" className={styles.chevron}
                  onClick={(event: any) => { event.stopPropagation(); setFocusId(line.key); setOpen(row, !line.expanded); }}>
                  {loading ? <LoaderCircle className={styles.spin} size={16} strokeWidth={1.75} />
                    : <motion.span className={styles.glyph} initial={false} animate={{ rotate: line.expanded ? 90 : 0 }} transition={reduced ? { duration: 0 } : spring.snappy}>
                      <ChevronRight size={16} strokeWidth={1.75} />
                    </motion.span>}
                </button> : <span className={styles.leaf} aria-hidden="true" />}
                <span className={styles.treeContent}>{treeColumn.cell(row.data, context)}</span>
              </div>}
              {restColumns.map((column: any) => <div key={column.id} role="gridcell" className={styles.cell} data-align={column.align}>{column.cell(row.data, context)}</div>)}
            </motion.div>;
          })}
        </AnimatePresence>
      </div>
    </div>
    <p id={`${uid}-live`} className={styles.srOnly} aria-live="polite">{live}</p>
  </div>);
}

