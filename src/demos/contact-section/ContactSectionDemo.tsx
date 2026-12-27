import { useState } from "react";
import { ContactSection, type ContactSectionVariant } from "../../components/arsh/blocks/contact-section";
import SegmentedControl from "../../components/arsh/components/segmented-control";
import { contactExampleChannels, contactExampleOffices } from "./sample-data";

const variantOptions = [
  { value: "form", label: "Form" },
  { value: "channels", label: "Channels" },
  { value: "offices", label: "Offices" },
];

export function ContactSectionDemo() {
  const [variant, setVariant] = useState<ContactSectionVariant>("form");
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex justify-center">
        <SegmentedControl
          label="Contact layout"
          options={variantOptions}
          value={variant}
          onValueChange={(next) => setVariant(next as ContactSectionVariant)}
        />
      </div>
      <div className="rounded-panel border border-border bg-surface">
        <ContactSection
          key={variant}
          variant={variant}
          topics={["Sales", "Support", "Partnerships", "Press"]}
          channels={contactExampleChannels}
          offices={contactExampleOffices}
        />
      </div>
    </div>
  );
}
