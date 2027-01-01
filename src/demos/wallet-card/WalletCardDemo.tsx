import { WalletCard } from "../../components/arsh/blocks/wallet-card";

export function WalletCardDemo() {
  return (
    <div data-accent="blue" className="min-h-full w-full bg-background">
      <div className="mx-auto w-full max-w-[632px] px-4 py-6">
        <WalletCard />
      </div>
    </div>
  );
}
