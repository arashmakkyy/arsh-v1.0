import { ServerRow } from "./row";
import type { McpPermission, McpServer } from "./types";

interface ListProps {
  servers: McpServer[];
  openId: string | null;
  onToggleOpen: (id: string) => void;
  onHover: (id: string | null) => void;
  onToggleTool: (serverId: string, toolId: string, enabled: boolean) => void;
  onPermission: (serverId: string, permission: McpPermission) => void;
  onAction: (server: McpServer) => void;
  onRemove: (server: McpServer) => void;
  registerHead: (id: string, el: HTMLButtonElement | null) => void;
  focusHead: (id: string) => void;
  activeHeadId: () => string | null;
}

export function ServerList({
  servers, openId, onToggleOpen, onHover, onToggleTool, onPermission,
  onAction, onRemove, registerHead, focusHead, activeHeadId,
}: ListProps) {
  return (
    <ul
      aria-label="Connected servers"
      className="h-[340px] overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onKeyDown={(e) => {
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
        const ids = servers.map((s) => s.id);
        const current = ids.indexOf(activeHeadId() ?? "");
        if (current < 0) return;
        e.preventDefault();
        const next = e.key === "Home" ? 0
          : e.key === "End" ? ids.length - 1
          : Math.min(ids.length - 1, Math.max(0,
              current + (e.key === "ArrowDown" ? 1 : -1)));
        focusHead(ids[next] ?? ids[0] ?? "");
      }}
    >
      {servers.map((s) => (
        <ServerRow
          key={s.id} server={s} open={openId === s.id}
          onToggleOpen={() => onToggleOpen(s.id)}
          onHover={onHover}
          onToggleTool={(toolId, enabled) => onToggleTool(s.id, toolId, enabled)}
          onPermission={(permission) => onPermission(s.id, permission)}
          onAction={() => onAction(s)}
          onRemove={() => onRemove(s)}
          registerHead={(el) => registerHead(s.id, el)}
        />
      ))}
    </ul>
  );
}
