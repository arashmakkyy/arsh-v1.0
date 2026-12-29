import { ArrowRight } from "lucide-react";
import type { MegaMenuDestination, MegaMenuItem, MegaMenuLink } from "./types";

export const ACCENT_TEXT =
  "text-accent dark:text-[oklch(from_var(--accent)_calc(max(l,0.72))_c_h)]";
export const PRIMARY =
  "bg-accent text-[var(--control-thumb)] hover:bg-accent-strong dark:bg-[oklch(from_var(--accent)_calc(max(l,min(l+0.08,0.63)))_c_h)] dark:hover:bg-[oklch(from_var(--accent-strong)_calc(max(l,min(l+0.08,0.55)))_c_h)]";
export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-outline)]";

export function Badge({ children }: { children: string }) {
  return (
    <span
      className={`inline-flex h-[22px] shrink-0 items-center rounded-full border px-2 text-xs leading-none font-medium whitespace-nowrap ${ACCENT_TEXT}`}
      style={{
        backgroundColor: "color-mix(in oklab, var(--accent) 7%, var(--surface))",
        borderColor: "color-mix(in oklab, var(--accent) 20%, var(--surface))",
      }}
    >
      <bdi>{children}</bdi>
    </span>
  );
}

type Navigate = (destination: MegaMenuDestination) => void;

export function MenuLink({
  link, section, onNavigate, sheet = false,
}: {
  link: MegaMenuLink;
  section: string;
  onNavigate: Navigate;
  sheet?: boolean;
}) {
  return (
    <a
      href={link.href ?? "#"}
      data-mm-link=""
      onClick={(e) => {
        e.preventDefault();
        onNavigate({ label: link.label, href: link.href, section });
      }}
      className={`flex items-start gap-3 rounded-xl outline-none transition-colors duration-150 hover:bg-surface-muted focus-visible:bg-surface-muted ${
        sheet ? "h-10 items-center px-2" : link.description ? "px-3 py-[9px]" : "px-3 py-2"
      }`}
    >
      {link.icon ? (
        <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center text-secondary">
          {link.icon}
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="flex items-center gap-2 text-[13px] leading-[18.85px] font-medium whitespace-nowrap text-foreground">
          <bdi>{link.label}</bdi>
          {link.badge ? <Badge>{link.badge}</Badge> : null}
        </span>
        {link.description && !sheet ? (
          <span className="block text-xs leading-[17.4px] whitespace-nowrap text-[var(--text-muted)]">
            <bdi>{link.description}</bdi>
          </span>
        ) : null}
      </span>
    </a>
  );
}

export function MenuGroups({
  item, onNavigate, sheet = false,
}: {
  item: MegaMenuItem;
  onNavigate: Navigate;
  sheet?: boolean;
}) {
  return (
    <>
      {item.groups?.map((group, i) => (
        <div key={group.title ?? i} className={sheet ? "" : "min-w-[200px]"}>
          {group.title ? (
            <p className={`pt-1.5 pb-1 text-xs leading-[17.4px] whitespace-nowrap text-[var(--text-muted)] ${sheet ? "px-2" : "px-3"}`}>
              <bdi>{group.title}</bdi>
            </p>
          ) : null}
          <div className="flex flex-col gap-px">
            {group.links.map((link) => (
              <MenuLink key={link.label} link={link} section={item.value} onNavigate={onNavigate} sheet={sheet} />
            ))}
          </div>
        </div>
      ))}
    </>
  );
}

export function MenuFeature({
  item, onNavigate, sheet = false,
}: {
  item: MegaMenuItem;
  onNavigate: Navigate;
  sheet?: boolean;
}) {
  const feature = item.feature;
  if (!feature) return null;
  return (
    <a
      href={feature.href ?? "#"}
      data-mm-link=""
      onClick={(e) => {
        e.preventDefault();
        onNavigate({ label: feature.title, href: feature.href, section: item.value });
      }}
      className={`block shrink-0 rounded-[14px] bg-surface-muted outline-none transition-colors duration-150 hover:bg-[color-mix(in_oklab,var(--foreground)_5%,var(--surface-muted))] focus-visible:bg-surface-muted ${
        sheet ? "rounded-2xl px-3.5 py-3" : "w-[216px] p-3.5"
      }`}
    >
      {!sheet && feature.media}
      <span className={`block text-[13px] leading-[18.85px] font-medium text-foreground ${sheet ? "" : "mt-3.5"}`}>
        <bdi>{feature.title}</bdi>
      </span>
      {feature.description && !sheet ? (
        <span className="mt-1 block text-xs leading-[17.4px] text-[var(--text-muted)]">
          <bdi>{feature.description}</bdi>
        </span>
      ) : null}
      {feature.cta ? (
        <span className={`mt-2 flex items-center gap-1.5 text-xs leading-[17.4px] font-medium ${ACCENT_TEXT}`}>
          <bdi>{feature.cta}</bdi>
          <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" className="rtl:rotate-180" />
        </span>
      ) : null}
    </a>
  );
}

/** One menu face at natural size: groups, feature and the footer row. */
export function MenuFace({
  item, onNavigate,
}: {
  item: MegaMenuItem;
  onNavigate: Navigate;
}) {
  return (
    <div className="flex w-max max-w-full flex-col">
      <div className="flex flex-wrap gap-2 p-3">
        <MenuGroups item={item} onNavigate={onNavigate} />
        <MenuFeature item={item} onNavigate={onNavigate} />
      </div>
      {item.footer ? (
        <div className="relative z-10 flex h-11 items-center px-6 text-xs leading-[17.4px] text-secondary">
          {item.footer}
        </div>
      ) : null}
    </div>
  );
}
