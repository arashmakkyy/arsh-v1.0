import {
  ChevronDown,
  Copy,
  Download,
  Folder,
  FolderInput,
  FolderPlus,
  Heart,
  Link2,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { GlassMenu } from "../../components/arsh/components/glass-menu";
import { PoolHouseScene } from "./scene";

const icon = { size: 16, strokeWidth: 1.5 } as const;

export function GlassMenuDemo() {
  const [favorite, setFavorite] = useState(false);
  const [status, setStatus] = useState("");

  return (
    <div className="flex min-h-full w-full items-center justify-center bg-background px-6 py-8 font-sans text-foreground">
      <div className="relative h-[410px] w-[min(744px,calc(100vw-3rem))] overflow-hidden rounded-3xl bg-[var(--surface-muted)] sm:h-[480px]">
        <PoolHouseScene />
        <div className="absolute top-3.5 start-3.5">
          <GlassMenu
            label="Photo actions"
            onSelect={(id) => {
              if (id === "favorite") setFavorite((value) => !value);
              setStatus(id);
            }}
            groups={[
              {
                id: "edit",
                items: [
                  {
                    id: "favorite",
                    label: "Favorite",
                    icon: <Heart {...icon} />,
                    shortcut: "F",
                    checked: favorite,
                    keepOpen: true,
                  },
                  { id: "copy-link", label: "Copy link", icon: <Link2 {...icon} />, shortcut: "⌘L" },
                  { id: "duplicate", label: "Duplicate", icon: <Copy {...icon} />, shortcut: "⌘D" },
                ],
              },
              {
                id: "organize",
                items: [
                  {
                    id: "move",
                    label: "Move to",
                    icon: <FolderInput {...icon} />,
                    items: [
                      { id: "lisbon-trip", label: "Lisbon trip", icon: <Folder {...icon} /> },
                      { id: "architecture", label: "Architecture", icon: <Folder {...icon} /> },
                      { id: "summer-2026", label: "Summer 2026", icon: <Folder {...icon} /> },
                      { id: "new-album", label: "New album", icon: <FolderPlus {...icon} /> },
                    ],
                  },
                  { id: "download", label: "Download", icon: <Download {...icon} />, shortcut: "⇧⌘S" },
                ],
              },
              {
                id: "danger",
                items: [
                  { id: "delete", label: "Delete", icon: <Trash2 {...icon} />, shortcut: "⌫", danger: true },
                ],
              },
            ]}
          >
            <bdi>Pool house</bdi>
            <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
          </GlassMenu>
        </div>
        <button type="button" className="sr-only">
          Photo details
        </button>
        <span role="status" className="sr-only">
          {status}
        </span>
      </div>
    </div>
  );
}
