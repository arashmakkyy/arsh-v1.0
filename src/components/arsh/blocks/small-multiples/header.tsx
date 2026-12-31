import type { SmallMultiplesScale, SmallMultiplesSort } from "./data";
import { DimSwitch, Segmented } from "./parts";

/** Block heading plus sort, scale and dim controls. */
export function Header({
  title,
  description,
  sort,
  scale,
  dimFlat,
  onSort,
  onScale,
  onDim,
}: {
  title: string;
  description: string;
  sort: SmallMultiplesSort;
  scale: SmallMultiplesScale;
  dimFlat: boolean;
  onSort: (sort: SmallMultiplesSort) => void;
  onScale: (scale: SmallMultiplesScale) => void;
  onDim: (dim: boolean) => void;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 px-4 pt-4 @min-[560px]:px-6 @min-[560px]:pt-5">
      <div className="min-w-0 flex-[1_1_280px]">
        <h2 className="font-[family-name:var(--font-display)] text-[15px] leading-[16.5px] font-medium tracking-[-0.45px]">
          {title}
        </h2>
        {description ? (
          <p className="mt-[2px] text-[12px] leading-[17.4px] text-(--sm-muted)">{description}</p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-3 @max-[559px]:flex-col @max-[559px]:items-start @max-[559px]:gap-2">
        <Segmented
          label="Sort panels by"
          value={sort}
          options={[
            { value: "latest", label: "Latest" },
            { value: "growth", label: "Growth" },
            { value: "name", label: "Name" },
          ]}
          onChange={onSort}
        />
        <Segmented
          label="Y scale"
          value={scale}
          options={[
            { value: "independent", label: "Independent" },
            { value: "shared", label: "Shared" },
          ]}
          onChange={onScale}
        />
        <DimSwitch
          checked={dimFlat}
          onChange={onDim}
        />
      </div>
    </div>
  );
}
