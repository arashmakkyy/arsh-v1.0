import { useId, useState } from "react";
import { Switch } from "../../components/arsh/components/switch";
import SegmentedControl from "../../components/arsh/components/segmented-control";
import { NewsletterSignup, type NewsletterVariant } from "../../components/arsh/blocks/newsletter-signup";
import { newsletterCopy, newsletterPublication, newsletterReaders } from "./sample-data";

const variantOptions = [
  { value: "inline", label: "Inline" },
  { value: "card", label: "Card" },
];

export function NewsletterSignupDemo() {
  const [variant, setVariant] = useState<NewsletterVariant>("inline");
  const [fail, setFail] = useState(false);
  const switchId = useId();
  const copy = newsletterCopy[variant];
  const simulate = () =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => (fail ? reject(new Error("Simulated failure")) : resolve()), 1100),
    );
  return (
    <div className="flex h-full w-full flex-col gap-4 overflow-auto bg-background p-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <SegmentedControl
          label="Newsletter layout"
          options={variantOptions}
          value={variant}
          onValueChange={(next) => setVariant(next as NewsletterVariant)}
        />
        <div className="flex items-center gap-2 text-sm text-secondary">
          <Switch id={switchId} checked={fail} onCheckedChange={setFail} />
          <label htmlFor={switchId}>Fail the next send</label>
        </div>
      </div>
      <div className="overflow-hidden rounded-panel border border-border bg-surface">
        <NewsletterSignup
          key={variant}
          variant={variant}
          title={copy.title}
          description={copy.description}
          privacyNote={newsletterCopy.privacy}
          privacyLink={newsletterCopy.privacyLink}
          publication={newsletterPublication}
          readers={newsletterReaders}
          onSubscribe={simulate}
        />
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Subscribing is simulated in this demo. Nothing is sent.
      </p>
    </div>
  );
}
