import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  Box, CalendarDays, Check, ChevronDown, CircleDollarSign, Globe,
  GripVertical, MapPin, Percent, type LucideIcon,
} from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";
import type { PivotField } from "./types";

interface GlyphProps {
  size?: number;
  strokeWidth?: number;
  className?: string;
  "aria-hidden"?: boolean;
}

/** Reference field glyphs render at stroke 1.6 (lucide pills use 1.5). */
function Glyph({ className, children }: GlyphProps & { children: ReactNode }) {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {children}
    </svg>
  );
}

/** Channel field glyph, anatomy harvested from the reference DOM. */
function ChannelGlyph({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M3.50002 10V15C3.50002 17.8284 3.50002 19.2426 4.37869 20.1213C5.25737 21 6.67159 21 9.50002 21H14.5C17.3284 21 18.7427 21 19.6213 20.1213C20.5 19.2426 20.5 17.8284 20.5 15V10" />
      <path d="M17 7.50184C17 8.88255 15.8807 9.99997 14.5 9.99997C13.1193 9.99997 12 8.88068 12 7.49997C12 8.88068 10.8807 9.99997 9.50002 9.99997C8.1193 9.99997 7.00002 8.88068 7.00002 7.49997C7.00002 8.88068 5.82655 9.99997 4.37901 9.99997C3.59984 9.99997 2.90008 9.67567 2.42 9.16087C1.59462 8.2758 2.12561 6.97403 2.81448 5.98842L3.20202 5.45851C4.08386 4.2527 4.52478 3.6498 5.16493 3.32494C5.80508 3.00008 6.55201 3.00018 8.04587 3.00038L15.9551 3.00143C17.4485 3.00163 18.1952 3.00173 18.8351 3.32658C19.475 3.65143 19.9158 4.25414 20.7974 5.45957L21.1855 5.99029C21.8744 6.97589 22.4054 8.27766 21.58 9.16273C21.0999 9.67754 20.4002 10.0018 19.621 10.0018C18.1734 10.0018 17 8.88255 17 7.50184Z" />
      <path d="M14.9971 17C14.3133 17.6072 13.2247 18 11.9985 18C10.7723 18 9.68376 17.6072 9 17" />
    </Glyph>
  );
}

/** Segment field glyph, anatomy harvested from the reference DOM. */
function SegmentGlyph({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M15 2H9C5.69067 2 5 2.69067 5 6V22H19V6C19 2.69067 18.3093 2 15 2Z" />
      <path d="M3 22H21" />
      <path d="M15 22V19C15 17.3453 14.6547 17 13 17H11C9.34533 17 9 17.3453 9 19V22" />
      <path d="M13.5 6H10.5M13.5 9.5H10.5M13.5 13H10.5" />
    </Glyph>
  );
}

