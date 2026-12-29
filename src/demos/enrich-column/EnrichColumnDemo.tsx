import { EnrichColumn } from "../../components/arsh/components/enrich-column";

export function EnrichColumnDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full min-h-[420px] w-full items-center justify-center bg-background px-2 py-4"
    >
      <EnrichColumn title="Accounts" autoRun={false} />
    </div>
  );
}
