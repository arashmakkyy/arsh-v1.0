import { ConnectedScatter } from "../../components/arsh/blocks/connected-scatter";

export function ConnectedScatterDemo() {
  return (
    <div
      data-accent="blue"
      className="min-h-full w-full bg-background px-4 pt-4 sm:px-16 sm:pt-[86px]"
    >
      <div className="mx-auto w-full max-w-[1312px]">
        <ConnectedScatter />
      </div>
    </div>
  );
}
