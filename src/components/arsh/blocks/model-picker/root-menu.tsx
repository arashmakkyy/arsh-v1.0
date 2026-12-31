import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { EFFORT_META } from "./data";
import { FeaturedRow, MenuSeparator, MenuShell, MenuSurface, NavRow, SubNavTrigger } from "./menu";
import { EffortRows, MoreRows } from "./submenu";
import type { Effort, PickerModel, PickerProvider } from "./types";

export function RootMenu({
  featuredModels, moreModels, providers, model, effort, phone, onModel, onEffort, onPage,
}: {
  featuredModels: PickerModel[];
  moreModels: PickerModel[];
  providers: PickerProvider[];
  model: PickerModel;
  effort: Effort;
  phone: boolean;
  onModel: (model: PickerModel) => void;
  onEffort: (effort: Effort) => void;
  onPage: (page: "effort" | "more") => void;
}) {
  return (
    <>
<DropdownMenu.RadioGroup value={model.id}>
  {featuredModels.map((m) => (
    <FeaturedRow
      key={m.id}
      model={m}
      providers={providers}
      selected={m.id === model.id}
      onSelect={onModel}
    />
  ))}
</DropdownMenu.RadioGroup>
<MenuSeparator />
{model.effort ? (
  phone ? (
    <NavRow
      icon="effort"
      label="Effort"
      value={EFFORT_META[effort].label}
      onSelect={(e) => { e.preventDefault(); onPage("effort"); }}
    />
  ) : (
    <DropdownMenu.Sub>
      <SubNavTrigger icon="effort" label="Effort" value={EFFORT_META[effort].label} />
      <DropdownMenu.Portal>
        <DropdownMenu.SubContent sideOffset={1} alignOffset={-7} className="z-50 w-[264px]">
          <MenuShell>
            <MenuSurface>
              <EffortRows
                levels={model.effort.levels}
                value={effort}
                defaultLevel={model.effort.default}
                onSelect={onEffort}
              />
            </MenuSurface>
          </MenuShell>
        </DropdownMenu.SubContent>
      </DropdownMenu.Portal>
    </DropdownMenu.Sub>
  )
) : null}
{moreModels.length > 0 ? (
  phone ? (
    <NavRow
      icon="more"
      label="More models"
      onSelect={(e) => { e.preventDefault(); onPage("more"); }}
    />
  ) : (
    <DropdownMenu.Sub>
      <SubNavTrigger icon="more" label="More models" />
      <DropdownMenu.Portal>
        <DropdownMenu.SubContent sideOffset={1} alignOffset={-7} className="z-50 w-[272px]">
          <MenuShell>
            <MenuSurface className="max-h-[320px] overflow-y-auto">
              <MoreRows
                models={moreModels}
                providers={providers}
                selectedId={model.id}
                onSelect={onModel}
              />
            </MenuSurface>
          </MenuShell>
        </DropdownMenu.SubContent>
      </DropdownMenu.Portal>
    </DropdownMenu.Sub>
  )
) : null}
    </>
  );
}