/** Units field glyph, anatomy harvested from the reference DOM. */
function UnitsGlyph({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M6 12V8C6 7.05719 6 6.58579 6.29289 6.29289C6.58579 6 7.05719 6 8 6H12C12.9428 6 13.4142 6 13.7071 6.29289C14 6.58579 14 7.05719 14 8V12C14 12.9428 14 13.4142 13.7071 13.7071C13.4142 14 12.9428 14 12 14H8C7.05719 14 6.58579 14 6.29289 13.7071C6 13.4142 6 12.9428 6 12Z" />
      <path d="M2 20V16C2 15.0572 2 14.5858 2.29289 14.2929C2.58579 14 3.05719 14 4 14H8C8.94281 14 9.41421 14 9.70711 14.2929C10 14.5858 10 15.0572 10 16V20C10 20.9428 10 21.4142 9.70711 21.7071C9.41421 22 8.94281 22 8 22H4C3.05719 22 2.58579 22 2.29289 21.7071C2 21.4142 2 20.9428 2 20Z" />
      <path d="M10 20V16C10 15.0572 10 14.5858 10.2929 14.2929C10.5858 14 11.0572 14 12 14H16C16.9428 14 17.4142 14 17.7071 14.2929C18 14.5858 18 15.0572 18 16V20C18 20.9428 18 21.4142 17.7071 21.7071C17.4142 22 16.9428 22 16 22H12C11.0572 22 10.5858 22 10.2929 21.7071C10 21.4142 10 20.9428 10 20Z" />
      <path d="M18 21.5L21.4142 18.0858C21.7032 17.7968 21.8478 17.6522 21.9239 17.4685C22 17.2847 22 17.0803 22 16.6716V12C22 11.0572 22 10.5858 21.7071 10.2929C21.4142 10 20.9428 10 20 10H18" />
      <path d="M6 10L2.58579 13.4142C2.29676 13.7032 2.15224 13.8478 2.07612 14.0315C2 14.2153 2 14.4197 2 14.8284V16.5" />
      <path d="M14 13.5L17.317 10.5976C17.6532 10.3035 17.8213 10.1564 17.9106 9.95945C18 9.7625 18 9.53916 18 9.09246V4C18 3.05719 18 2.58579 17.7071 2.29289C17.4142 2 16.9428 2 16 2H11.2604C10.8845 2 10.6965 2 10.5248 2.06528C10.3531 2.13056 10.2126 2.25543 9.93167 2.50518L6.67127 5.40331C6.34077 5.69709 6.17552 5.84398 6.08776 6.03941C6 6.23484 6 6.45594 6 6.89813V9" />
      <path d="M14 6L17.5 2.5" />
      <path d="M18 14L21.5 10.5" />
    </Glyph>
  );
}

/** Customers field glyph, anatomy harvested from the reference DOM. */
function CustomersGlyph({ className }: GlyphProps) {
  return (
    <Glyph className={className}>
      <path d="M18.4995 20.5C18.2663 17.5685 15.8417 15.2477 12.808 15.0521L11.9995 15C11.7107 15.0076 11.4416 15.0178 11.1877 15.0298C8.18075 15.1723 5.7304 17.5974 5.49951 20.5" />
      <path d="M15.2495 9.25C15.2495 11.0449 13.7944 12.5 11.9995 12.5C10.2046 12.5 8.74952 11.0449 8.74952 9.25C8.74952 7.45507 10.2046 6 11.9995 6C13.7944 6 15.2495 7.45507 15.2495 9.25Z" />
      <path d="M5.50249 8.5C5.17908 7.99485 4.99158 7.39432 4.99158 6.75C4.99158 4.95507 6.44665 3.5 8.24157 3.5C8.68752 3.5 9.1125 3.58982 9.49939 3.75235" />
      <path d="M18.4963 8.5C18.8197 7.99485 19.0072 7.39432 19.0072 6.75C19.0072 4.95507 17.5521 3.5 15.7572 3.5C15.3113 3.5 14.8863 3.58982 14.4994 3.75235" />
      <path d="M22.0007 17.9996C21.8208 15.7374 19.9995 13.5 17.9995 13" />
      <path d="M1.99927 17.9996C2.17923 15.7374 4.00049 13.5 6.00049 13" />
    </Glyph>
  );
}

export const FIELD_ICONS: Record<string, LucideIcon | ((props: GlyphProps) => ReactNode)> = {
  region: Globe,
  country: MapPin,
  channel: ChannelGlyph,
  category: Box,
  segment: SegmentGlyph,
  quarter: CalendarDays,
  revenue: CircleDollarSign,
  units: UnitsGlyph,
  discount: Percent,
  customers: CustomersGlyph,
};

export function MenuShell({ trigger, children }: { trigger: ReactNode; children: ReactNode }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 w-52 rounded-[20px] border border-border bg-surface p-[5px] text-[13px] leading-[18.85px] tracking-[-0.065px] text-foreground shadow-[0_8px_24px_-8px_color-mix(in_oklab,var(--foreground)_16%,transparent),0_1px_3px_color-mix(in_oklab,var(--foreground)_6%,transparent)] outline-none"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function MenuHeading({ children }: { children: ReactNode }) {
  return <DropdownMenu.Label className="px-2 pt-[5px] pb-[5px] text-(--pb-muted)">{children}</DropdownMenu.Label>;
}

