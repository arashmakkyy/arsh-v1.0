"use client";

export function RichTextEditorView(props: Record<string, any>) {
  const { AnimatePresence, ArrowLeft, Bold, Check, Code, Face, Heading1, Heading2, Italic, Link, Quote, Strikethrough, ToolButton, Unlink, announce, applyBlock, applyLink, ariaLabel, bar, chooseSlash, className, closeLink, cn, cssVars, direction, dragging, duration, editorRef, emit, empty, enter, face, formats, hh, hy, icon, linkDraft, linkInputRef, listRef, motion, onFaceSize, onInput, onKeyDown, onPaste, onToolbarKey, openLink, optionId, panelBody, panelHeight, readOnly, record, reduced, rootRef, run, setLinkDraft, setSlashActive, slash, slashIndex, slashKeyboard, slashMax, slashOpen, slashPanel, slashResults, spring, standard, style, styles, th, toggleMark, toolbarOpen, toolbarVisibility, tw, tx, ty, uid } = props;
  return (<div ref={rootRef} className={cn(styles.root, className)} style={style}>
    <div
      ref={editorRef}
      className={styles.editor}
      style={cssVars}
      contentEditable={!readOnly}
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label={ariaLabel}
      aria-readonly={readOnly || undefined}
      aria-controls={slashOpen ? `${uid}-slash` : undefined}
      aria-activedescendant={slashOpen ? optionId(slashIndex) : undefined}
      data-empty={empty || undefined}
      spellCheck
      onInput={onInput}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      onDrop={(event: any) => event.preventDefault()}
      onPointerDown={() => { dragging.current = true; }}
      onCompositionEnd={() => { record("type", true); emit(); }}
    />
    <span className={styles.srOnly} aria-live="polite">{announce}</span>

    <AnimatePresence>
      {toolbarOpen && <motion.div
        key="toolbar"
        data-toolbar={uid}
        role="toolbar"
        aria-label="Formatting"
        className={styles.toolbar}
        data-below={bar.below || undefined}
        style={{ left: tx, top: ty, width: tw, height: th, visibility: toolbarVisibility, transformOrigin: bar.below ? "50% 0" : "50% 100%" }}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .94, y: bar.below ? -4 : 4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: .96, transition: { duration: duration.exit * .8, ease: standard } }}
        transition={reduced ? { duration: duration.fast } : { ...spring.snappy, opacity: { duration: duration.fast, ease: enter } }}
        onKeyDown={onToolbarKey}
      >
        <AnimatePresence initial={false} custom={direction}>
          {face === "format" ? <Face key="format" direction={direction} reduced={reduced} onSize={onFaceSize}>
            <div className={styles.row}>
              <ToolButton label="Bold" pressed={formats.bold} shortcut="⌘B" onPress={() => toggleMark("bold")}><Bold {...icon} /></ToolButton>
              <ToolButton label="Italic" pressed={formats.italic} shortcut="⌘I" onPress={() => toggleMark("italic")}><Italic {...icon} /></ToolButton>
              <ToolButton label="Strikethrough" pressed={formats.strike} shortcut="⌘⇧X" onPress={() => toggleMark("strike")}><Strikethrough {...icon} /></ToolButton>
              <ToolButton label="Inline code" pressed={formats.code} shortcut="⌘E" onPress={() => toggleMark("code")}><Code {...icon} /></ToolButton>
              <ToolButton label={formats.link ? "Edit link" : "Link"} pressed={!!formats.link} shortcut="⌘K" onPress={openLink}><Link {...icon} /></ToolButton>
              <span className={styles.blockTools}>
              <span className={styles.divider} aria-hidden="true" />
              <ToolButton label="Heading 1" pressed={formats.block === "h1"} onPress={() => run(() => applyBlock("h1"))}><Heading1 {...icon} /></ToolButton>
              <ToolButton label="Heading 2" pressed={formats.block === "h2"} onPress={() => run(() => applyBlock("h2"))}><Heading2 {...icon} /></ToolButton>
              <ToolButton label="Quote" pressed={formats.block === "blockquote"} onPress={() => run(() => applyBlock("blockquote"))}><Quote {...icon} /></ToolButton>
              </span>
            </div>
          </Face> : <Face key="link" direction={direction} reduced={reduced} onSize={onFaceSize}>
            <form className={styles.linkRow} onSubmit={(event: any) => { event.preventDefault(); applyLink(); }}>
              <button type="button" className={styles.tool} aria-label="Back to formatting" onClick={() => closeLink()}><ArrowLeft {...icon} /></button>
              <input
                ref={linkInputRef}
                className={styles.linkInput}
                value={linkDraft}
                onChange={(event: any) => setLinkDraft(event.target.value)}
                onKeyDown={(event: any) => { if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); closeLink(); } }}
                placeholder="Paste or type a link"
                aria-label="Link address"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
              />
              {formats.link && <button type="button" className={styles.tool} aria-label="Remove link" onClick={() => applyLink(true)}><Unlink {...icon} /></button>}
              <button type="submit" className={styles.apply} aria-label="Apply link" data-ready={!!linkDraft.trim() || undefined}><Check size={16} strokeWidth={2} aria-hidden="true" /></button>
            </form>
          </Face>}
        </AnimatePresence>
      </motion.div>}
    </AnimatePresence>

    <AnimatePresence>
      {slashOpen && slash && <motion.div
        key={`${slash.offset}-${slash.y}`}
        ref={slashPanel}
        className={styles.slash}
        data-above={slash.above || undefined}
        style={{ left: slash.x, top: slash.y, height: panelHeight, maxHeight: slashMax, transformOrigin: slash.above ? "16px 100%" : "16px 0" }}
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: .96, y: slash.above ? 4 : -4 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, scale: .97, transition: { duration: duration.exit * .8, ease: standard } }}
        transition={reduced ? { duration: duration.fast } : { ...spring.snappy, opacity: { duration: duration.fast, ease: enter } }}
        onMouseDown={(event: any) => event.preventDefault()}
      >
        <div ref={panelBody} className={styles.slashBody}>
          <ul ref={listRef} id={`${uid}-slash`} role="listbox" aria-label="Blocks" className={styles.slashList}>
            <motion.li aria-hidden="true" className={styles.slashHighlight} style={{ y: hy, height: hh }} />
            {slashResults.map((item: any, index: any) => <li key={item.type} id={optionId(index)} role="option" aria-selected={index === slashIndex} data-index={index} className={styles.slashOption}
              onPointerMove={() => { slashKeyboard.current = false; if (index !== slashIndex) setSlashActive(index); }} onClick={() => chooseSlash(item)}>
              <span className={styles.slashIcon}>{item.icon}</span>
              <span className={styles.slashLabel}>{item.label}</span>
              {item.hint && <kbd className={styles.slashHint}>{item.hint}</kbd>}
            </li>)}
          </ul>
        </div>
      </motion.div>}
    </AnimatePresence>
  </div>);
}
