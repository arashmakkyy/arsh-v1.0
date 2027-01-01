/**
 * Demo artwork: photographic scenes modeled on the sample photography
 * (glass pool house, Lisbon tram street, chef plating, sunset ridges)
 * plus iridescent author orbs as data URIs.
 */
import poolHouse from "./assets/pool-house.webp";
import lisbonTram from "./assets/lisbon-tram.webp";
import chefPlating from "./assets/chef-plating.webp";
import mountainRidges from "./assets/mountain-ridges.webp";

export const sceneImages = { poolHouse, lisbonTram, chefPlating, mountainRidges };

const uri = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

const orb = (a: string, b: string, c: string) =>
  uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs>
<radialGradient id="g" cx=".32" cy=".26" r=".98"><stop offset="0" stop-color="${a}"/><stop offset=".52" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>
<radialGradient id="rim" cx=".5" cy=".5" r=".5"><stop offset=".82" stop-color="#000" stop-opacity="0"/><stop offset=".96" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></radialGradient></defs>
<circle cx="48" cy="48" r="48" fill="url(#g)"/>
<path d="M20 78 C34 58 40 34 36 12 C52 30 56 58 46 84 C36 88 26 85 20 78Z" fill="#fff" opacity=".28"/>
<ellipse cx="33" cy="26" rx="16" ry="10" fill="#fff" opacity=".65"/>
<circle cx="48" cy="48" r="48" fill="url(#rim)"/></svg>`);

export const authorOrbs: Record<string, string> = {
  "Jasmine Brooks": orb("#a5f3fc", "#818cf8", "#ec4899"),
  "Sofia Ramirez": orb("#fde68a", "#fb923c", "#db2777"),
  "Daniel Kim": orb("#bbf7d0", "#2dd4bf", "#2563eb"),
  "Nathan Cole": orb("#e9d5ff", "#a78bfa", "#1d4ed8"),
};
