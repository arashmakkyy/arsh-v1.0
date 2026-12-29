import { ConnectorSetup } from "../../components/arsh/components/connector-setup";

export function ConnectorSetupDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center p-4 sm:p-8">
      <ConnectorSetup description={null} footer={null} autoPlay={false} />
    </div>
  );
}
