import { people } from "../_shared/media";
import { AvatarGroup } from "../../components/arsh/components/avatar-group";

export function AvatarGroupDemo() {
  const members = people.slice(0, 6).map((p, i) => ({
    name: p.name,
    src: p.src,
    status: i % 2 === 0 ? ("online" as const) : ("offline" as const),
  }));

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-6 shadow-resting">
          <AvatarGroup members={members} max={4} size="md" />
        </div>
      </div>
    </div>
  );
}
