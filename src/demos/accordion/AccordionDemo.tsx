import { Accordion } from "../../components/arsh/components/accordion";

export function AccordionDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface px-5 shadow-resting">
          <Accordion
            defaultOpen={0}
            items={[
              { title: "What is Arsh UI?", content: "A source-owned React registry built on Tailwind v4, Motion, and accessible primitives." },
              { title: "Does it support RTL?", content: "Every item uses logical properties and utilities, so layouts mirror automatically under dir=\"rtl\"." },
              { title: "How do I theme it?", content: "Set data-accent on an ancestor and toggle the dark class or data-theme=\"dark\" for dark mode." },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
