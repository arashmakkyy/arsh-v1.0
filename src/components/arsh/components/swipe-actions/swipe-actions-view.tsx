"use client";

import type { CSSProperties } from "react";

export function SwipeActionsView(props: Record<string, any>) {
  const { ACTION, ActionLayer, Menu, MoreHorizontal, actionsOf, children, className, cn, collapse, commit, cover, covering, focusNeighbour, label, menuItems, menuOpen, motion, motionTokens, moveFocusToNeighbour, onClickCapture, onPointerDown, onPointerEnd, onPointerMove, reduced, rowRef, setMenuOpen, styles, x } = props;
  return (<motion.li ref={rowRef} className={cn(styles.row, className)} style={{ "--swipe-action-width": `${ACTION}px` } as CSSProperties}
    initial={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={collapse}
    transition={reduced ? { duration: motionTokens.duration.fast } : { height: motionTokens.spring.smooth, opacity: { duration: motionTokens.duration.standard, ease: [...motionTokens.ease.enter] } }}>
    {(["leading", "trailing"] as const).map((side: any) => actionsOf(side).map((action: any, index: any) => {
      const count = actionsOf(side).length;
      const rank = side === "leading" ? count - 1 - index : index;
      const coverRank = covering?.side === side ? (side === "leading" ? count - 1 - covering.index : covering.index) : null;
      return <ActionLayer key={`${side}-${index}`} action={action} side={side} rank={rank} count={count} coverRank={coverRank} x={x} cover={cover} onPress={() => commit(side, index)} />;
    }))}
    <motion.div className={styles.content} style={{ x }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onClickCapture={onClickCapture}>
      <div className={styles.body}>{children}</div>
      {menuItems.length > 0 && <Menu.Root open={menuOpen} onOpenChange={setMenuOpen}>
        {/* Opens on click rather than on press, so a swipe that starts on the button still moves the row. */}
        <Menu.Trigger className={styles.more} data-swipe-more="" aria-label={`More actions for ${label}`} onPointerDown={(event: any) => event.preventDefault()} onClick={(event: any) => { if (event.detail > 0) setMenuOpen((open: any) => !open); }}>
          <MoreHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content className={styles.menu} align="end" sideOffset={6} collisionPadding={12} loop onCloseAutoFocus={(event: any) => { if (!focusNeighbour.current) return; focusNeighbour.current = false; event.preventDefault(); moveFocusToNeighbour(); }}>
            {menuItems.map(({ action, side, index }: any, order: any) => <Menu.Item key={`${side}-${index}`} className={styles.item} data-tone={action.tone} style={{ "--i": order } as CSSProperties} onSelect={() => { focusNeighbour.current = !action.keepRow; commit(side, index); }}>
              <span className={styles.itemIcon} aria-hidden="true">{action.icon}</span>{action.label}
            </Menu.Item>)}
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>}
    </motion.div>
  </motion.li>);
}

