"use client";

export function PhoneInputView(props: Record<string, any>) {
  const { AnimatePresence, Check, ChevronDown, GLIDE, GROW, MessageRow, Search, X, activeKey, anchorW, announcement, blur, className, close, cn, controlRef, current, describedBy, description, digits, disabled, e164, enterEase, errorId, face, flagOf, formatted, guide, hh, hideLabel, hintId, ho, hy, inputId, inputRef, invalid, keyNav, label, layerFade, layerVariants, listFaceRef, listId, measureRef, message, motion, motionTokens, name, onBlur, onNumberChange, onNumberKeyDown, onPaste, onQuery, onRootBlur, onSearchKeyDown, onTriggerKeyDown, open, openList, optionId, pick, query, radius, reduced, required, roll, rootRef, rootStyle, rowRefs, rows, scrollRef, searchRef, sections, setActive, setTouched, shapeH, shapeW, showCheck, standardEase, styles, triggerRef, uid } = props;
  return (<div ref={rootRef} className={cn(styles.field, className)} style={rootStyle} data-open={open || undefined} data-disabled={disabled || undefined} onBlur={onRootBlur}>
    <label htmlFor={inputId} className={hideLabel ? styles.srOnly : styles.label}>{label}</label>

    <div ref={controlRef} className={styles.control} data-invalid={invalid || undefined}>
      <motion.div className={styles.anchor} style={{ width: anchorW }}>
        {/* Sizes the closed button: same padding and content, so the width spring has a target before anything moves. */}
        <span ref={measureRef} className={cn(styles.trigger, styles.measure)} aria-hidden="true">{face(current)}</span>

        <motion.div className={styles.shape} style={{ width: shapeW, height: shapeH, borderRadius: radius }}>
          <div className={styles.lid}>
            <button ref={triggerRef} type="button" className={styles.trigger} disabled={disabled} inert={open || undefined} tabIndex={open ? -1 : 0}
              aria-haspopup="listbox" aria-expanded={open} aria-controls={listId} aria-label={`Country, ${current.name} +${current.dial}`}
              onClick={() => (open ? close("trigger") : openList())} onKeyDown={onTriggerKeyDown}>
              <span className={styles.slot} data-hidden={open || undefined}>
                <AnimatePresence initial={false} custom={roll}>
                  <motion.span key={current.iso} className={styles.layer} custom={roll} variants={reduced ? layerFade : layerVariants} initial="enter" animate="rest" exit="exit"
                    transition={reduced ? { duration: motionTokens.duration.instant } : { y: GLIDE, opacity: { duration: motionTokens.duration.standard, ease: enterEase }, filter: { duration: motionTokens.duration.standard, ease: enterEase } }}>
                    {face(current)}
                  </motion.span>
                </AnimatePresence>
              </span>
            </button>

            <motion.div className={styles.searchRow} inert={!open || undefined} initial={false}
              animate={open ? { opacity: 1, filter: "blur(0px)" } : { opacity: 0, filter: reduced ? "blur(0px)" : `blur(${blur.subtle}px)` }}
              transition={open ? { duration: motionTokens.duration.fast, ease: enterEase, delay: reduced ? 0 : .05 } : { duration: motionTokens.duration.instant, ease: standardEase }}>
              <Search className={styles.searchIcon} size={16} strokeWidth={1.75} aria-hidden="true" />
              <input ref={searchRef} className={styles.search} type="text" role="combobox" aria-label="Search countries or calling codes" aria-expanded={open} aria-controls={listId}
                aria-autocomplete="list" aria-activedescendant={open && activeKey ? optionId(activeKey) : undefined} placeholder="Country or code" value={query}
                autoComplete="off" spellCheck={false} onChange={(event: any) => onQuery(event.target.value)} onKeyDown={onSearchKeyDown} />
              <AnimatePresence initial={false}>
                {query && <motion.button key="clear" type="button" className={styles.clear} aria-label="Clear search" onPointerDown={(event: any) => event.preventDefault()}
                  onClick={() => { onQuery(""); searchRef.current?.focus(); }}
                  initial={{ opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .7, transition: { duration: motionTokens.duration.instant } }} transition={reduced ? { duration: 0 } : GLIDE}>
                  <X size={14} strokeWidth={1.75} aria-hidden="true" />
                </motion.button>}
              </AnimatePresence>
              <button type="button" className={styles.closeHit} aria-label="Close country list" onClick={() => close("trigger")} />
            </motion.div>

            <motion.span className={styles.chevron} aria-hidden="true" initial={false} animate={{ rotate: open ? 180 : 0 }} transition={reduced ? { duration: 0 } : GLIDE}>
              <ChevronDown size={16} strokeWidth={1.75} />
            </motion.span>
          </div>

          <motion.div ref={listFaceRef} className={styles.listFace} inert={!open || undefined} aria-hidden={!open || undefined} initial={false}
            animate={open ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: reduced ? 0 : -6, filter: reduced ? "blur(0px)" : `blur(${blur.subtle}px)` }}
            transition={open ? { y: GROW, opacity: { duration: motionTokens.duration.standard, ease: enterEase, delay: reduced ? 0 : .04 }, filter: { duration: motionTokens.duration.standard, ease: enterEase, delay: .04 } } : { duration: motionTokens.duration.instant, ease: standardEase }}>
            <div ref={scrollRef} className={styles.scroll}>
              <div id={listId} className={styles.options} role="listbox" aria-label="Countries">
                <motion.span className={styles.highlight} style={{ y: hy, height: hh, opacity: ho }} aria-hidden="true" />
                {sections.map((section: any) => {
                  const body = section.rows.map((row: any) => {
                    const selected = row.entry.iso === current.iso;
                    return <div key={row.key} id={optionId(row.key)} role="option" aria-selected={selected} className={styles.option} data-active={row.key === activeKey || undefined}
                      ref={(node: any) => { if (node) rowRefs.current.set(row.key, node); else rowRefs.current.delete(row.key); }}
                      onPointerMove={(event: any) => { if (event.pointerType !== "mouse") return; keyNav.current = false; if (row.key !== activeKey) setActive(row.key); }}
                      onPointerDown={(event: any) => event.preventDefault()} onClick={() => pick(row.entry)}>
                      <span className={styles.flag} aria-hidden="true">{flagOf(row.entry.iso)}</span>
                      <span className={styles.name}>{row.entry.name}</span>
                      <span className={styles.meta}>+{row.entry.dial}</span>
                      <span className={styles.check} data-on={selected || undefined} aria-hidden="true"><Check size={16} strokeWidth={1.75} /></span>
                    </div>;
                  });
                  return section.label
                    ? <div key={section.key} role="group" aria-labelledby={`${uid}-${section.key}`} className={styles.group}>
                      <div id={`${uid}-${section.key}`} className={styles.groupLabel} role="presentation">{section.label}</div>{body}
                    </div>
                    : <div key={section.key} role="presentation" className={styles.group}>{body}</div>;
                })}
                {rows.length === 0 && <p className={styles.empty}>No countries match “{query.trim()}”</p>}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      <div className={styles.numberWrap}>
        <span className={styles.guide} aria-hidden="true"><span className={styles.guideTyped}>{formatted}</span>{guide}</span>
        <input ref={inputRef} id={inputId} className={styles.number} type="tel" inputMode="tel" autoComplete="tel" value={formatted} disabled={disabled} required={required}
          aria-invalid={invalid || undefined} aria-describedby={describedBy} aria-label={hideLabel ? label : undefined}
          onChange={(event: any) => onNumberChange(event.currentTarget)} onKeyDown={onNumberKeyDown} onPaste={onPaste}
          onBlur={(event: any) => { setTouched(digits.length > 0); onBlur?.(event); }} />
        <AnimatePresence initial={false}>
          {showCheck && <motion.span key="ok" className={styles.valid} aria-hidden="true"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .6, filter: `blur(${blur.subtle}px)` }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: reduced ? 1 : .8, transition: { duration: motionTokens.duration.instant } }} transition={reduced ? { duration: motionTokens.duration.instant } : motionTokens.spring.snappy}>
            <Check size={16} strokeWidth={2} />
          </motion.span>}
        </AnimatePresence>
      </div>
    </div>

    <AnimatePresence initial={false}>{description && !message && <MessageRow key="hint" id={hintId} text={description} tone="hint" />}</AnimatePresence>
    <AnimatePresence initial={false}>{message && <MessageRow key="error" id={errorId} text={message} tone="error" />}</AnimatePresence>
    {name && <input type="hidden" name={name} value={e164} />}
    <span className={styles.srOnly} role="status" aria-live="polite">{announcement || (showCheck ? `Valid ${current.name} number` : "")}</span>
  </div>);
}
