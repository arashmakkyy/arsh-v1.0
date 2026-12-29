import { Bug, FileText, Languages, Lightbulb, PenLine, Wrench } from "lucide-react";
import { ClaudeLogo, FigmaLogo, GeminiLogo, LinearLogo, NotionLogo, OpenAILogo } from "./brand-icons";
import { cn } from "./cn";
import type { ComposerMark } from "./types";

export function ModelMark({ mark, size = 16 }: { mark: ComposerMark; size?: number }) {
  if (mark === "claude") return <ClaudeLogo size={size} />;
  if (mark === "gemini") return <GeminiLogo size={size} />;
  return (
    <span className="inline-flex shrink-0 text-foreground" aria-hidden="true">
      <OpenAILogo size={size} />
    </span>
  );
}

export function MentionMark({ mark, size = 16 }: { mark?: "notion" | "linear" | "figma"; size?: number }) {
  if (mark === "notion") {
    return (
      <span className="inline-flex shrink-0 text-foreground [&_path]:fill-current" aria-hidden="true">
        <NotionLogo size={size} />
      </span>
    );
  }
  if (mark === "linear") {
    return (
      <span className="inline-flex shrink-0 text-foreground [&_path]:fill-current" aria-hidden="true">
        <LinearLogo size={size} />
      </span>
    );
  }
  if (mark === "figma") return <FigmaLogo size={size} />;
  return <FileText size={size} aria-hidden="true" className="shrink-0" />;
}

export function SuggestionIcon({ icon }: { icon?: "summary" | "draft" | "bug" }) {
  const cls = "shrink-0 text-accent";
  if (icon === "draft") return <PenLine size={16} aria-hidden="true" className={cls} />;
  if (icon === "bug") return <Bug size={16} aria-hidden="true" className={cls} />;
  return <FileText size={16} aria-hidden="true" className={cls} />;
}

export function CommandIcon({ icon, active }: { icon: string; active?: boolean }) {
  const cls = cn("shrink-0", active ? "text-accent" : "text-secondary");
  if (icon === "translate") return <Languages size={16} aria-hidden="true" className={cls} />;
  if (icon === "explain") return <Lightbulb size={16} aria-hidden="true" className={cls} />;
  if (icon === "fix") return <Wrench size={16} aria-hidden="true" className={cls} />;
  return <FileText size={16} aria-hidden="true" className={cls} />;
}

/** Token pill drawn inside the mirror / sent bubble. */
export function TokenPill({ text }: { text: string }) {
  return (
    <span className="-mx-[3px] rounded-[5px] bg-[color-mix(in_oklab,var(--accent)_14%,var(--surface))] px-[3px] text-accent">
      {text}
    </span>
  );
}
