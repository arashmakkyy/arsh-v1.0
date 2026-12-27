import { avatar } from "../_shared/media";
import { Avatar } from "../../components/arsh/components/avatar";

export function AvatarDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-6 rounded-surface border border-border bg-surface p-6 shadow-resting">
          <Avatar name="Emma Collins" src={avatar("emma-collins")} size="sm" />
          <Avatar name="Marcus Johnson" src={avatar("marcus-johnson")} size="md" status="online" />
          <Avatar name="Jasmine Brooks" src={avatar("jasmine-brooks")} size="lg" status="offline" />
          <Avatar name="Olivia Bennett" size="xl" />
        </div>
      </div>
    </div>
  );
}
