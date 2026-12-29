"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { HuggingFaceLogo, MetaLogo, QwenLogo } from "../../lib/brand-icons";
import { LossChart, VAL_COLOR } from "./chart";
import { Events, Stats, StatusBadge, fmtDuration, fmtLr } from "./parts";
import { RunFooter } from "./footer";
import type { DeployState } from "./footer";
import { useTrainingRunSimulation } from "./simulation";
import { DEFAULT_LABELS } from "./types";
import type { TrainingMetric, TrainingRunProps } from "./types";

export function QwenColorMark({ size = 24 }: { size?: number }) {
  // Reference glyph sits inside its 24px box with padding; scale to match.
  return (
    <span className="inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <QwenLogo size={Math.round(size * 0.75)} />
    </span>
  );
}
export function MetaColorMark({ size = 24 }: { size?: number }) {
  return <MetaLogo size={size} />;
}
export function HuggingFaceMark({ size = 14 }: { size?: number }) {
  return (
    <span className="[filter:grayscale(1)_contrast(2.2)_invert(1)] dark:[filter:grayscale(1)_contrast(2.2)]">
      <HuggingFaceLogo size={size} />
    </span>
  );
}

export function TrainingRun(props: TrainingRunProps) {
  const simulated = useTrainingRunSimulation(props.scenario ?? "healthy", props.status === undefined);
  const p: TrainingRunProps = props.status === undefined
    ? { ...simulated, labels: props.labels, className: props.className }
    : props;
  const labels = { ...DEFAULT_LABELS, ...p.labels };
  const status = p.status ?? "queued";
  const step = p.step ?? 0;
  const totalSteps = p.totalSteps ?? 1;
  const epochs = p.epochs ?? 1;
  const loss = p.loss ?? [];
  const [inspect, setInspect] = useState<number | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [deploy, setDeploy] = useState<DeployState>({ phase: "idle" });
  const [copied, setCopied] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const cancelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    abortRef.current?.abort();
    if (cancelTimer.current) clearTimeout(cancelTimer.current);
  }, []);
  useEffect(() => {
    if (status !== "completed" && deploy.phase === "deploying") abortRef.current?.abort();
  }, [status, deploy.phase]);

  const inspected = inspect != null ? loss[inspect] : undefined;
  const latestTrain = [...loss].reverse().find((s) => s.train != null)?.train;
  const latestVal = [...loss].reverse().find((s) => s.val != null)?.val;
  const shownTrain = inspected?.train ?? latestTrain;
  const shownVal = inspected?.val ?? latestVal;
  const shownStep = inspected?.step ?? step;
  const epochNow = step === 0 ? 0 : Math.min(epochs, Math.floor((step / totalSteps) * epochs) + (step >= totalSteps ? 0 : 1));

  const badgeLabel = deploy.phase === "deployed" ? labels.deployed
    : status === "running" ? (loss.length === 0 ? labels.starting : labels.training)
    : labels[status];

  const stats: TrainingMetric[] = status === "completed" && p.metrics
    ? p.metrics.slice(0, 4)
    : status === "completed"
      ? [
          { label: labels.validationLoss, value: latestVal?.toFixed(3) ?? "—" },
          { label: labels.finalTrainLoss, value: latestTrain?.toFixed(3) ?? "—", hint: labels.smoothed },
          { label: labels.steps, value: step.toLocaleString("en-US") },
          { label: labels.duration, value: p.elapsed != null ? fmtDuration(p.elapsed) : "—" },
        ]
      : [
          { label: labels.epoch, value: `${epochNow} ${labels.of} ${epochs}` },
          { label: labels.learningRate, value: fmtLr(p.learningRate) },
          { label: labels.elapsed, value: p.elapsed != null ? fmtDuration(p.elapsed) : "0s" },
          {
            label: labels.eta,
            value: status === "paused" ? labels.onHold
              : status === "failed" || status === "cancelled" ? labels.stopped
              : p.eta != null
                ? `${status === "queued" ? `${labels.about} ` : ""}${fmtDuration(p.eta)}`
                : "—",
          },
        ];

  const startDeploy = async () => {
    if (!p.onDeploy) return;
    const controller = new AbortController();
    abortRef.current = controller;
    setDeploy({ phase: "deploying" });
    try {
      const result = await p.onDeploy(controller.signal);
      if (!controller.signal.aborted) setDeploy({ phase: "deployed", endpoint: result?.endpoint });
    } catch (err) {
      if (!controller.signal.aborted) {
        setDeploy({ phase: "error", message: err instanceof Error ? err.message : String(err) });
      }
    }
  };

  const handleCancel = () => {
    if (!confirmCancel) {
      setConfirmCancel(true);
      cancelTimer.current = setTimeout(() => setConfirmCancel(false), 3000);
      return;
    }
    if (cancelTimer.current) clearTimeout(cancelTimer.current);
    setConfirmCancel(false);
    p.onCancel?.();
  };

  const meta = [p.model?.name ?? "Qwen3.8 Max", ...(p.details ?? [])].join(" · ");
  const announcement = useMemo(
    () => `${p.name ?? "Fine-tuning job"}: ${badgeLabel}${p.notice ? `. ${p.notice}` : ""}`,
    [p.name, badgeLabel, p.notice],
  );

  return (
    <div className="@container w-full max-w-[640px]">
      <article
        aria-label={p.name ?? "Fine-tuning job"}
        className={`flex flex-col gap-4 rounded-[20px] border border-border bg-surface px-5 pt-5 pb-4 text-[13px] leading-5 text-foreground [@container(max-width:439px)]:rounded-none [@container(max-width:439px)]:border-0 [@container(max-width:439px)]:bg-transparent [@container(max-width:439px)]:px-4 [@container(max-width:439px)]:pt-4 ${p.className ?? ""}`}
        style={{
          ["--tr-accent-text" as string]:
            "light-dark(var(--accent), oklch(from var(--accent) max(l, min(calc(l + 0.14), 0.72)) c h))",
          ["--tr-green" as string]:
            "light-dark(var(--tone-green), oklch(from var(--tone-green) calc(l + 0.16) c h))",
          ["--tr-rose" as string]:
            "light-dark(var(--tone-rose), oklch(from var(--tone-rose) calc(l + 0.14) c h))",
        }}
      >
        <header className="grid min-h-10 grid-cols-[24px_minmax(0,1fr)_auto] items-start gap-x-3">
          <span className="row-span-2 flex size-6 shrink-0 items-center justify-center [@container(max-width:439px)]:row-span-1" aria-hidden>
            {p.model?.mark ?? <QwenLogo size={18} />}
          </span>
          <h3 className="min-w-0 truncate text-[13px] leading-[14.3px] font-medium">
            <bdi dir="auto">{p.name ?? "Fine-tuning job"}</bdi>
          </h3>
          <span className="row-span-2 [@container(max-width:439px)]:row-span-1">
            <StatusBadge status={status} label={badgeLabel} deployed={deploy.phase === "deployed"} />
          </span>
          <p className="col-start-2 truncate text-xs leading-[18px] text-muted [@container(max-width:439px)]:col-span-3 [@container(max-width:439px)]:col-start-1">
            <bdi dir="auto">{meta}</bdi>
          </p>
        </header>

        <section className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs leading-5 text-secondary">
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: "var(--accent)" }} />
              {labels.train}
              {shownTrain != null && (
                <span className="font-medium text-foreground tabular-nums">{shownTrain.toFixed(3)}</span>
              )}
            </span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-3 rounded-full" style={{ background: VAL_COLOR }} />
              <span className="[@container(max-width:439px)]:hidden">{labels.validation}</span>
              <span className="hidden [@container(max-width:439px)]:inline">{labels.validationShort}</span>
              {shownVal != null && (
                <span className="font-medium text-foreground tabular-nums">{shownVal.toFixed(3)}</span>
              )}
            </span>
            <span className="ms-auto text-muted tabular-nums [@container(max-width:439px)]:ms-0 [@container(max-width:439px)]:w-full">
              <bdi dir="ltr">
                {labels.step} {shownStep.toLocaleString("en-US")} / {totalSteps.toLocaleString("en-US")}
              </bdi>
            </span>
          </div>
          <LossChart
            loss={loss}
            step={step}
            totalSteps={totalSteps}
            epochs={epochs}
            status={status}
            activity={p.activity}
            inspect={inspect}
            onInspect={setInspect}
            epochLabel={labels.epoch}
            ariaLabel={`${labels.chartLabel}. ${labels.step} ${shownStep.toLocaleString("en-US")} ${labels.of} ${totalSteps.toLocaleString("en-US")}${shownTrain != null ? `. ${labels.train} ${shownTrain.toFixed(3)}` : ""}${shownVal != null ? `. ${labels.validation} ${shownVal.toFixed(3)}` : ""}`}
          />
        </section>

        <Stats items={stats} />
        <Events events={p.events ?? []} emptyLabel={labels.waitingCheckpoints} />

        <RunFooter
          p={p} labels={labels} status={status} deploy={deploy} copied={copied}
          confirmCancel={confirmCancel} onCancel={handleCancel} onDeploy={startDeploy}
          onCopied={() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }}
        />
        <span aria-live="polite" className="sr-only">{announcement}</span>
        {confirmCancel && (
          <span aria-live="polite" className="sr-only">
            Press {labels.confirmCancel} to stop the run.
          </span>
        )}
      </article>
    </div>
  );
}
