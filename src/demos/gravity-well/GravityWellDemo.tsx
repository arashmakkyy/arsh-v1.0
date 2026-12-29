import { useEffect, useState } from "react";
import { GravityWell } from "../../components/arsh/components/gravity-well";
import { TILES } from "./scenes";

function useColumns() {
  const [columns, setColumns] = useState(7);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 639px)");
    const update = () => setColumns(query.matches ? 6 : 7);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return columns;
}

export function GravityWellDemo() {
  const columns = useColumns();
  return (
    <div className="flex min-h-full items-center justify-center px-6 py-8">
      <a href="#gravity-well-demo" className="sr-only">
        Skip to moodboard
      </a>
      <div id="gravity-well-demo" className="w-[min(600px,100%)] rounded-[24px] border border-border-subtle bg-surface p-5 max-sm:border-0 max-sm:bg-transparent max-sm:p-0">
        <GravityWell label="Studio moodboard" columns={columns}>
          {TILES.map((tile) => (
            <img
              key={tile.alt}
              src={tile.src}
              alt={tile.alt}
              draggable={false}
              className={`block h-full w-full object-cover ${
                tile.round ? "rounded-full" : "rounded-[12px]"
              }`}
            />
          ))}
        </GravityWell>
      </div>
    </div>
  );
}
