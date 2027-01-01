import { ProductDetail } from "../../components/arsh/screens/product-detail";
import type { DetailProduct, DetailRecentProduct } from "../../components/arsh/screens/product-detail";
import bedside from "./assets/bedside.webp";
import charcoal from "./assets/charcoal.webp";
import charcoalDetail from "./assets/charcoal-detail.webp";
import clay from "./assets/clay.webp";
import clayDetail from "./assets/clay-detail.webp";
import oat from "./assets/oat.webp";
import oatDetail from "./assets/oat-detail.webp";

const product: DetailProduct = {
  id: "arch-lamp",
  name: "Arch ceramic lamp",
  collection: "Lighting",
  summary:
    "Hand-thrown stoneware with a natural linen shade.",
  finishes: [
    {
      id: "clay",
      name: "Clay",
      swatch: "oklch(48.5% 0.145 37)",
      images: [
        { src: clay, alt: "Arch ceramic lamp in Clay on a walnut table against a blue wall" },
        { src: bedside, alt: "Arch ceramic lamp in Clay glowing on a bedside table" },
        { src: clayDetail, alt: "Close view of the hand glazed Clay base" },
      ],
    },
    {
      id: "oat",
      name: "Oat",
      swatch: "oklch(86% 0.03 85)",
      images: [
        { src: oat, alt: "Arch ceramic lamp in Oat on a walnut table against a blue wall" },
        { src: bedside, alt: "Arch ceramic lamp glowing on a bedside table" },
        { src: oatDetail, alt: "Close view of the hand glazed Oat base" },
      ],
    },
    {
      id: "charcoal",
      name: "Charcoal",
      swatch: "oklch(28% 0.01 260)",
      images: [
        { src: charcoal, alt: "Arch ceramic lamp in Charcoal on a walnut table against a blue wall" },
        { src: bedside, alt: "Arch ceramic lamp glowing on a bedside table" },
        { src: charcoalDetail, alt: "Close view of the hand glazed Charcoal base" },
      ],
    },
  ],
  sizes: [
    { id: "small", name: "Small", price: 180, note: "38 cm tall" },
    { id: "large", name: "Large", price: 240, note: "52 cm tall", soldOutIn: ["charcoal"] },
  ],
  rating: 4.7,
  reviewCount: 128,
  distribution: [96, 21, 7, 3, 1],
  shipping: [
    { title: "Free delivery", text: "Arrives Nov 17 to Nov 19" },
    { title: "30 day returns", text: "Free pickup from your door" },
    { title: "Two year warranty", text: "Covers the wiring and the base" },
  ],
  sections: [
    {
      id: "details",
      title: "Details",
      body: "Each base is thrown and glazed by hand in Porto, so the glaze pools a little differently on every lamp.\n\nDimmable E27 socket, 2 m braided cable with an inline switch.",
    },
    {
      id: "materials",
      title: "Materials and dimensions",
      body: "Glazed stoneware base with a linen shade. The shade is woven from undyed flax, so it softens the light without tinting it.",
    },
    {
      id: "care",
      title: "Care",
      body: "Wipe the base with a soft, dry cloth. Vacuum the shade gently with a brush attachment, and keep the lamp out of direct, damp air.",
    },
  ],
};

const recentProducts: DetailRecentProduct[] = [
  { id: "dome-lamp", name: "Dome table lamp", image: oat, status: "active" },
  { id: "rattan-pendant", name: "Rattan pendant", image: bedside, status: "active" },
  { id: "oak-chair", name: "Oak lounge chair", image: charcoalDetail, status: "active", available: 3 },
  { id: "linen-throw", name: "Washed linen throw", image: clayDetail, status: "draft" },
  { id: "cup-set", name: "Speckled cup set", image: oatDetail, status: "active", available: 0 },
];

export function ProductDetailDemo() {
  return (
    <div className="h-full min-h-0 w-full">
      <ProductDetail product={product} recentProducts={recentProducts} defaultView="storefront" />
    </div>
  );
}
