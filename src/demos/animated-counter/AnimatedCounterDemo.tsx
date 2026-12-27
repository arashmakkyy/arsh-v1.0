import { AnimatedCounter } from "../../components/arsh/components/animated-counter";

export function AnimatedCounterDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <AnimatedCounter value={12480} label="Active workspaces" suffix="+" animateOnView={false} />
        </div>
      </div>
    </div>
  );
}
