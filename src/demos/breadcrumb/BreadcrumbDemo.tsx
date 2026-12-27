import { Breadcrumb } from "../../components/arsh/components/breadcrumb";

export function BreadcrumbDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Breadcrumb
            items={[
              { label: "Home", href: "#" },
              { label: "Projects", href: "#" },
              { label: "Arsh UI", href: "#" },
              { label: "Components" },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
