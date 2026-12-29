import { CursorTrailDraw } from "../../components/arsh/components/cursor-trail-draw";

export function CursorTrailDrawDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full min-h-[420px] w-full items-center justify-center bg-background p-8 [@media(max-width:640px)]:p-6"
    >
      <div className="w-full max-w-[904px]">
        <CursorTrailDraw label="Onboarding flow sketch" hint="Draw a circle, box or line." />
      </div>
    </div>
  );
}
