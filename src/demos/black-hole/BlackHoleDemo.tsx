import { useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Trash2 } from "lucide-react";
import { BlackHole, type BlackHoleHandle } from "../../components/arsh/components/black-hole";

/**
 * Glossy iridescent "photo" orbs as sample portraits: blurred muted colour
 * bands over a radial base, vertical light streak, bright inner rim crescent
 * and dark outer rim ring, clipped to a circle (avatar-upload technique).
 * Layer: [cx, cy, rx, ry, rot, colour, opacity, blur] on a 384 canvas.
 */
type OrbLayer = [number, number, number, number, number, string, number, number];
interface OrbSpec { base: [number, string][]; layers: OrbLayer[]; rim: string; streak: string; glow: string }

function orb(spec: OrbSpec): string {
  const stops = spec.base.map(([o, c]) => `<stop offset="${o}%" stop-color="${c}"/>`).join("");
  const blur = (id: string, d: number) =>
    `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${d}"/></filter>`;
  const filters = spec.layers.map((l, i) => blur(`b${i}`, l[7])).join("") + blur("fs", 17) + blur("fr", 2.2);
  const bands = spec.layers.map(([cx, cy, rx, ry, rot, c, o], i) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" ` +
    `filter="url(#b${i})" transform="rotate(${rot} ${cx} ${cy})"/>`).join("");
  const arc = (d: string, c: string, o: number, w: number, f = "") =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${w}" stroke-linecap="round" ${f}/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 384 384">` +
    `<defs><radialGradient id="g" cx="50%" cy="50%" r="56%" fx="38%" fy="32%">${stops}</radialGradient>` +
    `<radialGradient id="v" cx="50%" cy="50%" r="50%">` +
    `<stop offset="66%" stop-color="${spec.rim}" stop-opacity="0"/>` +
    `<stop offset="88%" stop-color="${spec.rim}" stop-opacity="0.2"/>` +
    `<stop offset="100%" stop-color="${spec.rim}" stop-opacity="0.34"/></radialGradient>` +
    `<clipPath id="c"><circle cx="192" cy="192" r="190"/></clipPath>${filters}</defs>` +
    `<g clip-path="url(#c)"><circle cx="192" cy="192" r="190" fill="url(#g)"/>${bands}` +
    `<ellipse cx="166" cy="198" rx="52" ry="174" fill="${spec.streak}" opacity="0.34" filter="url(#fs)" transform="rotate(6 166 198)"/>` +
    `<ellipse cx="158" cy="190" rx="20" ry="154" fill="#ffffff" opacity="0.24" filter="url(#fs)" transform="rotate(6 158 190)"/>` +
    `<ellipse cx="122" cy="82" rx="72" ry="34" fill="#ffffff" opacity="0.4" filter="url(#fs)" transform="rotate(-24 122 82)"/>` +
    `<circle cx="192" cy="192" r="190" fill="url(#v)"/>` +
    arc("M 74 322 A 172 172 0 0 0 310 322", spec.glow, 0.5, 11, `filter="url(#fs)"`) +
    arc("M 196 15 A 177 177 0 0 0 16 188", "#ffffff", 0.8, 4, `filter="url(#fr)"`) +
    arc("M 16 188 A 177 177 0 0 0 150 362", "#ffffff", 0.38, 4, `filter="url(#fr)"`) +
    `<circle cx="192" cy="192" r="181" fill="none" stroke="#ffffff" stroke-opacity="0.16" stroke-width="2"/>` +
    `<circle cx="192" cy="192" r="187.5" fill="none" stroke="${spec.rim}" stroke-opacity="0.4" stroke-width="3.5"/></g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

interface Mail { id: string; name: string; subject: string; time: string; orb: string }
const MAIL: Mail[] = [
  { id: "emma", name: "Emma Collins", subject: "Onboarding copy, second pass", time: "9:41",
    orb: orb({ base: [[0, "#f3e2d4"], [30, "#c9b8c9"], [56, "#7d84b8"], [82, "#4a5288"], [100, "#333a66"]],
      layers: [[96, 84, 130, 84, -26, "#f6cf9f", 0.85, 26], [316, 150, 120, 150, -12, "#5f74c4", 0.8, 28],
        [200, 348, 180, 70, -8, "#8a7fae", 0.75, 24], [60, 260, 84, 120, 10, "#d9a58c", 0.55, 28]],
      rim: "#4c4a6e", streak: "#fdeeda", glow: "#9aa3d4" }) },
  { id: "marcus", name: "Marcus Johnson", subject: "Your weekly usage report", time: "9:12",
    orb: orb({ base: [[0, "#eef6d8"], [30, "#a8dcb0"], [56, "#4fae94"], [82, "#2a7d74"], [100, "#1c5a58"]],
      layers: [[110, 76, 140, 80, -24, "#f2f8c8", 0.9, 26], [318, 210, 110, 150, -10, "#3d9db4", 0.7, 28],
        [190, 352, 180, 68, -6, "#57c4a8", 0.85, 24], [56, 250, 80, 120, 8, "#8fd08a", 0.6, 28]],
      rim: "#2c6a62", streak: "#eefce2", glow: "#6fd8bc" }) },
  { id: "jasmine", name: "Jasmine Brooks", subject: "Design review moved to Thursday", time: "8:30",
    orb: orb({ base: [[0, "#f6e3f2"], [30, "#d9a3d4"], [56, "#9a6fc0"], [82, "#5f4f9e"], [100, "#3c3474"]],
      layers: [[92, 110, 110, 130, -18, "#f2a8c8", 0.85, 26], [322, 130, 116, 130, -16, "#5fc4d8", 0.75, 28],
        [210, 350, 180, 70, -8, "#7a5fc4", 0.8, 24], [330, 320, 110, 100, -20, "#c45fa8", 0.7, 28]],
      rim: "#5a447e", streak: "#fde8f6", glow: "#8fd4e8" }) },
  { id: "olivia", name: "Olivia Bennett", subject: "Invoice 2381 is ready", time: "Yesterday",
    orb: orb({ base: [[0, "#efe6fa"], [30, "#c3aee4"], [56, "#8a72c4"], [82, "#5c489e"], [100, "#3e3074"]],
      layers: [[104, 80, 136, 82, -24, "#f2d8ec", 0.85, 26], [320, 190, 112, 150, -10, "#7a8fd4", 0.7, 28],
        [196, 350, 182, 70, -8, "#a87fd0", 0.8, 24], [58, 258, 82, 118, 8, "#d8a8d8", 0.55, 28]],
      rim: "#4e3e7e", streak: "#f4eafd", glow: "#b49ae8" }) },
  { id: "sofia", name: "Sofia Ramirez", subject: "Quarterly planning notes", time: "Yesterday",
    orb: orb({ base: [[0, "#dcecfb"], [30, "#8fb4e4"], [56, "#4a6fc0"], [82, "#2c4a94"], [100, "#1e346e"]],
      layers: [[108, 78, 138, 82, -24, "#e8f4fd", 0.9, 26], [322, 200, 112, 152, -10, "#3d5fb4", 0.8, 28],
        [192, 352, 184, 70, -6, "#4fc4dc", 0.85, 24], [56, 252, 82, 120, 8, "#6f9ad8", 0.6, 28]],
      rim: "#2c447e", streak: "#e2f2fd", glow: "#5fd0e8" }) },
];

export function BlackHoleDemo() {
  const hole = useRef<BlackHoleHandle>(null);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const deleteBtn = useRef<HTMLButtonElement>(null);
  const [items, setItems] = useState(MAIL);
  const [selected, setSelected] = useState<string[]>(["marcus", "olivia"]);
  const [deleted, setDeleted] = useState<Mail[]>([]);
  const [busy, setBusy] = useState(false);
  const pendingRelease = useRef<string[]>([]);

  useLayoutEffect(() => {
    if (pendingRelease.current.length === 0) return;
    const targets = pendingRelease.current
      .map((id) => rows.current.get(id))
      .filter((el): el is HTMLLIElement => Boolean(el));
    pendingRelease.current = [];
    // Hide at once (no flash), let the height/layout enter animation make
    // room and settle, then spiral out from final positions.
    for (const t of targets) t.style.visibility = "hidden";
    const timer = setTimeout(() => {
      void hole.current?.release(targets).then(() => setBusy(false));
    }, 380);
    return () => clearTimeout(timer);
  }, [items]);

  const toggle = (id: string) =>
    setSelected((cur) => (cur.includes(id) ? cur.filter((s) => s !== id) : [...cur, id]));

  async function remove() {
    if (busy || selected.length === 0) return;
    setBusy(true);
    const gone = items.filter((m) => selected.includes(m.id));
    const targets = selected
      .map((id) => rows.current.get(id))
      .filter((el): el is HTMLLIElement => Boolean(el));
    const btn = deleteBtn.current?.getBoundingClientRect();
    setDeleted(gone);
    await hole.current?.swallow(targets, {
      origin: btn ? { x: btn.x + btn.width / 2, y: btn.y + btn.height / 2 } : undefined,
    });
    setItems((cur) => cur.filter((m) => !selected.includes(m.id)));
    setSelected([]);
    setBusy(false);
  }

  function undo() {
    if (busy || deleted.length === 0) return;
    setBusy(true);
    pendingRelease.current = deleted.map((m) => m.id);
    setItems((cur) => MAIL.filter((m) => cur.some((c) => c.id === m.id) || deleted.some((d) => d.id === m.id)));
    setDeleted([]);
  }

  return (
    <div
      className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-4 text-foreground sm:p-8"
      onKeyDown={(e) => {
        if ((e.key === "Delete" || e.key === "Backspace") && selected.length > 0) void remove();
      }}
    >
      <div className="grid w-full max-w-[480px] justify-items-center gap-4 py-6">
        <section className="w-full overflow-hidden bg-surface max-sm:bg-transparent sm:rounded-[24px] sm:border sm:border-border">
          <div className="flex h-[60px] items-center justify-between py-2 pe-3 ps-[18px] sm:border-b sm:border-border-subtle">
            <span className="text-sm font-medium">Inbox</span>
            <button
              ref={deleteBtn}
              type="button"
              disabled={busy || selected.length === 0}
              onClick={() => void remove()}
              className={`flex h-8 cursor-pointer items-center gap-2 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium transition-opacity focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default ${
                selected.length === 0 ? "invisible" : ""
              }`}
            >
              <Trash2 size={16} aria-hidden />
              Delete {selected.length}
            </button>
          </div>
          <BlackHole ref={hole}>
            <ul className="h-[312px] p-1.5">
              <AnimatePresence initial={false}>
                {items.map((mail) => {
                  const active = selected.includes(mail.id);
                  return (
                    <motion.li
                      key={mail.id}
                      ref={(el) => { if (el) rows.current.set(mail.id, el); }}
                      layout
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 60, opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggle(mail.id)}
                        className={`flex h-[60px] w-full cursor-pointer items-center gap-3 rounded-[14px] px-3 py-2.5 text-start focus-visible:outline-2 focus-visible:outline-accent ${
                          active ? "bg-[color-mix(in_oklab,var(--accent)_8%,var(--surface))]" : ""
                        }`}
                      >
                        <span
                          aria-hidden
                          className={`grid size-[18px] flex-none place-items-center rounded-[5px] border ${
                            active ? "border-accent bg-accent text-white" : "border-border-strong text-transparent"
                          }`}
                        >
                          <Check size={14} strokeWidth={2.5} />
                        </span>
                        <img
                          alt=""
                          aria-hidden
                          src={mail.orb}
                          className="size-8 flex-none rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]"
                        />
                        <span className="grid min-w-0 flex-1 gap-px">
                          <span className="truncate text-[13px] font-medium leading-[1.45]">{mail.name}</span>
                          <span className="truncate text-[13px] leading-[1.45] text-muted">{mail.subject}</span>
                        </span>
                        <span className="flex-none text-xs text-muted max-sm:hidden">{mail.time}</span>
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </BlackHole>
        </section>
        <div aria-live="polite" className="h-9">
          {deleted.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex h-9 items-center gap-4 rounded-full border border-border bg-surface px-4 text-[13px] shadow-sm"
            >
              <span className="text-muted">
                {deleted.length} conversation{deleted.length === 1 ? "" : "s"} deleted
              </span>
              <button
                type="button"
                onClick={undo}
                className="cursor-pointer focus-visible:outline-2 focus-visible:outline-accent"
              >
                Undo
              </button>
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
