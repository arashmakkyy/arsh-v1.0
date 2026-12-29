import type { ProviderId, ProviderKey } from "./types";

export interface ProviderMeta {
  id: ProviderId;
  name: string;
  host: string;
  placeholder: string;
  /** Display prefix kept visible in the masked key. */
  maskPrefix: string;
  sample: string;
  check: (value: string) => string | null;
}

const prefixCheck =
  (name: string, prefix: string, minLength: number) =>
  (value: string): string | null => {
    if (!value.startsWith(prefix)) return `${name} keys start with ${prefix}`;
    if (value.length < minLength) return "That key looks too short";
    return null;
  };

export const PROVIDERS: Record<ProviderId, ProviderMeta> = {
  anthropic: {
    id: "anthropic",
    name: "Anthropic",
    host: "console.anthropic.com",
    placeholder: "sk-ant-api03-…",
    maskPrefix: "sk-ant-",
    sample:
      "sk-ant-api03-eYgMU06SvpOdf6nN9lURze6EYWS6PaYPnhFlcwVc5QIzNVxM6F9ZRnone-6Mm6ELCeX1pVkPetNvRupr9rZhGrdkYoD4f2a",
    check: prefixCheck("Anthropic", "sk-ant-", 20),
  },
  openai: {
    id: "openai",
    name: "OpenAI",
    host: "platform.openai.com",
    placeholder: "sk-proj-…",
    maskPrefix: "sk-proj-",
    sample: "sk-proj-T8vQ2mZxR4kLpW9dHsN3bYcF6aGjUeK1oMiVqXwZsD5rBnH7tLpA9c1e",
    check: prefixCheck("OpenAI", "sk-", 20),
  },
  google: {
    id: "google",
    name: "Google AI",
    host: "aistudio.google.com",
    placeholder: "AIza…",
    maskPrefix: "AIza",
    sample: "AIzaSyD4kLm9QpX2vR8tNwZ5bHcF1aGjUeK3oMiVqQk7w",
    check: prefixCheck("Google AI", "AIza", 20),
  },
  mistral: {
    id: "mistral",
    name: "Mistral",
    host: "console.mistral.ai",
    placeholder: "32 letters and numbers",
    maskPrefix: "",
    sample: "TmC9U9AIkxZnWP4R75wJ0Prr58qBh7Qd",
    check: (value) =>
      /^[A-Za-z0-9]{32}$/.test(value)
        ? null
        : "Mistral keys are 32 letters and numbers",
  },
  xai: {
    id: "xai",
    name: "xAI",
    host: "console.x.ai",
    placeholder: "xai-…",
    maskPrefix: "xai-",
    sample: "xai-9fK2mQpX7vR4tNwZ8bHcF3aGjUeK6oMiVqXwZsD1rBnH5tLpA2cXe8Q",
    check: prefixCheck("xAI", "xai-", 20),
  },
};

export const ALL_PROVIDERS: ProviderId[] = ["anthropic", "openai", "google", "mistral", "xai"];

export function sampleKeys(now: number): ProviderKey[] {
  return [
    {
      provider: "anthropic",
      status: "connected",
      value: PROVIDERS.anthropic.sample,
      lastUsedAt: now - 2 * 60_000,
      checkedAt: now - 2 * 60_000,
    },
    {
      provider: "openai",
      status: "connected",
      value: PROVIDERS.openai.sample,
      lastUsedAt: now - 14 * 60_000,
      checkedAt: now - 14 * 60_000,
    },
    {
      provider: "google",
      status: "connected",
      value: PROVIDERS.google.sample,
      lastUsedAt: now - 26 * 3_600_000,
      checkedAt: now - 26 * 3_600_000,
    },
    {
      provider: "mistral",
      status: "invalid",
      value: PROVIDERS.mistral.sample,
      checkedAt: now - 3 * 86_400_000,
      error: "401 Unauthorized, the key was revoked",
    },
  ];
}

export function last4Of(key: ProviderKey): string {
  return key.last4 ?? key.value?.slice(-4) ?? "";
}

export function relativeTime(at: number, now: number): string {
  const diff = Math.max(0, now - at);
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}
