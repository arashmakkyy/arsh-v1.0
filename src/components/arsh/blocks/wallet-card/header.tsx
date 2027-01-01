import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import { cn } from "./cn";
import { formatMoney, type WalletCardLabels, type WalletId } from "./data";
import { BellGlyph, CheckGlyph, ChevronDownGlyph, CloseGlyph, SearchGlyph, WalletGlyph } from "./icons";

interface HeaderProps {
  wallet: WalletId;
  balances: Record<WalletId, number>;
  walletName: (id: WalletId) => string;
  onWallet: (id: WalletId) => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  labels: WalletCardLabels;
}

const iconButton =
  "relative flex size-9 items-center justify-center rounded-[13px] text-secondary outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)] @max-[420px]:size-11";

export function WalletHeader({ wallet, balances, walletName, onWallet, searchOpen, onToggleSearch, labels }: HeaderProps) {
  return (
    <div className="flex items-start justify-between gap-2 px-7 pt-6 @max-[420px]:gap-0 @max-[420px]:px-2 @max-[420px]:pt-[18px]">
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <button
            type="button"
            className="group flex h-8 items-center gap-2 rounded-[13px] px-[10px] text-[13px] leading-[18.85px] font-medium tracking-normal outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-[var(--wc-accent)] data-[state=open]:bg-surface-muted @max-[420px]:h-11 @max-[420px]:text-[12px] @max-[420px]:leading-[17.4px]"
          >
            <WalletGlyph size={16} className="shrink-0 text-secondary" />
            <span className="@max-[280px]:hidden">{walletName(wallet)}</span>
            <ChevronDownGlyph
              size={16}
              className="shrink-0 text-[var(--wc-muted)] transition-transform group-data-[state=open]:rotate-180 group-data-[state=open]:text-[var(--wc-accent)]"
            />
          </button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={6}
            className="z-50 w-[215px] rounded-[14px] border border-border bg-surface-raised p-1 shadow-[var(--shadow-floating)] outline-none"
          >
            {(["main", "reserve"] as WalletId[]).map((id) => (
              <DropdownMenu.Item
                key={id}
                onSelect={() => onWallet(id)}
                className="flex cursor-pointer items-center gap-2 rounded-[10px] px-2 py-[6px] text-[13px] leading-[18.85px] text-foreground outline-none data-[highlighted]:bg-surface-muted"
              >
                {id === wallet ? (
                  <CheckGlyph size={16} className="shrink-0 text-secondary" />
                ) : (
                  <WalletGlyph size={16} className="shrink-0 text-secondary" />
                )}
                <bdi dir="ltr">
                  {walletName(id)} · {formatMoney(balances[id])}
                </bdi>
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <div className="flex gap-1 @max-[420px]:gap-0">
        <button
          type="button"
          aria-label={labels.searchActivity}
          aria-expanded={searchOpen}
          onClick={onToggleSearch}
          className={cn(iconButton, searchOpen && "bg-surface-muted")}
        >
          {searchOpen ? <CloseGlyph size={18} /> : <SearchGlyph size={18} />}
        </button>
        <Popover.Root>
          <Popover.Trigger asChild>
            <button type="button" aria-label={labels.notifications} className={cn(iconButton, "data-[state=open]:bg-surface-muted")}>
              <BellGlyph size={18} />
              <span aria-hidden="true" className="absolute top-2 end-2 size-[5px] rounded-full bg-[var(--wc-accent)]" />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              align="end"
              sideOffset={8}
              className="z-50 w-[288px] rounded-[16px] border border-border bg-surface-raised p-4 shadow-[var(--shadow-floating)] outline-none"
            >
              <p className="text-[14px] leading-[20.3px] font-medium text-foreground">{labels.noticeTitle}</p>
              <p className="mt-1 text-[13px] leading-[18.85px] text-secondary">{labels.noticeBody}</p>
              <p className="mt-2 text-[12px] leading-[17.4px] text-[var(--wc-muted)]">{labels.noticeFoot}</p>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>
    </div>
  );
}
