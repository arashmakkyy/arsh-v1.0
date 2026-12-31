import { McpServers } from "../../components/arsh/blocks/mcp-servers";

export function McpServersDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[650px]">
        <McpServers />
      </div>
    </div>
  );
}
