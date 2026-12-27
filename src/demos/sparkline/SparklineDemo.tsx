import { Sparkline } from "../../components/arsh/components/sparkline";

export function SparklineDemo() {
  const data = [12, 18, 15, 22, 21, 28, 26, 34, 31, 38, 42, 40, 47, 52];

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <div className="rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Sparkline data={data} label="Weekly signups" value="4,820" change="+8.2%" tone="success" width={320} height={88} area interactive />
        </div>
      </div>
    </div>
  );
}
