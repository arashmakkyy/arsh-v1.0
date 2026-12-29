import type { ReactNode } from "react";

export type InstallSnippetPackageManager = "npm" | "pnpm" | "yarn" | "bun";

export type InstallSnippetStep = "install" | "key" | "code";

export interface InstallSnippetSnippet {
  /** File name shown in the code block header, e.g. ".env.local". */
  file: string;
  /** Snippet source. Write {{key}} where the API key goes. */
  code: string;
}

export interface InstallSnippetFramework {
  /** Tab id. "next", "react", "vue" and "html" get their marks automatically. */
  id: string;
  label: string;
  /** Step 1: packages for the package-manager tabs, or a CDN snippet. */
  install: { packages: string } | InstallSnippetSnippet;
  /** Step 2: where the key goes. Write {{key}} for the key slot. */
  key: InstallSnippetSnippet;
  /** Step 3: the first-event code. */
  code: InstallSnippetSnippet;
}

export interface InstallSnippetProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Muted label at the top end, such as the SDK version. Pass null to hide. */
  version?: ReactNode;
  frameworks?: InstallSnippetFramework[];
  framework?: string;
  defaultFramework?: string;
  onFrameworkChange?: (id: string) => void;
  packageManager?: InstallSnippetPackageManager;
  defaultPackageManager?: InstallSnippetPackageManager;
  onPackageManagerChange?: (id: InstallSnippetPackageManager) => void;
  /** Controlled key. When set, the Generate key button is hidden. */
  apiKey?: string;
  keyPlaceholder?: string;
  /** Creates a real key; reject to show the error state with Try again. */
  generateKey?: (signal: AbortSignal) => Promise<string>;
  onKeyGenerated?: (key: string) => void;
  onCopy?: (step: InstallSnippetStep, value: string) => void;
  className?: string;
}
