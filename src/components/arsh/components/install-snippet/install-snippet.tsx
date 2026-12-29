import { useEffect, useId, useRef, useState } from "react";
import { Check, CircleAlert, KeyRound, Package, Rocket } from "lucide-react";
import { SAMPLE_FRAMEWORKS, simulateKey } from "./data";
import { InstallBlock, SnippetBlock } from "./blocks";
import { GenerateButton, Swap } from "./parts";
import { TabList } from "./tabs";
import type {
  InstallSnippetPackageManager,
  InstallSnippetProps,
  InstallSnippetStep,
} from "./types";

export function InstallSnippet({
  title = "Get started in 30 seconds",
  description = "Three steps to your first event.",
  version = "v2.4.0",
  frameworks = SAMPLE_FRAMEWORKS,
  framework: frameworkProp,
  defaultFramework,
  onFrameworkChange,
  packageManager: pmProp,
  defaultPackageManager = "npm",
  onPackageManagerChange,
  apiKey,
  keyPlaceholder = "YOUR_LUMEN_KEY",
  generateKey,
  onKeyGenerated,
  onCopy,
  className = "",
}: InstallSnippetProps) {
  const uid = useId().replace(/[:]/g, "");
  const [frameworkState, setFrameworkState] = useState(defaultFramework ?? frameworks[0]?.id);
  const [pmState, setPmState] = useState<InstallSnippetPackageManager>(defaultPackageManager);
  const frameworkId = frameworkProp ?? frameworkState;
  const pm = pmProp ?? pmState;
  const active = frameworks.find(f => f.id === frameworkId) ?? frameworks[0];

  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [keyError, setKeyError] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);
  const keyValue = apiKey ?? generatedKey ?? keyPlaceholder;
  const keyIsPlaceholder = !apiKey && !generatedKey;
  const simulated = !generateKey;
  const pickFramework = (id: string) => {
    if (frameworkProp === undefined) setFrameworkState(id);
    onFrameworkChange?.(id);
    const label = frameworks.find(f => f.id === id)?.label ?? id;
    setAnnouncement(`Showing ${label} setup`);
  };
  const pickPm = (id: string) => {
    const next = id as InstallSnippetPackageManager;
    if (pmProp === undefined) setPmState(next);
    onPackageManagerChange?.(next);
  };

  const runGenerate = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setGenerating(true);
    setKeyError(false);
    try {
      const key = generateKey ? await generateKey(controller.signal) : await simulateKey();
      if (controller.signal.aborted) return;
      setGeneratedKey(key);
      onKeyGenerated?.(key);
      setAnnouncement(simulated ? "Simulated key added to step 2. Nothing was sent." : "Key added to step 2.");
    } catch {
      if (!controller.signal.aborted) {
        setKeyError(true);
        setAnnouncement("Could not create a key. Try again.");
      }
    } finally {
      if (!controller.signal.aborted) setGenerating(false);
    }
  };

  const copy = (step: InstallSnippetStep, value: string) => {
    void navigator.clipboard?.writeText(value).catch(() => undefined);
    onCopy?.(step, value);
  };
  const keyDesc = keyError
    ? "Could not create a key"
    : generatedKey || apiKey
      ? simulated && !apiKey
        ? "Demo key ready"
        : "Key ready"
      : simulated
        ? "Demo key"
        : "Generate a key for your app";
  const steps = [
    { id: "install" as const, icon: <Package size={16} />, title: "Install", desc: "", done: false },
    {
      id: "key" as const,
      icon: generatedKey || apiKey ? <Check size={16} /> : <KeyRound size={16} />,
      title: "Add your key",
      desc: keyDesc,
      done: Boolean(generatedKey || apiKey),
    },
    { id: "code" as const, icon: <Rocket size={16} />, title: "Ship", desc: "Deploy your app", done: false },
  ];

  if (!active) return null;

  return (
    <section
      className={`@container w-full max-w-[640px] rounded-[20px] border border-border-subtle bg-surface text-[13px] leading-5 text-foreground max-sm:rounded-none max-sm:border-transparent max-sm:bg-transparent ${className}`}
    >
      <header className="flex items-start justify-between gap-4 px-5 pt-5 pb-4 [@container_(max-width:460px)]:px-4">
        <div className="min-w-0">
          <h3 className="text-sm leading-[1.1] font-medium">
            <bdi>{title}</bdi>
          </h3>
          {description != null && (
            <p className="mt-1 text-secondary"><bdi>{description}</bdi></p>
          )}
        </div>
        {version != null && (
          <span className="shrink-0 text-xs text-muted [@container_(max-width:380px)]:hidden">
            <bdi>{version}</bdi>
          </span>
        )}
      </header>

      <div className="px-5 [@container_(max-width:460px)]:px-4">
        <TabList
          items={frameworks}
          value={active.id}
          onChange={pickFramework}
          label="Framework"
          variant="framework"
          layoutId={`${uid}-framework`}
          panelId={`${uid}-panel`}
          idPrefix={`${uid}-framework`}
        />
      </div>

      <ol
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-framework-${active.id}`}
        className="flex flex-col gap-5 p-5 [@container_(max-width:460px)]:p-4"
      >
        {steps.map((step, stepIndex) => (
          <li key={step.id} className="relative ps-9">
            {stepIndex < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute start-[7.5px] top-7 -bottom-3 w-px bg-border-subtle"
              />
            )}
            <span
              aria-hidden="true"
              className="absolute start-0 top-[2px] text-secondary"
              style={step.done ? { color: "var(--success)" } : undefined}
            >
              {step.icon}
            </span>
            <div className="flex h-10 items-start justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-[13px] leading-[1.1] font-medium">
                  {step.title}
                  {step.done && <span className="sr-only">, done</span>}
                </h4>
                {step.id === "install" ? (
                  <Swap
                    activeKey={active.id}
                    layers={frameworks.map(f => ({
                      key: f.id,
                      node: (
                        <div className="text-secondary">
                          {"packages" in f.install
                            ? "Add the SDK"
                            : "Load the script from our CDN"}
                        </div>
                      ),
                    }))}
                  />
                ) : (
                  <div className="flex items-center gap-1.5 text-secondary">
                    {keyError && step.id === "key" && (
                      <CircleAlert size={14} style={{ color: "var(--danger)" }} aria-hidden="true" />
                    )}
                    <bdi>{step.desc}</bdi>
                  </div>
                )}
              </div>
              {step.id === "key" && !apiKey && (
                <GenerateButton
                  state={keyError ? "retry" : generatedKey ? "regenerate" : "generate"}
                  generating={generating}
                  onClick={runGenerate}
                />
              )}
            </div>

            <div className="mt-3">
              {step.id === "install" && (
                <InstallBlock
                  frameworks={frameworks}
                  active={active}
                  pm={pm}
                  onPmChange={pickPm}
                  uid={uid}
                  keyValue={keyValue}
                  keyIsPlaceholder={keyIsPlaceholder}
                  onCopy={copy}
                />
              )}
              {step.id === "key" && (
                <SnippetBlock
                  frameworks={frameworks}
                  active={active}
                  step="key"
                  copyLabel="Copy key snippet"
                  keyValue={keyValue}
                  keyIsPlaceholder={keyIsPlaceholder}
                  onCopy={copy}
                />
              )}
              {step.id === "code" && (
                <SnippetBlock
                  frameworks={frameworks}
                  active={active}
                  step="code"
                  numbered
                  copyLabel="Copy code snippet"
                  keyValue={keyValue}
                  keyIsPlaceholder={keyIsPlaceholder}
                  onCopy={copy}
                />
              )}
            </div>
          </li>
        ))}
      </ol>
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
