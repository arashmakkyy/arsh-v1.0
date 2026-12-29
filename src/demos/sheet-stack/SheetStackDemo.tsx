import { useState } from "react";
import { Bell, ChevronRight, Mail, RotateCcw, Settings } from "lucide-react";
import { Sheet, SheetStack, SheetTrigger } from "../../components/arsh/components/sheet-stack";
import { ApplyButton, SaveButton, Toggle, primary } from "./controls";
import { ORBS, Orb } from "./orb";

type Mode = "auto" | "sheet" | "dialog";

export function SheetStackDemo() {
  const [mode, setMode] = useState<Mode>("auto");
  const [stack, setStack] = useState<string[]>([]);
  const [mentions, setMentions] = useState(true);
  const [weekly, setWeekly] = useState(false);
  const [name, setName] = useState("Emma Collins");
  const [role, setRole] = useState("Product designer");
  const [savedName, setSavedName] = useState("Emma Collins");
  const [savedRole, setSavedRole] = useState("Product designer");
  const [orb, setOrb] = useState(0);
  const [pendingOrb, setPendingOrb] = useState(0);
  const dirty = name !== savedName || role !== savedRole;
  const palette = ORBS[orb] ?? ORBS[0]!;

  const reset = () => {
    setStack([]);
    setMode("auto");
    setMentions(true);
    setWeekly(false);
    setName("Emma Collins");
    setRole("Product designer");
    setSavedName("Emma Collins");
    setSavedRole("Product designer");
    setOrb(0);
    setPendingOrb(0);
  };

  const field =
    "h-[38px] w-full rounded-[14px] border border-border bg-surface px-3 text-[13px] leading-[18.85px] text-foreground outline-none transition-shadow focus-visible:shadow-[0_0_0_3px_var(--accent-subtle)] max-[640px]:text-base";

  return (
    <div className="flex min-h-full w-full items-center justify-center bg-background p-4 font-sans text-foreground sm:p-8">
      <div className="flex w-full max-w-[760px] flex-col items-center gap-3.5 p-2">
        <div className="relative h-[480px] w-full max-w-[744px] overflow-hidden rounded-[24px] border border-border bg-surface-muted max-[640px]:h-[500px]">
          <SheetStack contained mode={mode} stack={stack} onStackChange={setStack}>
            <div className="flex h-full flex-col items-center justify-center gap-3.5 p-6 text-center">
              <Orb palette={palette} size={72} />
              <div>
                <p className="text-sm font-medium leading-[20.3px]">
                  <bdi>{savedName}</bdi>
                </p>
                <p className="mt-[2px] text-[13px] leading-[18.85px] text-secondary">
                  <bdi>{savedRole}</bdi>
                </p>
              </div>
              <SheetTrigger sheet="settings" className={`${primary} gap-2`}>
                <Settings aria-hidden className="size-4" strokeWidth={1.5} />
                Settings
              </SheetTrigger>
            </div>

            <Sheet id="settings" title="Settings">
              <div className="flex flex-col gap-3.5">
                <SheetTrigger
                  sheet="profile"
                  className="flex w-full items-center gap-3 rounded-[20px] border border-border px-3 py-2.5 text-start transition-colors hover:bg-surface-muted"
                >
                  <Orb palette={palette} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium leading-[18.85px]">
                      <bdi>{savedName}</bdi>
                    </span>
                    <span className="block truncate text-xs leading-[17.4px] text-secondary">
                      <bdi>{savedRole}</bdi>
                    </span>
                  </span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 text-muted rtl:-scale-x-100" strokeWidth={1.5} />
                </SheetTrigger>
                <div className="overflow-hidden rounded-[20px] border border-border">
                  {[
                    { icon: Bell, label: "Mentions", value: mentions, set: setMentions },
                    { icon: Mail, label: "Weekly summary", value: weekly, set: setWeekly },
                  ].map((row, i) => (
                    <div
                      key={row.label}
                      className={`flex items-center gap-3 px-3.5 py-3 ${i > 0 ? "border-t border-border-subtle" : ""}`}
                    >
                      <row.icon aria-hidden className="size-4 shrink-0 text-secondary" strokeWidth={1.5} />
                      <span className="min-w-0 flex-1 truncate text-sm leading-[20.3px]">
                        <bdi>{row.label}</bdi>
                      </span>
                      <Toggle label={row.label} checked={row.value} onChange={row.set} />
                    </div>
                  ))}
                </div>
              </div>
            </Sheet>

            <Sheet
              id="profile"
              title="Edit profile"
              backLabel="Profile"
              footer={
                <SaveButton
                  disabled={!dirty}
                  onSave={() => {
                    setSavedName(name);
                    setSavedRole(role);
                  }}
                />
              }
            >
              <div className="flex flex-col">
                <div className="flex flex-col items-center pb-0.5 pt-1">
                  <Orb palette={palette} size={76} />
                  <SheetTrigger
                    sheet="photo"
                    onClick={() => setPendingOrb(orb)}
                    className="mt-1.5 flex h-8 items-center rounded-[13px] px-3 text-[13px] font-medium leading-[18.85px] text-secondary transition-colors hover:bg-surface-muted"
                  >
                    Change photo
                  </SheetTrigger>
                </div>
                <label className="mt-4 block text-[13px] font-medium leading-[18.85px]" htmlFor="sheet-stack-name">
                  Name
                </label>
                <input id="sheet-stack-name" className={`${field} mt-1.5`} value={name} onChange={(e) => setName(e.target.value)} />
                <label className="mt-3.5 block text-[13px] font-medium leading-[18.85px]" htmlFor="sheet-stack-role">
                  Role
                </label>
                <input id="sheet-stack-role" className={`${field} mt-1.5`} value={role} onChange={(e) => setRole(e.target.value)} />
              </div>
            </Sheet>

            <Sheet id="photo" title="Change photo" footer={<ApplyButton onApply={() => setOrb(pendingOrb)} />}>
              <div role="radiogroup" aria-label="Photo" className="grid grid-cols-3 gap-3">
                {ORBS.map((option, i) => (
                  <button
                    key={option.name}
                    type="button"
                    role="radio"
                    aria-checked={pendingOrb === i}
                    aria-label={option.name}
                    onClick={() => setPendingOrb(i)}
                    className={`relative aspect-square w-full rounded-full transition-shadow focus-visible:outline-2 focus-visible:outline-focus ${
                      pendingOrb === i ? "shadow-[0_0_0_2px_var(--surface),0_0_0_4px_var(--accent)]" : ""
                    }`}
                  >
                    <span className="absolute inset-[3px] overflow-hidden rounded-full">
                      <Orb palette={option} size={400} fluid />
                    </span>
                  </button>
                ))}
              </div>
            </Sheet>
          </SheetStack>
        </div>

        <p className="sr-only">Open settings, then drill into your profile and photo. Drag a sheet down or press Escape to go back a level.</p>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Mode" className="rounded-[14px] border border-border bg-surface-muted">
            <div className="flex p-[3px]">
              {(
                [
                  ["auto", "Auto"],
                  ["sheet", "Sheets"],
                  ["dialog", "Dialogs"],
                ] as [Mode, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                  className={`relative h-[30px] rounded-[10px] px-3 text-[13px] font-medium leading-[18.85px] transition-colors ${
                    mode === value
                      ? "bg-surface shadow-[0_0_0_1px_var(--border)] [color:light-dark(var(--accent),oklch(from_var(--accent)_0.72_c_h))]"
                      : "text-muted hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            aria-label="Reset"
            onClick={reset}
            className="flex h-8 w-[42px] items-center justify-center rounded-[13px] border border-border bg-surface text-secondary transition-colors hover:bg-surface-muted"
          >
            <RotateCcw aria-hidden className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
