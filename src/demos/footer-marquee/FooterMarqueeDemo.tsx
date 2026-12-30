import { FooterMarquee } from "../../components/arsh/blocks/footer-marquee";

export function FooterMarqueeDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[1344px] px-4 py-6">
        <FooterMarquee tagline="Software for logistics teams." />
      </div>
    </div>
  );
}
