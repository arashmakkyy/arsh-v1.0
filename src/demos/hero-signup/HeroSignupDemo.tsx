import { HeroSignup } from "../../components/arsh/blocks/hero-signup";

export function HeroSignupDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <HeroSignup
        description="Tally matches card payments to receipts as they arrive."
        footnote="One email when your invite is ready."
        proof={(count) => <>{count} finance teams are on the list</>}
      />
    </div>
  );
}
