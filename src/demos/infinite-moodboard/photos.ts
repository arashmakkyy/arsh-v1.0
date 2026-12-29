import { banana, loungers, poolLadder, roadster, sailboat, surfers } from "./scenes";
import { cliffs, pinkStairs, tangerines, tram, walnut, wave } from "./scenes2";
import { balcony, carafe, cobaltChair, gull, lighthouse, tents } from "./scenes3";

export interface DemoPhoto { src: string; alt: string; width: number; height: number }

// Order matches the reference scatter pattern's first cells.
export const demoPhotos: DemoPhoto[] = [
  { src: loungers(), alt: "Striped loungers under a tangerine parasol", width: 800, height: 800 },
  { src: banana(), alt: "Backlit banana leaves", width: 900, height: 800 },
  { src: surfers(), alt: "Surfers in the last light", width: 900, height: 800 },
  { src: roadster(), alt: "Yellow roadster beside an orange wall", width: 900, height: 800 },
  { src: poolLadder(), alt: "Sunlight on a pool ladder", width: 900, height: 800 },
  { src: sailboat(), alt: "White sailboat crossing the Atlantic", width: 900, height: 800 },
  { src: tangerines(), alt: "Tangerines in a mirrored bowl", width: 900, height: 800 },
  { src: tram(), alt: "Yellow tram above the Lisbon waterfront", width: 800, height: 800 },
  { src: wave(), alt: "Sunlight breaking through an Atlantic wave", width: 800, height: 800 },
  { src: walnut(), alt: "Walnut lounge overlooking the beach", width: 900, height: 800 },
  { src: pinkStairs(), alt: "Pink stairs against the sky", width: 900, height: 800 },
  { src: cliffs(), alt: "Golden cliffs on the Algarve coast", width: 800, height: 800 },
  { src: cobaltChair(), alt: "Cobalt chair in the shade of a palm", width: 800, height: 800 },
  { src: balcony(), alt: "A red towel on a curved white balcony", width: 800, height: 800 },
  { src: tents(), alt: "Striped tents on the sand", width: 900, height: 800 },
  { src: carafe(), alt: "Blue glass carafe in sunlight", width: 900, height: 800 },
  { src: lighthouse(), alt: "White lighthouse with a red lantern", width: 900, height: 800 },
  { src: gull(), alt: "A gull in flight", width: 900, height: 800 },
];
