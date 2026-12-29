import { ProviderKeys } from "../../components/arsh/components/provider-keys";

export function ProviderKeysDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center p-6">
      <div className="w-[680px] max-w-full">
        <ProviderKeys description="Demo keys only" footer={null} />
      </div>
    </div>
  );
}
