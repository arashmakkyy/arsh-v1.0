import type { ReactNode } from "react";

export type TwoFactorStep = "scan" | "verify" | "backup" | "enabled";

export interface TwoFactorSetupProps {
  issuer?: string;
  account?: string;
  secret?: string;
  backupCodes?: string[];
  verifyCode?: (code: string, signal: AbortSignal) => Promise<boolean>;
  onEnable?: (signal: AbortSignal) => Promise<void> | void;
  onCancel?: () => void;
  onDone?: () => void;
  onStepChange?: (step: TwoFactorStep) => void;
  addedLabel?: string;
  /** Slot for the Google Authenticator mark until it joins the brand library. */
  authenticatorMark?: ReactNode;
  className?: string;
}

export const DEFAULT_BACKUP_CODES = [
  "h4k7-2pmx", "9wqe-7r3d", "t2vn-8kfa", "m6xc-4jhb",
  "3rpz-q9we", "ky8d-5tmn", "a7fs-2xvq", "e5nh-6wc8",
];

export function otpauthUri(issuer: string, account: string, secret: string): string {
  const label = `${issuer}:${account.replace(/@/g, "%40")}`;
  return `otpauth://totp/${label}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
}

export function groupedSecret(secret: string): string {
  return secret.replace(/(.{4})/g, "$1 ").trim();
}

const BASE32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Decode(input: string): Uint8Array {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    buffer = (buffer << 5) | BASE32.indexOf(char);
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
    }
  }
  return new Uint8Array(bytes);
}

/** Real TOTP code (HMAC-SHA1, 30s window) for the given secret. */
export async function totpCode(secret: string, atMs: number): Promise<string> {
  const counter = Math.floor(atMs / 30000);
  const message = new ArrayBuffer(8);
  const view = new DataView(message);
  view.setUint32(0, Math.floor(counter / 0x100000000));
  view.setUint32(4, counter >>> 0);
  const key = await crypto.subtle.importKey(
    "raw", base32Decode(secret) as BufferSource, { name: "HMAC", hash: "SHA-1" }, false, ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", key, message));
  const offset = (signature[signature.length - 1] ?? 0) & 0x0f;
  const binary =
    (((signature[offset] ?? 0) & 0x7f) << 24) |
    ((signature[offset + 1] ?? 0) << 16) |
    ((signature[offset + 2] ?? 0) << 8) |
    (signature[offset + 3] ?? 0);
  return String(binary % 1000000).padStart(6, "0");
}

export async function localVerify(secret: string, code: string): Promise<boolean> {
  const now = Date.now();
  const candidates = await Promise.all([
    totpCode(secret, now - 30000),
    totpCode(secret, now),
    totpCode(secret, now + 30000),
  ]);
  return candidates.includes(code);
}