const ITEM =
  "flex h-[34px] cursor-pointer items-center gap-2.5 rounded-[15px] ps-2 pe-2.5 outline-none select-none data-[highlighted]:bg-surface-muted data-[disabled]:pointer-events-none data-[disabled]:text-(--pb-muted)";

export function MenuAction({
  icon: Icon, danger, disabled, onSelect, children,
}: {
  icon: LucideIcon;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.Item
      disabled={disabled}
      onSelect={onSelect}
      className={cn(ITEM, danger && "text-danger")}
    >
      <Icon size={16} strokeWidth={1.5} className={danger ? undefined : "text-(--pb-muted)"} aria-hidden />
      <span className="flex-1">{children}</span>
    </DropdownMenu.Item>
  );
}

export function MenuCheck({
  icon: Icon, checked, onSelect, children,
}: {
  icon: LucideIcon;
  checked: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenu.CheckboxItem
      checked={checked}
      onSelect={(e) => { e.preventDefault(); onSelect(); }}
      className={ITEM}
    >
      <Icon size={16} strokeWidth={1.5} className="text-(--pb-muted)" aria-hidden />
      <span className="flex-1">{children}</span>
      {checked && <Check size={16} strokeWidth={1.5} className="text-(--pb-accent)" aria-hidden />}
    </DropdownMenu.CheckboxItem>
  );
}

export function MenuSep() {
  return <DropdownMenu.Separator className="mx-1 my-1 h-px bg-border-subtle" />;
}

interface DragProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  draggable?: boolean;
}

export function FieldPill({
  field, placedIn, menu, ...drag
}: { field: PivotField; placedIn?: string; menu: ReactNode } & DragProps) {
  const Icon = FIELD_ICONS[field.id] ?? Box;
  return (
    <MenuShell
      trigger={
        <button
          type="button"
          {...drag}
          aria-label={placedIn ? `${field.label}, in ${placedIn}` : field.label}
          className="flex h-9 cursor-grab items-center gap-2.5 rounded-[10px] border border-border bg-transparent ps-2.5 pe-3 text-start outline-none transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--pb-accent) active:cursor-grabbing"
        >
          <span className={cn("flex size-4 items-center justify-center", placedIn ? "text-(--pb-accent)" : "text-(--pb-muted)")}>
            <Icon size={16} strokeWidth={1.5} aria-hidden />
          </span>
          <bdi dir="ltr">{field.label}</bdi>
          {placedIn && <span className="sr-only">{placedIn}</span>}
        </button>
      }
    >
      {menu}
    </MenuShell>
  );
}

export function LaneChip({
  label, meta, heat, menu, ...drag
}: { label: string; meta?: string; heat?: boolean; menu: ReactNode } & DragProps) {
  return (
    <MenuShell
      trigger={
        <button
          type="button"
          {...drag}
          className="flex h-[34px] cursor-grab items-center gap-1.5 rounded-lg border border-border bg-surface ps-1.5 pe-2 outline-none transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--pb-accent) active:cursor-grabbing"
        >
          <GripVertical size={14} strokeWidth={1.5} className="text-(--pb-muted)" aria-hidden />
          <span className="font-medium"><bdi dir="ltr">{label}</bdi></span>
          {meta && <span className="text-(--pb-label)"><bdi dir="ltr">{meta}</bdi></span>}
          {heat && <span aria-hidden className="size-2.5 rounded-[3px] bg-(--pb-heat-mark)" />}
          <ChevronDown size={14} strokeWidth={1.5} className="text-(--pb-muted)" aria-hidden />
        </button>
      }
    >
      {menu}
    </MenuShell>
  );
}

/** Empty-state table glyph: squircle outline, header rule, two full-height column dividers. */
export function EmptyTableIcon({ className }: { className?: string }) {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28248 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28248 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088Z" />
      <path d="M2.5 9L21.5 9" />
      <path d="M16 21.5L16 2.5" />
      <path d="M8 21.4998L8 2.49976" />
    </svg>
  );
}
