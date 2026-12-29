import { FolderStack } from "../../components/arsh/components/folder-stack";
import { scenes } from "./scenes";

const items = [
  { id: "lounge", src: scenes.lounge, alt: "Blue lounge chair", title: "lounge.webp" },
  { id: "lamp", src: scenes.lamp, alt: "Orange mushroom lamp", title: "lamp.webp" },
  { id: "stairs", src: scenes.stairs, alt: "White spiral staircase", title: "stairs.webp" },
  { id: "pool", src: scenes.pool, alt: "Pool with striped umbrella", title: "pool.webp" },
  { id: "vase", src: scenes.vase, alt: "Blue sculptural vase", title: "vase.webp" },
  { id: "chair", src: scenes.chair, alt: "Oak lounge chair", title: "chair.webp" },
  { id: "throw", src: scenes.throw, alt: "Linen throw", title: "throw.webp" },
];

export function FolderStackDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full min-h-[420px] w-full items-center justify-center bg-background px-3 py-2"
    >
      <a href="#folder-stack-demo" className="sr-only">Skip to folder</a>
      <div id="folder-stack-demo" className="w-full max-w-[520px]">
        <FolderStack items={items} label="Moodboard" />
      </div>
    </div>
  );
}
