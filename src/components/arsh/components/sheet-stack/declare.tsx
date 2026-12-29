import { useEffect, useLayoutEffect, useMemo } from "react";
import type { ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { useSheetStackContext } from "./context";
import type { SheetDef } from "./context";

export interface SheetProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  backLabel?: string;
  dismissible?: boolean;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

export function Sheet({ id, title, description, children, footer, backLabel, dismissible = true, className, ref }: SheetProps) {
  const { register, unregister } = useSheetStackContext();
  const def = useMemo<SheetDef>(
    () => ({ id, title, description, children, footer, backLabel, dismissible, className, panelRef: ref }),
    [id, title, description, children, footer, backLabel, dismissible, className, ref],
  );
  useLayoutEffect(() => {
    register(def);
  }, [def, register]);
  useEffect(() => () => unregister(id), [id, unregister]);
  return null;
}

export interface SheetTriggerProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  sheet: string;
  ref?: Ref<HTMLButtonElement>;
}

export function SheetTrigger({ sheet, onClick, ref, type = "button", ...props }: SheetTriggerProps) {
  const { push } = useSheetStackContext();
  return (
    <button
      ref={ref}
      type={type}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) push(sheet);
      }}
      {...props}
    />
  );
}
