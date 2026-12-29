"use client";

import { MultiRegionFailover } from "../../components/arsh/components/multi-region-failover";

export function MultiRegionFailoverDemo() {
  return (
    <div data-accent="blue" className="mx-auto w-full max-w-[904px] px-6 py-10 min-[952px]:px-0 min-[952px]:py-[104px]">
      <MultiRegionFailover hostname="api.acme.dev" requestsPerSecond={12000} />
    </div>
  );
}
