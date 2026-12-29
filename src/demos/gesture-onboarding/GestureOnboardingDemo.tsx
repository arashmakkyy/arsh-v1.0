import { GestureOnboarding } from "../../components/arsh/components/gesture-onboarding";
import { ALBUM_ART, POST_ART } from "./art2";

export function GestureOnboardingDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full min-h-[420px] w-full items-center justify-center bg-background px-4 py-8 sm:px-8"
    >
      <div className="w-full max-w-[860px]">
        <GestureOnboarding artwork={{ album: ALBUM_ART, post: POST_ART }} />
      </div>
    </div>
  );
}
