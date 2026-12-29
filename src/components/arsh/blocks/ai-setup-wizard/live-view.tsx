import { motion } from "motion/react";
import { fill, type AiSetupWizardLabels, type WizardModel, type WizardSource } from "./types";

export function LiveView({
  featureName,
  documents,
  model,
  behavior,
  sourceMarks,
  labels,
  reduced,
}: {
  featureName: string;
  documents: number;
  model?: WizardModel;
  behavior: string;
  sourceMarks: WizardSource[];
  labels: AiSetupWizardLabels;
  reduced: boolean;
}) {
  const rows = [
    {
      term: labels.summarySources,
      value: (
        <>
          <span className="flex items-center gap-1">
            {sourceMarks.slice(0, 3).map((s) => (
              <span
                key={s.id}
                className="flex size-3.5 items-center justify-center overflow-hidden [&>span]:size-3.5 [&_svg]:size-3.5"
              >
                {s.mark}
              </span>
            ))}
          </span>
          {fill(labels.documents, { documents: documents.toLocaleString("en-US") })}
        </>
      ),
    },
    {
      term: labels.summaryModel,
      value: (
        <>
          <span className="flex size-3.5 items-center justify-center">{model?.mark}</span>
          {model?.name}
        </>
      ),
    },
    { term: labels.summaryBehavior, value: behavior },
  ];
  return (
    <div className="flex h-full flex-col items-center pt-[51px]">
      <svg width={20} height={20} viewBox="0 0 24 24" aria-hidden className="text-success">
        <motion.path
          d="M20 6 9 17l-5-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: reduced ? 1 : 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <h4 className="mt-3 font-display text-[15px] leading-[16.5px] font-medium">
        <bdi dir="ltr">{fill(labels.isLive, { feature: featureName })}</bdi>
      </h4>
      <p className="mt-1 text-[13px] leading-5 text-muted">
        <bdi dir="ltr">{labels.liveSubline}</bdi>
      </p>
      <dl className="mt-5 w-full max-w-[400px] rounded-lg border border-border">
        {rows.map((row) => (
          <div key={row.term} className="flex h-10 items-center gap-3 px-4">
            <dt className="text-[13px] leading-5 font-medium text-muted">{row.term}</dt>
            <dd className="ms-auto flex items-center gap-2 text-[13px] leading-5">
              <bdi dir="ltr" className="flex items-center gap-2">
                {row.value}
              </bdi>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
