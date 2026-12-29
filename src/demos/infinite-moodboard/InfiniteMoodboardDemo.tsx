import { InfiniteMoodboard } from "../../components/arsh/components/infinite-moodboard";
import { demoPhotos } from "./photos";

export function InfiniteMoodboardDemo() {
  return (
    <div className="h-full w-full">
      <span className="sr-only font-sans">Portugal by the sea</span>
      <InfiniteMoodboard
        photos={demoPhotos}
        label="Portugal by the sea"
        className="h-full"
        style={{ height: "100%" }}
      />
    </div>
  );
}
