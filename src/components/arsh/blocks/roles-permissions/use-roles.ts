import { useMemo, useRef, useState } from "react";
import { ALL_PERMISSION_IDS, GROUPS, GRANTED, ROLES, type Role } from "./data";
import type { BoxState } from "./parts";

export type Grants = Record<string, string[]>;
export const cloneGrants = (g: Grants): Grants =>
  Object.fromEntries(Object.entries(g).map(([k, v]) => [k, [...v]]));

export function useRoles() {
  const [roles, setRoles] = useState<Role[]>(ROLES);
  const [grants, setGrants] = useState<Grants>(() => cloneGrants(GRANTED));
  const [saved, setSaved] = useState<{ roles: Role[]; grants: Grants }>({
    roles: ROLES,
    grants: cloneGrants(GRANTED),
  });
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [band, setBand] = useState<{ x: number; w: number } | null>(null);
  const [menuRole, setMenuRole] = useState<string | null>(null);
  const [phase, setPhase] = useState<"idle" | "saving" | "saved">("idle");
  const [announce, setAnnounce] = useState("");
  const [activeCell, setActiveCell] = useState("g-projects:owner");
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());

  const isNewRole = (role: Role) => !!role.isNew && !saved.roles.some((r) => r.id === role.id);
  const changedRoles = useMemo(
    () =>
      roles.filter((role) => {
        if (isNewRole(role)) return true;
        const now = new Set(grants[role.id] ?? []);
        const before = new Set(saved.grants[role.id] ?? []);
        return now.size !== before.size || [...now].some((id) => !before.has(id));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [roles, grants, saved],
  );
  const changeCount = useMemo(() => {
    let count = 0;
    for (const role of roles) {
      if (isNewRole(role)) count += 1;
      const now = new Set(grants[role.id] ?? []);
      const before = new Set(saved.grants[role.id] ?? []);
      for (const id of ALL_PERMISSION_IDS) if (now.has(id) !== before.has(id)) count += 1;
    }
    return count;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roles, grants, saved]);
  const affected = changedRoles.reduce((sum, r) => sum + r.people, 0);

  const grantedSet = (roleId: string) =>
    new Set(roleId === "owner" ? ALL_PERMISSION_IDS : grants[roleId] ?? []);
  const boxState = (role: Role, ids: string[]): BoxState => {
    const set = grantedSet(role.id);
    const on = ids.filter((id) => set.has(id)).length;
    return on === ids.length ? "on" : on === 0 ? "off" : "mixed";
  };
  const cellChanged = (role: Role, permId: string) =>
    (grants[role.id] ?? []).includes(permId) !== (saved.grants[role.id] ?? []).includes(permId);

  const togglePermission = (role: Role, permId: string, verb: string) => {
    if (role.locked) return;
    setGrants((prev) => {
      const set = new Set(prev[role.id] ?? []);
      const on = !set.has(permId);
      if (on) set.add(permId);
      else set.delete(permId);
      setAnnounce(`${role.name} can ${on ? "now" : "no longer"} ${verb}`);
      return { ...prev, [role.id]: [...set] };
    });
  };
  const toggleGroup = (role: Role, groupId: string) => {
    if (role.locked) return;
    const group = GROUPS.find((g) => g.id === groupId)!;
    const all = group.permissions.every((p) => grantedSet(role.id).has(p.id));
    setGrants((prev) => {
      const next = new Set(prev[role.id] ?? []);
      group.permissions.forEach((p) => (all ? next.delete(p.id) : next.add(p.id)));
      return { ...prev, [role.id]: [...next] };
    });
    setAnnounce(`${role.name}: ${all ? "removed" : "granted"} all ${group.name.toLowerCase()} permissions`);
  };
  const duplicateRole = (role: Role) => {
    const copy: Role = {
      id: `${role.id}-copy-${roles.length}`,
      name: `${role.name} copy`,
      people: 0,
      members: "No members yet",
      isNew: true,
    };
    setRoles((prev) => {
      const at = prev.indexOf(role) + 1;
      return [...prev.slice(0, at), copy, ...prev.slice(at)];
    });
    setGrants((prev) => ({ ...prev, [copy.id]: [...(prev[role.id] ?? [])] }));
    setMenuRole(null);
    setAnnounce(`${copy.name} created`);
  };
  const revertRole = (role: Role) => {
    if (isNewRole(role)) setRoles((prev) => prev.filter((r) => r.id !== role.id));
    else setGrants((prev) => ({ ...prev, [role.id]: [...(saved.grants[role.id] ?? [])] }));
    setMenuRole(null);
    setAnnounce(`${role.name} reverted`);
  };
  const discard = () => {
    setRoles(saved.roles);
    setGrants(cloneGrants(saved.grants));
    setAnnounce("Changes discarded");
  };
  const save = () => {
    setPhase("saving");
    setAnnounce("Saving permissions");
    window.setTimeout(() => {
      const settled = roles.map((r) => ({ ...r, isNew: false }));
      setSaved({ roles: settled, grants: cloneGrants(grants) });
      setRoles(settled);
      setPhase("saved");
      setAnnounce("Permissions saved");
      window.setTimeout(() => setPhase("idle"), 1600);
    }, 900);
  };
  const toggleCollapsed = (groupId: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });

  const visibleRows = () =>
    GROUPS.flatMap((g) => [
      roles.map((r) => `g-${g.id}:${r.id}`),
      ...(collapsed.has(g.id) ? [] : g.permissions.map((p) => roles.map((r) => `${p.id}:${r.id}`))),
    ]);
  const cellKeyDown = (e: React.KeyboardEvent, key: string) => {
    const rows = visibleRows();
    const rowIdx = rows.findIndex((r) => r.includes(key));
    const rowKeys = rows[rowIdx] ?? [key];
    const col = rowKeys.indexOf(key);
    let next: string | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const dir = (e.key === "ArrowRight" ? 1 : -1) * (document.dir === "rtl" ? -1 : 1);
      next = rowKeys[Math.min(rowKeys.length - 1, Math.max(0, col + dir))];
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const target = rows[Math.min(rows.length - 1, Math.max(0, rowIdx + (e.key === "ArrowDown" ? 1 : -1)))];
      next = target?.[Math.min(col, target.length - 1)];
    } else if (e.key === "Home") next = e.ctrlKey ? rows[0]?.[0] : rowKeys[0];
    else if (e.key === "End") next = e.ctrlKey ? rows[rows.length - 1]?.at(-1) : rowKeys.at(-1);
    if (next) {
      e.preventDefault();
      setActiveCell(next);
      cellRefs.current.get(next)?.focus();
    }
  };

  return {
    roles, collapsed, band, setBand, menuRole, setMenuRole, phase, announce,
    activeCell, setActiveCell, cellRefs, isNewRole, changedRoles, changeCount,
    affected, boxState, cellChanged, togglePermission, toggleGroup,
    duplicateRole, revertRole, discard, save, toggleCollapsed, cellKeyDown,
  };
}

export type RolesState = ReturnType<typeof useRoles>;
