export interface SecuritySession {
  id: string;
  device: string;
  detail: string;
  icon: "laptop" | "phone" | "monitor" | "tablet";
  badge?: string;
  current?: boolean;
}

export interface SecuritySettingsProps {
  account?: string;
  setupKey?: string;
  backupCodes?: string[];
  initialSessions?: SecuritySession[];
  lastChanged?: string;
  className?: string;
  /** Return true when the 6-digit code is accepted. Defaults to the demo code. */
  onVerifyCode?: (code: string) => boolean | Promise<boolean>;
  onUpdatePassword?: (current: string, next: string, signOutOthers: boolean) => void | Promise<void>;
  onRevokeSession?: (session: SecuritySession) => void;
  onSignOutOthers?: () => void;
  onTwoFactorChange?: (enabled: boolean) => void;
}

export const DEMO_CODE = "246810";
export const DEFAULT_ACCOUNT = "maya@fieldnote.example";
export const DEFAULT_SETUP_KEY = "N4XG K3LQ 7RPM 2VWD Y6HT A5CJ";
export const DEFAULT_BACKUP_CODES = [
  "7kq2-m9xp", "c4tn-8wzr", "p3hd-6yvb", "x9fm-2rkt", "b5wl-4qne",
  "r8jc-7tgs", "m2vx-9dph", "t6nz-3kwf", "h4gy-5bmq", "w7rs-8cjd",
];

export const DEFAULT_SESSIONS: SecuritySession[] = [
  { id: "macbook", device: "MacBook Pro", detail: "Chrome 129 · San Francisco, US · Active now", icon: "laptop", badge: "This device", current: true },
  { id: "iphone", device: "iPhone 15 Pro", detail: "Fieldnote for iOS · San Francisco, US · 2 hours ago", icon: "phone" },
  { id: "windows", device: "Windows desktop", detail: "Edge 128 · Austin, US · Yesterday at 4:12 PM", icon: "monitor" },
  { id: "ipad", device: "iPad Air", detail: "Safari 18 · Lisbon, PT · Sep 14", icon: "tablet" },
  { id: "thinkpad", device: "ThinkPad X1", detail: "Firefox 130 · Berlin, DE · Sep 9", icon: "laptop", badge: "New location" },
];

/** Deterministic QR module pattern (25×25), finder eyes drawn separately. */
export const QR_ROWS = [
  "..........####..#........",
  "........#######..........",
  "........####...#.........",
  ".........###...#.........",
  ".........########........",
  "..........#.....#........",
  "........#.#.#.#.#........",
  "..........###..##........",
  "##...###..#......###..#.#",
  "####.#.#.#..###...#....##",
  "#.###.####...#..#....#...",
  ".#..#...#.#..##.##....#.#",
  "..########.###......#..##",
  "...#.#.#.##..###..#####..",
  "#....##.##.####....#.###.",
  "####.#.#.#.#.#.##..##.#.#",
  "##.##.##........######.#.",
  ".........###....#...##...",
  ".........#.#...##.#.#.#..",
  "........##..#...#...##.##",
  "........##.###..#####.#..",
  "..........#...#..##.##.##",
  "........#..####...#.#..##",
  "........#..###.....###...",
  "........#.##..#.....#..##",
];
