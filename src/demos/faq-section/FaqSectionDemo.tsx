import { useState } from "react";
import { FaqSection, type FaqItem, type FaqSectionVariant } from "../../components/arsh/blocks/faq-section";
import SegmentedControl from "../../components/arsh/components/segmented-control";

const items: FaqItem[] = [
  { question: "What is Arsh?", answer: "Arsh is a library of React components and blocks built on Motion and Radix. You copy the source into your project, so every line is yours to change.", category: "General" },
  { question: "Does it work with my design system?", answer: "Yes. Components read semantic tokens such as surface, border, and accent, so mapping them to your palette takes one stylesheet.", category: "General" },
  { question: "Is reduced motion supported?", answer: "Every animation has a reduced motion branch. It keeps the final state, focus, and feedback while removing travel and looping.", category: "General" },
  { question: "Which frameworks are supported?", answer: "Arsh targets React 19 and Next.js 16. The components are client components and also run in Vite and React Router apps.", category: "Technical" },
  { question: "How do I install a component?", answer: "Run the shadcn CLI with the component name, or copy the files by hand. Each page lists the packages it needs.", category: "Technical" },
  { question: "How do updates work?", answer: "New components and fixes ship in small releases. Run the CLI again to pull the latest version of anything you installed.", category: "Technical" },
  { question: "Can I use Arsh in client projects?", answer: "Yes. Free components are MIT licensed, and a Pro license covers commercial work for you or your team.", category: "Licensing" },
  { question: "What happens when my plan ends?", answer: "You keep every component you installed. Renewing only matters for new releases and updates.", category: "Licensing" },
];

const variantOptions = [
  { value: "accordion", label: "Accordion" },
  { value: "columns", label: "Two column" },
  { value: "search", label: "Searchable" },
];

export function FaqSectionDemo() {
  const [variant, setVariant] = useState<FaqSectionVariant>("accordion");
  const [asked, setAsked] = useState(false);
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex justify-center">
        <SegmentedControl label="FAQ layout" options={variantOptions} value={variant} onValueChange={(next) => setVariant(next as FaqSectionVariant)} />
      </div>
      <div className="rounded-panel border border-border bg-surface p-6">
        <FaqSection
          key={variant}
          variant={variant}
          items={items}
          contact={{
            label: asked ? "Message sent to support" : "Still have a question?",
            description: asked ? "Hannah will reply within a day." : "Our team replies within a day.",
            onClick: () => setAsked(true),
          }}
        />
      </div>
    </div>
  );
}
