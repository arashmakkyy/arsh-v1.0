import { useState } from "react";
import { BookOpen, History, LayoutTemplate, Palette, Route, Settings, Sparkles } from "lucide-react";
import { CommandPalette, type CommandItem } from "../../components/arsh/blocks/command-palette";

const items: CommandItem[] = [
  { id: "new-project", label: "New project", description: "Start a blank project", group: "Create", icon: <Sparkles className="size-4" />, shortcut: "N" },
  { id: "new-template", label: "New from template", description: "Pick a starter layout", group: "Create", icon: <LayoutTemplate className="size-4" />, keywords: ["starter", "boilerplate"] },
  { id: "open-docs", label: "Open documentation", group: "Navigate", icon: <BookOpen className="size-4" /> },
  { id: "recent", label: "Go to recent project", group: "Navigate", icon: <History className="size-4" />, keywords: ["history"] },
  { id: "theme", label: "Change accent color", group: "Preferences", icon: <Palette className="size-4" /> },
  { id: "routes", label: "Manage routes", description: "Inspect and edit app routes", group: "Preferences", icon: <Route className="size-4" /> },
  { id: "settings", label: "Open settings", group: "Preferences", icon: <Settings className="size-4" />, shortcut: "," },
];

export function CommandPaletteDemo() {
  const [last, setLast] = useState<string | null>(null);
  return (
    <div className="flex h-full w-full flex-col items-start gap-3 bg-background p-6">
      <CommandPalette items={items} autoFocus onSelect={(item) => setLast(item.label)} />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {last ? `Selected: ${last}` : "Try searching for a command."}
      </p>
    </div>
  );
}
