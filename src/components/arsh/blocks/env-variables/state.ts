import { useMemo, useRef, useState } from "react";
import type { ParsedLine } from "./panels";
import { envName } from "./sample-data";
import type { EnvName, EnvVariable } from "./types";

export function useEnvVariables(
  initial: EnvVariable[],
  onChange?: (variables: EnvVariable[]) => void,
  onRedeploy?: (environments: EnvName[]) => void | Promise<void>,
) {
  const [rows, setRows] = useState<EnvVariable[]>(initial);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<"variables" | "compare">("variables");
  const [panel, setPanel] = useState<null | "one" | "paste">(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [changedIds, setChangedIds] = useState<Set<string>>(new Set());
  const [changedEnvs, setChangedEnvs] = useState<Set<EnvName>>(new Set());
  const [changeCount, setChangeCount] = useState(0);
  const [glowIds, setGlowIds] = useState<Set<string>>(new Set());
  const [deployState, setDeployState] = useState<"idle" | "pending" | "done" | "failed">("idle");
  const [announcement, setAnnouncement] = useState("");
  const idRef = useRef(0);

  const sorted = useMemo(
    () => [...rows].sort((x, y) => x.key.localeCompare(y.key)),
    [rows],
  );
  const visible = sorted.filter((r) =>
    r.key.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const keyCount = new Set(rows.map((r) => r.key)).size;
  const countFor = (env: EnvName) => rows.filter((r) => r.environments.includes(env)).length;

  const commit = (next: EnvVariable[], envs: EnvName[], ids: string[], message: string) => {
    setRows(next);
    onChange?.(next);
    setChangedIds((prev) => new Set([...prev, ...ids]));
    setChangedEnvs((prev) => new Set([...prev, ...envs]));
    setChangeCount((c) => c + 1);
    setDeployState("idle");
    setAnnouncement(message);
  };

  const glow = (ids: string[]) => {
    setGlowIds(new Set(ids));
    window.setTimeout(() => setGlowIds(new Set()), 1600);
  };

  const toggleEnv = (row: EnvVariable, env: EnvName) => {
    const on = row.environments.includes(env);
    if (on && row.environments.length === 1) {
      setNotes({ [row.id]: "A value needs at least one environment. Remove it instead." });
      return;
    }
    if (!on && rows.some((r) => r.id !== row.id && r.key === row.key && r.environments.includes(env))) {
      setNotes({
        [row.id]: `${row.key} already has a ${envName(env)} value. Turn it off on that row first.`,
      });
      return;
    }
    setNotes({});
    const next = rows.map((r) =>
      r.id === row.id
        ? { ...r, environments: on ? r.environments.filter((e) => e !== env) : [...r.environments, env] }
        : r,
    );
    commit(next, [env], [row.id], `${row.key} ${on ? "removed from" : "added to"} ${envName(env)}`);
  };

  const saveValue = (row: EnvVariable, value: string, sensitive: boolean) => {
    const next = rows.map((r) =>
      r.id === row.id ? { ...r, value, sensitive, updated: "Just now", updatedBy: "You" } : r,
    );
    commit(next, row.environments, [row.id], `${row.key} saved`);
    glow([row.id]);
  };

  const removeRow = (row: EnvVariable) => {
    commit(
      rows.filter((r) => r.id !== row.id),
      row.environments,
      [],
      `${row.key} removed`,
    );
  };

  const addVariable = (key: string, value: string, envs: EnvName[], sensitive: boolean) => {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(key))
      return "Keys start with a letter or underscore and use letters, numbers, and underscores.";
    if (!value.trim()) return "Enter a value.";
    if (envs.length === 0) return "Choose at least one environment.";
    if (rows.some((r) => r.key === key && r.environments.some((e) => envs.includes(e))))
      return `${key} is already set in one of those environments.`;
    const id = `added-${++idRef.current}`;
    commit(
      [...rows, { id, key, value, environments: envs, sensitive, updated: "Just now", updatedBy: "You" }],
      envs,
      [id],
      `${key} added`,
    );
    glow([id]);
    setPanel(null);
    return "";
  };

  const importLines = (lines: ParsedLine[], envs: EnvName[]) => {
    let next = [...rows];
    const ids: string[] = [];
    for (const line of lines) {
      const existing = next.find(
        (r) => r.key === line.key && r.environments.some((e) => envs.includes(e)),
      );
      if (existing && line.status === "replace") {
        next = next.map((r) =>
          r.id === existing.id
            ? { ...r, value: line.value, environments: [...new Set([...r.environments, ...envs])], updated: "Just now", updatedBy: "You" }
            : r,
        );
        ids.push(existing.id);
      } else {
        const id = `imported-${++idRef.current}`;
        next = [...next, { id, key: line.key, value: line.value, environments: envs, updated: "Just now", updatedBy: "You" }];
        ids.push(id);
      }
    }
    commit(next, envs, ids, `${lines.length} variables imported`);
    glow(ids);
    setPanel(null);
  };

  const copyTo = (row: EnvVariable, env: EnvName) => {
    const next = rows.map((r) =>
      r.id === row.id ? { ...r, environments: [...r.environments, env] } : r,
    );
    commit(next, [env], [row.id], `${row.key} copied to ${envName(env)}`);
  };

  const redeploy = async () => {
    const envs = [...changedEnvs];
    setDeployState("pending");
    try {
      if (onRedeploy) await onRedeploy(envs);
      else await new Promise((r) => window.setTimeout(r, 1400));
      setDeployState("done");
      setRows((prev) =>
        prev.map((r) =>
          changedIds.has(r.id) ? { ...r, updated: "Just now", updatedBy: "You" } : r,
        ),
      );
      setChangedIds(new Set());
      setChangedEnvs(new Set());
      setChangeCount(0);
      setAnnouncement(`Redeployed ${envs.map(envName).join(" and ")}`);
      window.setTimeout(() => setDeployState("idle"), 6000);
    } catch {
      setDeployState("failed");
      setAnnouncement("Redeploy failed. Changes are still queued.");
    }
  };

  const envListText = [...changedEnvs].map(envName).join(" and ");
  return {
    rows, setRows, search, setSearch, view, setView, panel, setPanel, notes,
    changedIds, changedEnvs, changeCount, glowIds, deployState, announcement,
    sorted, visible, keyCount, countFor, toggleEnv, saveValue, removeRow,
    addVariable, importLines, copyTo, redeploy, envListText,
  };
}
