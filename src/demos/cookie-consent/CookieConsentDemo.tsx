import { CookieConsent } from "../../components/arsh/components/cookie-consent";

export function CookieConsentDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="relative h-[420px] overflow-hidden rounded-surface border border-border bg-surface">
          <div className="grid h-full place-items-center p-6 text-center">
            <div>
              <h3 className="font-display text-xl font-medium text-foreground">Your workspace</h3>
              <p className="mt-1 max-w-sm text-sm text-secondary">A consent bar appears inside this preview container.</p>
            </div>
          </div>
          <CookieConsent strategy="absolute" position="bottom" value={null} onChange={() => {}} showReopenButton={false} />
        </div>
      </div>
    </div>
  );
}
