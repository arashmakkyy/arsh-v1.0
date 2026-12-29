import { Zap } from "lucide-react";
import { useState } from "react";
import { SERVER_RACK_UNITS, ServerRack, type ServerRackUnit } from "../../components/arsh/components/server-rack";

export function ServerRackDemo() {
  const [units, setUnits] = useState<ServerRackUnit[]>(SERVER_RACK_UNITS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const simulateFault = () => {
    const healthy = units.filter((u) => (u.status ?? "healthy") === "healthy" && u.kind !== "switch");
    const target =
      healthy.find((u) => u.id === "api-03") ?? healthy[Math.floor(Math.random() * healthy.length)];
    if (!target) return;
    setUnits((prev) =>
      prev.map((u) =>
        u.id === target.id
          ? { ...u, status: "error" as const, issue: u.issue ?? "Health check failing, 5xx rate at 38%" }
          : u,
      ),
    );
    setTouched(true);
    setOpenId(target.id);
  };

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground [@media(max-width:480px)]:p-3">
      <div className="w-full max-w-[760px]">
        <ServerRack
          units={units}
          openId={touched ? openId : undefined}
          onOpenChange={(id) => {
            setTouched(true);
            setOpenId(id);
          }}
          onStatusChange={(id, status) => {
            if (status === "healthy") {
              setUnits((prev) => prev.map((u) => (u.id === id ? { ...u, status: "healthy" as const } : u)));
            }
          }}
        />
        <div className="mt-3 flex justify-center px-2">
          <button
            type="button"
            onClick={simulateFault}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[13px] border border-border bg-surface px-3 text-[13px] font-medium text-foreground shadow-resting transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]"
          >
            <Zap size={14} aria-hidden />
            Simulate fault
          </button>
        </div>
      </div>
    </div>
  );
}
