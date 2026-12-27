import { Card } from "../../components/arsh/components/card";

export function CardDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center">
          <Card
            title="Design systems at scale"
            description="How shared tokens and motion presets keep 146 components consistent."
            meta="Emma Collins"
            status="Updated 2 hours ago"
            details={<p>Every item consumes the same OKLCH foundation, logical utilities, and Motion tokens, so themes and RTL work everywhere.</p>}
          />
        </div>
      </div>
    </div>
  );
}
