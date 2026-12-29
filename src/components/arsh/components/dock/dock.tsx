import { motion, Reorder, useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { Badge, DockLabel, Glyph, surfacePath } from "./parts";
import { DockTray, selectedText } from "./tray";
import { useDock } from "./use-dock";
import type { DockItem, DockProps } from "./types";

const slotBase =
  "relative grid size-10 shrink-0 touch-pan-y place-items-center rounded-[14px] text-secondary outline-none transition-colors duration-150 hover:bg-foreground/[0.06] hover:text-foreground focus-visible:bg-foreground/[0.06] focus-visible:text-foreground";

export function Dock(props: DockProps) {
  const { items, value = null, onItemsChange, label = "Tools", className } = props;
  const reduced = useReducedMotion();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const state = useDock(props);
  const { width, trayGroup, trayW, trayX, openGroup } = state;

  const labelFor = (item: DockItem) => {
    if (item.items?.length) {
      const m = state.shownMember(item);
      return { text: `${item.label}: ${m.label}`, shortcut: m.shortcut };
    }
    return { text: item.label, shortcut: item.shortcut };
  };

  const ariaFor = (item: DockItem) => {
    const { text, shortcut } = labelFor(item);
    const selected = item.items?.some((m) => m.id === value);
    return [text, shortcut, item.badge ? String(item.badge) : null, selected ? "selected" : null]
      .filter(Boolean)
      .join(", ");
  };

  const renderItem = (item: DockItem, index: number) => {
    const isGroup = !!item.items?.length;
    const member = isGroup ? state.shownMember(item) : null;
    const selected = isGroup ? item.items!.some((m) => m.id === value) : value === item.id;
    const { text, shortcut } = labelFor(item);
    const tabbable = state.focusId ? state.focusId === item.id : index === 0;
    return (
      <motion.button
        type="button"
        ref={(el) => { if (el) state.btnRefs.current.set(item.id, el); }}
        aria-label={ariaFor(item)}
        aria-pressed={isGroup ? undefined : selected}
        aria-haspopup={isGroup ? true : undefined}
        aria-expanded={isGroup ? openGroup === item.id : undefined}
        aria-controls={isGroup ? `${uid}-tray` : undefined}
        tabIndex={tabbable ? 0 : -1}
        className={`${slotBase} ${selected ? selectedText : ""}`}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={motionTokens.spring.snappy}
        onClick={() => state.onItemClick(item)}
        onKeyDown={(e) => state.onKeyDown(e, item, index)}
        {...state.hoverProps(item.id, text, shortcut, () => state.slotCenter(index), 10)}
        onFocusCapture={() => state.setFocusId(item.id)}
      >
        {selected && (
          <motion.span
            layoutId={`${uid}-selection`}
            className="absolute inset-0 bg-accent/[0.12] dark:bg-accent/[0.22]"
            style={{ borderRadius: 14 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
          />
        )}
        <span className="relative">
          <Glyph id={member ? member.id : item.id}>{member ? member.icon : item.icon}</Glyph>
        </span>
        {isGroup && (
          <span
            aria-hidden="true"
            className="absolute bottom-[7px] end-[7px] size-[5px] rounded-ee-[1px] border-b border-e border-current opacity-55"
          />
        )}
        {item.badge !== undefined && <Badge count={item.badge} />}
      </motion.button>
    );
  };

  const toolbar = (
    <div
      role="toolbar"
      aria-label={label}
      aria-orientation="horizontal"
      className="relative z-[1] flex gap-1 p-1.5"
      onPointerDownCapture={() => { state.pointerFocus.current = true; }}
      onKeyDownCapture={() => { state.pointerFocus.current = false; }}
    >
      {items.map((item, index) =>
        onItemsChange ? (
          <Reorder.Item
            key={item.id}
            value={item}
            as="div"
            className="relative shrink-0"
            dragElastic={0.12}
            dragMomentum={false}
            whileDrag={reduced ? undefined : { scale: 1.08, zIndex: 5 }}
            transition={pickTransition(reduced, motionTokens.spring.smooth)}
            onDragStart={() => { state.draggedAt.current = Date.now(); state.hideLabel(); }}
            onDragEnd={() => { state.draggedAt.current = Date.now(); }}
          >
            {renderItem(item, index)}
          </Reorder.Item>
        ) : (
          <div key={item.id} className="relative shrink-0">
            {renderItem(item, index)}
          </div>
        ),
      )}
    </div>
  );

  const path = useMemo(
    () => surfacePath(width, trayX, trayW || 168, openGroup ? 48 : 0),
    [width, trayX, trayW, openGroup],
  );

  return (
    <div ref={state.rootRef} className={`relative max-w-full ${className ?? ""}`} style={{ width }}>
      <span
        ref={state.sizerRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute start-0 top-0 whitespace-nowrap text-[12px] font-medium"
      />
      <div className="relative">
        <svg
          aria-hidden="true"
          className="absolute inset-0 z-0 overflow-visible [filter:drop-shadow(0_8px_22px_oklch(0%_0_0/0.08))_drop-shadow(0_1px_2px_oklch(0%_0_0/0.06))]"
          width={width}
          height={52}
        >
          <motion.path
            initial={false}
            animate={{ d: path }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            className="fill-surface stroke-foreground/[0.13] dark:stroke-white/[0.12]"
            strokeWidth={0.5}
          />
        </svg>
        {trayGroup && <DockTray state={state} group={trayGroup} value={value} trayId={`${uid}-tray`} />}
        {onItemsChange ? (
          <Reorder.Group
            as="div"
            axis="x"
            values={items}
            onReorder={(next: DockItem[]) => {
              const moved = next.find((it, i) => items[i]?.id !== it.id);
              if (moved) onItemsChange(next, { type: "move", id: moved.id, index: next.indexOf(moved) });
            }}
          >
            {toolbar}
          </Reorder.Group>
        ) : (
          toolbar
        )}
      </div>
      <DockLabel data={state.labelData} visible={state.labelVisible} />
    </div>
  );
}
