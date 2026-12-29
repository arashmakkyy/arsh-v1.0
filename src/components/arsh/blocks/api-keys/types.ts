export type ApiKeyEnvironment = "live" | "test";

export interface ApiKeyItem {
  id: string;
  name: string;
  environment: ApiKeyEnvironment;
  /** Masked secret, e.g. "sk_live_••••4f2a". */
  masked: string;
  scopes: string[];
  lastUsedLabel: string;
  createdLabel: string;
  createdBy: string;
  lastRequestLabel: string;
  requests30d: string;
  idle?: boolean;
  revokeNote?: string;
}

export interface ApiKeyScopeOption {
  id: string;
  description: string;
}

export interface ApiKeysLabels {
  title: string;
  subtitle: string;
  activeKeys: string;
  createKey: string;
  live: string;
  test: string;
  keyEndingIn: string;
  scopes: string;
  createdBy: string;
  lastRequest: string;
  requests30d: string;
  created: string;
  revokeNote: string;
  holdToRevoke: string;
  holdHint: string;
  name: string;
  namePlaceholder: string;
  nameError: string;
  environment: string;
  testNote: string;
  liveNote: string;
  cancel: string;
  generateKey: string;
  keyCreated: string;
  secretKey: string;
  copy: string;
  copied: string;
  copyFailed: string;
  revealNote: string;
  done: string;
  close: string;
  hint: string;
  formHint: string;
}

export const DEFAULT_LABELS: ApiKeysLabels = {
  title: "API keys",
  subtitle: "Keep secrets out of browsers and source control.",
  activeKeys: "active keys",
  createKey: "Create key",
  live: "Live",
  test: "Test",
  keyEndingIn: "Key ending in",
  scopes: "Scopes",
  createdBy: "Created by",
  lastRequest: "Last request",
  requests30d: "Requests in 30 days",
  created: "Created",
  revokeNote: "Requests signed with this key fail as soon as it is revoked.",
  holdToRevoke: "Hold to revoke",
  holdHint: "Press and hold for 1.2 seconds to confirm. With a keyboard, hold Space or Enter.",
  name: "Name",
  namePlaceholder: "Billing sync",
  nameError: "Name the key so your team can tell it apart",
  environment: "Environment",
  testNote: "Test keys only reach test data",
  liveNote: "Live keys act on real payments and customers",
  cancel: "Cancel",
  generateKey: "Generate key",
  keyCreated: "Key created",
  secretKey: "Secret key",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Failed",
  revealNote:
    "Copy it now and keep it in your secrets manager. You will not see this key again after you close this panel.",
  done: "Done",
  close: "Close",
  hint: "Open a key to see who created it and where it was last used",
  formHint: "Name the key, pick an environment, and choose its scopes",
};

export interface ApiKeysProps {
  initialKeys?: ApiKeyItem[];
  scopeOptions?: ApiKeyScopeOption[];
  labels?: Partial<ApiKeysLabels>;
  /** Creator name stamped on newly generated keys. */
  currentUser?: string;
  /** Date label stamped on newly generated keys. */
  todayLabel?: string;
  /** Return the one-time secret for a new key; defaults to a simulated secret. */
  generateSecret?: (environment: ApiKeyEnvironment) => string;
  onCreateKey?: (key: ApiKeyItem) => void;
  onRevokeKey?: (key: ApiKeyItem) => void;
  className?: string;
}
