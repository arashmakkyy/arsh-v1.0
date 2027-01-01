import { ProductListing, SAMPLE_CHANNEL_COUNTS, SAMPLE_PRODUCTS } from "../../components/arsh/screens/product-listing";
import archLamp from "./assets/clay.webp";
import carafe from "./assets/carafe.webp";
import bowls from "./assets/bowls.webp";
import cups from "./assets/cups.webp";
import desk from "./assets/desk.webp";
import lamp from "./assets/lamp.webp";
import lounge from "./assets/lounge.webp";
import pendant from "./assets/pendant.webp";
import pillow from "./assets/pillow.webp";
import reader from "./assets/reader.webp";
import sofa from "./assets/sofa.webp";
import table from "./assets/table.webp";
import throwImg from "./assets/throw.webp";
import wine from "./assets/wine.webp";

const IMAGES: Record<string, string> = {
  "woven-lounge-chair": lounge,
  "dome-table-lamp": lamp,
  "fringed-linen-throw": throwImg,
  "ribbed-carafe-set": carafe,
  "speckled-cups-pair": cups,
  "stacking-bowls": bowls,
  "arch-ceramic-lamp": archLamp,
  "reading-armchair": reader,
  "striped-linen-pillowcases": pillow,
  "woven-pendant-light": pendant,
  "walnut-writing-desk": desk,
  "round-oak-dining-table": table,
  "cream-boucle-sofa": sofa,
  "wine-carafe": wine,
};

const products = SAMPLE_PRODUCTS.map((p) => ({
  ...p,
  image: IMAGES[p.id] ?? "",
  hoverImage: IMAGES[p.id] ?? "",
}));

export function ProductListingDemo() {
  return (
    <div data-accent="blue" className="h-full min-h-0 w-full">
      <ProductListing products={products} channelCounts={SAMPLE_CHANNEL_COUNTS} />
    </div>
  );
}
