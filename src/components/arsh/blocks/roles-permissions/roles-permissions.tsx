"use client";

import { cn } from "./cn";
import { Footer, Header, ReviewBar } from "./chrome";
import { Matrix } from "./grid";
import { useRoles } from "./use-roles";

/**
 * Roles and permissions — a permissions matrix with role columns,
 * collapsible permission groups, group toggles, role duplication and a
 * review bar for unsaved changes. Roles, groups, grants and members are
 * sample constants in `data.ts`; saving is simulated.
 */
export function RolesPermissions({ className }: { className?: string }) {
  const state = useRoles();
  return (
    <section
      className={cn(
        "@container relative w-full overflow-clip rounded-[24px] border border-border bg-surface font-sans text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground",
        className,
      )}
    >
      <Header roleCount={state.roles.length} />
      <Matrix state={state} />
      <Footer />
      <ReviewBar state={state} />
      <p role="status" className="sr-only">
        {state.announce}
      </p>
    </section>
  );
}

export default RolesPermissions;
