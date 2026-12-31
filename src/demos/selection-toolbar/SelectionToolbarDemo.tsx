import { useState } from "react";
import { Check, Folder, FolderArchive, Trash2 } from "lucide-react";
import { SelectionToolbar } from "../../components/arsh/blocks/selection-toolbar";

interface Project {
  id: string;
  name: string;
  meta: string;
}

const PROJECTS: Project[] = [
  { id: "atlas", name: "Atlas redesign", meta: "2 hours ago" },
  { id: "spring", name: "Spring launch site", meta: "yesterday" },
  { id: "billing", name: "Billing migration", meta: "3 days ago" },
  { id: "onboarding", name: "Onboarding emails", meta: "last week" },
];

export function SelectionToolbarDemo() {
  const [projects, setProjects] = useState(PROJECTS);
  const [selected, setSelected] = useState<string[]>(["atlas", "spring"]);

  const toggle = (id: string) =>
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  const removeSelected = () => {
    setProjects((current) => current.filter((project) => !selected.includes(project.id)));
    setSelected([]);
  };
  const reset = () => {
    setProjects(PROJECTS);
    setSelected(["atlas", "spring"]);
  };

  return (
    <div
      data-accent="blue"
      className="h-full w-full overflow-auto bg-[color:color-mix(in_oklab,var(--foreground)_1.5%,var(--background))]"
    >
      <div className="mx-auto w-full max-w-[512px] px-4 py-6">
        <div className="flex w-full flex-col gap-4">
        <ul
          aria-label="Projects"
          className="flex flex-col gap-0.5 rounded-[20px] border border-border bg-background p-1"
        >
          {projects.map((project) => {
            const isSelected = selected.includes(project.id);
            return (
              <li
                key={project.id}
                className={
                  "flex items-center gap-2 rounded-2xl px-3 py-2.5 " +
                  (isSelected
                    ? "bg-[color:color-mix(in_oklab,var(--accent)_8%,var(--background))] text-accent dark:bg-[color:color-mix(in_oklab,var(--accent)_14%,var(--background))] dark:text-[color:oklch(from_var(--accent)_calc(l_+_0.17)_c_h)]"
                    : "text-secondary")
                }
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isSelected}
                  aria-label={`Select ${project.name}`}
                  onClick={() => toggle(project.id)}
                  className="grid size-[38px] shrink-0 place-items-center rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-accent/60"
                >
                  <span
                    aria-hidden="true"
                    className={
                      "grid size-[18px] place-items-center rounded-[5px] border " +
                      (isSelected
                        ? "border-accent bg-accent text-white dark:border-[color:oklch(from_var(--accent)_calc(l_+_0.05)_c_h)] dark:bg-[color:oklch(from_var(--accent)_calc(l_+_0.05)_c_h)]"
                        : "border-[color:color-mix(in_oklab,var(--foreground)_14%,transparent)] bg-surface text-transparent")
                    }
                  >
                    <Check className="size-[13px]" strokeWidth={2.25} />
                  </span>
                </button>
                <Folder aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.5} />
                <span className="flex min-w-0 flex-1 items-center justify-between gap-2 max-[520px]:flex-col max-[520px]:items-start max-[520px]:gap-0.5">
                  <bdi className="truncate text-[13px] font-medium leading-[18.85px] tracking-[-0.07px] text-foreground">
                    {project.name}
                  </bdi>
                  <bdi className="shrink-0 text-xs leading-[17.4px] tracking-[-0.07px] text-[color:color-mix(in_oklab,var(--foreground)_58%,var(--surface))]">
                    {project.meta}
                  </bdi>
                </span>
              </li>
            );
          })}
          {projects.length === 0 ? (
            <li className="flex h-[58px] items-center justify-between px-3 text-[13px] leading-[18.85px] text-secondary">
              No projects left
              <button
                type="button"
                onClick={reset}
                className="rounded-[14px] px-3 py-1.5 font-medium text-accent outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-accent/60"
              >
                Reset
              </button>
            </li>
          ) : null}
        </ul>
        <div className="flex min-h-[46px] items-start max-[520px]:min-h-[93px]">
          <SelectionToolbar
            count={selected.length}
            noun="project"
            onClear={() => setSelected([])}
            actions={[
              { label: "Archive", icon: <FolderArchive strokeWidth={1.5} />, onClick: removeSelected },
              {
                label: "Delete",
                icon: <Trash2 strokeWidth={1.5} />,
                onClick: removeSelected,
                destructive: true,
              },
            ]}
          />
        </div>
        </div>
      </div>
    </div>
  );
}
