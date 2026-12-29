import { CardMirrorForm } from "../../components/arsh/components/card-mirror-form";

export function CardMirrorFormDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center p-6 max-[719px]:items-start max-[719px]:pt-12">
      <div className="flex w-full max-w-[744px] flex-col gap-5">
        <CardMirrorForm
          title="Pay Northwind Studio"
          submitLabel="Pay $48.00"
          testCards={[
            { label: "Visa", number: "4242 4242 4242 4242", name: "Jordan Hayes", expiry: "09 / 29", cvc: "314" },
            { label: "Mastercard", number: "5555 5555 5555 4444", name: "Emily Parker", expiry: "03 / 28", cvc: "208" },
            { label: "Amex", number: "3782 822463 10005", name: "Ryan Mitchell", expiry: "11 / 27", cvc: "7351" },
            { label: "Discover", number: "6011 1111 1111 1117", name: "Sarah Mitchell", expiry: "06 / 30", cvc: "462" },
          ]}
        />
        <p dir="ltr" className="text-center text-xs text-[var(--text-muted)]">Test cards only. No charge.</p>
      </div>
    </div>
  );
}
