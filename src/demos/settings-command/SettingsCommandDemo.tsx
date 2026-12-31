import { SettingsCommand } from "../../components/arsh/blocks/settings-command";

export function SettingsCommandDemo() {
  return (
    <div
      data-accent="blue"
      className="h-full w-full overflow-auto bg-[color:color-mix(in_oklab,var(--foreground)_1.5%,var(--background))]"
    >
      <div className="mx-auto w-full max-w-[762px] px-4 py-6">
        <div className="h-[900px]">
          <SettingsCommand />
        </div>
      </div>
    </div>
  );
}

export default SettingsCommandDemo;
