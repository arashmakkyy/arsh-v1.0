import type { ReactNode } from "react";
import {
  ClaudeLogo, DeepSeekLogo, GeminiLogo, GrokLogo, MetaLogo,
  MistralLogo, OpenAILogo, QwenLogo,
} from "./brand-icons";
import type { PickerModel, PickerProvider } from "./types";

/** Providers whose reference mark renders in the foreground ink. */
const MONO = new Set(["openai", "xai", "mistral", "deepseek"]);

function providerMark(providerId: string, size: number): ReactNode {
  switch (providerId) {
    case "anthropic": return <ClaudeLogo size={size} />;
    case "openai": return <OpenAILogo size={size} />;
    case "google": return <GeminiLogo size={size} />;
    case "xai": return <GrokLogo size={size} />;
    case "mistral": return <MistralLogo size={size} />;
    case "deepseek": return <DeepSeekLogo size={size} />;
    case "meta": return <MetaLogo size={size} />;
    case "qwen": return <QwenLogo size={size} />;
    default: return null;
  }
}

export function ModelMark({
  model, providers, size,
}: {
  model: PickerModel;
  providers: PickerProvider[];
  size: number;
}) {
  const provider = providers.find((p) => p.id === model.provider);
  const mark = model.mark ?? provider?.mark ?? providerMark(model.provider, size);
  if (!mark) return null;
  const mono = !model.mark && !provider?.mark && MONO.has(model.provider);
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center text-foreground${mono ? " [&_path]:fill-current" : ""}`}
      style={{ width: size, height: size }}
    >
      {mark}
    </span>
  );
}
