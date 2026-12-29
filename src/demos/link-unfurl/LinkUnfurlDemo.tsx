import { AirbnbLogo, FigmaLogo, SpotifyLogo } from "../../components/arsh/lib/brand-icons";
import { LinkUnfurl } from "../../components/arsh/components/link-unfurl";
import type { LinkUnfurlPreview } from "../../components/arsh/components/link-unfurl";
import { loftImage, sunsetImage, tramImage } from "./scenes";

/** Airbnb glyph cropped from the vendored wordmark artwork (512x161). */
function AirbnbMark() {
  return (
    <span aria-hidden="true" className="relative inline-block h-4 w-[14.9px] shrink-0 overflow-hidden">
      <span className="absolute top-0" style={{ left: 0 }}>
        <AirbnbLogo size={16} className="h-4 w-[50.9px] max-w-none" />
      </span>
    </span>
  );
}

const SAMPLES: LinkUnfurlPreview[] = [
  {
    url: "https://www.airbnb.com/rooms/beachfront-loft-cascais",
    site: "Airbnb",
    title: "Beachfront loft in Cascais",
    description: "8 guests · 4 bedrooms · Ocean view",
    image: loftImage,
    imageAlt: "Sunlit loft with a sofa facing floor-to-ceiling windows over the ocean",
    favicon: <AirbnbMark />,
  },
  {
    url: "https://www.figma.com/design/offsite-itinerary",
    site: "Figma",
    title: "Offsite itinerary, day by day",
    description: "14 frames · Edited 2 hours ago",
    image: tramImage,
    imageAlt: "Yellow tram climbing a narrow Lisbon street",
    favicon: <FigmaLogo size={16} />,
  },
  {
    url: "https://open.spotify.com/playlist/lisbon-evenings",
    site: "Spotify",
    title: "Lisbon evenings",
    description: "Playlist by Daniel Kim. 42 songs, 2 hr 51 min.",
    duration: "2:51:06",
    image: sunsetImage,
    imageAlt: "Sun setting over the sea",
    favicon: <SpotifyLogo size={16} />,
  },
];

export function LinkUnfurlDemo() {
  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-background px-6 py-10">
      <div className="w-full max-w-[576px]">
        <LinkUnfurl defaultValue="Offsite idea" samples={SAMPLES} />
        <p className="mt-4 text-center text-xs leading-[17.4px] text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]">
          <bdi>Paste a link. Nothing is sent.</bdi>
        </p>
      </div>
    </div>
  );
}
