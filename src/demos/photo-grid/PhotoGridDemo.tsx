import { PhotoGrid, type GridPhoto } from "../../components/arsh/components/photo-grid";
import palmCanyon from "./assets/palm-canyon.webp";
import poolside from "./assets/poolside.webp";
import orangeFacade from "./assets/orange-facade.webp";
import breezeBlock from "./assets/breeze-block.webp";
import pinkMotel from "./assets/pink-motel.webp";
import convertible from "./assets/convertible.webp";
import yellowDoor from "./assets/yellow-door.webp";
import tallPalms from "./assets/tall-palms.webp";
import sunsetValley from "./assets/sunset-valley.webp";
import houseRocks from "./assets/house-rocks.webp";
import joshuaDawn from "./assets/joshua-dawn.webp";
import boulders from "./assets/boulders.webp";
import ridge from "./assets/ridge.webp";
import twoJoshua from "./assets/two-joshua.webp";
import keysSunset from "./assets/keys-sunset.webp";
import blueHour from "./assets/blue-hour.webp";

const scenes = [palmCanyon, poolside, orangeFacade, breezeBlock, pinkMotel, convertible, yellowDoor, tallPalms, sunsetValley, houseRocks, joshuaDawn, boulders, ridge, twoJoshua, keysSunset, blueHour];

const meta: [string, string][] = [
  ["Palm Canyon Drive", "Fri, Oct 9 · 8:14 AM"],
  ["Poolside", "Fri, Oct 9 · 8:32 AM"],
  ["Orange facade", "Fri, Oct 9 · 9:05 AM"],
  ["Breeze block wall", "Fri, Oct 9 · 10:20 AM"],
  ["Pink motel", "Fri, Oct 9 · 12:48 PM"],
  ["Vintage convertible", "Fri, Oct 9 · 2:10 PM"],
  ["Yellow door", "Fri, Oct 9 · 3:36 PM"],
  ["Tall palms", "Fri, Oct 9 · 4:02 PM"],
  ["Sunset over the valley", "Fri, Oct 9 · 6:41 PM"],
  ["House in the rocks", "Sat, Oct 10 · 7:12 AM"],
  ["Joshua trees at dawn", "Sat, Oct 10 · 7:48 AM"],
  ["Granite boulders", "Sat, Oct 10 · 9:30 AM"],
  ["Mountain ridge", "Sat, Oct 10 · 11:05 AM"],
  ["Two Joshua trees", "Sat, Oct 10 · 1:22 PM"],
  ["Keys View at sunset", "Sat, Oct 10 · 6:28 PM"],
  ["Blue hour", "Sat, Oct 10 · 7:04 PM"],
];

const photos: GridPhoto[] = meta.map(([title, detail], i) => ({
  id: `photo-${i + 1}`,
  src: scenes[i] ?? "",
  alt: title,
  width: 1200,
  height: 1200,
  title,
  detail,
}));

export function PhotoGridDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full min-h-[420px] w-full items-center justify-center bg-background px-6 py-2"
    >
      <a href="#photo-grid-demo" className="sr-only">Skip to photo grid</a>
      <div id="photo-grid-demo" className="h-[404px] w-full max-w-[680px] min-[480px]:h-[380px]">
        <PhotoGrid
          title="Desert weekend"
          photos={photos}
          defaultColumns={3}
          defaultFavorites={["photo-3", "photo-15"]}
        />
      </div>
    </div>
  );
}
