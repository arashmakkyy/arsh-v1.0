import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { motionTokens, pickTransition } from "../../lib/motion-tokens";
import {
  columnsFor,
  type MorphNavDestination,
  type MorphNavItem,
  type MorphNavLink,
} from "./types";

interface PanelProps {
  item: MorphNavItem;
  direction: number;
  reduced: boolean;
  onNavigate: (destination: MorphNavDestination) => void;
  onClose: () => void;
}

export function LinkRow({
  link,
  section,
  onNavigate,
  onClose,
  compactRow,
}: {
  link: MorphNavLink;
  section: string;
  onNavigate: PanelProps["onNavigate"];
  onClose: () => void;
  compactRow?: boolean;
}) {
  const go = () => {
    onNavigate({ label: link.label, href: link.href, section });
    onClose();
  };
  const inner = (
    <>
      {link.icon ? (
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-5 shrink-0 items-center justify-center text-[var(--text-muted)] transition-colors group-hover:text-foreground [&_svg]:size-[17px]"
        >
          {link.icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-col gap-px">
        <span className="truncate text-[13px] leading-[18.85px] font-medium text-foreground">
          <bdi>{link.label}</bdi>
        </span>
        {link.description && !compactRow ? (
          <span className="text-xs leading-[17.4px] text-[var(--text-muted)]">
            <bdi>{link.description}</bdi>
          </span>
        ) : null}
      </span>
    </>
  );
  const cls =
    "group flex w-full cursor-pointer items-start gap-3 rounded-[14px] px-3 py-2.5 text-start transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] focus-visible:bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] focus-visible:outline-none";
  return link.href ? (
    <a href={link.href} className={cls} onClick={go} data-mn-link>
      {inner}
    </a>
  ) : (
    <button type="button" className={cls} onClick={go} data-mn-link>
      {inner}
    </button>
  );
}

export function LinkPanel({ item, direction, reduced, onNavigate, onClose }: PanelProps) {
  const columns = columnsFor(item);
  return (
    <motion.div
      key={item.value}
      role="region"
      aria-label={item.label}
      id={`mn-panel-${item.value}`}
      initial={reduced ? { opacity: 0 } : { opacity: 0, x: direction * 24, filter: "blur(4px)" }}
      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      transition={pickTransition(reduced, motionTokens.spring.gentle)}
      className="p-2"
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("[data-mn-feature] button, [data-mn-feature] a")) {
          onClose();
        }
      }}
    >
      <div className="flex gap-2 pt-1">
        {item.links?.length ? (
          <ul
            className={
              columns === 2
                ? "grid w-[462px] shrink-0 grid-cols-2 gap-0.5 max-[420px]:w-full max-[420px]:grid-cols-1"
                : "flex w-[250px] shrink-0 flex-col gap-0.5 max-[420px]:w-full"
            }
          >
            {item.links.map((link) => (
              <li key={link.label}>
                <LinkRow link={link} section={item.label} onNavigate={onNavigate} onClose={onClose} />
              </li>
            ))}
          </ul>
        ) : null}
        {item.feature ? (
          <div data-mn-feature className="w-[214px] shrink-0 max-[420px]:hidden">
            {item.feature}
          </div>
        ) : null}
      </div>
      {item.footer ? (
        <div className="mx-1 mt-1 border-t border-[var(--border-subtle)] px-2 pt-2.5 pb-0.5 text-xs leading-[17.4px] text-[var(--text-secondary)]">
          {item.footer}
        </div>
      ) : null}
    </motion.div>
  );
}

export function FeatureCard({
  title,
  description,
  children,
  onClick,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex h-full w-full cursor-pointer flex-col gap-1 rounded-[14px] p-1.5 pb-1 text-start transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--foreground)_4.5%,transparent)] focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]"
    >
      <span className="block w-full overflow-hidden rounded-[10px]">{children}</span>
      <span className="px-1.5 pt-2 text-[13px] leading-[18.85px] font-medium text-foreground">
        <bdi>{title}</bdi>
      </span>
      <span className="px-1.5 text-xs leading-[17.4px] text-[var(--text-muted)]">
        <bdi>{description}</bdi>
      </span>
    </button>
  );
}

export function FooterLink({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex cursor-pointer items-center gap-1.5 text-xs leading-[17.4px] text-[var(--text-secondary)] transition-colors hover:text-foreground focus-visible:outline-none"
    >
      <bdi>{children}</bdi>
      <ArrowRight aria-hidden="true" className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
    </button>
  );
}

export function NarrowMenu({
  items,
  onNavigate,
  onClose,
}: {
  items: MorphNavItem[];
  onNavigate: PanelProps["onNavigate"];
  onClose: () => void;
}) {
  return (
    <div role="region" aria-label="Menu" id="mn-panel-menu" className="max-h-[360px] overflow-y-auto p-2">
      {items.map((item) =>
        item.links?.length ? (
          <div key={item.value} className="px-2 pt-3 first:pt-1.5">
            <p className="px-1 pb-1 text-[13px] leading-[18.85px] text-[var(--text-muted)]">
              <bdi>{item.label}</bdi>
            </p>
            <ul className="flex flex-col">
              {item.links.map((link) => (
                <li key={link.label}>
                  <LinkRow link={link} section={item.label} onNavigate={onNavigate} onClose={onClose} compactRow />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div key={item.value} className="px-2 pt-3">
            <button
              type="button"
              data-mn-link
              className="flex w-full cursor-pointer items-center rounded-[14px] px-1 py-2 text-start text-[13px] leading-[18.85px] font-medium text-foreground transition-colors hover:bg-[color-mix(in_oklab,var(--accent)_8%,transparent)] focus-visible:outline-none"
              onClick={() => {
                onNavigate({ label: item.label, href: item.href, section: item.label });
                onClose();
              }}
            >
              <bdi>{item.label}</bdi>
            </button>
          </div>
        ),
      )}
    </div>
  );
}
