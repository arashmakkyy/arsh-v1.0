import { CartDrawer, PRODUCTS } from "../../components/arsh/blocks/cart-drawer";
import bowls from "./assets/bowls.jpg";
import carafe from "./assets/carafe.jpg";
import chair from "./assets/chair.jpg";
import cups from "./assets/cups.jpg";
import lamp from "./assets/lamp.jpg";
import throwImg from "./assets/throw.jpg";

const IMAGES: Record<string, string> = { chair, lamp, carafe, cups, bowls, throw: throwImg };
const products = PRODUCTS.map((p) => ({ ...p, imageSrc: IMAGES[p.id] }));

export function CartDrawerDemo() {
  return (
    <div data-accent="blue" className="min-h-full w-full bg-background px-4 pt-4 sm:px-16 sm:pt-[86px]">
      <div className="mx-auto w-full max-w-[1312px] sm:h-[711px]">
        <CartDrawer products={products} />
      </div>
    </div>
  );
}
