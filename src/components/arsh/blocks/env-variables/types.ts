export type EnvName = "development" | "preview" | "production";

export interface EnvVariable {
  id: string;
  key: string;
  value: string;
  environments: EnvName[];
  sensitive?: boolean;
  updated: string;
  updatedBy: string;
}

export interface EnvVariablesLabels {
  importEnv: string;
  addVariable: string;
  searchPlaceholder: string;
  variables: string;
  compare: string;
  key: string;
  value: string;
  sensitive: string;
  hiddenValue: string;
  sensitiveValue: string;
  keysAcross: string;
  set: string;
  updated: string;
  by: string;
  changedWaiting: string;
  oneVariable: string;
  pasteEnv: string;
  environments: string;
  writeOnlyAfterSaving: string;
  cancel: string;
  saveVariable: string;
  saveValue: string;
  removeVariable: string;
  envContents: string;
  importInto: string;
  environment: string;
  comparedWith: string;
  showMatching: string;
  result: string;
  notSet: string;
  fingerprint: string;
  redeploy: string;
  redeploying: string;
  searchVariables: string;
  clearSearch: string;
  reveal: string;
  hide: string;
  copy: string;
  edit: string;
  forEnv: string;
}

export const DEFAULT_LABELS: EnvVariablesLabels = {
  importEnv: "Import .env",
  addVariable: "Add variable",
  searchPlaceholder: "Search keys",
  variables: "Variables",
  compare: "Compare",
  key: "Key",
  value: "Value",
  sensitive: "Sensitive",
  hiddenValue: "Hidden value",
  sensitiveValue: "Sensitive value, write-only",
  keysAcross: "keys across 3 environments",
  set: "set",
  updated: "Updated",
  by: "by",
  changedWaiting: "Changed, waiting for redeploy",
  oneVariable: "One variable",
  pasteEnv: "Paste .env",
  environments: "Environments",
  writeOnlyAfterSaving: "Write-only after saving",
  cancel: "Cancel",
  saveVariable: "Save variable",
  saveValue: "Save value",
  removeVariable: "Remove variable",
  envContents: ".env contents",
  importInto: "Import into",
  environment: "Environment",
  comparedWith: "Compared with",
  showMatching: "Show matching",
  result: "Result",
  notSet: "Not set",
  fingerprint: "Fingerprint",
  redeploy: "Redeploy",
  redeploying: "Redeploying",
  searchVariables: "Search variables",
  clearSearch: "Clear search",
  reveal: "Reveal",
  hide: "Hide",
  copy: "Copy",
  edit: "Edit",
  forEnv: "for",
};

export interface EnvVariablesProps {
  variables?: EnvVariable[];
  project?: string;
  sampleDotenv?: string;
  title?: string;
  labels?: Partial<EnvVariablesLabels>;
  onChange?: (variables: EnvVariable[]) => void;
  onRedeploy?: (environments: EnvName[]) => void | Promise<void>;
  className?: string;
}
