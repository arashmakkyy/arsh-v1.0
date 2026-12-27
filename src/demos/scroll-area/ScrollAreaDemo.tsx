import { ScrollArea } from "../../components/arsh/components/scroll-area";

export function ScrollAreaDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <ScrollArea label="Activity log" maxHeight={240} className="rounded-surface border border-border bg-surface shadow-resting">
          <ul className="grid gap-0 divide-y divide-border-subtle">
            {["Emma published a new release", "Marcus merged the checkout refactor", "Jasmine updated the tokens", "Olivia added RTL tests", "Sofia reviewed the pricing page", "Ryan invited two teammates", "Hannah resolved a support thread", "Chloe exported the monthly report"].map((entry) => (
              <li key={entry} className="px-4 py-3 text-sm text-secondary">{entry}</li>
            ))}
          </ul>
        </ScrollArea>
      </div>
    </div>
  );
}
