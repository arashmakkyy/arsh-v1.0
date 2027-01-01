import { NowPlaying } from "../../components/arsh/components/now-playing";
import lastFerryArt from "./assets/last-ferry.webp";
import ridgeArt from "./assets/ridge-light.webp";
import silverHallArt from "./assets/silver-hall.webp";
import undertowArt from "./assets/undertow.webp";
import whiteRoomsArt from "./assets/white-rooms.webp";

const tracks = [
  { id: "undertow", title: "Undertow", artist: "Hollis Reed", duration: 214, artwork: undertowArt },
  { id: "ridge-light", title: "Ridge light", artist: "The Meridian Line", duration: 247, artwork: ridgeArt },
  { id: "white-rooms", title: "White rooms", artist: "Avery Cole", duration: 196, artwork: whiteRoomsArt },
  { id: "silver-hall", title: "Silver hall", artist: "Sloane & Wilder", duration: 231, artwork: silverHallArt },
  { id: "last-ferry", title: "Last ferry", artist: "Hollis Reed", duration: 188, artwork: lastFerryArt },
];

export function NowPlayingDemo() {
  return (
    <div className="grid min-h-full w-full place-items-center bg-background px-4 py-2 font-sans text-foreground sm:px-2">
      <div className="grid h-[416px] w-full max-w-[744px] place-items-center">
        <NowPlaying tracks={tracks} defaultExpanded />
      </div>
    </div>
  );
}
