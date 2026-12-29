"use client";

import { ModelTraining } from "../../components/arsh/components/model-training";

export function ModelTrainingDemo() {
  return (
    <div data-accent="blue"
      className="mx-auto flex min-h-full w-full max-w-[952px] items-center px-6 py-10">
      <ModelTraining
        classes={["Positive", "Negative"]}
        samples={12800}
        heldOutSamples={1600}
        epochs={12}
        lossFrom={0.69}
        lossTo={0.08}
        accuracy={94.2}
        target={90}
      />
    </div>
  );
}
