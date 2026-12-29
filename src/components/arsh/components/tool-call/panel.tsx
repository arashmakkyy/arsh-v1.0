import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import { InputView, OutputView, outputCopyText } from "./output";
import { Section } from "./section";
import type { ToolCallData, ToolCallLabels, ToolCallStatus } from "./types";

export function ToolCallPanel({
  call,
  status,
  open,
  panelId,
  labels,
  reduced,
  customOutput,
  announce,
}: {
  call: ToolCallData;
  status: ToolCallStatus;
  open: boolean;
  panelId: string;
  labels: ToolCallLabels;
  reduced: boolean;
  customOutput: ReactNode;
  announce: (msg: string) => void;
}) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          id={panelId}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={pickTransition(reduced, motionTokens.spring.smooth)}
          className="overflow-hidden"
        >
          <div className="space-y-2 ps-[34px] pe-2.5 pb-2.5 @max-[440px]:ps-2.5">
            {call.input && (
              <Section
                title={labels.input}
                copyText={JSON.stringify(call.input, null, 2)}
                labels={labels}
                announce={announce}
              >
                <InputView input={call.input} />
              </Section>
            )}
            {status === "error" ? (
              <Section
                title={labels.error}
                copyText={call.message}
                labels={labels}
                announce={announce}
              >
                <div className="rounded-[14px] bg-surface-muted px-2.5 py-2">
                  <p dir="auto" className="text-[13px] leading-[19px] text-foreground">
                    {call.message}
                  </p>
                </div>
              </Section>
            ) : (
              <Section
                title={labels.output}
                copyText={outputCopyText(call)}
                labels={labels}
                announce={announce}
              >
                {customOutput ??
                  (call.output ? (
                    <OutputView call={call} labels={labels} />
                  ) : (
                    <div className="rounded-[14px] bg-surface-muted px-2.5 py-2">
                      <p className="text-[13px] leading-[19px] text-secondary">
                        {status === "approval"
                          ? labels.runsAfterAllow
                          : status === "denied"
                            ? labels.denied
                            : labels.running}
                      </p>
                    </div>
                  ))}
              </Section>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
