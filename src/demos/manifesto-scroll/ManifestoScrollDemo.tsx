import { ManifestoScroll } from "../../components/arsh/blocks/manifesto-scroll";

export function ManifestoScrollDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[682px] px-4 py-6">
        <ManifestoScroll />
        <a href="#" className="sr-only">
          Manifesto demo end
        </a>
      </div>
    </div>
  );
}
