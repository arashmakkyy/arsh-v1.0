import { BranchGraph } from "../../components/arsh/components/branch-graph";

export function BranchGraphDemo() {
  return (
    <div className="grid min-h-full w-full place-items-center bg-[color-mix(in_oklab,var(--foreground)_1%,var(--surface))] p-8 text-foreground">
      <div className="w-full max-w-[920px] p-2 max-[600px]:p-0">
        <BranchGraph />
      </div>
    </div>
  );
}
