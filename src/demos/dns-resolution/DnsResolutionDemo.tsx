"use client";

import { DnsResolution } from "../../components/arsh/components/dns-resolution";

export function DnsResolutionDemo() {
  return (
    <div data-accent="blue" className="mx-auto w-full max-w-[904px] px-6 py-10 min-[952px]:px-0 min-[952px]:py-[104px]">
      <DnsResolution domain="app.acme.dev" address="203.0.113.24" ttl={300}
        nodes={{ resolver: { label: "Resolver", meta: "1.1.1.1" } }} />
    </div>
  );
}
