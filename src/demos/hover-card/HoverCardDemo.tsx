import { avatar } from "../_shared/media";
import { HoverCard, HoverCardProfile } from "../../components/arsh/components/hover-card";

export function HoverCardDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-8 shadow-resting">
          <HoverCard
            content={
              <HoverCardProfile
                name="Emma Collins"
                role="Product designer, Payments"
                avatar={avatar("emma-collins")}
                bio="Designs calm, accessible interfaces for checkout and billing."
                stats={[
                  { label: "Projects", value: 12 },
                  { label: "Shipped", value: 48 },
                ]}
                meta="Lisbon · 14:30"
              />
            }
          >
            <button type="button" className="rounded-control border border-border bg-background px-3 py-1.5 text-sm font-medium text-accent">
              @Emma Collins
            </button>
          </HoverCard>
        </div>
      </div>
    </div>
  );
}
