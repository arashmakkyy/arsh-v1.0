import type { ReactNode } from "react";
import {
  AppleLogo,
  Auth0Logo,
  ClaudeLogo,
  GitHubLogo,
  GoogleLogo,
  MdnLogo,
  OktaLogo,
  OnePasswordLogo,
  WikipediaLogo,
} from "./brand-icons";
import type { AnswerModel, AnswerSource } from "./types";

function Mono({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="inline-flex shrink-0 text-foreground [&_path]:fill-current">
      {children}
    </span>
  );
}

function MdnMark({ size }: { size: number }) {
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className="block shrink-0 overflow-hidden text-foreground [&_path]:fill-current"
      style={{ width: size, height: size, fontSize: size }}
    >
      <MdnLogo size={size} className="block h-[1.024em] w-[3.543em] max-w-none shrink-0" />
    </span>
  );
}

const MARKS: Record<string, ReactNode> = {
  "web.dev": <GoogleLogo size={16} />,
  "developer.mozilla.org": <MdnMark size={14} />,
  "1password.com": <OnePasswordLogo size={16} />,
  "developer.apple.com": (
    <Mono>
      <AppleLogo size={16} />
    </Mono>
  ),
  "auth0.com": <Auth0Logo size={16} />,
  "docs.github.com": (
    <Mono>
      <GitHubLogo size={16} />
    </Mono>
  ),
  "help.okta.com": <OktaLogo size={16} />,
  "en.wikipedia.org": (
    <Mono>
      <WikipediaLogo size={16} />
    </Mono>
  ),
};

export function SourceMark({ source, stack = false }: { source: AnswerSource; stack?: boolean }) {
  if (source.icon) return <>{source.icon}</>;
  if (stack && source.domain === "developer.mozilla.org") return <MdnMark size={11} />;
  const mark = MARKS[source.domain];
  if (mark) return <>{mark}</>;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-surface-muted text-[10px] font-semibold text-secondary uppercase"
    >
      {source.domain.charAt(0)}
    </span>
  );
}

export function ModelMark({ model, size = 14 }: { model: AnswerModel; size?: number }) {
  if (model.mark) return <>{model.mark}</>;
  return <ClaudeLogo size={size} />;
}

export const DEFAULT_MODELS: AnswerModel[] = [
  { id: "claude-opus-5-5", name: "Claude Opus 5.5" },
  { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5" },
  { id: "claude-haiku-5-5", name: "Claude Haiku 5.5" },
  { id: "claude-fable-5-1", name: "Claude Fable 5.1" },
];
