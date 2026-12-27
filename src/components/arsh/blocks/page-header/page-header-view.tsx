"use client";

type Section = "overview" | "issues" | "updates" | "files";

export function PageHeaderView(props: Record<string, any>) {
  const { AnimatePresence, AnimatedCounter, AvatarGroup, Badge, Bell, BellRing, Button, CalendarDays, Check, ChevronRight, CircleAlert, FilesPanel, IssuesPanel, LayoutGroup, Megaphone, OverflowMenu, OverviewPanel, Plus, TabsPrimitive, UpdatesPanel, activity, archived, backToTop, bar, blur, className, closing, completeIssue, condensed, createIssue, done, files, following, icon, id, issues, layout, members, menuActions, milestones, motion, motionTokens, notice, onScroll, openCrumb, panelFade, panelSlide, people, project, quick, reduce, resetIssues, scroller, secondary, sections, selectSection, shareUpdate, sharing, shown, status, still, styles, swap, tabList, titleRef, toggleFollow, toggles, trailing, updates, view } = props;
  const crumbs: string[] = project.crumbs;
  const rootClass = className ? `${styles.frame} ${className}` : styles.frame;
  return ((
    <TabsPrimitive.Root asChild value={view.section} onValueChange={(value: any) => selectSection(value as Section)}>
      <section className={rootClass} aria-labelledby={`${id}-title`} data-measured={layout.measured || undefined}>
        <header className={styles.header}>
          <div ref={bar} className={styles.bar}>
            <div className={styles.lead}>
              <motion.nav className={styles.crumbs} aria-label="Breadcrumb" inert={condensed} initial={false} animate={condensed ? { opacity: 0, y: -8, filter: blur(motionTokens.blur.subtle) } : shown} transition={swap(!condensed)}>
                <ol>
                  {crumbs.map((crumb: string, index: number) => {
                    const last = index === crumbs.length - 1;
                    return <li key={`${crumb}-${index}`} className={index === 0 ? styles.rootCrumb : undefined}>
                      {last ? <span className={styles.current} aria-current="page">{crumb}</span> : <><button type="button" className={styles.crumb} onClick={() => openCrumb(crumb)}>{crumb}</button><ChevronRight size={14} strokeWidth={1.75} aria-hidden="true" /></>}
                    </li>;
                  })}
                </ol>
              </motion.nav>
              <motion.button type="button" className={styles.compact} inert={!condensed} aria-label={`${project.title}, back to top`} onClick={backToTop} initial={false} animate={condensed ? shown : { opacity: 0, y: 14, filter: blur(motionTokens.blur.soft) }} transition={swap(condensed)}>
                <span className={styles.compactTitle}>{project.title}</span>
                <Badge className={styles.compactBadge} size="sm" tone={status.tone} dot>{status.label}</Badge>
              </motion.button>
            </div>

            <div className={styles.actions}>
              <motion.div className={styles.secondary} inert={layout.collapsed} initial={false} animate={layout.collapsed ? { width: 0, opacity: 0 } : { width: "auto", opacity: 1 }} transition={layout.animate && !reduce ? { width: motionTokens.spring.smooth, opacity: { duration: layout.collapsed ? motionTokens.duration.fast : motionTokens.duration.standard, ease: [...motionTokens.ease.standard], delay: layout.collapsed ? .04 : .08 } } : still}>
                <div ref={secondary} className={styles.secondaryInner}>
                  <Button variant="secondary" size="sm" onClick={toggleFollow}>{following ? <><BellRing {...icon} /> Following</> : <><Bell {...icon} /> Follow</>}</Button>
                  <Button variant="secondary" size="sm" loading={sharing === "sending"} disabled={archived} onClick={shareUpdate}>{sharing === "sent" ? <><Check {...icon} /> Shared</> : <><Megaphone {...icon} /> Share update</>}</Button>
                </div>
              </motion.div>
              <div ref={trailing} className={styles.trailing}>
                <OverflowMenu actions={menuActions} reduce={reduce} />
                <Button className={styles.create} size="sm" aria-label="New issue" disabled={archived} onClick={createIssue}><Plus {...icon} /><span className={styles.createText}>New issue</span></Button>
              </div>
            </div>
          </div>

          <motion.div className={styles.intro} initial={false} animate={{ height: condensed ? 0 : "auto" }} transition={reduce ? still : motionTokens.spring.smooth}>
            <div className={styles.introInner}>
              <motion.div className={styles.titleRow} initial={false} animate={condensed ? { opacity: 0, y: -10, scale: .62, filter: blur(motionTokens.blur.subtle) } : shown} transition={swap(!condensed)}>
                <h2 ref={titleRef} id={`${id}-title`} className={styles.title} tabIndex={-1}>{project.title}</h2>
                <Badge tone={status.tone} dot>{status.label}</Badge>
              </motion.div>
              <motion.div className={styles.details} initial={false} animate={condensed ? { opacity: 0, y: -6 } : { opacity: 1, y: 0 }} transition={swap(!condensed)}>
                {project.description && <p className={styles.description}>{project.description}</p>}
                <div className={styles.meta}>
                  {members.length > 0 && <AvatarGroup members={members} max={4} size="sm" label="Project members" />}
                  {project.leadName && <span>Led by <strong>{project.leadName}</strong></span>}
                  {project.targetLabel && <span className={styles.metaIcon}><CalendarDays size={14} strokeWidth={1.75} aria-hidden="true" />{project.targetLabel}</span>}
                </div>
              </motion.div>
            </div>
          </motion.div>

          <LayoutGroup id={id}>
            <TabsPrimitive.List asChild aria-label="Project sections">
              <motion.div ref={tabList} layoutScroll className={styles.tabs}>
                {sections.map((item: any) => {
                  const count = item.value === "issues" ? issues.length : item.value === "updates" ? updates.length : item.value === "files" ? files.length : null;
                  return <TabsPrimitive.Trigger key={item.value} value={item.value} className={styles.tab}>
                    <span className={styles.tabLabel}>{item.label}</span>
                    {count !== null && <span className={styles.count}><AnimatedCounter value={count} /></span>}
                    {view.section === item.value && <motion.span className={styles.indicator} layoutId="indicator" layoutDependency={view.section} transition={reduce ? still : motionTokens.spring.morph} aria-hidden="true" />}
                  </TabsPrimitive.Trigger>;
                })}
              </motion.div>
            </TabsPrimitive.List>
          </LayoutGroup>
        </header>

        <div ref={scroller} className={styles.scroller} onScroll={onScroll}>
          <AnimatePresence initial={false} mode="popLayout" custom={view.direction}>
            <TabsPrimitive.Content key={view.section} value={view.section} forceMount asChild>
              <motion.div className={styles.panel} custom={view.direction} variants={reduce ? panelFade : panelSlide} initial="enter" animate="center" exit="exit">
                {view.section === "overview" && <OverviewPanel done={done} open={issues.length} milestones={milestones} activity={activity} people={people} />}
                {view.section === "issues" && <IssuesPanel issues={issues} closing={closing} reduce={reduce} people={people} onComplete={completeIssue} onReset={resetIssues} register={(key: any, node: any) => { if (node) toggles.current.set(key, node); else toggles.current.delete(key); }} />}
                {view.section === "updates" && <UpdatesPanel updates={updates} reduce={reduce} people={people} />}
                {view.section === "files" && <FilesPanel files={files} people={people} />}
              </motion.div>
            </TabsPrimitive.Content>
          </AnimatePresence>
        </div>

        <div className={styles.toastLayer} aria-hidden="true">
          <AnimatePresence initial={false} mode="popLayout">
            {notice && <motion.div key={notice.key} className={styles.toast} data-tone={notice.tone} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: blur(motionTokens.blur.soft) }} animate={{ opacity: 1, y: 0, filter: blur(0) }} exit={reduce ? { opacity: 0, transition: still } : { opacity: 0, y: 8, filter: blur(motionTokens.blur.subtle), transition: quick }} transition={reduce ? { duration: motionTokens.duration.instant } : { ...motionTokens.spring.snappy, opacity: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] }, filter: { duration: motionTokens.duration.fast, ease: [...motionTokens.ease.standard] } }}>
              {notice.tone === "success" ? <Check {...icon} /> : notice.tone === "error" ? <CircleAlert {...icon} /> : null}
              <span>{notice.text}</span>
            </motion.div>}
          </AnimatePresence>
        </div>
        <p className={styles.srOnly} role="status" aria-live="polite">{notice?.text}</p>
      </section>
    </TabsPrimitive.Root>
  ));
}
