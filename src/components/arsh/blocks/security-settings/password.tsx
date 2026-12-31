import { useId, useState } from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "./cn";
import { btnBase, btnGhost, btnOutline, btnPrimary, SectionHead } from "./parts";

function PasswordIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="11" r="2" />
      <path d="M12 13v3" />
    </svg>
  );
}

const RULES = [
  { label: "At least 12 characters", test: (v: string) => v.length >= 12 },
  { label: "Upper and lowercase letters", test: (v: string) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { label: "At least one number", test: (v: string) => /\d/.test(v) },
  { label: "At least one symbol", test: (v: string) => /[^A-Za-z0-9]/.test(v) },
];

export function PasswordSection({ lastChanged, onUpdate, announce }: {
  lastChanged: string;
  onUpdate?: (current: string, next: string, signOutOthers: boolean) => void | Promise<void>;
  announce: (msg: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [signOut, setSignOut] = useState(false);
  const [error, setError] = useState("");
  const uid = useId().replace(/:/g, "");
  const met = RULES.map((r) => r.test(next));
  const score = met.filter(Boolean).length;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) { setError("Enter your current password."); return; }
    if (score < RULES.length) { setError("Your new password doesn't meet every requirement yet."); return; }
    if (next === current) { setError("Choose a password you haven't used here before."); return; }
    setError("");
    await onUpdate?.(current, next, signOut);
    setOpen(false); setCurrent(""); setNext(""); setSignOut(false);
    announce(signOut ? "Password updated. Other sessions signed out" : "Password updated");
  };

  return (
    <section aria-label="Password" className="border-t border-border px-5 py-4 @max-[560px]:px-4 @max-[560px]:py-3.5">
      <SectionHead icon={<PasswordIcon />} title="Password"
        desc={<bdi dir="ltr">Last changed {lastChanged}</bdi>}>
        {open ? (
          <button type="button" className={cn(btnBase, btnGhost)}
            onClick={() => { setOpen(false); setError(""); }}>Cancel</button>
        ) : (
          <button type="button" className={cn(btnBase, btnOutline)} onClick={() => setOpen(true)}>
            Change password
          </button>
        )}
      </SectionHead>

      {open && (
        <form onSubmit={submit} noValidate className="mt-4 w-full max-w-[480px]">
          <label htmlFor={`${uid}-current`} className="block text-[13px] font-medium leading-[18.2px] text-foreground">
            Current password
          </label>
          <div className={cn("mt-2 flex h-[34px] items-center rounded-[14px] border bg-surface ps-3 transition-colors focus-within:border-foreground",
            error && !current ? "border-danger" : "border-border-strong")}>
            <input id={`${uid}-current`} type={showCurrent ? "text" : "password"} value={current} autoFocus
              autoComplete="current-password" aria-invalid={!!error && !current}
              aria-describedby={error ? `${uid}-error` : undefined}
              onChange={(e) => setCurrent(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[14px] leading-[19.6px] text-foreground outline-none" />
            <button type="button" aria-label={showCurrent ? "Hide password" : "Show password"}
              className="grid h-8 w-[30px] shrink-0 place-items-center rounded-[14px] text-muted hover:text-foreground"
              onClick={() => setShowCurrent(!showCurrent)}>
              {showCurrent ? <EyeOff className="size-[18px]" strokeWidth={1.75} /> : <Eye className="size-[18px]" strokeWidth={1.75} />}
            </button>
          </div>

          <label htmlFor={`${uid}-new`} className="mt-4 block text-[13px] font-medium leading-[18.2px] text-foreground">
            New password
          </label>
          <div className="mt-2 flex h-9 items-center gap-1 rounded-[14px] border border-border-strong bg-surface pe-[6px] ps-4 transition-colors focus-within:border-foreground">
            <input id={`${uid}-new`} type={showNext ? "text" : "password"} value={next}
              autoComplete="new-password" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              aria-describedby={`${uid}-rules`}
              onChange={(e) => setNext(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-[13px] leading-[18.2px] text-foreground outline-none" />
            <button type="button" aria-label={showNext ? "Hide password" : "Show password"}
              className="grid size-[34px] shrink-0 place-items-center rounded-[9px] text-muted hover:text-foreground"
              onClick={() => setShowNext(!showNext)}>
              {showNext ? <EyeOff className="size-[18px]" strokeWidth={1.75} /> : <Eye className="size-[18px]" strokeWidth={1.75} />}
            </button>
          </div>

          <div aria-hidden className="mt-[19px] flex gap-[5px]">
            {RULES.map((_, i) => (
              <span key={i} className="relative h-1 flex-1 overflow-hidden rounded-full bg-border">
                <span className={cn("absolute inset-0 origin-left rounded-full bg-border-strong transition-transform duration-300 rtl:origin-right",
                  i < score ? "scale-x-100" : "scale-x-0")} />
              </span>
            ))}
          </div>
          <ul id={`${uid}-rules`} className="mt-[7px] flex flex-col gap-1.5">
            {RULES.map((rule, i) => (
              <li key={rule.label} className={cn("flex h-5 items-center gap-2.5 text-[13px] leading-[18.2px]",
                met[i] ? "text-foreground" : "text-muted")}>
                <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border",
                  met[i] ? "border-success bg-[color:color-mix(in_oklab,var(--success)_16%,transparent)] text-success" : "border-border-strong")}>
                  {met[i] && <Check className="size-3" strokeWidth={2} />}
                </span>
                <span>{rule.label}<span className="sr-only">, {met[i] ? "met" : "not met"}</span></span>
              </li>
            ))}
          </ul>

          {error && <p id={`${uid}-error`} role="alert" className="mt-3 text-[12px] leading-[16.8px] text-danger">{error}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3">
            <label className="flex min-w-[200px] flex-1 cursor-pointer items-center text-[13px] font-medium leading-[18.2px] text-foreground">
              <span className="relative -ms-[13px] grid size-8 shrink-0 place-items-center">
                <input type="checkbox" checked={signOut} onChange={(e) => setSignOut(e.target.checked)}
                  className="peer absolute inset-0 cursor-pointer opacity-0" />
                <span aria-hidden className={cn("grid size-[18px] place-items-center rounded-[5px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--focus-outline)]",
                  signOut ? "border-foreground bg-[color:color-mix(in_oklab,var(--foreground)_88%,var(--background))] text-background" : "border-border-strong bg-surface")}>
                  {signOut && <Check className="size-3.5" strokeWidth={2} />}
                </span>
              </span>
              Sign out of other sessions
            </label>
            <button type="submit" className={cn(btnBase, btnPrimary)}>Update password</button>
          </div>
        </form>
      )}
    </section>
  );
}
