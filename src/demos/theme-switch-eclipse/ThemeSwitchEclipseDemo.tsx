import { useState } from "react";
import { ThemeSwitch } from "../../components/arsh/components/theme-switch-eclipse";

export function ThemeSwitchEclipseDemo() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-col items-center gap-4 rounded-surface border border-border bg-surface p-8 shadow-resting">
          <ThemeSwitch theme={theme} variant="eclipse" onThemeChange={(next) => setTheme(next)} />
          <p className="text-sm text-secondary">Current theme: <span className="font-medium text-foreground">{theme}</span></p>
        </div>
      </div>
    </div>
  );
}
