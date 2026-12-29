import { useSheetStack } from "../../components/arsh/components/sheet-stack";

export const primary =
  "flex h-[38px] items-center justify-center rounded-[14px] border border-transparent px-4 text-[13px] font-medium leading-[18.85px] text-white transition-opacity [background:light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))] disabled:opacity-[0.52]";
const ghost =
  "flex h-[38px] items-center justify-center rounded-[14px] px-4 text-[13px] font-medium leading-[18.85px] text-secondary transition-colors hover:bg-surface-muted";

export function SaveButton({ disabled, onSave }: { disabled: boolean; onSave: () => void }) {
  const { pop } = useSheetStack();
  return (
    <button
      type="button"
      disabled={disabled}
      className={primary}
      onClick={() => {
        onSave();
        pop();
      }}
    >
      Save changes
    </button>
  );
}

export function ApplyButton({ onApply }: { onApply: () => void }) {
  const { pop } = useSheetStack();
  return (
    <>
      <button type="button" className={ghost} onClick={pop}>
        Remove
      </button>
      <button
        type="button"
        className={primary}
        onClick={() => {
          onApply();
          pop();
        }}
      >
        Apply
      </button>
    </>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex h-[38px] w-[42px] shrink-0 items-center"
    >
      <span
        className={`flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors ${
          checked ? "[background:light-dark(var(--accent),oklch(from_var(--accent)_max(l,min(l+0.08,0.63))_c_h))]" : "bg-control-track"
        }`}
      >
        <span
          className="block size-[18px] rounded-full bg-control-thumb shadow-[0_0_0_0.5px_rgb(0_0_0/0.07),0_1px_2px_rgb(0_0_0/0.14),0_2px_6px_rgb(0_0_0/0.06)] transition-transform duration-200"
          style={{ transform: checked ? "translateX(18px)" : "translateX(0)" }}
        />
      </span>
    </button>
  );
}
