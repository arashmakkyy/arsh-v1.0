// Sample product artwork for the demo: painterly procedural SVG scenes
// (art-*.ts) encoded as data URIs so the flying copy can lift the exact
// image off each card.
import { carafeArt } from "./art-carafe";
import { cupsArt } from "./art-cups";
import { lampArt } from "./art-lamp";
import throwPhoto from "./assets/linen-throw.webp";

function uri(svg: string): string {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export interface DemoProduct {
  name: string;
  detail: string;
  price: string;
  image: string;
  alt: string;
}

export const PRODUCTS: DemoProduct[] = [
  { name: "Opal lamp", detail: "Opal glass", price: "$186", image: uri(lampArt), alt: "Opal glass mushroom lamp on a wooden table" },
  { name: "Ribbed carafe", detail: "Blown glass, 1 L", price: "$64", image: uri(carafeArt), alt: "Ribbed glass carafe with lemon slices" },
  { name: "Blue cups", detail: "Set of two", price: "$48", image: uri(cupsArt), alt: "Two cobalt blue cups" },
  { name: "Linen throw", detail: "Stonewashed", price: "$118", image: throwPhoto, alt: "Folded mustard linen throw with fringe" },
];
