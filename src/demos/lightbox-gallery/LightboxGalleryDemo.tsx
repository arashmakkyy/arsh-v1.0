import { LightboxGallery, type LightboxImage } from "../../components/arsh/components/lightbox-gallery";
import balcony from "./assets/balcony.webp";
import chair from "./assets/chair.webp";
import cliffs from "./assets/cliffs.webp";
import gull from "./assets/gull.webp";
import ladder from "./assets/ladder.webp";
import lounge from "./assets/lounge.webp";
import oranges from "./assets/oranges.webp";
import poolside from "./assets/poolside.webp";
import sailboat from "./assets/sailboat.webp";
import stairs from "./assets/stairs.webp";
import tram from "./assets/tram.webp";
import wave from "./assets/wave.webp";

const PHOTOS: LightboxImage[] = [
  { src: poolside, width: 900, height: 900, alt: "Striped loungers under a tangerine parasol" },
  { src: balcony, width: 900, height: 900, alt: "A red towel on a curved white balcony" },
  { src: wave, width: 900, height: 900, alt: "Sunlight breaking through an Atlantic wave" },
  { src: chair, width: 900, height: 900, alt: "Cobalt chair in the shade of a palm" },
  { src: tram, width: 900, height: 900, alt: "Yellow tram above the Lisbon waterfront" },
  { src: cliffs, width: 900, height: 900, alt: "Golden cliffs on the Algarve coast" },
  { src: oranges, width: 900, height: 800, alt: "Tangerines in a mirrored bowl" },
  { src: stairs, width: 900, height: 800, alt: "Pink stairs against the sky" },
  { src: sailboat, width: 900, height: 800, alt: "White sailboat crossing the Atlantic" },
  { src: lounge, width: 900, height: 800, alt: "Walnut lounge overlooking the beach" },
  { src: ladder, width: 900, height: 800, alt: "Sunlight on a pool ladder" },
  { src: gull, width: 900, height: 800, alt: "A gull in flight" },
];

export function LightboxGalleryDemo() {
  return (
    <div className="flex h-full overflow-auto p-6">
      <div className="m-auto w-full max-w-[640px]">
        <h1 className="sr-only">Portugal by the sea</h1>
        <LightboxGallery images={PHOTOS} label="Portugal by the sea" />
      </div>
    </div>
  );
}
