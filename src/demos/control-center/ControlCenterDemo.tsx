import { Headphones, Moon, Users } from "lucide-react";
import { ControlCenter } from "../../components/arsh/components/control-center";

function orb(from: string, mid: string, to: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56"><defs><radialGradient id="g" cx="35%" cy="30%" r="80%"><stop offset="0%" stop-color="${from}"/><stop offset="55%" stop-color="${mid}"/><stop offset="100%" stop-color="${to}"/></radialGradient></defs><circle cx="28" cy="28" r="28" fill="url(#g)"/><ellipse cx="20" cy="15" rx="8" ry="5" fill="white" opacity="0.65"/><path d="M10 12a24 24 0 0 1 14-7" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" opacity="0.55"/><path d="M6 40a28 28 0 0 0 44 0a34 34 0 0 1-44 0z" fill="white" opacity="0.18"/><circle cx="28" cy="28" r="27" fill="none" stroke="white" stroke-width="1.6" opacity="0.5"/><circle cx="28" cy="28" r="26.2" fill="none" stroke="black" stroke-width="1" opacity="0.08"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function ControlCenterDemo() {
  return (
    <div className="flex h-full items-center justify-center">
      <ControlCenter
        label="Workspace quick settings"
        focusModes={[
          { id: "work", label: "Work", icon: Headphones, description: "Team mentions only", defaultMinutes: 50 },
          { id: "meet", label: "Meet", icon: Users, description: "Calendar alerts only", defaultMinutes: 30 },
          { id: "rest", label: "Rest", icon: Moon, description: "Mute all notifications", defaultMinutes: 90 },
        ]}
        channels={[
          { id: "mentions", label: "Mentions", description: "When someone tags you", defaultOn: true },
          { id: "direct", label: "Direct messages", description: "One to one and small groups", defaultOn: true },
          { id: "deploys", label: "Deploy alerts", description: "Failed builds on main" },
        ]}
        people={[
          { id: "emily", name: "Emily", avatar: orb("#dcf4e8", "#82d4b4", "#419e83") },
          { id: "tyler", name: "Tyler", avatar: orb("#fde6da", "#f2a992", "#cb6d74") },
          { id: "ryan", name: "Ryan", avatar: orb("#e4e8fb", "#a7b4ec", "#7d72c2") },
        ]}
        defaultVolume={64}
        defaultTextSize={100}
      />
    </div>
  );
}
