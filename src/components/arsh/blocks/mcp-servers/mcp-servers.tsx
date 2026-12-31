import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "./cn";
import { SAMPLE_DIRECTORY, SAMPLE_SERVERS } from "./data";
import { McpHeader } from "./header";
import { motionTokens, pickTransition } from "./motion";
import { ServerList } from "./list";
import { SheetView, type SheetStep } from "./sheet";
import type { McpDirectoryEntry, McpServer, McpServersProps, McpTool } from "./types";
import { serverTokens, serverToolsOn } from "./types";
export function McpServers({
  servers: serversProp, directory = SAMPLE_DIRECTORY, budget = 8000,
  title = "MCP servers", clientName = "Northwind agent",
  account = { name: "Emma Collins", email: "emma@northwind.dev" },
  onToggleTool, onConnect, onRemove, onPermissionChange, className,
}: McpServersProps) {
  const [servers, setServers] = useState<McpServer[]>(() => serversProp ?? SAMPLE_SERVERS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<SheetStep | null>(null);
  const [query, setQuery] = useState("");
  const [url, setUrl] = useState("");
  const [announce, setAnnounce] = useState("");
  const [removed, setRemoved] = useState<{ server: McpServer; index: number } | null>(null);
  const timers = useRef<number[]>([]);
  const heads = useRef(new Map<string, HTMLButtonElement>());
  const trigger = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => { if (serversProp) setServers(serversProp); }, [serversProp]);
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const connected = servers.filter((s) => s.status === "connected");
  const totalTools = connected.reduce((a, s) => a + serverToolsOn(s), 0);
  const totalTokens = connected.reduce((a, s) => a + serverTokens(s), 0);
  const highlight = hoverId ?? openId;
  const addedIds = useMemo(() => new Set(servers.map((s) => s.id)), [servers]);
  const patch = (id: string, fn: (s: McpServer) => McpServer) =>
    setServers((list) => list.map((s) => (s.id === id ? fn(s) : s)));
  const toggleTool = (serverId: string, toolId: string, enabled: boolean) => {
    patch(serverId, (s) => ({ ...s, tools: s.tools.map((t) => (t.id === toolId ? { ...t, enabled } : t)) }));
    onToggleTool?.(serverId, toolId, enabled);
    setAnnounce(`${toolId} ${enabled ? "on" : "off"}.`);
  };
  const removeServer = (server: McpServer) => {
    if (removed) onRemove?.(removed.server.id);
    const index = servers.findIndex((s) => s.id === server.id);
    setServers((list) => list.filter((s) => s.id !== server.id));
    if (openId === server.id) setOpenId(null);
    setRemoved({ server, index });
    setAnnounce(`${server.name} removed.`);
    later(() => {
      setRemoved((cur) => {
        if (cur?.server.id === server.id) { onRemove?.(server.id); return null; }
        return cur;
      });
    }, 6000);
  };
  const undoRemove = () => {
    if (!removed) return;
    setServers((list) => {
      const next = [...list];
      next.splice(Math.min(removed.index, next.length), 0, removed.server);
      return next;
    });
    setAnnounce(`${removed.server.name} restored.`);
    setRemoved(null);
  };
  const closeSheet = () => { setSheet(null); setQuery(""); setUrl(""); trigger.current?.focus(); };
  const startDiscover = async (
    entry: McpDirectoryEntry, kind: "directory" | "url" | "reconnect",
  ) => {
    setSheet({ kind: "discover", entry, revealed: 0, done: false });
    setAnnounce(`Discovering tools on ${entry.name}.`);
    let tools: McpTool[] = entry.tools;
    try {
      const result = await onConnect?.({
        kind, serverId: entry.id, name: entry.name,
        transport: entry.transport, endpoint: entry.endpoint,
      });
      if (result?.length) {
        tools = result.map((t) => ({
          ...t, enabled: t.enabled ?? t.access === "read",
        }));
      }
    } catch (err) {
      setSheet({
        kind: "discover", entry: { ...entry, tools }, revealed: 0, done: false,
        error: err instanceof Error ? err.message : "The server closed the connection.",
      });
      return;
    }
    const full = { ...entry, tools };
    tools.forEach((_, i) => {
      later(() => setSheet((cur) =>
        cur?.kind === "discover" && cur.entry.id === entry.id
          ? { ...cur, entry: full, revealed: i + 1, done: i === tools.length - 1 }
          : cur), 1300 + i * 450);
    });
    later(() => setAnnounce(
      `Found ${tools.length} tools on ${entry.name}. Reads are on, writes are off.`,
    ), 1300 + tools.length * 450);
  };
  const confirmAdd = () => {
    if (sheet?.kind !== "discover") return;
    const { entry } = sheet;
    const server: McpServer = {
      id: entry.id, name: entry.name, brand: entry.brand,
      transport: entry.transport, endpoint: entry.endpoint,
      status: "connected", permission: "allow-reads", scopes: entry.scopes,
      tools: entry.tools,
    };
    setServers((list) => list.some((s) => s.id === entry.id)
      ? list.map((s) => (s.id === entry.id ? { ...server, permission: s.permission } : s))
      : [server, ...list]);
    setAnnounce(`${entry.name} connected.`);
    closeSheet();
  };
  const pickEntry = (entry: McpDirectoryEntry) => {
    if (entry.auth === "oauth") setSheet({ kind: "authorize", entry });
    else void startDiscover(entry, "directory");
  };
  const connectUrl = () => {
    const value = url.trim();
    if (!value) return;
    let host = value;
    try { host = new URL(value).hostname; } catch { /* keep raw */ }
    const name = host.replace(/^mcp\./, "").split(".")[0] || "Custom server";
    void startDiscover({
      id: `url-${host}`, name: name.charAt(0).toUpperCase() + name.slice(1),
      description: "", transport: "remote", endpoint: value, auth: "none",
      tools: [
        { id: "list_tools", name: "list_tools", access: "read", tokens: 240, enabled: true },
        { id: "search", name: "search", access: "read", tokens: 310, enabled: true },
        { id: "create", name: "create", access: "write", tokens: 420, enabled: false },
      ],
    }, "url");
  };
  const serverAction = (s: McpServer) => {
    trigger.current = document.activeElement as HTMLElement;
    if (s.status === "needs-auth") {
      setSheet({
        kind: "authorize", reconnect: true,
        entry: {
          id: s.id, name: s.name, brand: s.brand, description: "",
          transport: s.transport, endpoint: s.endpoint, auth: "oauth",
          scopes: s.scopes, tools: s.tools,
        },
      });
      return;
    }
    patch(s.id, (x) => ({ ...x, status: "connecting" }));
    setAnnounce(`Reconnecting to ${s.name}.`);
    void (async () => {
      try {
        await onConnect?.({
          kind: "retry", serverId: s.id, name: s.name,
          transport: s.transport, endpoint: s.endpoint,
        });
        later(() => {
          patch(s.id, (x) => ({ ...x, status: "connected", error: undefined }));
          setAnnounce(`${s.name} connected.`);
        }, 900);
      } catch (err) {
        patch(s.id, (x) => ({
          ...x, status: "error",
          error: err instanceof Error ? err.message : x.error,
        }));
      }
    })();
  };
  return (
    <section
      aria-label={title}
      className={cn(
        "@container relative w-full max-w-[720px] overflow-hidden rounded-[24px] border border-border bg-surface text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground",
        className,
      )}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && removed) {
          e.preventDefault(); undoRemove();
        }
      }}
    >
      <div inert={sheet ? true : undefined}>
        <McpHeader
          title={title} totalTools={totalTools} totalTokens={totalTokens}
          budget={budget} connected={connected} highlight={highlight}
          onAdd={(el) => { trigger.current = el; setSheet({ kind: "directory" }); }}
        />
        <ServerList
          servers={servers} openId={openId}
          onToggleOpen={(id) => setOpenId(openId === id ? null : id)}
          onHover={setHoverId} onToggleTool={toggleTool}
          onPermission={(id, permission) => {
            patch(id, (x) => ({ ...x, permission }));
            onPermissionChange?.(id, permission);
            const name = servers.find((x) => x.id === id)?.name;
            setAnnounce(`${name}: ${permission === "ask" ? "Ask every time" : "Always allow reads"}.`);
          }}
          onAction={serverAction} onRemove={removeServer}
          registerHead={(id, el) => {
            if (el) heads.current.set(id, el); else heads.current.delete(id);
          }}
          focusHead={(id) => heads.current.get(id)?.focus()}
          activeHeadId={() => servers.find(
            (x) => heads.current.get(x.id) === document.activeElement)?.id ?? null}
        />
      </div>
      <AnimatePresence>
        {removed && !sheet && (
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={pickTransition(reduced, motionTokens.spring.responsive)}
            className="absolute bottom-3 start-1/2 z-30 flex -translate-x-1/2 items-center gap-3 rounded-full border border-border bg-surface py-1.5 ps-4 pe-1.5 shadow-[0_8px_24px_-8px_oklch(0%_0_0/0.25)]"
          >
            <span className="whitespace-nowrap">Removed {removed.server.name}</span>
            <button type="button" onClick={undoRemove}
              className="cursor-pointer rounded-full bg-surface-muted px-3 py-1 font-medium outline-none hover:bg-border-subtle focus-visible:ring-2 focus-visible:ring-accent">
              Undo
            </button>
          </motion.div>
        )}
        {sheet && (
          <SheetView
            key="sheet" step={sheet} directory={directory} addedIds={addedIds}
            query={query} url={url} clientName={clientName} account={account}
            onQuery={setQuery} onUrl={setUrl} onPick={pickEntry}
            onConnectUrl={connectUrl}
            onBack={() => setSheet({ kind: "directory" })}
            onClose={closeSheet}
            onAuthorize={() => {
              if (sheet.kind === "authorize") {
                void startDiscover(sheet.entry, sheet.reconnect ? "reconnect" : "directory");
              }
            }}
            onConfirmAdd={confirmAdd}
            onRetryDiscover={() => {
              if (sheet.kind === "discover") void startDiscover(sheet.entry, "directory");
            }}
          />
        )}
      </AnimatePresence>
      <p role="status" aria-live="polite" className="sr-only">{announce}</p>
    </section>
  );
}
